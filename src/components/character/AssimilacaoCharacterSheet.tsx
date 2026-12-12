"use client";

import { Arsenal } from "@/components/compendium/Arsenal";
import "./assim-sheet.css";

import { applySheetFields, changedSheetFields } from "@/lib/systems/sheetPatch";

import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Backpack,
  BookOpen,
  Check,
  Dices,
  Dna,
  Heart,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Sparkles,
  Sprout,
  Smartphone,
  Star,
  Target,
  Trash2,
  UserRound,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AssimilacaoCompendiumMode } from "@/components/character/AssimilacaoCompendiumDrawer";

const AssimilacaoCompendiumDrawer = dynamic(
  () =>
    import("@/components/character/AssimilacaoCompendiumDrawer").then(
      (m) => m.AssimilacaoCompendiumDrawer
    ),
  { ssr: false }
);
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import {
  mutationByCode,
  type AssimilacaoMutationCatalogEntry,
  type AssimilacaoTraitCatalogEntry,
} from "@/lib/compendium/assimilacao";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import { publishSpotlight } from "@/lib/firebase/live";
import {
  adjustAssimilacaoPressureInSession,
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
  manifestAssimilation,
  setAssimilacaoFavoriteRoll,
  updateAssimilacaoFields,
} from "@/lib/firebase/characters";
import {

  ASSIMILACAO_EQUIPMENT_PACKAGES,
  ASSIMILACAO_FAVORITE_LIMIT,
  ASSIMILACAO_HEALTH_LEVELS,
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_KNOWLEDGES,
  ASSIMILACAO_PRACTICES,
  applyDeterminationLoss,

  clampTugOfWar,
  createEmptyPendingDraws,

  formatMutationDescription,
  getAccumulatedMutationPressures,
  getAcquiredMutationLevels,
  getHealthPerLevel,
  getNaturalRecoveryAmount,
  getTotalHealthMax,
  getTotalPendingDraws,
  normalizeAssimilacaoData,
  sameAssimilacaoRoll,
  type AssimilacaoFavoriteRoll,
  type AssimilacaoInstinctKey,
  type AssimilacaoMutationCategory,
  type AssimilacaoMutationItem,
  type AssimilacaoSheetData,
} from "@/lib/systems/assimilacao";
import { remainingSymbols, type ManifestationAction } from "@/lib/systems/assimilacaoManifestation";
import { MutationMap } from "@/components/rpg/MutationSpecimen";
import { MutationCard } from "@/components/rpg/MutationCard";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { readAptitude, type Aptitude } from "@/components/dice/AssimilacaoPoolSelector";
import { AssimilationLivingVines } from "./AssimilationLivingVines";
import { AssimilationTugOfWarCard } from "./AssimilationTugOfWarCard";
import { AssimilacaoFavoriteRolls, AssimilacaoPocket } from "./AssimilacaoPocket";
import { HealthBands } from "./shared/AssimilationTrackers";
import { SheetCockpitLayout } from "./shared/SheetCockpitLayout";
import { cn } from "@/lib/utils";
import type { CampaignMember, CharacterData } from "@/lib/v5/types";

import { diffAssimilacaoFields, overlayAssimilacaoFields } from "@/lib/systems/assimilacaoPatch";

type AssimTab = "traits" | "propositos" | "mutacoes" | "equipamentos" | "secrets";

