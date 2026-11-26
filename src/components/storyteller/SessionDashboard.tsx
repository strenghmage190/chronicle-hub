"use client";

import {
  AlertOctagon,
  BookOpen,
  Brain,
  ChevronDown,
  ChevronUp,
  Crown,
  Droplet,
  ExternalLink,
  Flame,
  Heart,
  Lock,
  Minus,
  Plus,
  Shield,
  Sparkles,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useCampaign } from "@/app/c/[campaignId]/layout";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  adjustCharacterTracker,
  adjustGenericResource,
  adjustOrdemResource,
  createCharacter,
  grantBulkXp,
  subscribeCampaignCharacters,
} from "@/lib/firebase/characters";
import { getSystemMeta } from "@/lib/systems/catalog";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData, type OrdemResourceField } from "@/lib/systems/ordem";
import { cn } from "@/lib/utils";
import { V5_CLANS } from "@/lib/v5/constants";
import { isTrackerImpaired } from "@/lib/v5/rules";
import type { CampaignMember, CharacterData, TrackerField } from "@/lib/v5/types";

export function SessionDashboard() {
  const { campaign, member } = useCampaign();
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const campaignSystem = campaign.system ?? "vtm_v5";
  const sysMeta = getSystemMeta(campaignSystem);

  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [members, setMembers] = useState<CampaignMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [shieldNotesOpen, setShieldNotesOpen] = useState(false);

  const [damageMode, setDamageMode] = useState<
    Record<
      string,
      { health: "superficial" | "aggravated"; willpower: "superficial" | "aggravated" }
    >
  >({});

  // Bulk XP Modal
  const [xpModalOpen, setXpModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [xpAmount, setXpAmount] = useState(3);
  const [grantingXp, setGrantingXp] = useState(false);

  // Quick Create Character Modal
  const [createCharOpen, setCreateCharOpen] = useState(false);
  const [newCharName, setNewCharName] = useState("");
  const [newPlayerName, setNewPlayerName] = useState("");
  const [newClan, setNewClan] = useState("Brujah");
  const [newConcept, setNewConcept] = useState("");
  const [creatingChar, setCreatingChar] = useState(false);

  // Quick Secret Modal
  const [secretTarget, setSecretTarget] = useState<CharacterData | null>(null);

  useEffect(() => {
    if (member.role !== "storyteller") {
      router.replace(`/c/${campaign.id}/characters`);
    }
  }, [member.role, campaign.id, router]);

  useEffect(() => {
    setLoading(true);
    const unsubChars = subscribeCampaignCharacters(
      campaign.id,
      (list) => {
        setCharacters(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar fichas da sessão",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    const unsubMembers = subscribeCampaignMembers(campaign.id, setMembers);
    return () => {
      unsubChars();
      unsubMembers();
    };
  }, [campaign.id, pushToast]);

  const getMode = (charId: string) =>
    damageMode[charId] ?? { health: "superficial", willpower: "superficial" };

  const setCharMode = (
    charId: string,
    tracker: "health" | "willpower",
    kind: "superficial" | "aggravated"
  ) => {
    setDamageMode((prev) => ({
      ...prev,
      [charId]: { ...getMode(charId), [tracker]: kind },
    }));
  };

  const handleAdjustV5 = async (charId: string, field: TrackerField, delta: number) => {
    try {
      await adjustCharacterTracker(campaign.id, charId, field, delta);
    } catch (err) {
      pushToast({
        title: "Falha ao atualizar status",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleAdjustOrdem = async (
    charId: string,
    field: OrdemResourceField,
    delta: number
  ) => {
    try {
      await adjustOrdemResource(campaign.id, charId, field, delta);
    } catch (err) {
      pushToast({
        title: "Falha ao atualizar status",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleAdjustGeneric = async (
    charId: string,
    resourceId: string,
    delta: number
  ) => {
    try {
      await adjustGenericResource(campaign.id, charId, resourceId, delta);
    } catch (err) {
      pushToast({
        title: "Falha ao atualizar status",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleCreateQuickChar = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setCreatingChar(true);
    try {
      await createCharacter({
        campaignId: campaign.id,
        userId: user.uid,
        name: newCharName,
        playerName: newPlayerName || member.displayName,
        clan: campaignSystem === "vtm_v5" ? newClan : "Agente",
        concept: newConcept,
        system: campaignSystem,
      });
      pushToast({ title: "Ficha criada na mesa!", variant: "success" });
      setCreateCharOpen(false);
      setNewCharName("");
      setNewPlayerName("");
      setNewConcept("");
    } catch (err) {
      pushToast({
        title: "Erro ao criar ficha",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setCreatingChar(false);
    }
  };

  const openBulkXpModal = () => {
    setSelectedIds(characters.map((c) => c.id));
    setXpAmount(3);
    setXpModalOpen(true);
  };

  const handleGrantBulkXp = async () => {
    if (selectedIds.length === 0 || xpAmount <= 0) return;
    setGrantingXp(true);
    try {
      const count = await grantBulkXp(campaign.id, selectedIds, xpAmount);
      pushToast({
        title: `+${xpAmount} XP concedido!`,
        description: `Aplicado em ${count} ficha(s) em tempo real.`,
        variant: "xp",
      });
      setXpModalOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao conceder XP",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setGrantingXp(false);
    }
  };

  if (member.role !== "storyteller") return null;

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-4 sm:px-6 sm:py-6">
      {/* Header + Quick Storyteller Actions */}
      <div className="space-y-4 rounded-2xl border border-[#2a2a2e] bg-[#161618]/95 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Escudo do Mestre · {sysMeta.shortName}
            </span>
            <h1 className="font-display text-2xl font-bold text-zinc-100">
              Controle Rápido da Mesa
            </h1>
            <p className="text-xs text-zinc-400">
              Gerencie fichas, anotações secretas, NPCs e sessões em tempo real.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCreateCharOpen(true)}
              className="btn-accent inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
            >
              <UserPlus className="h-4 w-4" />
              Nova Ficha
            </button>
            <Link
              href={`/c/${campaign.id}/npcs`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500"
            >
              <Users className="h-4 w-4" />
              NPCs
            </Link>
            <Link
              href={`/c/${campaign.id}/diary`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500"
            >
              <BookOpen className="h-4 w-4" />
              Diário
            </Link>
            <button
              type="button"
              disabled={characters.length === 0}
              onClick={openBulkXpModal}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-amber-600/90 px-3.5 py-2 text-xs font-bold text-zinc-950 shadow-lg transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              Dar XP
            </button>
          </div>
        </div>

        {/* Participantes da Mesa Strip + Scratchpad Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2a2a2e] pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-zinc-500">Participantes ({members.length}):</span>
            {members.map((m) => (
              <span
                key={m.uid}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px]",
                  m.role === "storyteller"
                    ? "border-amber-700/50 bg-amber-950/40 text-amber-200"
                    : "border-[#2a2a2e] bg-[#0d0d0d] text-zinc-300"
                )}
              >
                {m.role === "storyteller" ? <Crown className="h-3 w-3 text-amber-400" /> : null}
                {m.displayName}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShieldNotesOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-800/50 bg-violet-950/40 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-900/50"
          >
            <Lock className="h-3.5 w-3.5" />
            Notas do Escudo do Mestre
            {shieldNotesOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {shieldNotesOpen ? (
          <div className="pt-1">
            <SecretNotesPanel
              campaignId={campaign.id}
              entityType="campaign"
              entityId="shield"
              entityTitle="Rascunho da Sessão"
            />
          </div>
        ) : null}
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-[#2a2a2e] bg-[#161618]"
            />
          ))}
        </div>
      ) : characters.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2a2a2e] bg-[#161618]/60 p-8 text-center">
          <p className="font-display text-lg text-zinc-200">
            Nenhum personagem criado nesta {sysMeta.campaignNoun.toLowerCase()} ainda
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Compartilhe o código{" "}
            <strong className="font-mono-num text-zinc-100">{campaign.inviteCode}</strong>{" "}
            com sua mesa ou clique em{" "}
            <button
              type="button"
              onClick={() => setCreateCharOpen(true)}
              className="font-semibold text-zinc-100 underline"
            >
              Nova Ficha
            </button>{" "}
            para criar um personagem ou ficha de teste agora mesmo.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {characters.map((char) => {
            const charSystem = char.system ?? campaignSystem;
            const mode = getMode(char.id);
            const healthLeft = Math.max(
              0,
              char.healthMax - char.healthSuperficial - char.healthAggravated
            );
            const wpLeft = Math.max(
              0,
              char.willpowerMax - char.willpowerSuperficial - char.willpowerAggravated
            );
            const impaired =
              charSystem === "vtm_v5" &&
              (isTrackerImpaired(
                char.healthSuperficial,
                char.healthAggravated,
                char.healthMax
              ) ||
                isTrackerImpaired(
                  char.willpowerSuperficial,
                  char.willpowerAggravated,
                  char.willpowerMax
                ));

            const ordem =
              charSystem === "ordem_paranormal" ? normalizeOrdemData(char.systemData) : null;
            const generic =
              charSystem === "generic" ? normalizeGenericData(char.systemData) : null;

            return (
              <article
                key={char.id}
                className={cn(
                  "flex flex-col justify-between gap-4 rounded-2xl border bg-[#161618] p-4 shadow-xl",
                  charSystem === "vtm_v5" && char.hunger >= 5
                    ? "animate-hunger-pulse border-red-600"
                    : "border-[#2a2a2e]"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {char.avatarUrl ? (
                      <img
                        src={char.avatarUrl}
                        alt={char.name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-[#2a2a2e] object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 font-display text-lg font-bold text-zinc-200">
                        {char.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h2 className="font-display truncate text-base font-bold text-zinc-100">
                        {char.name}
                      </h2>
                      <p className="truncate text-xs text-zinc-400">
                        {charSystem === "vtm_v5"
                          ? `${char.clan} · ${char.playerName || "Sem jogador"}`
                          : charSystem === "ordem_paranormal" && ordem
                            ? `${ordem.classe} · NEX ${ordem.nex}% · ${char.playerName}`
                            : `${generic?.archetype || "Livre"} · ${char.playerName}`}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {charSystem === "vtm_v5" && char.hunger >= 5 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-950 px-2 py-0.5 text-[10px] font-semibold text-red-200">
                            <Flame className="h-2.5 w-2.5 text-red-400" />
                            Fome 5
                          </span>
                        ) : null}
                        {impaired ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-950/80 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                            <AlertOctagon className="h-2.5 w-2.5" />
                            Debilitado
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSecretTarget(char)}
                      title="Segredos do Mestre"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-violet-800/50 bg-violet-950/50 text-violet-300 hover:bg-violet-900/70"
                    >
                      <Lock className="h-4 w-4" />
                    </button>
                    <Link
                      href={`/c/${campaign.id}/characters/${char.id}`}
                      title="Abrir ficha completa"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2a2a2e] bg-zinc-900 text-zinc-300 hover:border-zinc-500 hover:text-white"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                {charSystem === "vtm_v5" ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2.5">
                      <div>
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-red-400">
                          <Droplet className="h-3.5 w-3.5" /> Fome
                        </p>
                        <p className="font-mono-num text-sm font-bold text-zinc-100">
                          {char.hunger} <span className="text-xs text-zinc-500">/ 5</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAdjustV5(char.id, "hunger", -1)}
                          disabled={char.hunger <= 0}
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2a2a2e] bg-zinc-900 text-zinc-200 active:scale-95 disabled:opacity-35"
                        >
                          <Minus className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustV5(char.id, "hunger", 1)}
                          disabled={char.hunger >= 5}
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-700/70 bg-[#8a0303] text-white active:scale-95 disabled:opacity-35"
                        >
                          <Plus className="h-5 w-5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
                          <Heart className="h-3.5 w-3.5 text-red-400" />
                          Vitalidade{" "}
                          <span className="font-mono-num text-zinc-400">
                            ({healthLeft}/{char.healthMax})
                          </span>
                        </p>
                        <div className="flex rounded-lg border border-[#2a2a2e] bg-[#161618] p-0.5 text-[10px] font-semibold">
                          <button
                            type="button"
                            onClick={() => setCharMode(char.id, "health", "superficial")}
                            className={cn(
                              "rounded-md px-2 py-1",
                              mode.health === "superficial"
                                ? "bg-amber-950 text-amber-200"
                                : "text-zinc-500"
                            )}
                          >
                            Sup /
                          </button>
                          <button
                            type="button"
                            onClick={() => setCharMode(char.id, "health", "aggravated")}
                            className={cn(
                              "rounded-md px-2 py-1",
                              mode.health === "aggravated"
                                ? "bg-[#8a0303] text-white"
                                : "text-zinc-500"
                            )}
                          >
                            Agr X
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleAdjustV5(
                              char.id,
                              mode.health === "superficial"
                                ? "health_superficial"
                                : "health_aggravated",
                              1
                            )
                          }
                          className="flex h-11 min-w-11 items-center justify-center gap-1 rounded-xl border border-red-800/60 bg-red-950/60 px-3 text-xs font-bold text-red-200"
                        >
                          <Minus className="h-4 w-4" /> Dano
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleAdjustV5(
                              char.id,
                              mode.health === "superficial"
                                ? "health_superficial"
                                : "health_aggravated",
                              -1
                            )
                          }
                          className="flex h-11 min-w-11 items-center justify-center gap-1 rounded-xl border border-[#2a2a2e] bg-zinc-900 px-3 text-xs font-bold text-emerald-300"
                        >
                          <Plus className="h-4 w-4" /> Curar
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
                          <Shield className="h-3.5 w-3.5 text-violet-400" />
                          Força de Vontade{" "}
                          <span className="font-mono-num text-zinc-400">
                            ({wpLeft}/{char.willpowerMax})
                          </span>
                        </p>
                        <div className="flex rounded-lg border border-[#2a2a2e] bg-[#161618] p-0.5 text-[10px] font-semibold">
                          <button
                            type="button"
                            onClick={() => setCharMode(char.id, "willpower", "superficial")}
                            className={cn(
                              "rounded-md px-2 py-1",
                              mode.willpower === "superficial"
                                ? "bg-amber-950 text-amber-200"
                                : "text-zinc-500"
                            )}
                          >
                            Sup /
                          </button>
                          <button
                            type="button"
                            onClick={() => setCharMode(char.id, "willpower", "aggravated")}
                            className={cn(
                              "rounded-md px-2 py-1",
                              mode.willpower === "aggravated"
                                ? "bg-violet-900 text-white"
                                : "text-zinc-500"
                            )}
                          >
                            Agr X
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleAdjustV5(
                              char.id,
                              mode.willpower === "superficial"
                                ? "willpower_superficial"
                                : "willpower_aggravated",
                              1
                            )
                          }
                          className="flex h-11 min-w-11 items-center justify-center gap-1 rounded-xl border border-violet-800/60 bg-violet-950/60 px-3 text-xs font-bold text-violet-200"
                        >
                          <Minus className="h-4 w-4" /> Gastar
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleAdjustV5(
                              char.id,
                              mode.willpower === "superficial"
                                ? "willpower_superficial"
                                : "willpower_aggravated",
                              -1
                            )
                          }
                          className="flex h-11 min-w-11 items-center justify-center gap-1 rounded-xl border border-[#2a2a2e] bg-zinc-900 px-3 text-xs font-bold text-emerald-300"
                        >
                          <Plus className="h-4 w-4" /> Recup.
                        </button>
                      </div>
                    </div>
                  </div>
                ) : charSystem === "ordem_paranormal" && ordem ? (
                  <div className="space-y-2.5">
                    <CompactResourceRow
                      label="PV"
                      icon={<Heart className="h-3.5 w-3.5 text-red-400" />}
                      current={ordem.pvCurrent}
                      max={ordem.pvMax}
                      onDelta={(d) => void handleAdjustOrdem(char.id, "pv", d)}
                    />
                    <CompactResourceRow
                      label="Sanidade"
                      icon={<Brain className="h-3.5 w-3.5 text-cyan-400" />}
                      current={ordem.sanCurrent}
                      max={ordem.sanMax}
                      onDelta={(d) => void handleAdjustOrdem(char.id, "san", d)}
                    />
                    <CompactResourceRow
                      label="PE"
                      icon={<Zap className="h-3.5 w-3.5 text-amber-400" />}
                      current={ordem.peCurrent}
                      max={ordem.peMax}
                      onDelta={(d) => void handleAdjustOrdem(char.id, "pe", d)}
                    />
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {(generic?.resources ?? []).map((res) => (
                      <CompactResourceRow
                        key={res.id}
                        label={res.label}
                        icon={<Sparkles className="h-3.5 w-3.5 text-zinc-400" />}
                        current={res.current}
                        max={res.max}
                        onDelta={(d) => void handleAdjustGeneric(char.id, res.id, d)}
                      />
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2.5">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" /> XP
                    </p>
                    <p className="font-mono-num text-sm font-bold text-zinc-100">
                      {char.xpCurrent}{" "}
                      <span className="text-xs font-normal text-zinc-500">
                        (Total {char.xpTotal})
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAdjustV5(char.id, "xp", -1)}
                      disabled={char.xpCurrent <= 0}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2a2a2e] bg-zinc-900 text-zinc-200 active:scale-95 disabled:opacity-35"
                    >
                      <Minus className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustV5(char.id, "xp", 1)}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-600/60 bg-amber-950/60 text-amber-200 active:scale-95"
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quick Create Character Modal */}
      <Modal
        open={createCharOpen}
        onClose={() => setCreateCharOpen(false)}
        title={`Nova Ficha (${sysMeta.shortName})`}
        subtitle="Crie uma ficha diretamente do Escudo do Mestre."
      >
        <form onSubmit={handleCreateQuickChar} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Nome do Personagem</label>
              <input
                type="text"
                required
                value={newCharName}
                onChange={(e) => setNewCharName(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Jogador</label>
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder={member.displayName}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
          </div>

          {campaignSystem === "vtm_v5" ? (
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Clã</label>
              <select
                value={newClan}
                onChange={(e) => setNewClan(e.target.value)}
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

          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-300">Conceito</label>
            <input
              type="text"
              value={newConcept}
              onChange={(e) => setNewConcept(e.target.value)}
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateCharOpen(false)}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-sm text-zinc-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={creatingChar || !newCharName.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {creatingChar ? "Criando..." : "Criar Ficha"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Bulk XP Modal */}
      <Modal
        open={xpModalOpen}
        onClose={() => setXpModalOpen(false)}
        title="Fim de Sessão: Dar XP"
        subtitle="Distribua experiência em massa para os personagens selecionados."
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-300">Quantidade de XP</label>
            <div className="flex flex-wrap items-center gap-2">
              {[1, 2, 3, 5].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setXpAmount(preset)}
                  className={cn(
                    "font-mono-num h-10 rounded-xl border px-4 text-sm font-bold transition",
                    xpAmount === preset
                      ? "border-amber-400 bg-amber-500/20 text-amber-200"
                      : "border-[#2a2a2e] bg-[#0d0d0d] text-zinc-400 hover:text-zinc-100"
                  )}
                >
                  +{preset} XP
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={50}
                value={xpAmount}
                onChange={(e) => setXpAmount(Math.max(1, Number(e.target.value) || 1))}
                className="font-mono-num h-10 w-20 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 text-center text-sm font-bold text-amber-300"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-300">
                Personagens ({selectedIds.length}/{characters.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setSelectedIds(
                    selectedIds.length === characters.length
                      ? []
                      : characters.map((c) => c.id)
                  )
                }
                className="text-xs text-zinc-300 underline"
              >
                {selectedIds.length === characters.length
                  ? "Desmarcar todos"
                  : "Selecionar todos"}
              </button>
            </div>
            <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2">
              {characters.map((c) => {
                const checked = selectedIds.includes(c.id);
                return (
                  <label
                    key={c.id}
                    className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 hover:bg-zinc-900"
                  >
                    <span className="flex items-center gap-2.5 text-sm text-zinc-100">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked
                              ? [...prev, c.id]
                              : prev.filter((id) => id !== c.id)
                          )
                        }
                        className="h-4 w-4"
                      />
                      {c.name}
                    </span>
                    <span className="font-mono-num text-xs text-zinc-500">
                      {c.xpCurrent} XP atual
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setXpModalOpen(false)}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={grantingXp || selectedIds.length === 0}
              onClick={handleGrantBulkXp}
              className="rounded-xl bg-amber-500 px-5 py-2 text-sm font-bold text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
            >
              {grantingXp
                ? "Aplicando..."
                : `Conceder +${xpAmount} XP (${selectedIds.length})`}
            </button>
          </div>
        </div>
      </Modal>

      {/* Quick Secret Modal */}
      <Modal
        open={Boolean(secretTarget)}
        onClose={() => setSecretTarget(null)}
        title="Segredos do Mestre"
        subtitle="Notas exclusivas de Admin sobre este personagem."
        maxWidthClass="max-w-xl"
      >
        {secretTarget ? (
          <SecretNotesPanel
            campaignId={campaign.id}
            entityType="character"
            entityId={secretTarget.id}
            entityTitle={secretTarget.name}
          />
        ) : null}
      </Modal>
    </div>
  );
}

function CompactResourceRow({
  label,
  icon,
  current,
  max,
  onDelta,
}: {
  label: string;
  icon: React.ReactNode;
  current: number;
  max: number;
  onDelta: (d: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2.5">
      <div>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
          {icon}
          {label}
        </p>
        <p className="font-mono-num text-sm font-bold text-zinc-100">
          {current} <span className="text-xs font-normal text-zinc-500">/ {max}</span>
        </p>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onDelta(-1)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2a2a2e] bg-zinc-900 text-zinc-200 active:scale-95"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelta(1)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2a2a2e] bg-zinc-900 text-emerald-300 active:scale-95"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
