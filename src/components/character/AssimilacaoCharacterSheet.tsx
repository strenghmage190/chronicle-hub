"use client";
import { useSheetTab } from "./shared/SheetTabs";

import { Arsenal } from "@/components/compendium/Arsenal";
import "./assim-sheet.css";
import { FieldDecision, FieldDialog } from "./AssimFieldDialog";

import { useCharacterWrites } from "./useCharacterAutoSave";
import { changedSheetFields } from "@/lib/systems/sheetPatch";

import {
  ChevronDown,
  ChevronRight,
  Club,
  Diamond,
  Heart,
  Spade,
  ArrowLeft,
  ArrowRight,
  Undo2,
  Backpack,
  Dices,
  Loader2,
  Ellipsis,
  Sparkles,
  SlidersHorizontal,
  Pencil,
  Check,
  Smartphone,
  Star,
  Trash2,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { AssimilacaoCompendiumMode } from "@/components/character/AssimilacaoCompendiumDrawer";

const AssimilacaoCompendiumDrawer = dynamic(
  () => import("@/components/character/AssimilacaoCompendiumDrawer").then((m) => m.AssimilacaoCompendiumDrawer),
  { ssr: false },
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
import { publishSpotlight } from "@/lib/firebase/live";
import {
  adjustAssimilacaoPressureInSession,
  deleteCharacter,
  subscribeCharacter,
  manifestAssimilation,
  setAssimilacaoFavoriteRoll,
} from "@/lib/firebase/characters";
import {
  ASSIMILACAO_EQUIPMENT_PACKAGES,
  ASSIMILACAO_FAVORITE_LIMIT,
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_KNOWLEDGES,
  ASSIMILACAO_PRACTICES,
  applyDeterminationLoss,
  clampTugOfWar,
  createEmptyPendingDraws,
  formatMutationDescription,
  getAccumulatedMutationPressures,
  getAcquiredMutationLevels,
  getNaturalRecoveryAmount,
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
import { MutationMap, Specimen } from "@/components/rpg/MutationSpecimen";
import { MutationAbilities } from "@/components/rpg/MutationCard";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { readAptitude, type Aptitude } from "@/components/dice/AssimilacaoPoolSelector";
import { healthLevel } from "@/lib/dice/pendingAssimilation";
import { livingStage } from "./AssimFieldTheme";
import { AssimilationLivingVines } from "./AssimilationLivingVines";
import { AssimilationTugOfWarCard } from "./AssimilationTugOfWarCard";
import { AssimilacaoFavoriteRolls, AssimilacaoPocket } from "./AssimilacaoPocket";
import { SheetCockpitLayout } from "./shared/SheetCockpitLayout";
import { cn } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";

import { FieldBoard, useFieldBoard } from "./AssimilacaoBoard";
import { Heartbeat } from "./wizard/AssimilacaoScenes";
import { Experience, Evolution, Monitor, Pack, Pool, PurposeFile, RollStage } from "./AssimilacaoField";
import { damage, clarity } from "@/lib/systems/assimilacaoField";
import { meetsAssimilacaoTraitRequirement } from "@/lib/systems/assimilacaoRequirements";

const suits = { "♥": Heart, "♦": Diamond, "♠": Spade, "♣": Club };

function CardLabel({ text }: { text: string }) {
  const symbol = text.slice(-1);
  if (!Object.hasOwn(suits, symbol)) return <>{text}</>;
  const Suit = suits[symbol as keyof typeof suits];
  return (
    <>
      {text.slice(0, -1)}
      <Suit className="af-suit-symbol" strokeWidth={1.5} role="img" aria-label={symbol} />
    </>
  );
}

export function AssimilacaoCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const scope = JSON.stringify([campaign.id, characterId, user?.uid, isStoryteller]);
  return <InfectedRecord key={scope} scope={scope} characterId={characterId} />;
}

function InfectedRecord({ characterId, scope }: { characterId: string; scope: string }) {
  const board = useFieldBoard("chronicle:assim:board:v1:" + scope);
  const evolutionDialog = useRef<HTMLDialogElement>(null);
  const [decision, decide] = useState<
    | { action: "delete"; name: string }
    | { action: "remove"; kind: "traits" | "mutations"; id: string; name: string }
    | { action: "trait"; trait: AssimilacaoTraitCatalogEntry }
    | { action: "unmark"; code: string; level: number; name: string }
  >();
  const pressureDialog = useRef<HTMLDialogElement>(null);
  const [offsetId, setOffsetId] = useState("");
  const [wild, setWild] = useState<AssimilacaoInstinctKey | null>(null);
  const [expandedCard, expandCard] = useState("");
  const showMutation = useCallback((dialog: HTMLDialogElement | null) => {
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  const [suit, setSuit] = useState<AssimilacaoMutationCategory | null>(null);

  const organicEffects = board.layout.effects;

  // Capture before the browser moves focus into a dialog, including portals.
  useEffect(() => {
    const root = document.documentElement;
    const keyboard = () => root.setAttribute("data-assim-keyboard", "");
    const pointer = (event: PointerEvent) => {
      root.removeAttribute("data-assim-keyboard");
      if (!(event.target instanceof Element)) return;
      const trigger = event.target.closest("button, summary, [role=button]");
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      root.style.setProperty("--af-origin-x", (rect.left + rect.width / 2) + "px");
      root.style.setProperty("--af-origin-y", (rect.top + rect.height / 2) + "px");
    };
    document.addEventListener("keydown", keyboard, true);
    document.addEventListener("pointerdown", pointer, true);
    return () => {
      document.removeEventListener("keydown", keyboard, true);
      document.removeEventListener("pointerdown", pointer, true);
      root.removeAttribute("data-assim-keyboard");
      root.style.removeProperty("--af-origin-x");
      root.style.removeProperty("--af-origin-y");
    };
  }, []);
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();
  const router = useRouter();

  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [data, setData] = useState<AssimilacaoSheetData | null>(null);
  const [loading, setLoading] = useState(true);
  const { saveState, enqueue, flushPending, overlay, discard } = useCharacterWrites(
    campaign.id,
    characterId,
    pushToast,
  );
  const profileId = useId();
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [moreTools, setMoreTools] = useState(false);
  const [pocketMode, setPocketMode] = useState(false);
  const [savingFavorite, setSavingFavorite] = useState(false);

  // Dice builder selection
  const [selInstinct, setSelInstinct] = useState<AssimilacaoInstinctKey>("percepcao");
  const [aptitude, setAptitude] = useState<Aptitude>("sobrevivencia");

  // Compendium drawer
  const [compendiumOpen, setCompendiumOpen] = useState(false);
  const [compendiumMode, setCompendiumMode] = useState<AssimilacaoCompendiumMode>("traits");

  const [pkgMenuOpen, setPkgMenuOpen] = useState(false);
  const [identityPage, setIdentityPage] = useSheetTab("prontuário", "origens", ["origens","propósitos"]);
  const showPurposes = identityPage === "propósitos";
  const books = isStoryteller ? ["Mochila", "Diário de campo", "Segredos"] : ["Mochila", "Diário de campo"];
  const [notebook, setNotebook] = useSheetTab("caderno", "Mochila", books);
  const [archivePage, setArchivePage] = useSheetTab("arquivo", "mutations", ["mutations", "hand", "draw", "traits"]);
  const showTraits = archivePage === "traits";

  const [mapOpen, setMapOpen] = useState(false);
  const [projectingAppearance, setProjectingAppearance] = useState(false);
  const [manifesting, setManifesting] = useState(false);
  useEffect(() => {
    function openArchive(event: Event) {
      const target = (event as CustomEvent).detail;
      if (target?.campaign !== campaign.id || target.character !== characterId) return;
      setArchivePage("mutations");
      setSuit(null);
      board.focus("archive");
    }
    window.addEventListener("assim:archive", openArchive);
    return () => window.removeEventListener("assim:archive", openArchive);
  }, [board, campaign.id, characterId]);
  const record = useRef<HTMLDivElement>(null);
  const known = useRef<Map<string, number> | null>(null);
  useEffect(() => {
    if (!data || loading || character?.id !== characterId) {
      known.current = null;
      return;
    }
    const before = known.current;
    known.current = new Map(data.mutations.map(m => [m.id, getAcquiredMutationLevels(m).length]));
    if (!before || !organicEffects || document.documentElement.hasAttribute("data-assim-keyboard")
      || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const { id, cardCode } of data.mutations) {
      const count = known.current.get(id) ?? 0;
      if (count <= (before.get(id) ?? -1)) continue;
      const strips = record.current?.querySelectorAll<HTMLElement>(
        `[data-record="${CSS.escape(id)}"], [data-hand="${CSS.escape(cardCode)}"]`,
      );
      for (const strip of strips ?? []) {
        if (!strip.getClientRects().length) continue;
        strip.animate([
          { clipPath: "inset(0 0 95% 0)", opacity: .25 },
          { clipPath: "inset(0)", opacity: 1 },
        ], { duration: 250, easing: "cubic-bezier(.23,1,.32,1)" });
      }
    }
  }, [character?.id, characterId, loading, organicEffects, data?.mutations]);
  const manifestLock = useRef(false);
  const draftRef = useRef<AssimilacaoSheetData | null>(null);
  useEffect(() => {
    setLoading(true);
    let live = true;
    const unsub = subscribeCharacter(
      campaign.id,
      characterId,
      (doc) => {
        if (!live) return;
        if (!doc || doc.assimilationMemorialAt || (!isStoryteller && doc.userId !== user?.uid)) discard();
        const current = doc && overlay(doc);
        setCharacter(current);
        draftRef.current = current ? normalizeAssimilacaoData(current.systemData) : null;
        setData(draftRef.current);
        setLoading(false);
      },
      (err) => {
        if (!live) return;
        setCharacter(null);
        setData(null);
        setLoading(false);
        pushToast({
          title: "Erro ao carregar Infectado",
          description: formatFirebaseError(err),
          variant: "error",
        });
      },
    );
    return () => {
      live = false;
      unsub();
    };
  }, [campaign.id, characterId, pushToast, overlay, discard, user?.uid, isStoryteller]);

  const memorial = Boolean(character?.assimilationMemorialAt);
  const canEdit = Boolean(!memorial && character && user && (isStoryteller || character.userId === user.uid));

  useEffect(() => {
    if (loading || !character || character.id !== characterId) return;
    const action = window.location.hash;
    if (action !== "#editar" && action !== "#pdf") return;
    const frame = requestAnimationFrame(() => {
      window.history.replaceState(window.history.state, "", location.pathname + location.search);
      if (action === "#pdf") window.print();
      else if (canEdit) {
        setPocketMode(false);
        board.focus("identity");
        setProfileEditorOpen(true);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [loading, character, characterId, canEdit, board]);

  const patchData = useCallback(
    (updater: (prev: AssimilacaoSheetData) => AssimilacaoSheetData, meta?: Partial<CharacterData>) => {
      const prev = draftRef.current;
      if (!canEdit || !prev) return;
      const next = updater(prev);
      draftRef.current = next;
      setData(next);
      const fields = changedSheetFields(prev, next);
      if (meta) setCharacter((current) => current && { ...current, ...meta });
      enqueue({
        ...meta,
        ...(!!fields.mutations && {
          mutationEdits: { before: prev.mutations, after: next.mutations },
        }),
        ...(Object.keys(fields).length && { systemDataPatch: fields }),
      });
    },
    [canEdit, enqueue],
  );

  const handleDelete = async () => {
    if (!character || !canEdit) return;
    if (decision?.action !== "delete" || character.name !== decision.name) return;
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

  const accumulatedPressures = getAccumulatedMutationPressures(data.mutations);
  const pendingDraws = data.pendingAssimilationDraws ?? createEmptyPendingDraws();
  const totalPendingDraws = getTotalPendingDraws(pendingDraws);
  const isLostToAssimilation = data.lostToAssimilation || accumulatedPressures >= 10;

  // Selected pool calculation
  const handleRollSelectedPool = (
    useEmpenho = false,
    chosenAptitude = aptitude,
    chosenInstinct = selInstinct,
    autoRoll = false,
    other: AssimilacaoInstinctKey | null = null,
  ) => {
    if (!canEdit || (other && !data.assimilationPoints && data.determinationPoints < 2) || (useEmpenho && !data.determinationPoints)) return;
    const selected = readAptitude(data, chosenAptitude);
    const label = ASSIMILACAO_INSTINCTS.find(({ key }) => key === chosenInstinct)?.label ?? chosenInstinct;
    requestDiceRoll({
      label: other
        ? `Agir por Instinto · ${label} + ${ASSIMILACAO_INSTINCTS.find((s) => s.key === other)?.label}`
        : `${label} + ${selected.label}${useEmpenho ? " (+Empenho)" : ""}`,
      characterId: character.id,
      characterName: character.name,
      assimInstinct: chosenInstinct,
      assimAptitude: chosenAptitude,
      assimSecondInstinct: other ?? undefined,
      assimSecondValue: other ? data.instincts[other] : undefined,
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
      pushToast({
        title: "Erro ao salvar favorita",
        description: formatFirebaseError(error),
        variant: "error",
      });
    } finally {
      setSavingFavorite(false);
    }
  };

  const handleRollAssimilationTest = (overrideLevel?: number) => {
    if (!canEdit) return;
    const level = overrideLevel ?? data.assimilationLevel;
    setArchivePage("draw");
    board.focus("archive");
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
      pushToast({
        title: "Erro ao atualizar a mão",
        description: formatFirebaseError(error),
        variant: "error",
      });
    } finally {
      manifestLock.current = false;
      setManifesting(false);
    }
  };

  const patchMutationAnatomy = (
    id: string,
    fields: Partial<Pick<AssimilacaoMutationItem, "anatomicalZone" | "appearanceNote">>,
  ) =>
    patchData((previous) => ({
      ...previous,
      mutations: previous.mutations.map((mutation) =>
        mutation.id === id ? { ...mutation, ...fields } : mutation,
      ),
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
      pushToast({
        title: "Erro ao projetar mutação",
        description: formatFirebaseError(error),
        variant: "error",
      });
    } finally {
      setProjectingAppearance(false);
    }
  };

  const levelAction = (code: string, level: number) => {
    const card = mutationByCode.get(code);
    const ability = card?.levels[level - 1];
    if (!ability) return null;
    const mutation = data.mutations.find((m) => m.cardCode === code && m.name === card?.name);
    const owned = getAcquiredMutationLevels(mutation).includes(level);
    if (owned)
      return (
        <div className="af-row">
          {canEdit && (
            <button
              disabled={manifesting}
              aria-pressed="true"
              onClick={() => decide({ action: "unmark", code, level, name: ability.name })}
            >
              ✓ Desmarcar
            </button>
          )}
          <button
            type="button"
            disabled={!canEdit}
            className="btn-ghost-glass"
            onClick={() =>
              requestDiceRoll({
                label: ability.name,
                characterId,
                characterName: character.name,
                assimD6: 0,
                assimD10: 0,
                assimD12: 1,
                assimKeep: 1,
              })
            }
          >
            Rolar d12
          </button>
        </div>
      );
    const meetsLevel = data.assimilationLevel >= ability.minimum;
    const canPay = remainingSymbols(data.mutationBudget, ability.cost) !== null;
    return (
      <button
        type="button"
        aria-pressed="false"
        className="btn-accent"
        disabled={!canEdit || manifesting || !meetsLevel || !canPay}
        onClick={() => manifest({ type: "acquire", code, level })}
      >
        {!meetsLevel
          ? `Requer Assimilação ${ability.minimum}`
          : !canPay
            ? "Símbolos insuficientes"
            : "Adquirir"}
      </button>
    );
  };

  const handleAddTraitFromCompendium = (t: AssimilacaoTraitCatalogEntry, approved = false) => {
    const values = { ...data.instincts, ...data.knowledges, ...data.practices };
    const ratings = new Map(
      [...ASSIMILACAO_INSTINCTS, ...ASSIMILACAO_KNOWLEDGES, ...ASSIMILACAO_PRACTICES].map((s) => [
        s.label,
        values[s.key],
      ]),
    );
    ratings.set("Assimilação", data.assimilationLevel);
    const reason = /estágio avançado/i.test(t.name)
      ? "Disponível apenas na criação."
      : !meetsAssimilacaoTraitRequirement(t.requirement, ratings)
        ? "Requisito · " + t.requirement
        : !Number.isInteger(t.cost) || t.cost < 0 || t.cost > data.xpDisponivel
          ? "Confira o custo e o saldo de XP."
          : "";
    if (reason) {
      pushToast({ title: reason, variant: "error" });
      return;
    }
    if (!canEdit) return;
    if (!approved) return decide({ action: "trait", trait: t });
    patchData((prev) =>
      prev.xpDisponivel < t.cost || prev.traits.some((row) => row.name === t.name)
        ? prev
        : {
            ...prev,
            xpDisponivel: prev.xpDisponivel - t.cost,
            traits: [
              ...prev.traits,
              {
                name: t.name,
                requirement: t.requirement,
                description: t.description,
                cost: t.cost,
                id: t.id + "-" + Date.now(),
              },
            ],
          },
    );
    setCompendiumOpen(false);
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
    pushToast({
      title: `${m.name} (${m.cardCode}) adicionada`,
      variant: "success",
    });
  };

  const changeDeterminationLevel = (level: number) => {
    patchData((previous) => {
      const tug = clampTugOfWar(level);
      return {
        ...previous,
        ...tug,
        determinationPoints: Math.min(previous.determinationPoints, tug.determinationLevel),
        assimilationPoints:
          level < previous.determinationLevel
            ? tug.assimilationLevel
            : Math.min(previous.assimilationPoints, tug.assimilationLevel),
      };
    });
  };

  const props = { data, canEdit, patch: patchData };
  const age = data.notes.match(/^Idade: (.+)$/m)?.[1];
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
            </div>
            <div className="assim-portrait w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] p-2">
              <ImageUpload
                showPreview
                label="Retrato do infectado"
                value={character.avatarUrl ?? null}
                onChange={(url) => {
                  patchData((d) => d, { avatarUrl: url });
                }}
              />
            </div>

            <div className="grid gap-2.5 min-w-0">
              <div className="min-w-0">
                <label htmlFor={profileId + "-name"} className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Nome do Infectado
                </label>
                <input
                  id={profileId + "-name"}
                  name="name"
                  type="text"
                  defaultValue={character.name}
                  onChange={(e) => {
                    const v = e.target.value.trim();
                    if (v && v !== character.name) {
                      patchData((d) => d, { name: v });
                    }
                  }}
                  className="input-dark mt-1 w-full rounded-[var(--radius-control)] px-3 py-1.5 text-sm font-bold"
                />
              </div>
              <label>
                Idade
                <input
                  type="number"
                  min={0}
                  value={age?.match(/^\d+/)?.[0] ?? ""}
                  onChange={(e) => {
                    const years = e.target.value;
                    patchData((d) => ({
                      ...d,
                      notes: [
                        years !== "" ? `Idade: ${Math.max(0, Math.trunc(+years))} anos` : "",
                        d.notes.replace(/^Idade: [^\n]*(?:\n|$)/m, ""),
                      ]
                        .filter(Boolean)
                        .join("\n"),
                    }));
                  }}
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor={profileId + "-geracao"} className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    Geração
                  </label>
                  <input
                    id={profileId + "-geracao"}
                    name="geracao"
                    type="text"
                    value={data.geracao}
                    onChange={(e) => patchData((p) => ({ ...p, geracao: e.target.value }))}
                    className="input-dark mt-1 w-full rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor={profileId + "-xpDisponivel"} className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    XP
                  </label>
                  <input
                    id={profileId + "-xpDisponivel"}
                    name="xpDisponivel"
                    type="number"
                    min={0}
                    value={data.xpDisponivel}
                    onChange={(e) =>
                      patchData((p) => ({
                        ...p,
                        xpDisponivel: Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                      }))
                    }
                    className="input-dark font-mono-num mt-1 w-full rounded-[var(--radius-control)] px-2.5 py-1.5 text-center text-xs font-bold text-[var(--assim-spore,#b4c789)]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor={profileId + "-refugio"} className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Refúgio
                </label>
                <input
                  id={profileId + "-refugio"}
                  name="refugio"
                  type="text"
                  value={data.refugio}
                  placeholder="Refúgio"
                  onChange={(e) => patchData((p) => ({ ...p, refugio: e.target.value }))}
                  className="input-dark mt-1 w-full rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label htmlFor={profileId + "-eventoMarcante"} className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Origem 1 — Evento Marcante
                </label>
                <input
                  id={profileId + "-eventoMarcante"}
                  name="eventoMarcante"
                  type="text"
                  value={data.eventoMarcante}
                  placeholder="Ex.: Sobreviveu ao incêndio do abrigo..."
                  onChange={(e) => patchData((p) => ({ ...p, eventoMarcante: e.target.value }))}
                  className="input-dark mt-1 w-full rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label htmlFor={profileId + "-ocupacao"} className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Origem 2 — Ocupação
                </label>
                <input
                  id={profileId + "-ocupacao"}
                  name="ocupacao"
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
          <div className="af-specimen space-y-2.5">
            <div className="af-strip">
              {memorial ? "Memorial" : "Espécime vivo"} <Heartbeat />
            </div>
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
                    {character.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h1 className="font-display truncate text-lg font-bold leading-tight text-[var(--text-primary)]">
                    {character.name}
                  </h1>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="af-stamp">{data.geracao || "Pós-Colapso"}</span>
                    {data.refugio ? (
                      <span className="rounded-[var(--radius-badge)] border border-[var(--border)] bg-[var(--bg-base)]/80 px-2 py-0.5 text-[var(--text-muted)]">
                        {data.refugio}
                      </span>
                    ) : null}
                    <span className="font-mono-num rounded-[var(--radius-badge)] border border-[var(--assim-moss,#77b279)]/35 bg-[var(--bg-surface-elevated)]/85 px-2 py-0.5 font-bold text-[var(--assim-spore,#b4c789)]">
                      {age && age + " · "}
                      <Experience value={data.xpDisponivel} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="af-row af-switch no-print" role="group" aria-label="Prontuário">
        <button aria-pressed={!showPurposes} onClick={() => setIdentityPage("origens")}>
          Origens & XP
        </button>
        <button aria-pressed={showPurposes} onClick={() => setIdentityPage("propósitos")}>
          Propósitos ({data.purposes.filter((p) => p.text.trim()).length}/4)
        </button>
      </div>
      <div data-inactive={showPurposes} className="af-origins">
        {!(profileEditorOpen && canEdit) && (
          <div className="space-y-1.5 border-t border-[var(--border)] pt-2 text-[11px]">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <p className="truncate text-[var(--text-secondary)]" title={data.eventoMarcante}>
                <span className="text-[var(--text-muted)]">Evento: </span>
                {data.eventoMarcante || "—"}
              </p>
              {data.eventoMarcante && <button
                type="button"
                disabled={!canEdit}
                aria-label="Usar origem de evento"
                aria-pressed={data.eventoMarcanteUsado}
                onClick={() =>
                  patchData((p) => ({
                    ...p,
                    eventoMarcanteUsado: !p.eventoMarcanteUsado,
                  }))
                }
                className={cn(
                  "shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition",
                  data.eventoMarcanteUsado
                    ? "border-[var(--assim-moss,#77b279)]/60 bg-[var(--bg-surface-elevated)] text-[var(--assim-spore,#b4c789)]"
                    : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)] hover:text-[var(--text-secondary)]",
                )}
              >
                {data.eventoMarcanteUsado ? "Usado" : "Disponível"}
              </button>}
            </div>
            <div className="flex items-center justify-between gap-2 min-w-0">
              <p className="truncate text-[var(--text-secondary)]" title={data.ocupacao}>
                <span className="text-[var(--text-muted)]">Ocupação: </span>
                {data.ocupacao || "—"}
              </p>
              {data.ocupacao && <button
                type="button"
                disabled={!canEdit}
                aria-label="Usar origem de ocupação"
                aria-pressed={data.ocupacaoUsada}
                onClick={() =>
                  patchData((p) => ({
                    ...p,
                    ocupacaoUsada: !p.ocupacaoUsada,
                  }))
                }
                className={cn(
                  "shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition",
                  data.ocupacaoUsada
                    ? "border-[var(--assim-moss,#77b279)]/60 bg-[var(--bg-surface-elevated)] text-[var(--assim-spore,#b4c789)]"
                    : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)] hover:text-[var(--text-secondary)]",
                )}
              >
                {data.ocupacaoUsada ? "Usada" : "Disponível"}
              </button>}
            </div>
          </div>
        )}
        <div className="af-row af-session no-print">
          <small>Origens · 1 uso por sessão</small>
          <button
            disabled={!canEdit || !(data.ocupacaoUsada || data.eventoMarcanteUsado || data.equipment.some(i => i.bonuses))}
            onClick={() =>
              patchData((d) => ({
                ...d,
                ocupacaoUsada: false,
                eventoMarcanteUsado: false,
                equipment: d.equipment.map((i) => (i.bonuses ? { ...i, bonuses: 0 } : i)),
              }))
            }
          >
            ↻ Nova sessão
          </button>
        </div>
        {canEdit && (
          <button className="af-action no-print" onClick={() => evolutionDialog.current?.showModal()}>
            Evoluir · <Experience value={data.xpDisponivel} /> livres
          </button>
        )}
      </div>
      <div data-inactive={!showPurposes}>
        <PurposeFile {...props} />
      </div>
      {canEdit && profileEditorOpen ? (
        <button
          type="button"
          onClick={() => decide({ action: "delete", name: character.name })}
          className="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-red-900/60 bg-red-950/30 px-2.5 py-1.5 text-[11px] text-red-300 hover:bg-red-950/60"
        >
          <Trash2 className="h-3.5 w-3.5" /> Excluir Infectado
        </button>
      ) : null}
    </>
  );
  const stage = (
    <RollStage
      data={data}
      canEdit={canEdit}
      first={selInstinct}
      second={aptitude}
      wild={wild}
      roll={(effort) => handleRollSelectedPool(effort, aptitude, selInstinct, false, effort ? null : wild)}
    />
  );
  const balance = (
    <>
      <div className="af-balance" data-wild={!!wild}>
        <AssimilationTugOfWarCard
          data={data}
          canEdit={canEdit}
          wild={!!wild}
          onEffort={() => handleRollSelectedPool(true, aptitude, selInstinct, true)}
          onInstinct={() => {
            setWild(wild ? null : selInstinct);
            board.focus("skills");
          }}
          onClarity={() => {
            setIdentityPage("propósitos");
            board.focus("identity");
          }}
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
      </div>
      <div className="af-pressure">
        Pressões em Inoportunas · {accumulatedPressures}/10
        <div
          className="chronicle-progress"
          role="progressbar"
          aria-label="Pressões em Inoportunas"
          aria-valuenow={accumulatedPressures}
          aria-valuemin={0}
          aria-valuemax={10}
        >
          <span style={{ width: Math.min(100, accumulatedPressures * 10) + "%" }} />
        </div>
      </div>
    </>
  );
  const health = (
    <Monitor
      {...props}
      rest={() => {
        patchData((d) => ({
          ...damage(d, d.healthDamage - getNaturalRecoveryAmount(d, "rest")),
          determinationPoints: Math.min(
            d.determinationLevel,
            d.determinationPoints + 1 + d.instincts.resolucao,
          ),
        }));
        if (totalPendingDraws) {
          setArchivePage("draw");
          board.focus("archive");
        }
      }}
    />
  );
  const skills = (
    <Pool
      {...props}
      first={selInstinct}
      onFirst={setSelInstinct}
      second={aptitude}
      onSecond={setAptitude}
      wild={wild}
      onWild={setWild}
      stage={stage}
      editing={profileEditorOpen && canEdit}
      favorite={
        canEdit && (
          <button
            type="button"
            className="btn-ghost-glass inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-control)]"
            aria-label="Fixar parada selecionada nas favoritas"
            aria-pressed={isFavorite}
            title={
              isFavorite
                ? "Remover favorita"
                : favoritesFull
                  ? "Limite de cinco favoritas"
                  : "Fixar parada selecionada"
            }
            disabled={savingFavorite || (!isFavorite && favoritesFull)}
            onClick={() => void changeFavorite(selectedRoll, !isFavorite)}
          >
            <Star className={cn("size-4 text-[var(--assim-spore,#b4c789)]", isFavorite && "fill-current")} aria-hidden="true" />
          </button>
        )
      }
    />
  );
  const activeMutations = data.mutations;
  function strip(
    m: Pick<AssimilacaoMutationItem, "cardCode" | "category" | "name" | "description">,
    key: string,
    owned: number[],
    controls: React.ReactNode,
  ) {
    const card = mutationByCode.get(m.cardCode);
    const levels = card?.name === m.name ? card.levels : undefined;
    const selection = (board.layout.tabs ? "tab:" : "mural:") + key;
    const open = expandedCard === selection;
    const labels = {
      evolutiva: "Evolutiva",
      adaptativa: "Adaptativa",
      inoportuna: "Inoportuna",
      singular: "Singular",
    };
    const details = (
      <div className="af-card-body" data-inactive={!open}>
        <p>
          <AssimilationRuleText text={card?.name === m.name ? card.description : m.description} />
        </p>
        {levels && (
          <MutationAbilities levels={levels} ownedLevels={owned} action={(n) => levelAction(m.cardCode, n)} />
        )}
        <div className="af-row no-print">{controls}</div>
      </div>
    );
    const names = owned.map((n) => levels?.[n - 1]?.name).filter(Boolean);
    return (
      <div className="af-strip-card" key={key} data-hand={key.startsWith("hand-") ? m.cardCode : undefined} data-kind={m.category}>
        <button
          type="button"
          className="af-card-title"
          aria-expanded={board.layout.tabs ? open : undefined}
          aria-haspopup={board.layout.tabs ? undefined : "dialog"}
          onClick={() => expandCard(open ? "" : selection)}
        >
          <b>{m.cardCode ? <CardLabel text={m.cardCode} /> : <Sparkles size={16} aria-hidden />}</b>
          <Specimen code={m.cardCode || ""} />
          <span>
            <strong>{m.name}</strong>
            <small title={names.join(" · ")}>
              {labels[m.category]}{" "}
              {names.map((name) => (
                <em key={name}>{name}</em>
              ))}
            </small>
          </span>
          {board.layout.tabs ? <ChevronDown size={17} aria-hidden /> : <ChevronRight size={17} aria-hidden />}
        </button>
        {board.layout.tabs ? details : (
          <>
            <div className="hidden print:block">{details}</div>
            {open && (
              <FieldDialog ref={showMutation} section={labels[m.category]} title={m.name} onClose={() => expandCard("")}>
                {details}
              </FieldDialog>
            )}
          </>
        )}
      </div>
    );
  }
  const archive = (
    <>
      <div className="af-row af-switch af-archive-pages no-print" role="group" aria-label="Arquivo biológico">
        <button aria-pressed={archivePage === "mutations"} onClick={() => setArchivePage("mutations")}>Mutações ({activeMutations.length})</button>
        <button aria-pressed={archivePage === "hand"} onClick={() => setArchivePage("hand")}>Mão ({data.mutationHand.length})</button>
        <button aria-pressed={archivePage === "draw"} onClick={() => setArchivePage("draw")}>Sorteios ({totalPendingDraws})</button>
        <button aria-pressed={showTraits} onClick={() => setArchivePage("traits")}>Características ({data.traits.length})</button>
      </div>
      {!showTraits && (
        <div className="af-tools no-print">
          <span data-alert={accumulatedPressures >= 7} title="Pressões em Inoportunas">
            Pressões {accumulatedPressures}/10
            {accumulatedPressures >= 10 ? " · Perda de controle" : accumulatedPressures >= 7 ? " · Risco crítico" : ""}
          </span>
          {canEdit && (
            <button disabled={!data.assimilationLevel} onClick={() => handleRollAssimilationTest()}>
              Teste de Assimilação
            </button>
          )}
          {isStoryteller && canEdit && (
            <button disabled={manifesting} onClick={() => manifest({ type: "grant" })}>
              +1 Singular ♣
            </button>
          )}
        </div>
      )}
      <section
        data-inactive={!showTraits}
        className="assim-paper-surface rounded-[var(--radius-card)] border border-[var(--border)] p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--assim-moss)]" />
            <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
              Características de Infectado
            </h3>
          </div>
        </div>
        {data.traits.length === 0 ? (
          <p className="rounded-[var(--radius-control)] border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--text-muted)]">
            Nenhuma característica registrada. Consulte o Compêndio no topo da ficha.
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
                    <span className="text-xs font-bold text-[var(--text-primary)]">{t.name}</span>
                    <span className="font-mono-num rounded border border-[var(--assim-moss)]/30 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                      {t.cost} XP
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
                      onClick={() => decide({ action: "remove", kind: "traits", id: t.id, name: t.name })}
                      className="text-[var(--text-muted)] hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
                  <details><summary className="min-h-11 cursor-pointer py-3 text-sm">Efeito</summary>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <AssimilationRuleText text={t.description} />
                </p></details>              </div>
            ))}
          </div>
        )}
      </section>
      <section data-inactive={archivePage !== "draw"} className="af-mutations">
        {totalPendingDraws > 0 ? (
          <div className="rounded-[var(--radius-control)] border border-[var(--assim-moss,#77b279)]/40 bg-[var(--bg-surface-elevated)]/70 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[var(--assim-spore,#b4c789)]">
                  {totalPendingDraws} {totalPendingDraws === 1 ? "carta pendente" : "cartas pendentes"} para
                  manifestação
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Puxe no próximo Repouso (ou imediatamente) conforme os símbolos do Teste de Assimilação.
                </p>
              </div>
              {canEdit ? (
                <button
                  type="button"
                  disabled={manifesting}
                  onClick={() => manifest({ type: "draw" })}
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
                    tone: "border-[var(--assim-moss,#77b279)]/40 bg-[var(--bg-surface-elevated)]/85 text-[var(--assim-spore,#b4c789)]",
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
                      count > 0
                        ? tone
                        : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)]",
                    )}
                  >
                    <div>
                      <span className="block font-semibold"><CardLabel text={label} /></span>
                      <span className="font-mono-num text-xs font-bold">{count}</span>
                    </div>
                    {canEdit && count > 0 ? (
                      <button
                        type="button"
                        disabled={manifesting}
                        onClick={() => manifest({ type: "draw", category: cat })}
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
        ) : <p>Sem sorteios pendentes.</p>}
      </section>
      <section data-inactive={archivePage !== "hand"} className="af-mutations">
        {!data.mutationHand.length && !data.passedMutationCards.length && <p>Nenhuma carta na mão.</p>}
        {(data.mutationHand.length > 0 || data.passedMutationCards.length > 0) && (
          <>
            <h3>Mão de cartas</h3>
            <p className="text-xs">
              Símbolos disponíveis · Sucessos {data.mutationBudget.A} · Adaptações {data.mutationBudget.B} ·
              Pressões {data.mutationBudget.C}
            </p>
            <div className="af-deck">
              {data.mutationHand.map((code) => {
                const card = mutationByCode.get(code);
                if (!card || data.passedMutationCards.includes(code)) return null;
                const acquiredLevels = data.mutations.find(
                  (m) => m.cardCode === code && m.name === card.name,
                )?.acquiredLevels;
                return strip(
                  card,
                  "hand-" + code,
                  acquiredLevels ?? [],
                  canEdit && (
                    <button disabled={manifesting} onClick={() => manifest({ type: "pass", code })}>
                      Passar carta <ArrowRight size={15} />
                    </button>
                  ),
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
                      className="btn-ghost-glass assim-hand-action"
                      title={mutationByCode.get(code)?.name}
                    >
                      <Undo2 size={15} aria-hidden="true" />
                      Retomar <span className="font-mono-num"><CardLabel text={code} /></span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>
      <section data-inactive={archivePage !== "mutations"} className="af-mutations">
        {(activeMutations.length > 3 || suit) && <div className="af-suits no-print">
          {(["evolutiva", "adaptativa", "inoportuna", "singular"] as const).map((key, i) => (
            <button
              key={key}
              disabled={key !== suit && !activeMutations.some(m => m.category === key)}
              aria-pressed={key === suit}
              onClick={() => {
                expandCard("");
                setSuit(key === suit ? null : key);
              }}
            >
              <b><CardLabel text={["♥", "♦", "♠", "♣"][i]} /></b> {["Evolutivas", "Adaptativas", "Inoportunas", "Singulares"][i]}
            </button>
          ))}
        </div>}
        {activeMutations.length === 0 ? (
          <p>Nenhuma Assimilação manifestada ainda.</p>
        ) : (
          <div className="af-deck">
            {activeMutations.map((m) => (
              <div key={m.id} data-record={m.id} data-inactive={!!suit && m.category !== suit}>
                {strip(
                  m,
                  "owned-" + m.id,
                  getAcquiredMutationLevels(m),
                  <>
                    {m.category === "inoportuna" &&
                      (m.pressures > 0
                        ? canEdit && (
                            <button
                              onClick={() => {
                                setOffsetId(m.id);
                                pressureDialog.current?.showModal();
                              }}
                            >
                              Neutralizar Pressão
                            </button>
                          )
                        : !!m.neutralized && <strong>Efeito superado</strong>)}
                    {canEdit ? (
                      <button
                        type="button"
                        aria-label={`Remover ${m.name}`}
                        onClick={() => decide({ action: "remove", kind: "mutations", id: m.id, name: m.name })}
                        className="text-[var(--text-muted)] hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                    {(m.category === "inoportuna" || m.pressures > 0) && (
                      <div className="flex items-center gap-1.5">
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
                                      pressures: Math.min(
                                        10,
                                        Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                                      ),
                                    }
                                  : item,
                              ),
                            }))
                          }
                          className="font-mono-num w-12 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-center text-xs text-rose-300"
                        />
                      </div>
                    )}
                  </>,
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {archivePage === "mutations" &&
        suit &&
        !activeMutations.some((m) => m.category === suit) &&
        activeMutations.length > 0 && <p>Nenhuma mutação deste naipe.</p>}
    </>
  );
  const pack = (
    <>
      <div className="af-row af-bookmarks no-print">
        {books.map((label) => (
          <button key={label} aria-pressed={notebook === label} onClick={() => setNotebook(label)}>
            {label}
          </button>
        ))}
      </div>
      <div data-inactive={notebook !== "Mochila"}>
        <section className="assim-paper-surface rounded-[var(--radius-card)] border border-[var(--border)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Backpack className="h-4 w-4 text-[var(--assim-moss,#77b279)]" />
              <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                Equipamentos & Artefatos
              </h3>
            </div>
            {canEdit ? (
              <button
                type="button"
                onClick={() => setPkgMenuOpen((v) => !v)}
                aria-expanded={pkgMenuOpen}
                className="af-package px-2.5 py-1 text-xs font-semibold"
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
                    pushToast({
                      title: `${pkg.name} aplicado`,
                      variant: "success",
                    });
                  }}
                  className="af-package-choice"
                >
                  + {pkg.name}
                </button>
              ))}
            </div>
          ) : null}

          <Pack key={character.id} {...props} characterId={character.id} />
        </section>
      </div>
      <section
        data-diary=""
        data-inactive={notebook !== "Diário de campo"}
        className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-2"
      >
        <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
          Diário de campo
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

      {isStoryteller && notebook === "Segredos" && (
        <div className="no-print">
          <SecretNotesPanel
            campaignId={campaign.id}
            entityType="character"
            entityId={character.id}
            entityTitle={character.name}
          />
        </div>
      )}
    </>
  );

  return (
    <div
      ref={record}
      className="system-surface edition-sheet assim-sheet relative bg-[#090e0b] print:h-auto print:overflow-visible"
      data-edition="assimilacao"
      data-system="assimilacao"
      data-assimilation={data.assimilationLevel}
      data-depth={livingStage(data.assimilationLevel)}
      data-vitals={memorial ? "memorial" : healthLevel(data) <= 2 ? "critical" : "stable"}
      data-sync={canEdit ? saveState : undefined}
      data-fx={organicEffects ? "on" : "off"}
      data-det-low={data.determinationPoints > 0 && data.determinationPoints <= 2 ? "true" : undefined}
      data-det-zero={data.determinationPoints === 0 ? "true" : undefined}
      style={{
        "--infection": data.assimilationLevel / 10,
        "--af-fracture": 1 - data.determinationPoints / 10,
      } as React.CSSProperties}
    >
      <AssimilationLivingVines
        assimilationLevel={data.assimilationLevel}
        determinationPoints={data.determinationPoints}
        enabled={organicEffects && !memorial}
      />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <SheetCockpitLayout
          treeLabel="Corpo" bodyMap
          arsenalAction={!memorial && <Arsenal compact characterId={characterId} canEdit={canEdit} />}
          backHref={`/c/${campaign.id}/characters`}
          onRetrySave={canEdit && saveState === "error" ? flushPending : undefined}
          saveStatusText={
            saveState === "error"
              ? "Falha ao salvar"
              : memorial
                ? "Memorial · Somente leitura"
                : saveState === "saving"
                  ? "Salvando..."
                  : canEdit
                    ? "Sincronizado"
                    : "Somente leitura"
          }
          toolbar={
            canEdit &&
            data.favoriteRolls.length > 0 && (
              <AssimilacaoFavoriteRolls
                data={data}
                onRoll={rollFavorite}
                onRemove={(roll) => void changeFavorite(roll, false)}
                saving={savingFavorite}
              />
            )
          }
          mobileContent={
            !memorial && pocketMode ? (
              <AssimilacaoPocket
                name={character.name}
                data={data}
                onRoll={canEdit ? rollFavorite : undefined}
              />
            ) : undefined
          }
          headerStatus={
            <>
              <span className="font-mono-num text-xs font-bold">Saúde {healthLevel(data)} · Assimilação {data.assimilationPoints}/{data.assimilationLevel}</span>
              {canEdit && (
                <button
                  className="af-action"
                  aria-pressed={profileEditorOpen}
                  onClick={() => {
                    setProfileEditorOpen(!profileEditorOpen);
                    if (!profileEditorOpen) {
                      setPocketMode(false);
                      board.focus("identity");
                    }
                  }}
                >
                  {profileEditorOpen ? <Check size={16} aria-hidden /> : <Pencil size={16} aria-hidden />}
                  {profileEditorOpen ? "Concluir" : "Editar"}
                </button>
              )}
              <button
                type="button"
                aria-label="Exibição da ficha"
                title="Exibição, ordem dos painéis e animações"
                aria-haspopup="dialog"
                onClick={() => board.settings.current?.showModal()}
                className={cn("sheet-tool", pocketMode && "hidden lg:inline-flex")}
              >
                <SlidersHorizontal size={19} aria-hidden />
              </button>
              {!memorial && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileEditorOpen(false);
                    setMoreTools(false);
                    setPocketMode((open) => !open);
                  }}
                  aria-label={pocketMode ? "Ficha completa" : "Ficha de Bolso"}
                  aria-pressed={pocketMode}
                  className="af-pocket-toggle btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-semibold lg:hidden"
                >
                  <Smartphone className="size-4" aria-hidden="true" />
                  <span>{pocketMode ? "Ficha completa" : "Ficha de Bolso"}</span>
                </button>
              )}
              {!pocketMode && (
                <button
                  type="button"
                  className="af-more-tools"
                  aria-label="Mais ações da ficha"
                  aria-expanded={moreTools}
                  onClick={() => setMoreTools(!moreTools)}
                >
                  <Ellipsis size={19} aria-hidden="true" />
                </button>
              )}
            </>
          }
          mobileLabels={{
            vitals: "Identidade",
            center: "Diário",
            skills: "Parada",
          }}
          onOpenTree={() => setMapOpen(true)}
          onOpenDice={
            canEdit ? () => handleRollSelectedPool(false, aptitude, selInstinct, false, wild) : undefined
          }
          onOpenCompendium={() => {
            setCompendiumMode(showTraits ? "traits" : "mutations");
            setCompendiumOpen(true);
          }}
          onPrint={() => window.print()}
          leftColumn={null}
          centerColumn={null}
          rightColumn={null}
          board={
            <FieldBoard
              view={board}
              pocket={!memorial && pocketMode}
              blocks={{ identity, balance, health, skills, archive, pack }}
            />
          }
        />
      </div>
      {canEdit && decision?.action === "delete" && (
        <FieldDecision section="Prontuário" title="Excluir Infectado?" danger accept="Excluir ficha"
          match={decision.name} onClose={() => decide(undefined)} onAccept={() => void handleDelete()}>
          <p>A exclusão da ficha é permanente.</p>
        </FieldDecision>
      )}
      {canEdit && decision?.action === "remove" && (
        <FieldDecision section="Arquivo biológico" title={`Remover ${decision.name}?`} danger
          accept="Remover" onClose={() => decide(undefined)}
          onAccept={() => patchData(p => decision.kind === "traits"
            ? { ...p, traits: p.traits.filter(row => row.id !== decision.id) }
            : { ...p, mutations: p.mutations.filter(row => row.id !== decision.id) })}>
          <p>{decision.kind === "traits" ? "A remoção não devolve XP." : "Todas as habilidades adquiridas nesta carta serão removidas."}</p>
        </FieldDecision>
      )}
      {canEdit && decision?.action === "unmark" && (
        <FieldDecision section="Arquivo biológico" title={`Desmarcar ${decision.name}?`} danger
          accept="Desmarcar" onClose={() => decide(undefined)}
          onAccept={() => void manifest({ type: "unmark", code: decision.code, level: decision.level })}>
          <p>Os símbolos gastos e as Pressões serão mantidos.</p>
        </FieldDecision>
      )}
      {canEdit && decision?.action === "trait" && (
        <FieldDecision section="Características" title={decision.trait.name} accept="Comprar"
          onClose={() => decide(undefined)} onAccept={() => handleAddTraitFromCompendium(decision.trait, true)}>
          <p>A mesa autorizou esta compra por <strong>{decision.trait.cost} XP</strong>?</p>
          <p>Saldo atual · <Experience value={data.xpDisponivel} /></p>
        </FieldDecision>
      )}
      <FieldDialog ref={pressureDialog} section="Arquivo biológico" title="Neutralizar 1 Pressão">
        <p>{data.mutations.find((m) => m.id === offsetId)?.name} · Escolha o propósito concluído.</p>
        {data.purposes
          .filter((p) => p.state === "ativo" && p.text.trim())
          .map((p) => (
            <button
              key={p.id}
              className="af-primary"
              disabled={!canEdit}
              onClick={() => {
                patchData((d) => clarity(d, p.id, offsetId));
                pressureDialog.current?.close();
              }}
            >
              {p.text}
            </button>
          ))}
        {!data.purposes.some((p) => p.state === "ativo" && p.text.trim()) && (
          <small>Sem propósito ativo para concluir.</small>
        )}
        <button onClick={() => pressureDialog.current?.close()}>Cancelar</button>
      </FieldDialog>
      {canEdit && (
        <FieldDialog ref={evolutionDialog} title="Evoluir com XP" section="Prontuário">
          <Evolution
            {...props}
            traits={() => {
              evolutionDialog.current?.close();
              setCompendiumMode("traits");
              setCompendiumOpen(true);
            }}
          />
          <button className="af-primary" onClick={() => evolutionDialog.current?.close()}>Concluir</button>
        </FieldDialog>
      )}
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
        onChangeBody={
          canEdit ? (anatomyBody) => patchData((previous) => ({ ...previous, anatomyBody })) : undefined
        }
        onChangeAppearance={
          canEdit ? (id, appearanceNote) => patchMutationAnatomy(id, { appearanceNote }) : undefined
        }
        onProjectAppearance={isStoryteller ? (mutation) => void projectMutationAppearance(mutation) : undefined}
        projectingAppearance={projectingAppearance}
        onAdjustPressure={
          canEdit
            ? async (id, delta) => {
                try {
                  await adjustAssimilacaoPressureInSession(campaign.id, characterId, id, delta);
                } catch (error) {
                  pushToast({
                    title: "Erro ao ajustar Pressão",
                    description: formatFirebaseError(error),
                    variant: "error",
                  });
                }
              }
            : undefined
        }
        onMoveMutation={
          canEdit ? (id, anatomicalZone) => patchMutationAnatomy(id, { anatomicalZone }) : undefined
        }
        onOpenMutations={
          canEdit
            ? () => {
                setMapOpen(false);
                setArchivePage(totalPendingDraws ? "draw" : data.mutationHand.length ? "hand" : "mutations");
                board.focus("archive");
                if (totalPendingDraws === 0 && data.mutationHand.length === 0) {
                  setCompendiumMode("mutations");
                  setCompendiumOpen(true);
                }
              }
            : undefined
        }
        levelAction={levelAction}
      />
      <AssimilacaoCompendiumDrawer
        key={compendiumMode}
        open={compendiumOpen}
        onClose={() => setCompendiumOpen(false)}
        campaignId={campaign.id}
        mode={compendiumMode}
        xp={data.xpDisponivel}
        ownedTraitNames={data.traits.map((t) => t.name)}
        ownedMutationNames={data.mutations.map((m) => m.name)}
        canEdit={canEdit}
        onAddTrait={handleAddTraitFromCompendium}
        onAddMutation={handleAddMutationFromCompendium}
      />
    </div>
  );
}
