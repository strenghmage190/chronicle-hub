"use client";

import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  Eye,
  Images,
  KeyRound,
  Lock,
  Shield,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { EnemyForgeWizard, type ForgeSeed } from "@/components/wiki/studio/EnemyForgeWizard";
import { BeyondersMissions } from "./BeyondersMissions";
import { InitiativeTracker } from "@/components/live/InitiativeTracker";
import { SystemRulesShield } from "@/components/storyteller/SystemRulesShield";
import {
  AssimilacaoMiniSheet,
  GenericMiniSheet,
  OrdemMiniSheet,
  V20MiniSheet,
  V5MiniSheet,
} from "@/components/storyteller/mini-sheets";
import { useAuth } from "@/components/providers/AuthProvider";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import { Modal } from "@/components/ui/Modal";
import { CampaignHero } from "@/components/rpg";
import { useToast } from "@/components/ui/ToastProvider";

const CharacterCreationWizard = dynamic(
  () =>
    import("@/components/character/CharacterCreationWizard").then(
      (m) => m.CharacterCreationWizard
    ),
  { ssr: false }
);
import { formatFirebaseError } from "@/lib/firebase/auth";
import { attachTabHideFlush } from "@/lib/firebase/optimisticWrite";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import { publishSpotlight } from "@/lib/firebase/live";
import {
  adjustAssimilacaoInSession,
  adjustAssimilacaoPressureInSession,
  adjustCharacterTracker,
  adjustGenericResource,
  adjustOrdemResource,
  adjustV20HealthDelta,
  adjustV20Resource,
  createCharacter,
  cycleV20Health,
  grantBulkXp,
  subscribeCampaignCharacters,
} from "@/lib/firebase/characters";
import {
  applyAssimilacaoMutationPressure,
  applyAssimilacaoResourceDelta,
  normalizeAssimilacaoData,
  type AssimilacaoResourceField,
} from "@/lib/systems/assimilacao";
import {
  applyV20HealthDelta,
  applyV20ResourceDelta,
  cycleV20HealthBox,
  normalizeV20Data,
  type V20HealthDamage,
  type V20ResourceField,
} from "@/lib/systems/v20";
import {
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import {
  applyGenericResourceDelta,
  normalizeGenericData,
} from "@/lib/systems/generic";
import {
  applyOrdemResourceDelta,
  normalizeOrdemData,
  type OrdemResourceField,
} from "@/lib/systems/ordem";
import { cn } from "@/lib/utils";
import { applyCharacterTrackerField } from "@/lib/v5/rules";
import type {
  CampaignLocation,
  CampaignMember,
  CharacterData,
  NpcComposite,
  TrackerField,
} from "@/lib/v5/types";

const BeyondersEncounter = dynamic(() => import("./BeyondersEncounter"));
const BeyondersCombatCard = dynamic(() => import("./BeyondersCombatCard"));

export function SessionDashboard() {
  const { campaign, member, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const campaignSystem = campaign.system ?? "vtm_v5";
  const sysMeta = getSystemMeta(campaignSystem);

  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [members, setMembers] = useState<CampaignMember[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [shieldNotesOpen, setShieldNotesOpen] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const [damageMode, setDamageMode] = useState<
    Record<
      string,
      { health: "superficial" | "aggravated"; willpower: "superficial" | "aggravated" }
    >
  >({});
  const [v20HealthKind, setV20HealthKind] = useState<
    Record<string, Exclude<V20HealthDamage, "none">>
  >({});

  // Bulk XP Modal
  const [xpModalOpen, setXpModalOpen] = useState(false);
  const [sceneSpotlightOpen, setSceneSpotlightOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [xpAmount, setXpAmount] = useState(3);
  const [grantingXp, setGrantingXp] = useState(false);

  // Quick Create Character Modal
  const [forgeOpen, setForgeOpen] = useState<boolean | ForgeSeed>(false);
  const [combatOpen, setCombatOpen] = useState(false);
  const [selectedEnemy, setSelectedEnemy] = useState("");
  const [createCharOpen, setCreateCharOpen] = useState(false);
  const [newCharName, setNewCharName] = useState("");
  const [newPlayerName, setNewPlayerName] = useState("");
  const [newConcept, setNewConcept] = useState("");
  const [creatingChar, setCreatingChar] = useState(false);

  // Quick Secret Modal
  const [secretTarget, setSecretTarget] = useState<CharacterData | null>(null);

  // Whisper / Spotlight 1-to-1 Modal
  const [whisperOpen, setWhisperOpen] = useState(false);
  const [whisperTargetUid, setWhisperTargetUid] = useState<string>("");
  const [whisperTitle, setWhisperTitle] = useState("");
  const [whisperBody, setWhisperBody] = useState("");
  const [whisperImageUrl, setWhisperImageUrl] = useState("");
  const [sendingWhisper, setSendingWhisper] = useState(false);

  // Optimistic +/- controls: render immediately, persist via atomic Firestore transaction.
  const charactersRef = useRef<CharacterData[]>([]);
  const serverSnapshotRef = useRef<Map<string, CharacterData>>(new Map());
  const inFlightCountRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    if (!isStoryteller) {
      router.replace(`/c/${campaign.id}/characters`);
    }
  }, [isStoryteller, campaign.id, router]);

  useEffect(() => {
    setLoading(true);
    const unsubChars = subscribeCampaignCharacters(
      campaign.id,
      (list) => {
        const nextList = list.map((char) => {
          serverSnapshotRef.current.set(char.id, char);
          const inFlight = inFlightCountRef.current.get(char.id) ?? 0;
          if (inFlight > 0) {
            const local = charactersRef.current.find((c) => c.id === char.id);
            return local ?? char;
          }
          return char;
        });
        charactersRef.current = nextList;
        setCharacters(nextList);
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
    const unsubNpcs = subscribeCampaignNpcs(campaign.id, true, setNpcs, () => {});
    const unsubLocs = subscribeCampaignLocations(campaign.id, true, setLocations, () => {});
    return () => {
      unsubChars();
      unsubMembers();
      unsubNpcs();
      unsubLocs();
    };
  }, [campaign.id, pushToast]);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(campaign.inviteCode);
      setCopiedInvite(true);
      pushToast({
        title: "Código copiado!",
        description: `Compartilhe "${campaign.inviteCode}" com os jogadores.`,
        variant: "success",
      });
      setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      pushToast({ title: `Código: ${campaign.inviteCode}`, variant: "info" });
    }
  };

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

  const applyOptimisticAndCommit = (
    charId: string,
    optimisticPatch: Partial<CharacterData>,
    commitFn: () => Promise<void>
  ) => {
    inFlightCountRef.current.set(charId, (inFlightCountRef.current.get(charId) ?? 0) + 1);
    charactersRef.current = charactersRef.current.map((char) =>
      char.id === charId ? { ...char, ...optimisticPatch } : char
    );
    setCharacters(charactersRef.current);

    void commitFn()
      .catch((err) => {
        const base = serverSnapshotRef.current.get(charId);
        if (base) {
          charactersRef.current = charactersRef.current.map((char) =>
            char.id === charId ? base : char
          );
          setCharacters(charactersRef.current);
        }
        pushToast({
          title: "Falha ao atualizar status",
          description: formatFirebaseError(err),
          variant: "error",
        });
      })
      .finally(() => {
        const remaining = Math.max(0, (inFlightCountRef.current.get(charId) ?? 1) - 1);
        if (remaining === 0) {
          inFlightCountRef.current.delete(charId);
        } else {
          inFlightCountRef.current.set(charId, remaining);
        }
      });
  };

  const getOptimisticCharacter = (charId: string) =>
    charactersRef.current.find((char) => char.id === charId);

  const handleAdjustV5 = (charId: string, field: TrackerField, delta: number) => {
    const char = getOptimisticCharacter(charId);
    if (!char) return;
    applyOptimisticAndCommit(charId, applyCharacterTrackerField(char, field, delta), () =>
      adjustCharacterTracker(campaign.id, charId, field, delta)
    );
  };

  const handleAdjustOrdem = (
    charId: string,
    field: OrdemResourceField,
    delta: number
  ) => {
    const char = getOptimisticCharacter(charId);
    if (!char) return;
    const next = applyOrdemResourceDelta(normalizeOrdemData(char.systemData), field, delta);
    applyOptimisticAndCommit(
      charId,
      { systemData: next as unknown as Record<string, unknown> },
      () => adjustOrdemResource(campaign.id, charId, field, delta)
    );
  };

  const handleAdjustGeneric = (charId: string, resourceId: string, delta: number) => {
    const char = getOptimisticCharacter(charId);
    if (!char) return;
    const next = applyGenericResourceDelta(normalizeGenericData(char.systemData), resourceId, delta);
    applyOptimisticAndCommit(
      charId,
      { systemData: next as unknown as Record<string, unknown> },
      () => adjustGenericResource(campaign.id, charId, resourceId, delta)
    );
  };

  const handleAdjustV20 = (charId: string, field: V20ResourceField, delta: number) => {
    const char = getOptimisticCharacter(charId);
    if (!char) return;
    const next = applyV20ResourceDelta(
      normalizeV20Data(char.systemData, char.generation),
      field,
      delta
    );
    applyOptimisticAndCommit(
      charId,
      { systemData: next as unknown as Record<string, unknown> },
      () => adjustV20Resource(campaign.id, charId, field, delta)
    );
  };

  const handleAdjustV20Health = (
    charId: string,
    kind: Exclude<V20HealthDamage, "none">,
    delta: 1 | -1
  ) => {
    const char = getOptimisticCharacter(charId);
    if (!char) return;
    const next = applyV20HealthDelta(
      normalizeV20Data(char.systemData, char.generation),
      kind,
      delta
    );
    applyOptimisticAndCommit(
      charId,
      { systemData: next as unknown as Record<string, unknown> },
      () => adjustV20HealthDelta(campaign.id, charId, kind, delta)
    );
  };

  const handleCycleV20Health = (charId: string, boxIndex: number) => {
    const char = getOptimisticCharacter(charId);
    if (!char) return;
    const v20Data = normalizeV20Data(char.systemData, char.generation);
    const nextBoxes = cycleV20HealthBox(v20Data.healthBoxes, boxIndex);
    applyOptimisticAndCommit(
      charId,
      { systemData: { ...v20Data, healthBoxes: nextBoxes } as unknown as Record<string, unknown> },
      () => cycleV20Health(campaign.id, charId, boxIndex)
    );
  };

  const handleAdjustAssimilacao = (
    charId: string,
    field: AssimilacaoResourceField,
    delta: number
  ) => {
    const char = getOptimisticCharacter(charId);
    if (!char) return;
    const next = applyAssimilacaoResourceDelta(
      normalizeAssimilacaoData(char.systemData),
      field,
      delta
    );
    applyOptimisticAndCommit(
      charId,
      { systemData: next as unknown as Record<string, unknown> },
      () => adjustAssimilacaoInSession(campaign.id, charId, field, delta)
    );
  };

  const handleAdjustAssimilacaoPressure = (
    charId: string,
    mutationId: string,
    delta: number
  ) => {
    const char = getOptimisticCharacter(charId);
    if (!char) return;
    const next = applyAssimilacaoMutationPressure(
      normalizeAssimilacaoData(char.systemData),
      mutationId,
      delta
    );
    applyOptimisticAndCommit(
      charId,
      { systemData: next as unknown as Record<string, unknown> },
      () => adjustAssimilacaoPressureInSession(campaign.id, charId, mutationId, delta)
    );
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
        clan: "Agente",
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

  const openWhisperModal = (targetUid = "") => {
    setWhisperTargetUid(targetUid);
    setWhisperTitle("");
    setWhisperBody("");
    setWhisperImageUrl("");
    setWhisperOpen(true);
  };

  const handleSendWhisper = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !whisperTitle.trim()) return;
    setSendingWhisper(true);
    try {
      const targetMember = members.find((m) => m.uid === whisperTargetUid);
      await publishSpotlight(campaign.id, {
        kind: "custom",
        title: whisperTitle.trim(),
        subtitle: whisperTargetUid ? "Sussurro Privado" : "Visão / Destaque",
        body: whisperBody.trim(),
        imageUrl: whisperImageUrl.trim() || null,
        targetUid: whisperTargetUid || null,
        targetName: targetMember?.displayName || null,
        triggeredBy: user.uid,
      });
      pushToast({
        title: whisperTargetUid
          ? `Sussurro enviado para ${targetMember?.displayName || "jogador"}`
          : "Projeção enviada para a mesa",
        variant: "success",
      });
      setWhisperOpen(false);
    } catch (err) {
      pushToast({
        title: "Falha ao enviar sussurro",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSendingWhisper(false);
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

  if (!isStoryteller) return null;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      <CampaignHero
        title="Escudo do Mestre"
        icon={<Crown className="h-7 w-7" strokeWidth={1.5} />}
        epigraph={`Centro de comando ao vivo para ${sysMeta.shortName}: ajuste recursos, distribua XP e gerencie anotações secretas.`}
        stats={[
          {
            value: members.length,
            label: members.length === 1 ? "Participante" : "Participantes",
          },
          {
            value: characters.length,
            label: characters.length === 1 ? "Ficha" : "Fichas",
          },
          {
            value: npcs.length,
            label: npcs.length === 1 ? "NPC" : "NPCs",
          },
          {
            value: locations.length,
            label: locations.length === 1 ? "Local" : "Locais",
          },
        ]}
        actions={
          <>
            <button type="button" className="btn-ghost-glass rounded-xl px-4 py-2 text-sm" onClick={()=>setForgeOpen(true)}>Nova ameaça / Inimigo</button>
            <button
              type="button"
              onClick={() => campaignSystem === "beyonders" ? router.push(`/c/${campaign.id}/characters/new`) : setCreateCharOpen(true)}
              className="btn-accent inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold"
            >
              <UserPlus className="h-4 w-4" strokeWidth={1.75} />
              Nova Ficha
            </button>
            <button
              type="button"
              disabled={characters.length === 0}
              onClick={openBulkXpModal}
              className="btn-ghost-glass inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium text-amber-200 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" strokeWidth={1.75} />
              Dar XP
            </button>
            <Link
              href={`/c/${campaign.id}/npcs`}
              className="btn-ghost-glass inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium"
            >
              <Users className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
              NPCs
            </Link>
            <Link
              href={`/c/${campaign.id}/diary`}
              className="btn-ghost-glass inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium"
            >
              <BookOpen className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
              Diário
            </Link>
          </>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[var(--text-muted)]">Na mesa:</span>
            {members.map((m) => (
              <span
                key={m.uid}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px]",
                  m.role === "storyteller"
                    ? "border-amber-500/35 bg-amber-950/45 text-amber-200"
                    : "border-white/[0.08] bg-black/35 text-[var(--text-secondary)]"
                )}
              >
                {m.role === "storyteller" ? (
                  <Crown className="h-3 w-3 text-amber-400" strokeWidth={1.75} />
                ) : null}
                {m.displayName}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openWhisperModal("")}
              className="btn-ghost-glass inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-cyan-200"
            >
              <Eye className="h-3.5 w-3.5 text-cyan-400" strokeWidth={1.75} />
              Sussurro / Projetar
            </button>
            {campaignSystem === "assimilacao" ? (
              <button
                type="button"
                onClick={() => setSceneSpotlightOpen(true)}
                className="btn-ghost-glass inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-emerald-200"
              >
                <Images className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.75} />
                Projetar Cenário (Spotlight)
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setShieldNotesOpen((v) => !v)}
              className="btn-ghost-glass inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-violet-200"
            >
              <Lock className="h-3.5 w-3.5 text-violet-400" strokeWidth={1.75} />
              Notas do Escudo
              {shieldNotesOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {shieldNotesOpen ? (
          <div className="mt-4">
            <SecretNotesPanel
              campaignId={campaign.id}
              entityType="campaign"
              entityId="shield"
              entityTitle="Rascunho da Sessão"
            />
          </div>
        ) : null}
      </CampaignHero>

      {campaignSystem === "beyonders" && <nav aria-label="Painéis do mestre" className="flex gap-2">
        <button className="btn-ghost-glass rounded-xl px-4 py-2 aria-pressed:bg-[var(--accent-soft)]" aria-pressed={!combatOpen} onClick={() => setCombatOpen(false)}>Sessão</button>
        <button className="btn-ghost-glass rounded-xl px-4 py-2 aria-pressed:bg-[var(--accent-soft)]" aria-pressed={combatOpen} onClick={() => setCombatOpen(true)}>Combate</button>
      </nav>}
      {combatOpen && campaignSystem === "beyonders" && <BeyondersEncounter campaignId={campaign.id} npcs={npcs}
        selected={selectedEnemy} select={setSelectedEnemy} create={seed => setForgeOpen(seed ?? true)} />}
      {forgeOpen && <EnemyForgeWizard seed={typeof forgeOpen === "object" ? forgeOpen : undefined} campaign={campaign.id} system={campaignSystem} onClose={()=>setForgeOpen(false)} onSaved={id => { setForgeOpen(false); if (campaignSystem === "beyonders") { setSelectedEnemy(id); setCombatOpen(true); } }}/>}
      {!combatOpen && campaignSystem === "beyonders" && <BeyondersMissions key={campaign.id} campaignId={campaign.id} />}
      {(!combatOpen || campaignSystem !== "beyonders") && <SystemRulesShield campaignId={campaign.id} system={campaignSystem} />}

      <InitiativeTracker
        campaignId={campaign.id}
        isStoryteller={isStoryteller}
        system={campaignSystem}
        characters={characters}
        npcs={npcs}
      />

      {/* Cards Grid or Polished Welcome Empty State */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="surface-glass h-72 animate-pulse rounded-2xl"
            />
          ))}
        </div>
      ) : characters.length === 0 ? (
        <div className="surface-glass relative overflow-hidden rounded-2xl p-8 text-center sm:p-10">
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 60% 60% at 50% 0%, var(--accent-soft), transparent 75%)",
            }}
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-lg space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.1] bg-[var(--accent-soft)]">
              <Shield className="h-7 w-7 text-[var(--accent-muted)]" strokeWidth={1.75} />
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Sua mesa está pronta para começar
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Convide os jogadores enviando o código abaixo ou crie uma primeira ficha agora para acompanhar status e recursos em tempo real.
              </p>
            </div>

            {/* 1-Click Copyable Invite Code Block */}
            <div className="mx-auto flex max-w-sm items-center justify-between gap-3 rounded-xl border border-white/[0.1] bg-black/50 px-4 py-3 backdrop-blur-md">
              <div className="flex items-center gap-2.5 text-left">
                <KeyRound className="h-4 w-4 shrink-0 text-[var(--accent-muted)]" strokeWidth={1.75} />
                <div>
                  <p className="text-[11px] text-[var(--text-muted)]">Código de convite</p>
                  <p className="font-mono-num text-sm font-semibold tracking-wider text-[var(--text-primary)]">
                    {campaign.inviteCode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="btn-ghost-glass inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
              >
                {copiedInvite ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copiar
                  </>
                )}
              </button>
            </div>

            <div>
              <button
                type="button"
                onClick={() => campaignSystem === "beyonders" ? router.push(`/c/${campaign.id}/characters/new`) : setCreateCharOpen(true)}
                className="btn-accent inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold"
              >
                <UserPlus className="h-4 w-4" />
                Criar primeira ficha
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {characters.map((char) => {
            const charSystem = char.system ?? campaignSystem;
            const onWhisper = () => openWhisperModal(char.userId);
            const onSecret = () => setSecretTarget(char);
            const onAdjustXp = (d: number) => handleAdjustV5(char.id, "xp", d);

            if (charSystem === "beyonders") {
              return <BeyondersCombatCard key={campaign.id + char.id} campaignId={campaign.id} characterId={char.id} name={char.name} canRead={member.uid === campaign.storytellerId || member.uid === char.userId} onWhisper={onWhisper} onSecret={onSecret} />;
            }

            if (charSystem === "vtm_v5") {
              return (
                <V5MiniSheet
                  key={char.id}
                  char={char}
                  campaignId={campaign.id}
                  damageMode={getMode(char.id)}
                  onSetMode={(tracker, kind) => setCharMode(char.id, tracker, kind)}
                  onAdjustV5={(field, delta) => handleAdjustV5(char.id, field, delta)}
                  onWhisper={onWhisper}
                  onSecret={onSecret}
                />
              );
            }

            if (charSystem === "vtm_v20") {
              return (
                <V20MiniSheet
                  key={char.id}
                  char={char}
                  campaignId={campaign.id}
                  v20={normalizeV20Data(char.systemData, char.generation)}
                  healthKind={v20HealthKind[char.id] ?? "bashing"}
                  onSetHealthKind={(kind) =>
                    setV20HealthKind((prev) => ({ ...prev, [char.id]: kind }))
                  }
                  onAdjustV20={(field, delta) => handleAdjustV20(char.id, field, delta)}
                  onAdjustV20Health={(kind, delta) =>
                    handleAdjustV20Health(char.id, kind, delta)
                  }
                  onCycleV20Health={(boxIndex) =>
                    handleCycleV20Health(char.id, boxIndex)
                  }
                  onAdjustXp={onAdjustXp}
                  onWhisper={onWhisper}
                  onSecret={onSecret}
                />
              );
            }

            if (charSystem === "ordem_paranormal") {
              return (
                <OrdemMiniSheet
                  key={char.id}
                  char={char}
                  campaignId={campaign.id}
                  ordem={normalizeOrdemData(char.systemData)}
                  onAdjustOrdem={(field, delta) => handleAdjustOrdem(char.id, field, delta)}
                  onAdjustXp={onAdjustXp}
                  onWhisper={onWhisper}
                  onSecret={onSecret}
                />
              );
            }

            if (charSystem === "assimilacao") {
              return (
                <AssimilacaoMiniSheet
                  key={char.id}
                  char={char}
                  campaignId={campaign.id}
                  assim={normalizeAssimilacaoData(char.systemData)}
                  onAdjustAssimilacao={(field, delta) =>
                    handleAdjustAssimilacao(char.id, field, delta)
                  }
                  onAdjustPressure={(mutationId, delta) =>
                    handleAdjustAssimilacaoPressure(char.id, mutationId, delta)
                  }
                  onAdjustXp={onAdjustXp}
                  onWhisper={onWhisper}
                  onSecret={onSecret}
                />
              );
            }

            return (
              <GenericMiniSheet
                key={char.id}
                char={char}
                campaignId={campaign.id}
                generic={normalizeGenericData(char.systemData)}
                onAdjustGeneric={(resourceId, delta) =>
                  handleAdjustGeneric(char.id, resourceId, delta)
                }
                onAdjustXp={onAdjustXp}
                onWhisper={onWhisper}
                onSecret={onSecret}
              />
            );
          })}
        </div>
      )}

      {/* Character Creation Wizard */}
      {createCharOpen && user ? (
        <CharacterCreationWizard
          open={createCharOpen}
          onClose={() => setCreateCharOpen(false)}
          campaign={campaign}
          userId={user.uid}
          defaultPlayerName={member.displayName}
          isStoryteller={member.role === "storyteller"}
          onCreated={(id) => router.push(`/c/${campaign.id}/characters/${id}`)}
        />
      ) : null}

      {/* Whisper / Spotlight 1-to-1 Modal */}
      {whisperOpen ? (
        <Modal
          open={whisperOpen}
          onClose={() => setWhisperOpen(false)}
          title="Sussurro Privado / Projeção"
          subtitle="Envie uma visão, nota secreta ou imagem para um jogador específico ou para toda a mesa."
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setWhisperOpen(false)}
                className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="whisper-form"
                disabled={sendingWhisper || !whisperTitle.trim()}
                className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {sendingWhisper ? "Enviando..." : "Enviar"}
              </button>
            </div>
          }
        >
          <form id="whisper-form" onSubmit={handleSendWhisper} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Destinatário
              </label>
              <select
                value={whisperTargetUid}
                onChange={(e) => setWhisperTargetUid(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="">Toda a mesa (Projeção pública)</option>
                {members
                  .filter((m) => m.uid !== user?.uid)
                  .map((m) => (
                    <option key={m.uid} value={m.uid}>
                      Sussurro privado: {m.displayName}
                    </option>
                  ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Título *
              </label>
              <input
                type="text"
                required
                value={whisperTitle}
                onChange={(e) => setWhisperTitle(e.target.value)}
                placeholder="Ex: Visão na névoa, Bilhete rasgado..."
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Mensagem / Descrição
              </label>
              <textarea
                rows={4}
                value={whisperBody}
                onChange={(e) => setWhisperBody(e.target.value)}
                placeholder="O que apenas este jogador (ou toda a mesa) percebe agora..."
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                URL da Imagem (opcional)
              </label>
              <input
                type="url"
                value={whisperImageUrl}
                onChange={(e) => setWhisperImageUrl(e.target.value)}
                placeholder="https://..."
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </form>
        </Modal>
      ) : null}

      {/* Bulk XP Modal */}
      {xpModalOpen ? (
        <Modal
          open={xpModalOpen}
          onClose={() => setXpModalOpen(false)}
          title="Fim de Sessão: Dar XP"
          subtitle="Distribua experiência em massa para os personagens selecionados."
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setXpModalOpen(false)}
                className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={grantingXp || selectedIds.length === 0}
                onClick={handleGrantBulkXp}
                className="rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
              >
                {grantingXp
                  ? "Aplicando..."
                  : `Conceder +${xpAmount} XP (${selectedIds.length})`}
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Quantidade de XP
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {[1, 2, 3, 5].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setXpAmount(preset)}
                    className={cn(
                      "font-mono-num h-10 rounded-xl border px-4 text-sm font-semibold transition",
                      xpAmount === preset
                        ? "border-amber-400 bg-amber-500/20 text-amber-200"
                        : "border-white/[0.1] bg-black/45 text-[var(--text-secondary)] hover:text-white"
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
                  className="font-mono-num input-dark h-10 w-20 rounded-xl px-3 text-center text-sm font-bold text-amber-300"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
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
                  className="text-xs text-[var(--accent-muted)] hover:underline"
                >
                  {selectedIds.length === characters.length
                    ? "Desmarcar todos"
                    : "Selecionar todos"}
                </button>
              </div>
              <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-white/[0.08] bg-black/45 p-2">
                {characters.map((c) => {
                  const checked = selectedIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 transition hover:bg-white/[0.05]"
                    >
                      <span className="flex items-center gap-2.5 text-sm text-[var(--text-primary)]">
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
                          className="h-4 w-4 accent-[var(--accent)]"
                        />
                        {c.name}
                      </span>
                      <span className="font-mono-num text-xs text-[var(--text-muted)]">
                        {c.xpCurrent} XP atual
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </Modal>
      ) : null}

      {/* Quick Secret Modal */}
      {secretTarget ? (
        <Modal
          open={Boolean(secretTarget)}
          onClose={() => setSecretTarget(null)}
          title="Segredos do Mestre"
          subtitle="Notas exclusivas do Mestre sobre este personagem."
          maxWidthClass="max-w-xl"
        >
          <SecretNotesPanel
            campaignId={campaign.id}
            entityType="character"
            entityId={secretTarget.id}
            entityTitle={secretTarget.name}
          />
        </Modal>
      ) : null}

      {sceneSpotlightOpen ? (
        <Modal
          open={sceneSpotlightOpen}
          onClose={() => setSceneSpotlightOpen(false)}
          title="Projetar Cenário (Spotlight · Assimilação)"
        >
          <p className="mb-3 text-xs text-[var(--text-secondary)]">
            Selecione uma das 45 artes para exibir em tela cheia para toda a mesa.
          </p>
          <div className="grid max-h-[60vh] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
            {ASSIMILACAO_ART_GALLERY.filter((a) => a.category === "artes").map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={async () => {
                  if (!user) return;
                  try {
                    await publishSpotlight(campaign.id, {
                      kind: "custom",
                      title: `Cenário · ${asset.id}`,
                      subtitle: "Cena em Destaque · Assimilação",
                      body: "",
                      imageUrl: asset.src,
                      targetUid: null,
                      targetName: null,
                      triggeredBy: user.uid,
                    });
                    pushToast({
                      title: "Cenário projetado na mesa!",
                      variant: "success",
                    });
                    setSceneSpotlightOpen(false);
                  } catch (err) {
                    pushToast({
                      title: "Erro ao projetar cenário",
                      description: formatFirebaseError(err),
                      variant: "error",
                    });
                  }
                }}
                title={asset.id}
                className="group relative aspect-video overflow-hidden rounded-xl border border-[var(--border)] bg-black transition hover:border-[var(--accent)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.src}
                  alt={asset.id}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
                <span className="absolute right-1.5 bottom-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-zinc-200">
                  {asset.id}
                </span>
              </button>
            ))}
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
