"use client";

import { ArrowRight, Brain, Droplet, Heart, Plus, Shield, Sparkles, User, Users, Zap } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { CampaignHero } from "@/components/rpg";
import { useToast } from "@/components/ui/ToastProvider";

const VampireCreationWizard = dynamic(
  () =>
    import("@/components/character/VampireCreationWizard").then(
      (m) => m.VampireCreationWizard
    ),
  { ssr: false }
);
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createCharacter,
  subscribeCampaignCharacters,
} from "@/lib/firebase/characters";
import { getTotalHealthMax, normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import { getSystemMeta } from "@/lib/systems/catalog";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { normalizeV20Data } from "@/lib/systems/v20";
import { cn } from "@/lib/utils";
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

  const stats = useMemo(() => {
    const mineCount = characters.filter((c) => c.userId === user?.uid).length;
    return [
      { value: characters.length, label: characters.length === 1 ? "Ficha" : "Fichas", accent: true },
      { value: mineCount, label: mineCount === 1 ? "Sua" : "Suas" },
    ];
  }, [characters, user?.uid]);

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
        clan: "Agente",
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
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      <CampaignHero
        title={member.role === "storyteller" ? "Fichas da Mesa" : "Fichas de Personagem"}
        epigraph={`Sincronização em tempo real para ${sysMeta.name}.`}
        stats={stats}
        actions={
          <button
            type="button"
            onClick={() => campaignSystem === "beyonders" ? router.push(`/c/${campaign.id}/characters/new`) : setCreateOpen(true)}
            className="btn-accent inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            Nova Ficha
          </button>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="surface-glass h-48 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : characters.length === 0 ? (
        <div className="surface-glass rounded-2xl p-10 text-center">
          <Users className="mx-auto mb-3 h-10 w-10 text-[var(--text-muted)]" strokeWidth={1.5} />
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Nenhum personagem criado ainda
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            Crie sua ficha no sistema {sysMeta.shortName} com sincronização automática entre jogadores e Mestre.
          </p>
          <button
            type="button"
            onClick={() => campaignSystem === "beyonders" ? router.push(`/c/${campaign.id}/characters/new`) : setCreateOpen(true)}
            className="btn-accent mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            Criar primeira ficha
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((char) => {
            const isMine = char.userId === user?.uid;
            const charSystem = char.system ?? campaignSystem;
            const ordemData =
              charSystem === "ordem_paranormal" ? normalizeOrdemData(char.systemData) : null;
            const v20Data =
              charSystem === "vtm_v20"
                ? normalizeV20Data(char.systemData, char.generation)
                : null;
            const assimData =
              charSystem === "assimilacao" ? normalizeAssimilacaoData(char.systemData) : null;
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
                  "cv-card surface-glass-interactive group flex flex-col justify-between rounded-2xl p-4",
                  charSystem === "vtm_v5" && char.hunger >= 5 && "animate-hunger-pulse border-red-600/80"
                )}
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    {char.avatarUrl ? (
                      <img
                        src={char.avatarUrl}
                        alt={char.name}
                        className="h-16 w-16 shrink-0 rounded-xl border border-white/[0.1] object-cover"
                      />
                    ) : (
                      <div
                        className="font-display flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] text-xl font-semibold text-white"
                        style={{
                          backgroundImage:
                            "radial-gradient(circle at 30% 25%, var(--accent-soft), rgba(10,10,14,0.95))",
                        }}
                      >
                        {char.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-display truncate text-lg font-semibold text-[var(--text-primary)] group-hover:text-white">
                          {char.name}
                        </h2>
                        {isMine ? (
                          <span className="shrink-0 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-muted)]">
                            Sua
                          </span>
                        ) : null}
                      </div>

                      {charSystem === "vtm_v5" || charSystem === "vtm_v20" ? (
                        <p className="text-xs font-medium text-rose-300">
                          {char.clan} · <span className="font-mono-num">{char.generation}ª</span> Ger.
                        </p>
                      ) : charSystem === "ordem_paranormal" && ordemData ? (
                        <p className="text-xs font-medium text-cyan-300">
                          {ordemData.classe} ·{" "}
                          <span className="font-mono-num">NEX {ordemData.nex}%</span>
                        </p>
                      ) : charSystem === "assimilacao" && assimData ? (
                        <p className="text-xs font-medium text-amber-300">
                          {assimData.ocupacao || "Infectado"} ·{" "}
                          <span className="font-mono-num">
                            Det {assimData.determinationLevel} / Assim {assimData.assimilationLevel}
                          </span>
                        </p>
                      ) : (
                        <p className="text-xs font-medium text-[var(--text-secondary)]">
                          {charSystem === "beyonders" ? "Beyonders" : [genericData?.archetype || "Personagem", genericData?.levelLabel].filter(Boolean).join(" · ")}
                        </p>
                      )}

                      <p className="mt-1 flex items-center gap-1 truncate text-xs text-[var(--text-muted)]">
                        <User className="h-3 w-3" />
                        {char.playerName || "Sem jogador"}
                      </p>
                    </div>
                  </div>

                  {char.concept ? (
                    <p className="mt-3 line-clamp-1 text-xs text-[var(--text-secondary)] italic">
                      &ldquo;{char.concept}&rdquo;
                    </p>
                  ) : null}
                </div>

                <div className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-3">
                  {charSystem === "vtm_v5" ? (
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                          <Heart className="h-3 w-3 text-rose-400" />
                          Vital.
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                          {healthLeft}/{char.healthMax}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                          <Shield className="h-3 w-3 text-violet-400" />
                          FdV
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                          {wpLeft}/{char.willpowerMax}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                          <Droplet className="h-3 w-3 text-rose-500" />
                          Fome
                        </p>
                        <p
                          className={cn(
                            "font-mono-num text-xs font-semibold",
                            char.hunger >= 5 ? "text-rose-400" : "text-[var(--text-primary)]"
                          )}
                        >
                          {char.hunger}/5
                        </p>
                      </div>
                    </div>
                  ) : charSystem === "vtm_v20" && v20Data ? (
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                          <Droplet className="h-3 w-3 text-rose-500" />
                          Sangue
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                          {v20Data.bloodPoolCurrent}/{v20Data.bloodPoolMax}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                          <Shield className="h-3 w-3 text-violet-400" />
                          FdV
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                          {v20Data.willpowerTemp}/{v20Data.willpowerPerm}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                          <Heart className="h-3 w-3 text-amber-400" />
                          Trilha
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                          {v20Data.pathRating}/10
                        </p>
                      </div>
                    </div>
                  ) : charSystem === "ordem_paranormal" && ordemData ? (
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                          <Heart className="h-3 w-3 text-rose-400" />
                          PV
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                          {ordemData.pvCurrent}/{ordemData.pvMax}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                          <Brain className="h-3 w-3 text-cyan-400" />
                          SAN
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                          {ordemData.sanCurrent}/{ordemData.sanMax}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                          <Zap className="h-3 w-3 text-amber-400" />
                          PE
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                          {ordemData.peCurrent}/{ordemData.peMax}
                        </p>
                      </div>
                    </div>
                  ) : charSystem === "assimilacao" && assimData ? (
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5">
                        <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                          <Heart className="h-3 w-3 text-rose-400" />
                          Saúde
                        </p>
                        <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                          {Math.max(
                            0,
                            getTotalHealthMax(
                              assimData.instincts.potencia,
                              assimData.instincts.resolucao
                            ) - assimData.healthDamage
                          )}
                          /
                          {getTotalHealthMax(
                            assimData.instincts.potencia,
                            assimData.instincts.resolucao
                          )}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5">
                        <p className="text-[10px] text-cyan-300">Determinação</p>
                        <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                          {assimData.determinationPoints}/{assimData.determinationLevel}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5">
                        <p className="text-[10px] text-amber-300">Assimilação</p>
                        <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                          {assimData.assimilationPoints}/{assimData.assimilationLevel}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 text-center">
                      {(genericData?.resources ?? []).slice(0, 3).map((res) => (
                        <div
                          key={res.id}
                          className="rounded-xl border border-white/[0.06] bg-black/45 px-2 py-1.5"
                        >
                          <p className="truncate text-[10px] text-[var(--text-muted)]">
                            {res.label}
                          </p>
                          <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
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
                    <span className="inline-flex items-center gap-1 text-[var(--accent-muted)] group-hover:text-white">
                      Abrir ficha <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {createOpen ? (
        campaignSystem === "vtm_v5" || campaignSystem === "vtm_v20" ? (
          user ? (
            <VampireCreationWizard
              open={createOpen}
              onClose={() => setCreateOpen(false)}
              campaignId={campaign.id}
              userId={user.uid}
              defaultPlayerName={member.displayName}
              system={campaignSystem}
              onCreated={(id) => router.push(`/c/${campaign.id}/characters/${id}`)}
            />
          ) : null
        ) : (
          <Modal
            open={createOpen}
            onClose={() => setCreateOpen(false)}
            title={`Nova Ficha (${sysMeta.shortName})`}
            subtitle="Crie o personagem e depois personalize atributos, perícias e poderes."
            footer={
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  form="create-character-form"
                  disabled={creating || !name.trim()}
                  className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  {creating ? "Criando..." : "Criar Ficha"}
                </button>
              </div>
            }
          >
            <form id="create-character-form" onSubmit={handleCreate} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="char-name" className="block text-xs font-medium text-[var(--text-secondary)]">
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
                    className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="player-name" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Nome do Jogador
                  </label>
                  <input
                    id="player-name"
                    type="text"
                    required
                    maxLength={120}
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Ex.: Alex, Clara..."
                    className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="char-concept" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Conceito / Ocupação
                  </label>
                  <input
                    id="char-concept"
                    type="text"
                    maxLength={200}
                    value={concept}
                    onChange={(e) => setConcept(e.target.value)}
                    placeholder="Ex.: Investigador Ocultista / Ex-policial"
                    className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </form>
          </Modal>
        )
      ) : null}
    </div>
  );
}
