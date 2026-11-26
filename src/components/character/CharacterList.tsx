"use client";

import { ArrowRight, Brain, Droplet, Heart, Plus, Shield, Sparkles, User, Zap } from "lucide-react";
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
import { getSystemMeta } from "@/lib/systems/catalog";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { cn } from "@/lib/utils";
import { V5_CLANS } from "@/lib/v5/constants";
import type { CharacterData } from "@/lib/v5/types";

export function CharacterList() {
  const { campaign, member } = useCampaign();
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const campaignSystem = campaign.system ?? "vtm_v5";
  const sysMeta = getSystemMeta(campaignSystem);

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
        clan: campaignSystem === "vtm_v5" ? clan : "Agente",
        concept,
        system: campaignSystem,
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
            {member.role === "storyteller" ? "Fichas da Mesa" : "Fichas de Personagem"}
          </h1>
          <p className="mt-0.5 text-sm text-zinc-400">
            Sincronização em tempo real · {sysMeta.name}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#8a0303] px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-red-800"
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
          <p className="font-display text-lg text-zinc-200">
            Nenhum personagem criado ainda
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-zinc-400">
            Clique em <strong className="text-zinc-200">Nova Ficha</strong> para criar seu
            personagem no sistema {sysMeta.shortName} com atualização em tempo real.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((char) => {
            const isMine = char.userId === user?.uid;
            const charSystem = char.system ?? campaignSystem;
            const ordemData =
              charSystem === "ordem_paranormal" ? normalizeOrdemData(char.systemData) : null;
            const genericData =
              charSystem === "generic" ? normalizeGenericData(char.systemData) : null;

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
                  charSystem === "vtm_v5" && char.hunger >= 5
                    ? "animate-hunger-pulse border-red-600/80"
                    : "border-[#2a2a2e] hover:border-zinc-500"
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
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 font-display text-xl font-bold text-zinc-200">
                        {char.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-display truncate text-lg font-semibold text-zinc-100 group-hover:text-white">
                          {char.name}
                        </h2>
                        {isMine ? (
                          <span className="shrink-0 rounded-full border border-violet-700/50 bg-violet-950/60 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                            Sua
                          </span>
                        ) : null}
                      </div>

                      {charSystem === "vtm_v5" ? (
                        <p className="text-xs font-medium text-red-400">
                          {char.clan} · {char.generation}ª Ger.
                        </p>
                      ) : charSystem === "ordem_paranormal" && ordemData ? (
                        <p className="text-xs font-medium text-cyan-400">
                          {ordemData.classe} · NEX {ordemData.nex}%
                        </p>
                      ) : (
                        <p className="text-xs font-medium text-zinc-300">
                          {genericData?.archetype || "Personagem"} · {genericData?.levelLabel}
                        </p>
                      )}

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
                  {charSystem === "vtm_v5" ? (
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
                  ) : charSystem === "ordem_paranormal" && ordemData ? (
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-lg bg-[#0d0d0d] px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-zinc-500 uppercase">
                          <Heart className="h-3 w-3 text-red-400" />
                          PV
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-zinc-200">
                          {ordemData.pvCurrent}/{ordemData.pvMax}
                        </p>
                      </div>
                      <div className="rounded-lg bg-[#0d0d0d] px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-zinc-500 uppercase">
                          <Brain className="h-3 w-3 text-cyan-400" />
                          SAN
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-zinc-200">
                          {ordemData.sanCurrent}/{ordemData.sanMax}
                        </p>
                      </div>
                      <div className="rounded-lg bg-[#0d0d0d] px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-zinc-500 uppercase">
                          <Zap className="h-3 w-3 text-amber-400" />
                          PE
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-zinc-200">
                          {ordemData.peCurrent}/{ordemData.peMax}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 text-center">
                      {(genericData?.resources ?? []).slice(0, 3).map((res) => (
                        <div key={res.id} className="rounded-lg bg-[#0d0d0d] px-2 py-1.5">
                          <p className="truncate text-[10px] text-zinc-500 uppercase">
                            {res.label}
                          </p>
                          <p className="font-mono-num text-xs font-semibold text-zinc-200">
                            {res.current}/{res.max}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-num inline-flex items-center gap-1 text-amber-300/90">
                      <Sparkles className="h-3 w-3" />
                      {char.xpCurrent} XP disp.
                    </span>
                    <span className="inline-flex items-center gap-1 text-zinc-400 group-hover:text-white">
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
        title={`Nova Ficha (${sysMeta.shortName})`}
        subtitle="Crie o personagem e depois personalize atributos, perícias e poderes."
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
                placeholder="Ex.: Arthur Cervero / Marcus"
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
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
                placeholder="Ex.: Xandy, Biel..."
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {campaignSystem === "vtm_v5" ? (
              <div className="space-y-1.5">
                <label htmlFor="char-clan" className="text-xs font-medium text-zinc-300">
                  Clã
                </label>
                <select
                  id="char-clan"
                  value={clan}
                  onChange={(e) => setClan(e.target.value)}
                  className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
                >
                  {V5_CLANS.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div
              className={cn(
                "space-y-1.5",
                campaignSystem !== "vtm_v5" && "sm:col-span-2"
              )}
            >
              <label htmlFor="char-concept" className="text-xs font-medium text-zinc-300">
                Conceito / Ocupação
              </label>
              <input
                id="char-concept"
                type="text"
                maxLength={200}
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                placeholder="Ex.: Investigador Ocultista / Ex-policial"
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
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
