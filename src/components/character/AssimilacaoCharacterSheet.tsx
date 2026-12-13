"use client";

import { Arsenal } from "@/components/compendium/Arsenal";
import "./assim-sheet.css";

import { useCharacterWrites } from "./useCharacterAutoSave";
import { changedSheetFields } from "@/lib/systems/sheetPatch";

import {
  ArrowLeft,
  ArrowRight,
  Undo2,
  Backpack,
  BookOpen,
  Dices,
  Dna,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Sprout,
  Smartphone,
  Star,
  Trash2,
  UserRound,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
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
import { MutationMap } from "@/components/rpg/MutationSpecimen";
import { MutationCard } from "@/components/rpg/MutationCard";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { readAptitude, type Aptitude } from "@/components/dice/AssimilacaoPoolSelector";
import { AssimilationLivingVines } from "./AssimilationLivingVines";
import { AssimilationTugOfWarCard } from "./AssimilationTugOfWarCard";
import { AssimilacaoFavoriteRolls, AssimilacaoPocket } from "./AssimilacaoPocket";
import { SheetCockpitLayout } from "./shared/SheetCockpitLayout";
import { cn } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";

import { FieldBoard, useFieldBoard } from "./AssimilacaoBoard";
import { Heartbeat } from "./wizard/AssimilacaoScenes";
import { Evolution, Monitor, Pack, Pool, PurposeFile, RollStage } from "./AssimilacaoField";
import { damage, clarity } from "@/lib/systems/assimilacaoField";
import { meetsAssimilacaoTraitRequirement } from "@/lib/systems/assimilacaoRequirements";

export function AssimilacaoCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const scope = JSON.stringify([campaign.id, characterId, user?.uid, isStoryteller]);
  return <InfectedRecord key={scope} scope={scope} characterId={characterId} />;
}