export function AssimilacaoCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();
  const router = useRouter();

  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [data, setData] = useState<AssimilacaoSheetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<AssimTab>("traits");
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [organicEffects, setOrganicEffects] = useState(true);
  const [pocketMode, setPocketMode] = useState(false);
  const [savingFavorite, setSavingFavorite] = useState(false);


  // Dice builder selection
  const [selInstinct, setSelInstinct] = useState<AssimilacaoInstinctKey>("percepcao");
  const [aptitude, setAptitude] = useState<Aptitude>("sobrevivencia");

  // Compendium drawer
  const [compendiumOpen, setCompendiumOpen] = useState(false);
  const [compendiumMode, setCompendiumMode] =
    useState<AssimilacaoCompendiumMode>("traits");

  const [pkgMenuOpen, setPkgMenuOpen] = useState(false);
  const [newEquipName, setNewEquipName] = useState("");
  const [newEquipNotes, setNewEquipNotes] = useState("");



  const [mapOpen, setMapOpen] = useState(false);
  const [projectingAppearance, setProjectingAppearance] = useState(false);
  const [manifesting, setManifesting] = useState(false);
  const manifestLock = useRef(false);
  const mutationBaseRef = useRef<AssimilacaoMutationItem[] | null>(null);
  const draftRef = useRef<AssimilacaoSheetData | null>(null);
  const flushRef = useRef<(() => void) | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSystemPatchRef = useRef<Record<string, unknown>>({});
  const pendingMetaRef = useRef<Partial<CharacterData>>({});

  useEffect(() => {
    setLoading(true);
    setSaving(false);
    const unsub = subscribeCharacter(
      campaign.id,
      characterId,
      (doc) => {
        setCharacter(doc);
        if (doc?.assimilationMemorialAt) {
          if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
          pendingSystemPatchRef.current = {};
          pendingMetaRef.current = {};
          mutationBaseRef.current = null;
          flushRef.current = null;
          setSaving(false);
        }
        draftRef.current = doc ? normalizeAssimilacaoData(applySheetFields(doc.systemData ?? {}, pendingSystemPatchRef.current)) : null;
        setData(draftRef.current);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar Infectado",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    return () => {
      unsub();
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      flushRef.current?.();
    };
  }, [campaign.id, characterId, pushToast]);

  const memorial = Boolean(character?.assimilationMemorialAt);
  const canEdit = Boolean(
    !memorial && character && user && (isStoryteller || character.userId === user.uid)
  );

  const persist = useCallback(
    (fields: Record<string, unknown>, meta?: Partial<CharacterData>) => {
      if (!canEdit) return;
      Object.assign(pendingSystemPatchRef.current, fields);
      if (meta) Object.assign(pendingMetaRef.current, meta);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      setSaving(true);
      const flush = async () => {
        flushRef.current = null;
        const systemDataPatch = { ...pendingSystemPatchRef.current };
        const mutationBase = mutationBaseRef.current;
        mutationBaseRef.current = null;
        const metaPatch = { ...pendingMetaRef.current };
        pendingSystemPatchRef.current = {};
        pendingMetaRef.current = {};
        try {
          await updateCharacter(campaign.id, characterId, {
            ...metaPatch,
            ...(mutationBase && { mutationEdits: { before: mutationBase, after: systemDataPatch.mutations as AssimilacaoMutationItem[] } }),
            ...(Object.keys(systemDataPatch).length > 0 ? { systemDataPatch } : {}),
          });
        } catch (err) {
          pushToast({
            title: "Erro ao salvar ficha",
            description: formatFirebaseError(err),
            variant: "error",
          });
        } finally {
          setSaving(false);
        }
      };
      flushRef.current = flush;
      saveTimerRef.current = setTimeout(flush, 320);
    },
    [campaign.id, canEdit, characterId, pushToast]
  );

  const patchData = useCallback(
    (updater: (prev: AssimilacaoSheetData) => AssimilacaoSheetData, meta?: Partial<CharacterData>) => {
      const prev = draftRef.current;
      if (!canEdit || !prev) return;
      const next = updater(prev);
      draftRef.current = next;
      setData(next);
      const fields = changedSheetFields(prev, next);
      if (fields.mutations) mutationBaseRef.current ??= prev.mutations;
      persist(fields, meta);
    },
    [canEdit, persist]
  );

  const handleDelete = async () => {
    if (!character || !canEdit) return;
    if (window.prompt(`Digite o nome da ficha para excluir “${character.name}”.`) !== character.name) return;
    try {
      await deleteCharacter(campaign.id, character.id);
      pushToast({ title: "Ficha excluída", variant: "success" });
      router.push(`/c/${campaign.id}/characters`);
    } catch (err) {
      pushToast({
        title: "Erro ao excluir",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" />
      </div>
    );
  }

  if (!character || !data) {
    return (
      <div className="mx-auto max-w-3xl p-6 text-center">
        <p className="text-sm text-[var(--text-secondary)]">Infectado não encontrado.</p>
        <Link
          href={`/c/${campaign.id}/characters`}
          className="mt-3 inline-flex items-center gap-1.5 text-xs text-[var(--accent)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Voltar às fichas
        </Link>
      </div>
    );
  }

  const healthPerLevel = getHealthPerLevel(data.instincts.potencia, data.instincts.resolucao);
  const totalHealthMax = getTotalHealthMax(data.instincts.potencia, data.instincts.resolucao);
  const remainingHealth = Math.max(0, totalHealthMax - data.healthDamage);
  const currentHealthLevelIndex = Math.min(
    5,
    Math.floor(data.healthDamage / healthPerLevel)
  );
  const activeHealthLevel = ASSIMILACAO_HEALTH_LEVELS[currentHealthLevelIndex];
  const restRecovery = getNaturalRecoveryAmount(data, "rest");
  const weeklyRecovery = getNaturalRecoveryAmount(data, "week");
  const accumulatedPressures = getAccumulatedMutationPressures(data.mutations);
  const pendingDraws = data.pendingAssimilationDraws ?? createEmptyPendingDraws();
  const totalPendingDraws = getTotalPendingDraws(pendingDraws);
  const isLostToAssimilation = data.lostToAssimilation || accumulatedPressures >= 10;

  // Selected pool calculation
  const instLabel =
    ASSIMILACAO_INSTINCTS.find((i) => i.key === selInstinct)?.label ?? selInstinct;
  const instDice = data.instincts[selInstinct] ?? 1;
  const { label: secondLabel, value: secondDice } = readAptitude(data, aptitude);

  const handleRollSelectedPool = (useEmpenho = false, chosenAptitude = aptitude, chosenInstinct = selInstinct, autoRoll = false) => {
    if (memorial) return;
    const selected = readAptitude(data, chosenAptitude);
    const label = ASSIMILACAO_INSTINCTS.find(({ key }) => key === chosenInstinct)?.label ?? chosenInstinct;
    requestDiceRoll({
      label: `${label} + ${selected.label}${useEmpenho ? " (+Empenho)" : ""}`,
      characterId: character.id,
      characterName: character.name,
      assimInstinct: chosenInstinct,
      assimAptitude: chosenAptitude,
      assimD6: data.instincts[chosenInstinct] ?? 1,
      assimD10: selected.value,
      assimD12: 0,
      assimKeep: useEmpenho ? 2 : 1,
      autoRoll,
    });
  };

  const rollFavorite = (roll: AssimilacaoFavoriteRoll) =>
    handleRollSelectedPool(false, roll.aptitude, roll.instinct, true);
  const selectedRoll = { instinct: selInstinct, aptitude };
  const isFavorite = data.favoriteRolls.some((favorite) => sameAssimilacaoRoll(favorite, selectedRoll));
  const favoritesFull = data.favoriteRolls.length >= ASSIMILACAO_FAVORITE_LIMIT;
  const changeFavorite = async (roll: AssimilacaoFavoriteRoll, enabled: boolean) => {
    if (!canEdit || savingFavorite) return;
    setSavingFavorite(true);
    try {
      await setAssimilacaoFavoriteRoll(campaign.id, characterId, roll, enabled);
    } catch (error) {
      pushToast({ title: "Erro ao salvar favorita", description: formatFirebaseError(error), variant: "error" });
    } finally {
      setSavingFavorite(false);
    }
  };

  const handleRollAssimilationTest = (overrideLevel?: number) => {
    if (memorial) return;
    const level = overrideLevel ?? data.assimilationLevel;
    setTab("mutacoes");
    requestDiceRoll({
      label: `Teste de Assimilação (Nível ${level})`,
      characterId: character.id,
      characterName: character.name,
      assimD6: 0,
      assimD10: 1,
      assimD12: level,
      assimKeepAll: true,
      assimKeep: 1 + level,
      isAssimilationTest: true,
    });
  };

  const handleSusceptibleDeterminationLoss = () => {
    if (!canEdit || data.determinationLevel <= 0) return;
    const outcome = applyDeterminationLoss(data, 1);
    patchData(() => ({
      ...outcome.nextData,
      determinationPoints: outcome.nextData.determinationLevel,
    }));
    if (outcome.triggeredAssimilationTest) {
      pushToast({
        title: "Assimilação avançou!",
        description: `Determinação ${outcome.nextData.determinationLevel} / Assimilação ${outcome.nextData.assimilationLevel}. Role o Teste de Assimilação na bandeja.`,
        variant: "info",
      });
      handleRollAssimilationTest(outcome.nextData.assimilationLevel);
    }
  };

  const manifest = async (action: ManifestationAction) => {
    if (!canEdit || manifestLock.current) return;
    manifestLock.current = true;
    setManifesting(true);
    try {
      await manifestAssimilation(campaign.id, characterId, action);
    } catch (error) {
      pushToast({title: "Erro ao atualizar a mão", description: formatFirebaseError(error), variant: "error"});
    } finally {
      manifestLock.current = false;
      setManifesting(false);
    }
  };

  const patchMutationAnatomy = (
    id: string,
    fields: Partial<Pick<AssimilacaoMutationItem, "anatomicalZone" | "appearanceNote">>,
  ) => patchData((previous) => ({
    ...previous,
    mutations: previous.mutations.map((mutation) => mutation.id === id ? { ...mutation, ...fields } : mutation),
  }));

  const projectMutationAppearance = async (mutation: AssimilacaoMutationItem) => {
    const note = mutation.appearanceNote?.trim();
    if (!isStoryteller || !user || projectingAppearance || !note) return;
    setProjectingAppearance(true);
    try {
      await publishSpotlight(campaign.id, {
        kind: "mutation",
        title: mutation.name,
        subtitle: character.name,
        body: note,
        triggeredBy: user.uid,
      });
      setMapOpen(false);
    } catch (error) {
      pushToast({ title: "Erro ao projetar mutação", description: formatFirebaseError(error), variant: "error" });
    } finally {
      setProjectingAppearance(false);
    }
  };

  const levelAction = (code: string, level: number) => {
    const card = mutationByCode.get(code);
    const ability = card?.levels[level-1];
    if (!ability) return null;
    const mutation = data.mutations.find(m => m.cardCode === code && m.name === card?.name);
    const owned = getAcquiredMutationLevels(mutation).includes(level);
    if (owned) return <button type="button" disabled={!canEdit} className="btn-ghost-glass" onClick={() =>
      requestDiceRoll({label: ability.name, characterId, characterName: character.name, assimD6: 0, assimD10: 0, assimD12: 1, assimKeep: 1})}>✓ Adquirido · Rolar d12</button>;
    const meetsLevel = data.assimilationLevel >= ability.minimum;
    const canPay = remainingSymbols(data.mutationBudget, ability.cost) !== null;
    return <button type="button" className="btn-accent" disabled={!canEdit || manifesting || !meetsLevel || !canPay}
      onClick={() => manifest({type: "acquire", code, level})}>
      {!meetsLevel ? `Requer Assimilação ${ability.minimum}` : !canPay ? "Símbolos insuficientes" : "Adquirir"}
    </button>;
  };

  const handleAddTraitFromCompendium = (t: AssimilacaoTraitCatalogEntry) => {
    patchData((prev) => ({
      ...prev,
      traits: [
        ...prev.traits,
        {
          id: `${t.id}-${Date.now()}`,
          name: t.name,
          cost: t.cost,
          requirement: t.requirement,
          description: t.description,
        },
      ],
    }));
    pushToast({ title: `${t.name} adicionada`, variant: "success" });
  };

  const handleAddMutationFromCompendium = (m: AssimilacaoMutationCatalogEntry) => {
    patchData((prev) => ({
      ...prev,
      mutations: [
        ...prev.mutations,
        {
          id: `${m.id}-${Date.now()}`,
          name: m.name,
          category: m.category,
          cardCode: m.cardCode,
          rank: 1,
          pressures: m.category === "inoportuna" ? 1 : 0,
          description: formatMutationDescription(m.description, m.levelOne),
        },
      ],
    }));
    pushToast({ title: `${m.name} (${m.cardCode}) adicionada`, variant: "success" });
  };

  const changeDeterminationLevel = (level: number) => {
    patchData((previous) => {
      const tug = clampTugOfWar(level);
      return {
        ...previous,
        ...tug,
        determinationPoints: Math.min(previous.determinationPoints, tug.determinationLevel),
        assimilationPoints: level < previous.determinationLevel
          ? tug.assimilationLevel
          : Math.min(previous.assimilationPoints, tug.assimilationLevel),
      };
    });
  };

  const identity = (
    <>
      {/* Identidade: Compacta no Modo Jogo, Completa no Modo Edição */}
      <section className="assim-paper-surface rounded-[var(--radius-card)] border border-[var(--border)] p-3">
        {profileEditorOpen && canEdit ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Editar identidade
              </span>
              <button
                type="button"
                onClick={() => setProfileEditorOpen(false)}
                className="btn-accent rounded-[var(--radius-control)] px-2.5 py-1 text-[11px] font-semibold"
              >
                Concluir
              </button>
            </div>
            <div className="assim-portrait w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] p-2">
              <ImageUpload
                showPreview
                label="Retrato do infectado"
                value={character.avatarUrl ?? null}
                onChange={(url) => {
                  void updateCharacter(campaign.id, character.id, { avatarUrl: url });
                }}
              />
            </div>

            <div className="grid gap-2.5 min-w-0">
              <div className="min-w-0">
                <label className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Nome do Infectado
                </label>
                <input
                  type="text"
                  defaultValue={character.name}
                  onBlur={(e) => {
                    const v = e.target.value.trim();
                    if (v && v !== character.name) {
                      void updateCharacter(campaign.id, character.id, { name: v });
                    }
                  }}
                  className="input-dark mt-1 w-full rounded-[var(--radius-control)] px-3 py-1.5 text-sm font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    Geração
                  </label>
                  <input
                    type="text"
                    value={data.geracao}
                    onChange={(e) => patchData((p) => ({ ...p, geracao: e.target.value }))}
                    className="input-dark mt-1 w-full rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    XP
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={data.xpDisponivel}
                    onChange={(e) =>
                      patchData((p) => ({
                        ...p,
                        xpDisponivel: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="input-dark font-mono-num mt-1 w-full rounded-[var(--radius-control)] px-2.5 py-1.5 text-center text-xs font-bold text-amber-300"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Refúgio
                </label>
                <input
                  type="text"
                  value={data.refugio}
                  placeholder="Refúgio"
                  onChange={(e) => patchData((p) => ({ ...p, refugio: e.target.value }))}
                  className="input-dark mt-1 w-full rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Origem 1 — Evento Marcante
                </label>
                <input
                  type="text"
                  value={data.eventoMarcante}
                  placeholder="Ex.: Sobreviveu ao incêndio do abrigo..."
                  onChange={(e) =>
                    patchData((p) => ({ ...p, eventoMarcante: e.target.value }))
                  }
                  className="input-dark mt-1 w-full rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Origem 2 — Ocupação
                </label>
                <input
                  type="text"
                  value={data.ocupacao}
                  placeholder="Ex.: Socorrista, Mecânico, Batedora..."
                  onChange={(e) => patchData((p) => ({ ...p, ocupacao: e.target.value }))}
                  className="input-dark mt-1 w-full rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2 min-w-0">
              <div className="flex items-center gap-3 min-w-0">
                {character.avatarUrl ? (
                  <div className="assim-field-tape shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={character.avatarUrl}
                      alt={character.name}
                      className="rpg-portrait h-16 w-16 shrink-0 object-cover"
                    />
                  </div>
                ) : (
                  <div className="assim-field-tape rpg-portrait flex h-16 w-16 shrink-0 items-center justify-center border border-dashed border-[var(--border)] bg-[var(--bg-base)] text-[10px] text-[var(--text-muted)]">
                    Sem foto
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h1 className="font-display truncate text-lg font-bold leading-tight text-[var(--text-primary)]">
                    {character.name}
                  </h1>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="rounded-[var(--radius-badge)] border border-[var(--border)] bg-[var(--bg-base)]/80 px-2 py-0.5 font-medium text-[var(--text-secondary)]">
                      {data.geracao || "Pós-Colapso"}
                    </span>
                    {data.refugio ? (
                      <span className="rounded-[var(--radius-badge)] border border-[var(--border)] bg-[var(--bg-base)]/80 px-2 py-0.5 text-[var(--text-muted)]">
                        {data.refugio}
                      </span>
                    ) : null}
                    <span className="font-mono-num rounded-[var(--radius-badge)] border border-amber-500/35 bg-amber-950/30 px-2 py-0.5 font-bold text-amber-300">
                      {data.xpDisponivel} XP
                    </span>
                  </div>
                </div>
              </div>
              {canEdit ? (
                <button
                  type="button"
                  onClick={() => setProfileEditorOpen(true)}
                  title="Editar identidade do infectado"
                  className="btn-ghost-glass no-print flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-control)]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <div className="space-y-1.5 border-t border-[var(--border)] pt-2 text-[11px]">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <p className="truncate text-[var(--text-secondary)]" title={data.eventoMarcante}>
                  <span className="text-[var(--text-muted)]">Evento: </span>
                  {data.eventoMarcante || "—"}
                </p>
                <button
                  type="button"
                  disabled={!canEdit}
                  aria-pressed={data.eventoMarcanteUsado}
                  onClick={() =>
                    patchData((p) => ({ ...p, eventoMarcanteUsado: !p.eventoMarcanteUsado }))
                  }
                  className={cn(
                    "shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition",
                    data.eventoMarcanteUsado
                      ? "border-amber-500/60 bg-amber-950/45 text-amber-200"
                      : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                  )}
                >
                  {data.eventoMarcanteUsado ? "Usado" : "Disponível"}
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 min-w-0">
                <p className="truncate text-[var(--text-secondary)]" title={data.ocupacao}>
                  <span className="text-[var(--text-muted)]">Ocupação: </span>
                  {data.ocupacao || "—"}
                </p>
                <button
                  type="button"
                  disabled={!canEdit}
                  aria-pressed={data.ocupacaoUsada}
                  onClick={() =>
                    patchData((p) => ({ ...p, ocupacaoUsada: !p.ocupacaoUsada }))
                  }
                  className={cn(
                    "shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition",
                    data.ocupacaoUsada
                      ? "border-amber-500/60 bg-amber-950/45 text-amber-200"
                      : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                  )}
                >
                  {data.ocupacaoUsada ? "Usada" : "Disponível"}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Cabo de Guerra Vivo */}
      <AssimilationTugOfWarCard
        data={data}
        canEdit={canEdit}
        isEditMode={canEdit}
        isStoryteller={isStoryteller}
        accumulatedPressures={accumulatedPressures}
        isLostToAssimilation={isLostToAssimilation}
        onChangeDeterminationLevel={changeDeterminationLevel}
        onSetDeterminationPoints={(pts) =>
          patchData((p) => ({
            ...p,
            determinationPoints: Math.max(0, Math.min(p.determinationLevel, pts)),
          }))
        }
        onSetAssimilationPoints={(pts) =>
          patchData((p) => ({
            ...p,
            assimilationPoints: Math.max(0, Math.min(p.assimilationLevel, pts)),
          }))
        }
        onRollAssimilationTest={() => handleRollAssimilationTest()}
        onAssimilate={handleSusceptibleDeterminationLoss}
        onRevertLost={() => patchData((p) => ({ ...p, lostToAssimilation: false }))}
      />

      {/* Instintos (d6) */}
      <section className="assim-paper-surface rounded-[var(--radius-card)] border border-[var(--border)] p-3">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-bold tracking-wider text-amber-300 uppercase">
            Instintos (d6)
          </h3>
          <span className="text-[10px] text-[var(--text-muted)]">
            {"Clique p/ selecionar · ± ajusta"}
          </span>
        </div>
        <div className="space-y-1">
          {ASSIMILACAO_INSTINCTS.map(({ key, label }) => {
            const val = data.instincts[key];
            const isSelected = selInstinct === key;
            return (
              <div
                key={key}
                className={cn(
                  "flex items-center justify-between rounded-[var(--radius-control)] border border-l-2 px-2.5 py-1 transition",
                  isSelected
                    ? "border-amber-400/70 border-l-amber-400 bg-amber-950/25"
                    : "border-[var(--border)] border-l-amber-500/40 bg-[var(--bg-base)]/65 hover:border-[var(--border-strong)]"
                )}
              >
                <button
                  type="button"
                  onClick={() => setSelInstinct(key)}
                  className="flex-1 text-left text-xs font-semibold text-[var(--text-primary)] hover:text-amber-300"
                >
                  {label}
                </button>
                <div className="flex items-center gap-1.5">
                  {canEdit ? (
                    <button
                      type="button"
                      disabled={val <= 1}
                      onClick={() =>
                        patchData((p) => ({
                          ...p,
                          instincts: { ...p.instincts, [key]: Math.max(1, val - 1) },
                        }))
                      }
                      className="h-5 w-5 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40"
                    >
                      -
                    </button>
                  ) : null}
                  <span className="assim-rating" aria-label={`${val} pontos`}>
                    <span aria-hidden="true">{"■".repeat(val)}{"□".repeat(Math.max(0, 5 - val))}</span>
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-amber-300">
                    {val}d6
                  </span>
                  {canEdit ? (
                    <button
                      type="button"
                      disabled={val >= 8}
                      onClick={() =>
                        patchData((p) => ({
                          ...p,
                          instincts: { ...p.instincts, [key]: Math.min(8, val + 1) },
                        }))
                      }
                      className="h-5 w-5 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40"
                    >
                      +
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {canEdit ? (
        <button
          type="button"
          onClick={() => void handleDelete()}
          className="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-red-900/60 bg-red-950/30 px-2.5 py-1.5 text-[11px] text-red-300 hover:bg-red-950/60"
        >
          <Trash2 className="h-3.5 w-3.5" /> Excluir Infectado
        </button>
      ) : null}
      <div className="pb-8" aria-hidden="true" />
    </>
  );

  const journal = (
    <>
      {/* Saúde em 6 Níveis */}
      <section className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-rose-400" />
            <h2 className="text-xs font-bold tracking-wider text-[var(--text-primary)] uppercase">
              Saúde ({remainingHealth}/{totalHealthMax} pts · {healthPerLevel}/nível)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={!canEdit || data.healthDamage >= totalHealthMax}
              onClick={() =>
                patchData((p) => ({
                  ...p,
                  healthDamage: Math.min(totalHealthMax, p.healthDamage + 1),
                }))
              }
              className="rounded-[var(--radius-control)] border border-rose-500/45 bg-rose-950/35 px-2.5 py-1 text-[11px] font-semibold text-rose-200 transition hover:bg-rose-950/55 disabled:opacity-40"
            >
              -1 Dano
            </button>
            <button
              type="button"
              disabled={!canEdit || data.healthDamage <= 0}
              onClick={() =>
                patchData((p) => ({
                  ...p,
                  healthDamage: Math.max(0, p.healthDamage - 1),
                }))
              }
              className="rounded-[var(--radius-control)] border border-[var(--assim-moss)]/50 bg-[var(--assim-moss)]/20 px-2.5 py-1 text-[11px] font-semibold text-[#e6dfcc] transition hover:bg-[var(--assim-moss)]/30 disabled:opacity-40"
            >
              +1 Curar
            </button>
            <button
              type="button"
              disabled={!canEdit || (restRecovery === 0 && totalPendingDraws === 0 && data.determinationPoints >= data.determinationLevel)}
              title={`Em boas condições, recupera até ${1 + data.instincts.resolucao} de Determinação e ${restRecovery} de Saúde.`}
              onClick={() => {
                patchData(p => ({
                  ...p,
                  healthDamage: p.healthDamage - getNaturalRecoveryAmount(p, "rest"),
                  determinationPoints: Math.min(p.determinationLevel, p.determinationPoints + 1 + p.instincts.resolucao),
                }));
                if (totalPendingDraws) setTab("mutacoes");
              }}
              className={cn(
                "rounded-[var(--radius-control)] border px-2 py-1 text-[11px] disabled:opacity-40",
                totalPendingDraws > 0
                  ? "border-amber-500/60 bg-amber-950/40 font-semibold text-amber-200"
                  : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
              )}
            >
              Repouso de 8 h
            </button>
            {weeklyRecovery > 0 && (
              <button
                type="button"
                disabled={!canEdit}
                title={`Após uma semana em boas condições, recupera ${weeklyRecovery} ponto(s) de saúde.`}
                onClick={() => patchData((p) => ({
                  ...p,
                  healthDamage: p.healthDamage - getNaturalRecoveryAmount(p, "week"),
                }))}
                className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-[11px] text-[var(--text-secondary)] disabled:opacity-40"
              >
                Concluir semana de recuperação
              </button>
            )}
          </div>
        </div>

        <HealthBands healthDamage={data.healthDamage} healthPerLevel={healthPerLevel} currentHealthLevelIndex={currentHealthLevelIndex} canEdit={canEdit} onDamage={healthDamage=>patchData(p=>({...p,healthDamage}))}/>
        {activeHealthLevel ? (
          <p className="mt-2 text-[11px] text-[var(--text-muted)]">
            Estado atual: <strong className="text-[var(--text-secondary)]">{activeHealthLevel.label}</strong> —{" "}
            {activeHealthLevel.penalty}
          </p>
        ) : null}
      </section>
      {/* Navigation Tabs */}
      <div className="assim-tabs no-print flex flex-nowrap gap-1">
        {(
          [
            { id: "traits", label: "Características" },
            { id: "propositos", label: "Propósitos" },
            {
              id: "mutacoes",
              label: "Assimilações",
            },
            { id: "equipamentos", label: "Equipamentos" },
            { id: "secrets", label: "Segredos" },
          ] as { id: AssimTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            aria-pressed={tab === t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-[var(--radius-control)] border px-2.5 py-1.5 text-[11px] font-semibold transition",
              tab === t.id
                ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text-primary)]"
                : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            {t.id === "secrets" ? <Lock className="mr-1 inline h-3 w-3" /> : null}
            {t.label}
            {t.id === "mutacoes" && totalPendingDraws > 0 && (
              <span className="font-mono-num ml-1 rounded-[var(--radius-badge)] bg-amber-950/60 px-1.5 py-0.5 text-amber-200">
                <span className="sr-only">, cartas pendentes: </span>
                {totalPendingDraws}
              </span>
            )}
          </button>
        ))}
      </div>
      {/* Propósitos e características também são montados para impressão. */}
      <div className="grid gap-4">
          {/* Propósitos */}
          <section data-inactive={tab !== "propositos"} className="assim-paper-surface rounded-[var(--radius-card)] border border-[var(--border)] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-amber-400" />
              <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                Propósitos (2 Pessoais + 1 Coletivo)
              </h3>
            </div>
            <p className="text-xs">Clareza antes do fim da cena anula as Corujas do Teste de Assimilação.</p>
            {data.purposes.map((purp, idx) => (
              <div
                key={purp.id}
                className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/80 p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                    {purp.type === "coletivo" ? "Propósito Coletivo" : `Propósito Pessoal ${idx + 1}`}
                  </span>
                  <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Estado do propósito">
                    {(
                      [
                        { value: "ativo", label: "Ativo" },
                        { value: "clareza", label: "Cumprido" },
                        { value: "inerte", label: "Rompido" },
                      ] as const
                    ).map((opt) => {
                      const active = purp.state === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={!canEdit}
                          aria-pressed={active}
                          onClick={() =>
                            patchData((p) => ({
                              ...p,
                              purposes: p.purposes.map((item) =>
                                item.id === purp.id ? { ...item, state: opt.value } : item
                              ),
                            }))
                          }
                          className={cn(
                            "rounded-md border px-2 py-0.5 text-[10px] font-semibold transition",
                            active
                              ? opt.value === "clareza"
                                ? "border-amber-400/70 bg-amber-950/50 text-amber-200"
                                : opt.value === "ativo"
                                  ? "border-[var(--assim-moss)]/70 bg-[var(--assim-moss)]/20 text-[var(--text-primary)]"
                                  : "border-[var(--border-strong)] bg-white/10 text-[var(--text-muted)]"
                              : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={purp.text}
                  placeholder="Descreva o propósito..."
                  onChange={(e) =>
                    patchData((p) => ({
                      ...p,
                      purposes: p.purposes.map((item) =>
                        item.id === purp.id ? { ...item, text: e.target.value } : item
                      ),
                    }))
                  }
                  className="input-dark w-full rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </section>

          {/* Características */}
          <section data-inactive={tab !== "traits"} className="assim-paper-surface rounded-[var(--radius-card)] border border-[var(--border)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                  Características de Infectado
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCompendiumMode("traits");
                  setCompendiumOpen(true);
                }}
                className="btn-accent inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2.5 py-1.5 text-[11px] font-semibold"
              >
                <BookOpen className="h-3.5 w-3.5" /> Compêndio
              </button>
            </div>
            {data.traits.length === 0 ? (
              <p className="rounded-[var(--radius-control)] border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--text-muted)]">
                Nenhuma característica adicionada. Abra o Compêndio para escolher!
              </p>
            ) : (
              <div className="space-y-2">
                {data.traits.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/80 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {t.name}
                        </span>
                        <span className="font-mono-num rounded border border-amber-500/30 bg-amber-950/30 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                          {t.cost} {t.cost === 1 ? "pt" : "pts"}
                        </span>
                        {t.requirement ? (
                          <span className="rounded border border-[var(--assim-moss)]/35 bg-[var(--assim-moss)]/15 px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]">
                            Req: {t.requirement}
                          </span>
                        ) : null}
                      </div>
                      {canEdit ? (
                        <button
                          type="button"
                          aria-label={`Remover ${t.name}`}
                          onClick={() =>
                            patchData((p) => ({
                              ...p,
                              traits: p.traits.filter((item) => item.id !== t.id),
                            }))
                          }
                          className="text-[var(--text-muted)] hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      <AssimilationRuleText text={t.description} />
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

      {/* Assimilações e mutações */}
      <section data-inactive={tab !== "mutacoes"} className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Dna className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
              <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                Assimilações & Mutações
              </h3>
              <span
                className={cn(
                  "rounded-md border px-2 py-0.5 text-[11px] font-bold",
                  accumulatedPressures >= 10
                    ? "border-rose-500 bg-rose-950/60 text-rose-200"
                    : accumulatedPressures >= 7
                      ? "border-amber-500/50 bg-amber-950/40 text-amber-200"
                      : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
                )}
              >
                Pressões Inoportunas: {accumulatedPressures} / 10{accumulatedPressures >= 10 ? " · Perda de controle" : accumulatedPressures >= 7 ? " · Risco crítico" : ""}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMapOpen(true)}
                className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-3 text-xs font-semibold sm:min-h-8"
              >
                <UserRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Corpo anatômico
              </button>
              {isStoryteller && canEdit ? (
                <button
                  type="button"
                  disabled={manifesting}
                  onClick={() => manifest({type: "grant"})}
                  className="rounded-[var(--radius-control)] border border-[var(--assim-moss)]/45 bg-[var(--assim-moss)]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--assim-moss)]/25"
                >
                  +1 Singular ♣ (Mestre)
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setCompendiumMode("mutations");
                  setCompendiumOpen(true);
                }}
                className="btn-accent inline-flex items-center gap-1 rounded-[var(--radius-control)] px-3 py-1.5 text-[11px] font-semibold"
              >
                <BookOpen className="h-3.5 w-3.5" /> Compêndio (52 Cartas)
              </button>
            </div>
          </div>

          {totalPendingDraws > 0 ? (
            <div className="rounded-[var(--radius-control)] border border-amber-500/40 bg-amber-950/20 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-amber-200">
                    {totalPendingDraws} {totalPendingDraws === 1 ? "carta pendente" : "cartas pendentes"} para manifestação
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Puxe no próximo Repouso (ou imediatamente) conforme os símbolos do Teste de Assimilação.
                  </p>
                </div>
                {canEdit ? (
                  <button
                    type="button"
                    disabled={manifesting} onClick={() => manifest({type: "draw"})}
                    className="btn-accent inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-[11px] font-bold"
                  >
                    <Dices className="h-3.5 w-3.5" /> Sortear Todas ({totalPendingDraws})
                  </button>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    {
                      cat: "evolutiva" as const,
                      label: "Evolutivas ♥",
                      tone: "border-[var(--assim-moss,#74804c)]/40 bg-[var(--assim-moss,#74804c)]/30 text-[var(--text-secondary)]",
                    },
                    {
                      cat: "adaptativa" as const,
                      label: "Adaptativas ♦",
                      tone: "border-amber-500/40 bg-amber-950/30 text-amber-200",
                    },
                    {
                      cat: "inoportuna" as const,
                      label: "Inoportunas ♠",
                      tone: "border-rose-500/40 bg-rose-950/30 text-rose-200",
                    },
                    {
                      cat: "singular" as const,
                      label: "Singulares ♣",
                      tone: "border-[var(--assim-spore)]/45 bg-[#122015] text-[var(--text-primary)]",
                    },
                  ] as const
                ).map(({ cat, label, tone }) => {
                  const count = pendingDraws[cat];
                  return (
                    <div
                      key={cat}
                      className={cn(
                        "flex min-w-0 flex-col items-stretch gap-2 rounded-[var(--radius-control)] border px-2 py-2 text-[11px]",
                        count > 0 ? tone : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)]"
                      )}
                    >
                      <div>
                        <span className="block font-semibold">{label}</span>
                        <span className="font-mono-num text-xs font-bold">{count}</span>
                      </div>
                      {canEdit && count > 0 ? (
                        <button
                          type="button"
                          disabled={manifesting} onClick={() => manifest({type: "draw", category: cat})}
                          className="rounded border border-current/40 px-2 py-1 text-[10px] font-bold hover:bg-white/10"
                        >
                          Sortear
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {data.mutationHand.length > 0 && <>
            <h3>Mão de cartas</h3>
            <p className="text-xs">Símbolos disponíveis · Sucessos {data.mutationBudget.A} · Adaptações {data.mutationBudget.B} · Pressões {data.mutationBudget.C}</p>
            <div className="arcana-grid">
              {data.mutationHand.map(code => {
                const card = mutationByCode.get(code);
                if (!card || data.passedMutationCards.includes(code)) return null;
                const acquiredLevels = data.mutations.find(m => m.cardCode === code && m.name === card.name)?.acquiredLevels;
                return (
                  <MutationCard
                    key={code}
                    mutation={{ ...card, acquiredLevels }}
                    progressiveReveal
                    levelAction={(level) => levelAction(code, level)}
                    actions={canEdit && (
                      <button
                        type="button"
                        disabled={manifesting}
                        onClick={() => manifest({ type: "pass", code })}
                        aria-label={`Passar carta ${card.name} (${code})`}
                        className="btn-ghost-glass inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-2 text-xs font-semibold"
                      >
                        <Archive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Passar carta
                      </button>
                    )}
                  />
                );
              })}
            </div>
            {data.passedMutationCards.length > 0 && (
              <div className="space-y-2 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-base)]/60 p-3">
                <h4 className="text-xs font-semibold text-[var(--text-secondary)]">Cartas passadas</h4>
                <div className="flex flex-wrap gap-2">
                  {data.passedMutationCards.map((code) => (
                    <button
                      key={code}
                      type="button"
                      disabled={!canEdit || manifesting}
                      onClick={() => manifest({ type: "restore", code })}
                      className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-3 text-xs font-semibold"
                    >
                      <ArchiveRestore className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Retomar <span className="font-mono-num">{code}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>}
          <h3>Mutações adquiridas</h3>
          {(() => {
            const activeMutations = data.mutations.filter(
              (m) => (m.acquiredLevels?.length ?? (m.rank ? 1 : 0)) > 0
            );
            return activeMutations.length === 0 ? (
            <p className="rounded-[var(--radius-control)] border border-dashed border-[var(--border)] p-6 text-center text-xs text-[var(--text-muted)]">
              Nenhuma Assimilação manifestada ainda.
            </p>
          ) : (
            <div className="arcana-grid">
              {activeMutations.map((m) => (
                <MutationCard key={m.id} mutation={m} progressiveReveal levelAction={n => levelAction(m.cardCode,n)} actions={<>
                    {canEdit ? (
                      <button
                        type="button"
                        aria-label={`Remover ${m.name}`}
                        onClick={() =>
                          patchData((p) => ({
                            ...p,
                            mutations: p.mutations.filter((item) => item.id !== m.id),
                          }))
                        }
                        className="text-[var(--text-muted)] hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                    {(m.category === "inoportuna" || m.pressures > 0) && <div className="flex items-center gap-1.5">
                      <span className="text-[var(--text-muted)]">Pressões:</span>
                      <input
                        aria-label={`Pressões de ${m.name}`}
                        type="number"
                        min={0}
                        max={10}
                        disabled={!canEdit}
                        value={m.pressures}
                        onChange={(e) =>
                          patchData((p) => ({
                            ...p,
                            mutations: p.mutations.map((item) =>
                              item.id === m.id
                                ? {
                                    ...item,
                                    pressures: Math.min(10, Math.max(0, Math.trunc(Number(e.target.value) || 0))),
                                  }
                                : item
                            ),
                          }))
                        }
                        className="font-mono-num w-12 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-center text-xs text-rose-300"
                      />
                    </div>}
                </>}/>
              ))}
            </div>
          );
          })()}
        </section>

      {/* Equipamentos e notas */}
      {tab === "equipamentos" ? (
        <div className="grid gap-4">
          {!memorial && <Arsenal label="+ Abrir Arsenal & Forja" characterId={characterId} canEdit={canEdit}/>}
          <section className="assim-paper-surface rounded-[var(--radius-card)] border border-[var(--border)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Backpack className="h-4 w-4 text-amber-400" />
                <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                  Equipamentos & Artefatos
                </h3>
              </div>
              {canEdit ? (
                <button
                  type="button"
                  onClick={() => setPkgMenuOpen((v) => !v)}
                  aria-expanded={pkgMenuOpen}
                  className="rounded-[var(--radius-control)] border border-amber-500/40 bg-amber-950/30 px-2.5 py-1 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-950/50"
                >
                  + Pacote Inicial
                </button>
              ) : null}
            </div>

            {canEdit && pkgMenuOpen ? (
              <div className="flex flex-wrap gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/80 p-2.5">
                {ASSIMILACAO_EQUIPMENT_PACKAGES.map((pkg) => (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => {
                      patchData((prev) => ({
                        ...prev,
                        equipment: [
                          ...prev.equipment,
                          ...pkg.items.map((name, i) => ({
                            id: `${pkg.id}-${Date.now()}-${i}`,
                            name,
                            quality: "Intacto" as const,
                            notes: pkg.name,
                          })),
                        ],
                      }));
                      setPkgMenuOpen(false);
                      pushToast({ title: `${pkg.name} aplicado`, variant: "success" });
                    }}
                    className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-amber-400/60 hover:text-[var(--text-primary)]"
                  >
                    + {pkg.name}
                  </button>
                ))}
              </div>
            ) : null}

            {canEdit ? (
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newEquipName}
                  onChange={(e) => setNewEquipName(e.target.value)}
                  placeholder="Novo equipamento ou artefato..."
                  className="flex-1 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={newEquipNotes}
                  onChange={(e) => setNewEquipNotes(e.target.value)}
                  placeholder="Obs."
                  className="w-28 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newEquipName.trim()) return;
                    patchData((p) => ({
                      ...p,
                      equipment: [
                        ...p.equipment,
                        {
                          id: `eq-${Date.now()}`,
                          name: newEquipName.trim(),
                          quality: "Intacto",
                          notes: newEquipNotes.trim(),
                        },
                      ],
                    }));
                    setNewEquipName("");
                    setNewEquipNotes("");
                  }}
                  className="btn-accent rounded-[var(--radius-control)] px-3 text-xs font-bold"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            ) : null}

            {!data.equipment.length && <p className="text-sm">Nenhum item equipado.</p>}
            <div className="space-y-2">
              {data.equipment.map((eq) => (
                <div
                  key={eq.id}
                  className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[var(--text-primary)]">{eq.name}</span>
                    {eq.perfilArsenal?.tags?.length ? <p className="text-xs">{eq.perfilArsenal.tags.join(" · ")}</p> : null}
                    {eq.notes ? (
                      <span className="ml-2 text-[11px] text-[var(--text-muted)]">
                        ({eq.notes})
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <div className="flex items-center gap-1" role="group" aria-label={`Durabilidade de ${eq.name}`}>
                      {(["Intacto", "Desgastado", "Danificado", "Quebrado"] as const).map((q) => {
                        const active = eq.quality === q;
                        return (
                          <button
                            key={q} title={q} aria-label={active ? "● " + q : "○"}
                            type="button"
                            disabled={!canEdit}
                            aria-pressed={active}
                            onClick={() =>
                              patchData((p) => ({
                                ...p,
                                equipment: p.equipment.map((item) =>
                                  item.id === eq.id ? { ...item, quality: q } : item
                                ),
                              }))
                            }
                            className={cn(
                              "rounded border px-1.5 py-0.5 text-[10px] font-medium transition",
                              active
                                ? q === "Intacto"
                                  ? "border-[var(--assim-moss)]/70 bg-[var(--assim-moss)]/20 text-[var(--text-primary)]"
                                  : q === "Quebrado"
                                    ? "border-rose-500/70 bg-rose-950/50 text-rose-200"
                                    : "border-amber-500/70 bg-amber-950/40 text-amber-200"
                                : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                            )}
                          >
                            {q}
                          </button>
                        );
                      })}
                    </div>
                    {canEdit ? (
                      <button
                        type="button"
                        aria-label={`Remover ${eq.name}`}
                        onClick={() =>
                          patchData((p) => ({
                            ...p,
                            equipment: p.equipment.filter((item) => item.id !== eq.id),
                          }))
                        }
                        className="text-[var(--text-muted)] hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-2">
            <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
              Anotações Gerais
            </h3>
            <textarea
              rows={8}
              disabled={!canEdit}
              value={data.notes}
              onChange={(e) => patchData((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Histórico, cicatrizes, contatos do refúgio..."
              className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] p-3 text-xs text-[var(--text-primary)]"
            />
          </section>
        </div>
      ) : null}

      {/* Notas secretas */}
      {tab === "secrets" ? (
        <div className="no-print"><SecretNotesPanel
          campaignId={campaign.id}
          entityType="character"
          entityId={character.id}
          entityTitle={character.name}
        /></div>
      ) : null}

    </>
  );

  const skills = (
    <>
      {/* Mini-Barra Sticky de Parada Ativa */}
      <div className="assim-pool no-print rounded-[var(--radius-card)] border border-amber-500/40 bg-[var(--bg-surface)]/95 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              Parada Selecionada
            </span>
            <p className="truncate text-xs font-bold text-[var(--text-primary)]">
              <span className="text-amber-300">{instLabel} ({instDice}d6)</span>
              {" + "}
              <span style={{ color: "var(--assim-moss)" }}>{secondLabel} ({secondDice}d10)</span>
            </p>
          </div>
          {canEdit && (
            <button
              type="button"
              className="btn-ghost-glass inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-control)]"
              aria-label="Fixar parada selecionada nas favoritas"
              aria-pressed={isFavorite}
              title={isFavorite ? "Remover favorita" : favoritesFull ? "Limite de cinco favoritas" : "Fixar parada selecionada"}
              disabled={savingFavorite || (!isFavorite && favoritesFull)}
              onClick={() => void changeFavorite(selectedRoll, !isFavorite)}
            >
              <Star className={cn("size-4 text-amber-300", isFavorite && "fill-current")} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={memorial}
            onClick={() => handleRollSelectedPool(false)}
            className="btn-accent inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-3 text-xs font-bold"
          >
            <Dices className="h-3.5 w-3.5" /> Rolar
          </button>
          <button
            type="button"
            disabled={memorial || data.determinationPoints <= 0}
            onClick={() => handleRollSelectedPool(true)}
            title="Gasta 1 Ponto de Determinação para manter +1 dado"
            className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-[var(--radius-control)] border border-amber-500/45 bg-amber-950/35 px-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-950/55 disabled:opacity-40"
          >
            + Empenho (1 Det.)
          </button>
        </div>
      </div>

      {/* Conhecimentos (d10) — Filete Âmbar */}
      <div className="assim-paper-surface rounded-[var(--radius-card)] border border-[var(--border)] p-3">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-bold tracking-wider text-amber-300 uppercase">
            Conhecimentos (d10)
          </h3>
          <span className="text-[10px] text-[var(--text-muted)]">
            {"Clique p/ selecionar · ± ajusta"}
          </span>
        </div>
        <div className="space-y-1.5">
          {ASSIMILACAO_KNOWLEDGES.map(({ key, label }) => {
            const val = data.knowledges[key];
            const isSelected = aptitude === key;
            return (
              <div
                key={key}
                className={cn(
                  "flex items-center justify-between gap-1.5 rounded-[var(--radius-control)] border border-l-2 px-2.5 py-1 transition",
                  isSelected
                    ? "border-amber-400/70 border-l-amber-400 bg-amber-950/25"
                    : "border-[var(--border)] border-l-amber-500/50 bg-[var(--bg-base)]/65 hover:border-[var(--border-strong)]",
                  val === 0 && !isSelected && "opacity-50 hover:opacity-90"
                )}
              >
                <button
                  type="button"
                  onClick={() => setAptitude(key)}
                  className="flex-1 text-left text-xs font-semibold text-[var(--text-primary)] hover:text-amber-300"
                >
                  {label}
                </button>
                <div className="flex items-center gap-1.5">
                  {canEdit ? (
                    <button
                      type="button"
                      disabled={val <= 0}
                      onClick={() =>
                        patchData((p) => ({
                          ...p,
                          knowledges: { ...p.knowledges, [key]: Math.max(0, val - 1) },
                        }))
                      }
                      className="h-5 w-5 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40"
                    >
                      -
                    </button>
                  ) : null}
                  <span className="assim-rating" aria-label={`${val} pontos`}>
                    <span aria-hidden="true">{"◆".repeat(val)}{"◇".repeat(Math.max(0, 5 - val))}</span>
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-amber-300">
                    {val}d10
                  </span>
                  {canEdit ? (
                    <button
                      type="button"
                      disabled={val >= 8}
                      onClick={() =>
                        patchData((p) => ({
                          ...p,
                          knowledges: { ...p.knowledges, [key]: Math.min(8, val + 1) },
                        }))
                      }
                      className="h-5 w-5 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40"
                    >
                      +
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={memorial}
                      title={`Rolar ${instLabel} + ${label}`}
                      aria-label={`Rolar ${instLabel} + ${label}`}
                      onClick={() => { setAptitude(key); handleRollSelectedPool(false, key); }}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-amber-500/35 bg-amber-950/30 text-amber-300 transition hover:bg-amber-950/60"
                    >
                      <Dices className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Práticas (d10) — Filete Verde Esporo */}
      <div className="assim-paper-surface rounded-[var(--radius-card)] border border-[var(--border)] p-3">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-bold tracking-wider uppercase" style={{ color: "var(--assim-moss)" }}>
            Práticas (d10)
          </h3>
          <span className="text-[10px] text-[var(--text-muted)]">
            {"Clique p/ selecionar · ± ajusta"}
          </span>
        </div>
        <div className="space-y-1.5">
          {ASSIMILACAO_PRACTICES.map(({ key, label }) => {
            const val = data.practices[key];
            const isSelected = aptitude === key;
            return (
              <div
                key={key}
                className={cn(
                  "flex items-center justify-between gap-1.5 rounded-[var(--radius-control)] border border-l-2 px-2.5 py-1 transition",
                  isSelected
                    ? "border-[var(--assim-moss)]/75 border-l-[var(--assim-spore)] bg-[var(--assim-moss)]/15"
                    : "border-[var(--border)] border-l-[var(--assim-moss)]/55 bg-[var(--bg-base)]/65 hover:border-[var(--border-strong)]",
                  val === 0 && !isSelected && "opacity-50 hover:opacity-90"
                )}
              >
                <button
                  type="button"
                  onClick={() => setAptitude(key)}
                  className="flex-1 text-left text-xs font-semibold text-[var(--text-primary)] hover:text-[#84cc16]"
                >
                  {label}
                </button>
                <div className="flex items-center gap-1.5">
                  {canEdit ? (
                    <button
                      type="button"
                      disabled={val <= 0}
                      onClick={() =>
                        patchData((p) => ({
                          ...p,
                          practices: { ...p.practices, [key]: Math.max(0, val - 1) },
                        }))
                      }
                      className="h-5 w-5 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40"
                    >
                      -
                    </button>
                  ) : null}
                  <span className="assim-rating" aria-label={`${val} pontos`}>
                    <span aria-hidden="true">{"◆".repeat(val)}{"◇".repeat(Math.max(0, 5 - val))}</span>
                  </span>
                  <span className="font-mono-num text-[10px] font-bold" style={{ color: "var(--assim-moss)" }}>
                    {val}d10
                  </span>
                  {canEdit ? (
                    <button
                      type="button"
                      disabled={val >= 8}
                      onClick={() =>
                        patchData((p) => ({
                          ...p,
                          practices: { ...p.practices, [key]: Math.min(8, val + 1) },
                        }))
                      }
                      className="h-5 w-5 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40"
                    >
                      +
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={memorial}
                      title={`Rolar ${instLabel} + ${label}`}
                      aria-label={`Rolar ${instLabel} + ${label}`}
                      onClick={() => { setAptitude(key); handleRollSelectedPool(false, key); }}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[var(--assim-moss)]/40 bg-[var(--assim-moss)]/15 text-[#84cc16] transition hover:bg-[var(--assim-moss)]/30"
                    >
                      <Dices className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="pb-8" aria-hidden="true" />
    </>
  );

  return (
    <div
      className="system-surface edition-sheet assim-sheet relative bg-[#090e0b] lg:flex lg:h-dvh lg:flex-col lg:overflow-hidden print:h-auto print:overflow-visible"
      data-edition="assimilacao"
      data-system="assimilacao"
      data-assimilation={data.assimilationLevel}
      data-fx={organicEffects ? "on" : "off"}
      data-det-low={data.determinationPoints > 0 && data.determinationPoints <= 2 ? "true" : undefined}
      data-det-zero={data.determinationPoints === 0 ? "true" : undefined}
      style={{ "--infection": data.assimilationLevel / 10 } as React.CSSProperties}
    >
      <AssimilationLivingVines
        assimilationLevel={data.assimilationLevel}
        determinationPoints={data.determinationPoints}
        enabled={organicEffects}
      />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <SheetCockpitLayout
          lockDesktopViewport
          arsenalAction={!memorial && <Arsenal characterId={characterId} canEdit={canEdit}/>}
          backHref={`/c/${campaign.id}/characters`}
          saveStatusText={memorial ? "Memorial · Somente leitura" : saving ? "Salvando..." : canEdit ? "Sincronizado" : "Somente leitura"}
          toolbar={!memorial && <AssimilacaoFavoriteRolls
            data={data}
            onRoll={rollFavorite}
            onRemove={canEdit ? (roll) => void changeFavorite(roll, false) : undefined}
            saving={savingFavorite}
          />}
          mobileContent={!memorial && pocketMode ? <AssimilacaoPocket name={character.name} data={data} onRoll={rollFavorite} /> : undefined}
          headerStatus={
            <>
              <button
                type="button"
                aria-pressed={organicEffects}
                onClick={() => setOrganicEffects((v) => !v)}
                title="Ativar ou desativar vinhas e esporos orgânicos"
                className={cn(
                  "inline-flex min-h-[30px] items-center gap-1 rounded-[var(--radius-control)] border px-2 text-[11px] font-medium transition",
                  pocketMode && "hidden lg:inline-flex",
                  organicEffects
                    ? "border-[var(--assim-moss)]/50 bg-[var(--assim-moss)]/15 text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)]"
                )}
              >
                <Sprout className="h-3.5 w-3.5 text-[#84cc16]" />
                <span className="hidden md:inline">Efeitos orgânicos</span>
              </button>
              {!memorial && <button
                type="button"
                onClick={() => setPocketMode((open) => !open)}
                className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-semibold lg:hidden"
              >
                <Smartphone className="size-4" aria-hidden="true" />
                {pocketMode ? "Ficha completa" : "Ficha de Bolso"}
              </button>}
            </>
          }
          mobileLabels={{ vitals: "Identidade", center: "Diário", skills: "Parada" }}
          onOpenTree={() => setMapOpen(true)}
          onOpenDice={memorial ? undefined : () => handleRollSelectedPool(false)}
          onOpenCompendium={() => setCompendiumOpen(true)}
          onPrint={() => window.print()}
          leftColumn={identity}
          centerColumn={journal}
          rightColumn={skills}
        />
      </div>
      <MutationMap
        open={mapOpen}
        close={() => setMapOpen(false)}
        specimen={{
          name: character.name,
          avatarUrl: character.avatarUrl,
          generation: data.geracao || "Pós-Colapso",
        }}
        anatomyBody={data.anatomyBody}
        mutations={data.mutations}
        assimilationLevel={data.assimilationLevel}
        pendingCards={totalPendingDraws}
        hasHand={data.mutationHand.length > 0}
        onChangeBody={canEdit ? (anatomyBody) => patchData((previous) => ({ ...previous, anatomyBody })) : undefined}
        onChangeAppearance={canEdit ? (id, appearanceNote) => patchMutationAnatomy(id, { appearanceNote }) : undefined}
        onProjectAppearance={isStoryteller ? (mutation) => void projectMutationAppearance(mutation) : undefined}
        projectingAppearance={projectingAppearance}
        onAdjustPressure={canEdit ? async (id, delta) => {
          try {
            await adjustAssimilacaoPressureInSession(campaign.id, characterId, id, delta);
          } catch (error) {
            pushToast({
              title: "Erro ao ajustar Pressão",
              description: formatFirebaseError(error),
              variant: "error",
            });
          }
        } : undefined}
        onMoveMutation={canEdit ? (id, anatomicalZone) => patchMutationAnatomy(id, { anatomicalZone }) : undefined}
        onOpenMutations={canEdit ? () => {
          setMapOpen(false);
          setTab("mutacoes");
          if (totalPendingDraws === 0 && data.mutationHand.length === 0) {
            setCompendiumMode("mutations");
            setCompendiumOpen(true);
          }
        } : undefined}
        levelAction={levelAction}
      />
      <AssimilacaoCompendiumDrawer
        key={compendiumMode}
        open={compendiumOpen}
        onClose={() => setCompendiumOpen(false)}
        campaignId={campaign.id}
        mode={compendiumMode}
        ownedTraitNames={data.traits.map((t) => t.name)}
        ownedMutationNames={data.mutations.map((m) => m.name)}
        canEdit={canEdit}
        onAddTrait={handleAddTraitFromCompendium}
        onAddMutation={handleAddMutationFromCompendium}
      />
    </div>
  );
}
