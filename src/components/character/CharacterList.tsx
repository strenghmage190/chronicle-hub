"use client";

import { ArrowRight, Droplet, Heart, Plus, Shield, Sparkles, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useCampaign } from "@/app/c/[campaignId]/layout";
import { useAuth } from "@/components/providers/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createCharacter,
  subscribeCampaignCharacters,
} from "@/lib/firebase/characters";
import { cn } from "@/lib/utils";
import { V5_CLANS } from "@/lib/v5/constants";
import type { CharacterData } from "@/lib/v5/types";

export function CharacterList() {
  const { campaign, member } = useCampaign();
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState(member.displayName);
  const [clan, setClan] = useState("Brujah");
  const [concept, setConcept] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    setLoading(true);
    const unsub = subscribeCampaignCharacters(
      campaign.id,
      (list) => {
        setCharacters(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar fichas",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    return () => unsub();
  }, [campaign.id, pushToast]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setCreating(true);
    try {
      const id = await createCharacter({
        campaignId: campaign.id,
        userId: user.uid,
        name,
        playerName,
        clan,
        concept,
      });
      pushToast({ title: "Ficha criada!", variant: "success" });
      setCreateOpen(false);
      setName("");
      setConcept("");
      router.push(`/c/${campaign.id}/characters/${id}`);
    } catch (err) {
      pushToast({
        title: "Erro ao criar ficha",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-100 sm:text-3xl">
            {member.role === "storyteller" ? "Fichas da Coterie" : "Fichas de Personagem"}
          </h1>
          <p className="mt-0.5 text-sm text-zinc-400">
            Sincronização em tempo real · Vampiro: A Máscara V5
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#8a0303] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-950/50 transition hover:bg-red-800"
        >
          <Plus className="h-4 w-4" />
          Nova Ficha
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-[#2a2a2e] bg-[#161618]"
            />
          ))}
        </div>
      ) : characters.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2a2a2e] bg-[#161618]/60 p-10 text-center">
          <p className="font-display text-lg text-zinc-200">Nenhum vampiro criado ainda</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-zinc-400">
            Clique em <strong className="text-zinc-200">Nova Ficha</strong> para criar seu
            personagem V5 com atributos, perícias, disciplinas e medidores em tempo real.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((char) => {
            const isMine = char.userId === user?.uid;
            const healthLeft = Math.max(
              0,
              char.healthMax - char.healthSuperficial - char.healthAggravated
            );
            const wpLeft = Math.max(
              0,
              char.willpowerMax - char.willpowerSuperficial - char.willpowerAggravated
            );

            return (
              <Link
                key={char.id}
                href={`/c/${campaign.id}/characters/${char.id}`}
                className={cn(
                  "group flex flex-col justify-between rounded-2xl border bg-[#161618] p-4 transition hover:bg-[#1a1a1d]",
                  char.hunger >= 5
                    ? "animate-hunger-pulse border-red-600/80"
                    : "border-[#2a2a2e] hover:border-red-800/70"
                )}
              >
                <div>
                  <div className="flex items-start gap-3">
                    {char.avatarUrl ? (
                      <img
                        src={char.avatarUrl}
                        alt={char.name}
                        className="h-14 w-14 shrink-0 rounded-xl border border-[#2a2a2e] object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-red-900/50 bg-[#8a0303]/20 font-display text-xl font-bold text-red-300">
                        {char.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-display truncate text-lg font-semibold text-zinc-100 group-hover:text-red-200">
                          {char.name}
                        </h2>
                        {isMine ? (
                          <span className="shrink-0 rounded-full border border-violet-700/50 bg-violet-950/60 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                            Sua
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs font-medium text-red-400">
                        {char.clan} · {char.generation}ª Ger.
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-zinc-500">
                        <User className="h-3 w-3" />
                        {char.playerName || "Sem jogador"}
                      </p>
                    </div>
                  </div>

                  {char.concept ? (
                    <p className="mt-3 line-clamp-1 text-xs text-zinc-400 italic">
                      &ldquo;{char.concept}&rdquo;
                    </p>
                  ) : null}
                </div>

                <div className="mt-4 space-y-2.5 border-t border-[#2a2a2e] pt-3">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-[#0d0d0d] px-2 py-1.5">
                      <p className="flex items-center justify-center gap-1 text-[10px] text-zinc-500 uppercase">
                        <Heart className="h-3 w-3 text-red-400" />
                        Vital.
                      </p>
                      <p className="font-mono-num text-xs font-semibold text-zinc-200">
                        {healthLeft}/{char.healthMax}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#0d0d0d] px-2 py-1.5">
                      <p className="flex items-center justify-center gap-1 text-[10px] text-zinc-500 uppercase">
                        <Shield className="h-3 w-3 text-violet-400" />
                        FdV
                      </p>
                      <p className="font-mono-num text-xs font-semibold text-zinc-200">
                        {wpLeft}/{char.willpowerMax}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#0d0d0d] px-2 py-1.5">
                      <p className="flex items-center justify-center gap-1 text-[10px] text-zinc-500 uppercase">
                        <Droplet className="h-3 w-3 text-red-500" />
                        Fome
                      </p>
                      <p
                        className={cn(
                          "font-mono-num text-xs font-semibold",
                          char.hunger >= 5 ? "text-red-400" : "text-zinc-200"
                        )}
                      >
                        {char.hunger}/5
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-num inline-flex items-center gap-1 text-amber-300/90">
                      <Sparkles className="h-3 w-3" />
                      {char.xpCurrent} XP disp.
                    </span>
                    <span className="inline-flex items-center gap-1 text-zinc-400 group-hover:text-red-300">
                      Abrir ficha <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Nova Ficha V5"
        subtitle="Crie o personagem e depois personalize Atributos, Perícias e Disciplinas."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="char-name" className="text-xs font-medium text-zinc-300">
                Nome do Personagem
              </label>
              <input
                id="char-name"
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Marcus Valerius"
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100 focus:border-red-700 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="player-name" className="text-xs font-medium text-zinc-300">
                Nome do Jogador
              </label>
              <input
                id="player-name"
                type="text"
                required
                maxLength={120}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Ex.: Biel"
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100 focus:border-red-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="char-clan" className="text-xs font-medium text-zinc-300">
                Clã
              </label>
              <select
                id="char-clan"
                value={clan}
                onChange={(e) => setClan(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100 focus:border-red-700 focus:outline-none"
              >
                {V5_CLANS.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="char-concept" className="text-xs font-medium text-zinc-300">
                Conceito
              </label>
              <input
                id="char-concept"
                type="text"
                maxLength={200}
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                placeholder="Ex.: Detetive Noturno"
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100 focus:border-red-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={creating || !name.trim()}
              className="rounded-xl bg-[#8a0303] px-5 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
            >
              {creating ? "Criando..." : "Criar Ficha"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