function InfectedRecord({ characterId, scope }: { characterId: string; scope: string }) {
  const board = useFieldBoard("chronicle:assim:board:v1:" + scope);
  const evolutionDialog = useRef<HTMLDialogElement>(null);
  const pressureDialog = useRef<HTMLDialogElement>(null);
  const [offsetId, setOffsetId] = useState("");
  const [wild, setWild] = useState<AssimilacaoInstinctKey | null>(null);
  const [suit, setSuit] = useState<AssimilacaoMutationCategory | null>(null);
  const [notebook, setNotebook] = useState("Mochila");
  const organicEffects = board.layout.effects;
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
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [pocketMode, setPocketMode] = useState(false);
  const [savingFavorite, setSavingFavorite] = useState(false);

  // Dice builder selection
  const [selInstinct, setSelInstinct] = useState<AssimilacaoInstinctKey>("percepcao");
  const [aptitude, setAptitude] = useState<Aptitude>("sobrevivencia");

  // Compendium drawer
  const [compendiumOpen, setCompendiumOpen] = useState(false);
  const [compendiumMode, setCompendiumMode] = useState<AssimilacaoCompendiumMode>("traits");

  const [pkgMenuOpen, setPkgMenuOpen] = useState(false);
  const [newEquipName, setNewEquipName] = useState("");
  const [newEquipNotes, setNewEquipNotes] = useState("");

  const [mapOpen, setMapOpen] = useState(false);
  const [projectingAppearance, setProjectingAppearance] = useState(false);
  const [manifesting, setManifesting] = useState(false);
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
    if (!canEdit || (other && !data.assimilationPoints) || (useEmpenho && !data.determinationPoints)) return;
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
          ✓ Adquirido · Rolar d12
        </button>
      );
    const meetsLevel = data.assimilationLevel >= ability.minimum;
    const canPay = remainingSymbols(data.mutationBudget, ability.cost) !== null;
    return (
      <button
        type="button"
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

  const handleAddTraitFromCompendium = (t: AssimilacaoTraitCatalogEntry) => {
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
    if (!canEdit || !window.confirm("A mesa autorizou " + t.name + " por " + t.cost + " XP?")) return;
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
                  patchData((d) => d, { avatarUrl: url });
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
                        xpDisponivel: Math.max(0, Math.trunc(Number(e.target.value) || 0)),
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
                  onChange={(e) => patchData((p) => ({ ...p, eventoMarcante: e.target.value }))}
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
          <div className="af-specimen space-y-2.5">
            <div className="af-strip">
              Espécime vivo <Heartbeat />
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
                    <span className="font-mono-num rounded-[var(--radius-badge)] border border-amber-500/35 bg-amber-950/30 px-2 py-0.5 font-bold text-amber-300">
                      {age && age + " · "}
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
                    patchData((p) => ({
                      ...p,
                      eventoMarcanteUsado: !p.eventoMarcanteUsado,
                    }))
                  }
                  className={cn(
                    "shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition",
                    data.eventoMarcanteUsado
                      ? "border-amber-500/60 bg-amber-950/45 text-amber-200"
                      : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)] hover:text-[var(--text-secondary)]",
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
                    patchData((p) => ({
                      ...p,
                      ocupacaoUsada: !p.ocupacaoUsada,
                    }))
                  }
                  className={cn(
                    "shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition",
                    data.ocupacaoUsada
                      ? "border-amber-500/60 bg-amber-950/45 text-amber-200"
                      : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)] hover:text-[var(--text-secondary)]",
                  )}
                >
                  {data.ocupacaoUsada ? "Usada" : "Disponível"}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="af-row af-session no-print">
        <small>Origens · 1 uso por sessão</small>
        <button
          disabled={!canEdit}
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
          Evoluir · {data.xpDisponivel} XP livres
        </button>
      )}
      <PurposeFile {...props} />
      {canEdit && profileEditorOpen ? (
        <button
          type="button"
          onClick={() => void handleDelete()}
          className="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-red-900/60 bg-red-950/30 px-2.5 py-1.5 text-[11px] text-red-300 hover:bg-red-950/60"
        >
          <Trash2 className="h-3.5 w-3.5" /> Excluir Infectado
        </button>
      ) : null}
    </>
  );
  const central = !board.layout.tabs && !board.layout.folded.includes("balance");
  const stage = (
    <RollStage
      data={data}
      canEdit={canEdit}
      first={selInstinct}
      second={aptitude}
      wild={wild}
      roll={(effort) => handleRollSelectedPool(effort, aptitude, selInstinct, true, effort ? null : wild)}
    />
  );
  const balance = (
    <>
      <div className="af-balance" data-wild={!!wild}>
        <AssimilationTugOfWarCard
          data={data}
          canEdit={canEdit}
          isEditMode={profileEditorOpen && canEdit}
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
      <div className="af-row no-print">
        {!central && (
          <button disabled={!canEdit || !data.determinationPoints} onClick={() => handleRollSelectedPool(true)}>
            Empenho · −1 ▶
          </button>
        )}
        <button
          disabled={!canEdit || !data.determinationPoints}
          title="Ignorar uma penalidade nesta ação"
          onClick={() =>
            patchData((d) => ({
              ...d,
              determinationPoints: Math.max(0, d.determinationPoints - 1),
            }))
          }
        >
          Perseverança · −1 ▶
        </button>
        <button
          aria-pressed={!!wild}
          disabled={!canEdit || (!wild && !data.assimilationPoints)}
          onClick={() => {
            setWild(wild ? null : selInstinct);
            board.focus("skills");
          }}
        >
          Agir por Instinto
        </button>
        <button
          disabled={!canEdit || data.assimilationPoints === data.assimilationLevel}
          onClick={() =>
            patchData((d) => ({
              ...d,
              assimilationPoints: d.assimilationLevel,
            }))
          }
        >
          Fim de cena
        </button>
      </div>
      {central && stage}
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
        if (totalPendingDraws) board.focus("archive");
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
            <Star className={cn("size-4 text-amber-300", isFavorite && "fill-current")} aria-hidden="true" />
          </button>
        )
      }
    />
  );
  const archive = (
    <>
      {canEdit && (
        <button className="af-action no-print" onClick={() => evolutionDialog.current?.showModal()}>
          Evoluir · {data.xpDisponivel} XP livres
        </button>
      )}
      <section className="assim-paper-surface rounded-[var(--radius-card)] border border-[var(--border)] p-4 space-y-3">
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
                    <span className="text-xs font-bold text-[var(--text-primary)]">{t.name}</span>
                    <span className="font-mono-num rounded border border-amber-500/30 bg-amber-950/30 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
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
      <section className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-3">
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
                    : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]",
              )}
            >
              Pressões Inoportunas: {accumulatedPressures} / 10
              {accumulatedPressures >= 10
                ? " · Perda de controle"
                : accumulatedPressures >= 7
                  ? " · Risco crítico"
                  : ""}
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
                onClick={() => manifest({ type: "grant" })}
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
                      count > 0
                        ? tone
                        : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)]",
                    )}
                  >
                    <div>
                      <span className="block font-semibold">{label}</span>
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
        ) : null}

        {data.mutationHand.length > 0 && (
          <>
            <h3>Mão de cartas</h3>
            <p className="text-xs">
              Símbolos disponíveis · Sucessos {data.mutationBudget.A} · Adaptações {data.mutationBudget.B} ·
              Pressões {data.mutationBudget.C}
            </p>
            <div className="arcana-grid">
              {data.mutationHand.map((code) => {
                const card = mutationByCode.get(code);
                if (!card || data.passedMutationCards.includes(code)) return null;
                const acquiredLevels = data.mutations.find(
                  (m) => m.cardCode === code && m.name === card.name,
                )?.acquiredLevels;
                return (
                  <MutationCard
                    key={code}
                    mutation={{ ...card, acquiredLevels }}
                    progressiveReveal
                    levelAction={(level) => levelAction(code, level)}
                    actions={
                      canEdit && (
                        <button
                          type="button"
                          disabled={manifesting}
                          onClick={() => manifest({ type: "pass", code })}
                          aria-label={`Passar carta ${card.name} (${code})`}
                          className="btn-ghost-glass assim-hand-action w-full"
                        >
                          Passar carta <ArrowRight size={15} aria-hidden="true" />
                        </button>
                      )
                    }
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
                      className="btn-ghost-glass assim-hand-action"
                      title={mutationByCode.get(code)?.name}
                    >
                      <Undo2 size={15} aria-hidden="true" />
                      Retomar <span className="font-mono-num">{code}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        <div className="af-suits no-print">
          {(["evolutiva", "adaptativa", "inoportuna", "singular"] as const).map((key, i) => (
            <button key={key} aria-pressed={key === suit} onClick={() => setSuit(key === suit ? null : key)}>
              <b>{["♥", "♦", "♠", "♣"][i]}</b> {["Evolutivas", "Adaptativas", "Inoportunas", "Singulares"][i]}
            </button>
          ))}
        </div>
        <button
          className="af-action no-print"
          disabled={!canEdit || !data.assimilationLevel}
          onClick={() => handleRollAssimilationTest()}
        >
          Teste de Assimilação
        </button>
        <h3>Mutações adquiridas</h3>
        {(() => {
          const activeMutations = data.mutations.filter(
            (m) => (m.acquiredLevels?.length ?? (m.rank ? 1 : 0)) > 0,
          );
          return activeMutations.length === 0 ? (
            <p className="rounded-[var(--radius-control)] border border-dashed border-[var(--border)] p-6 text-center text-xs text-[var(--text-muted)]">
              Nenhuma Assimilação manifestada ainda.
            </p>
          ) : (
            <div className="arcana-grid">
              {activeMutations.map((m) => (
                <div key={m.id} data-inactive={!!suit && m.category !== suit}>
                  {m.category === "inoportuna" && (
                    <div className="af-row">
                      {Array.from(
                        {
                          length: Math.min(10, m.pressures + (m.neutralized ?? 0)),
                        },
                        (_, i) => (
                          <button
                            key={i}
                            disabled={!canEdit || i >= m.pressures}
                            onClick={() => {
                              setOffsetId(m.id);
                              pressureDialog.current?.showModal();
                            }}
                            title="Concluir um propósito para neutralizar uma Pressão"
                            aria-label={"Pressão " + (i + 1)}
                          >
                            {i < m.pressures ? "◉" : "✕"}
                          </button>
                        ),
                      )}
                      {m.pressures === 0 && !!m.neutralized && <strong>Efeito superado</strong>}
                    </div>
                  )}
                  <MutationCard
                    key={m.id}
                    mutation={m}
                    progressiveReveal
                    levelAction={(n) => levelAction(m.cardCode, n)}
                    actions={
                      <>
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
                      </>
                    }
                  />
                </div>
              ))}
            </div>
          );
        })()}
      </section>

      {suit && !data.mutations.some((m) => m.category === suit) && data.mutations.length > 0 && (
        <p>Nenhuma mutação deste naipe.</p>
      )}
    </>
  );
  const pack = (
    <>
      <div className="af-row no-print">
        {["Mochila", "Diário de campo", "Segredos"].map((label) => (
          <button key={label} aria-pressed={notebook === label} onClick={() => setNotebook(label)}>
            {label}
          </button>
        ))}
      </div>
      <div data-inactive={notebook !== "Mochila"}>
        {!memorial && <Arsenal label="+ Abrir Arsenal & Forja" characterId={characterId} canEdit={canEdit} />}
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
                    pushToast({
                      title: `${pkg.name} aplicado`,
                      variant: "success",
                    });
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
                aria-label="Adicionar equipamento"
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

          <Pack {...props} />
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

      {notebook === "Segredos" && (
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
      className="system-surface edition-sheet assim-sheet relative bg-[#090e0b] min-h-dvh print:h-auto print:overflow-visible"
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
          treeLabel="Corpo"
          arsenalAction={!memorial && <Arsenal characterId={characterId} canEdit={canEdit} />}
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
              {canEdit && (
                <button
                  className="af-action"
                  aria-pressed={profileEditorOpen}
                  onClick={() => {
                    setProfileEditorOpen(!profileEditorOpen);
                    if (!profileEditorOpen) board.focus("identity");
                  }}
                >
                  {profileEditorOpen ? "Concluir" : "Editar"}
                </button>
              )}
              <button
                type="button"
                aria-pressed={organicEffects}
                onClick={() => board.update({ effects: !organicEffects })}
                title="Ativar ou desativar vinhas e esporos orgânicos"
                className={cn(
                  "inline-flex min-h-[30px] items-center gap-1 rounded-[var(--radius-control)] border px-2 text-[11px] font-medium transition",
                  pocketMode && "hidden lg:inline-flex",
                  organicEffects
                    ? "border-[var(--assim-moss)]/50 bg-[var(--assim-moss)]/15 text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)]",
                )}
              >
                <Sprout className="h-3.5 w-3.5 text-[var(--af-leaf)]" />
                <span className="hidden md:inline">Esporos</span>
              </button>
              {!memorial && (
                <button
                  type="button"
                  onClick={() => setPocketMode((open) => !open)}
                  className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-semibold lg:hidden"
                >
                  <Smartphone className="size-4" aria-hidden="true" />
                  {pocketMode ? "Ficha completa" : "Ficha de Bolso"}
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
            canEdit ? () => handleRollSelectedPool(false, aptitude, selInstinct, !!wild, wild) : undefined
          }
          onOpenCompendium={() => setCompendiumOpen(true)}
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
      <dialog className="af-dialog no-print" ref={pressureDialog} aria-label="Neutralizar Pressão">
        <h3>Neutralizar 1 Pressão</h3>
        <p>{data.mutations.find((m) => m.id === offsetId)?.name} · Escolha o propósito concluído.</p>
        {data.purposes
          .filter((p) => p.state === "ativo" && p.text.trim())
          .map((p) => (
            <button
              key={p.id}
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
      </dialog>
      {canEdit && (
        <dialog ref={evolutionDialog} className="af-dialog no-print" aria-label="Evoluir com XP">
          <Evolution
            {...props}
            traits={() => {
              evolutionDialog.current?.close();
              setCompendiumMode("traits");
              setCompendiumOpen(true);
            }}
          />
          <button onClick={() => evolutionDialog.current?.close()}>Concluir</button>
        </dialog>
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
