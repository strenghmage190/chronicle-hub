"use client";

import { applySheetFields, changedSheetFields } from "@/lib/systems/sheetPatch";

import {
  AlertTriangle,
  ArrowLeft,
  Backpack,
  BookOpen,
  Check,
  Dices,
  Dna,
  Heart,
  Loader2,
  Lock,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AssimilacaoCompendiumDrawer,
  type AssimilacaoCompendiumMode,
} from "@/components/character/AssimilacaoCompendiumDrawer";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import {
  ASSIMILACAO_MUTATIONS_CATALOG,
  type AssimilacaoMutationCatalogEntry,
  type AssimilacaoTraitCatalogEntry,
} from "@/lib/compendium/assimilacao";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
  updateAssimilacaoFields,
} from "@/lib/firebase/characters";
import {
  ASSIMILACAO_EQUIPMENT_PACKAGES,
  ASSIMILACAO_HEALTH_LEVELS,
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_KNOWLEDGES,
  ASSIMILACAO_PRACTICES,
  applyDeterminationLoss,
  applyDrawnMutation,
  clampTugOfWar,
  createEmptyPendingDraws,
  drawAssimilacaoCard,
  formatMutationDescription,
  getAccumulatedMutationPressures,
  getHealthPerLevel,
  getTotalHealthMax,
  getTotalPendingDraws,
  normalizeAssimilacaoData,
  type AssimilacaoInstinctKey,
  type AssimilacaoMutationCategory,
  type AssimilacaoMutationItem,
  type AssimilacaoSheetData,
} from "@/lib/systems/assimilacao";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { AssimilacaoPoolSelector, readAptitude, type Aptitude } from "@/components/dice/AssimilacaoPoolSelector";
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

  // Dice builder selection
  const [selInstinct, setSelInstinct] = useState<AssimilacaoInstinctKey>("percepcao");
  const [aptitude, setAptitude] = useState<Aptitude>("sobrevivencia");

  // Compendium drawer
  const [compendiumOpen, setCompendiumOpen] = useState(false);
  const [compendiumMode, setCompendiumMode] =
    useState<AssimilacaoCompendiumMode>("traits");

  // Equipment input
  const [newEquipName, setNewEquipName] = useState("");
  const [newEquipNotes, setNewEquipNotes] = useState("");

  // Recent drawn mutations summary
  const [recentDraws, setRecentDraws] = useState<
    { mutation: AssimilacaoMutationItem; upgraded: boolean }[]
  >([]);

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

  const canEdit = Boolean(
    character && user && (isStoryteller || character.userId === user.uid)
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
    if (!window.confirm(`Excluir permanentemente a ficha de "${character.name}"?`)) return;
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
  const accumulatedPressures = getAccumulatedMutationPressures(data.mutations);
  const pendingDraws = data.pendingAssimilationDraws ?? createEmptyPendingDraws();
  const totalPendingDraws = getTotalPendingDraws(pendingDraws);
  const isLostToAssimilation = data.lostToAssimilation || accumulatedPressures >= 10;

  // Selected pool calculation
  const instLabel =
    ASSIMILACAO_INSTINCTS.find((i) => i.key === selInstinct)?.label ?? selInstinct;
  const instDice = data.instincts[selInstinct] ?? 1;
  const { label: secondLabel, value: secondDice } = readAptitude(data, aptitude);

  const handleRollSelectedPool = (useEmpenho = false) => {
    requestDiceRoll({
      label: `${instLabel} + ${secondLabel}${useEmpenho ? " (+Empenho)" : ""}`,
      characterId: character.id,
      characterName: character.name,
      assimInstinct: selInstinct,
      assimAptitude: aptitude,
      assimD6: instDice,
      assimD10: secondDice,
      assimD12: 0,
      assimKeep: useEmpenho ? 2 : 1,
    });
  };

  const handleRollAssimilationTest = (overrideLevel?: number) => {
    const level = overrideLevel ?? data.assimilationLevel;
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
    patchData(() => outcome.nextData);
    if (outcome.triggeredAssimilationTest) {
      pushToast({
        title: "Estado Suscetível ativado!",
        description: `Determinação ${outcome.nextData.determinationLevel} / Assimilação ${outcome.nextData.assimilationLevel}. Role o Teste de Assimilação na bandeja.`,
        variant: "info",
      });
      handleRollAssimilationTest(outcome.nextData.assimilationLevel);
    }
  };

  const handleDrawPendingMutations = (category?: AssimilacaoMutationCategory) => {
    if (!canEdit) return;
    const categories: AssimilacaoMutationCategory[] = category
      ? [category]
      : (["evolutiva", "adaptativa", "inoportuna", "singular"] as AssimilacaoMutationCategory[]);

    let working = data;
    const drawnList: { mutation: AssimilacaoMutationItem; upgraded: boolean }[] = [];

    for (const cat of categories) {
      const count = working.pendingAssimilationDraws?.[cat] || 0;
      for (let i = 0; i < count; i++) {
        const pick = drawAssimilacaoCard(cat, ASSIMILACAO_MUTATIONS_CATALOG, working.mutations);
        if (!pick) break;
        const applied = applyDrawnMutation(
          working,
          pick.card,
          true,
          `${Date.now()}-${drawnList.length}`
        );
        working = applied.nextData;
        drawnList.push({ mutation: applied.mutation, upgraded: applied.upgraded });
      }
    }

    if (drawnList.length === 0) return;

    patchData(() => working);
    setRecentDraws(drawnList);
    pushToast({
      title:
        drawnList.length === 1
          ? `${drawnList[0].mutation.name} (${drawnList[0].mutation.cardCode}) manifestada!`
          : `${drawnList.length} Assimilações manifestadas!`,
      variant: "success",
    });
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
      {/* Header Card */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-4 items-start">
          <div className="assim-portrait w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-2">
            {canEdit ? (
              <ImageUpload
                showPreview
                label="Retrato do infectado"
                value={character.avatarUrl ?? null}
                onChange={(url) => {
                  void updateCharacter(campaign.id, character.id, { avatarUrl: url });
                }}
              />
            ) : character.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={character.avatarUrl}
                alt={character.name}
                className="max-h-48 w-full rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-24 w-full items-center justify-center text-xs text-[var(--text-muted)]">
                Sem foto
              </div>
            )}
          </div>

          <div className="grid flex-1 gap-3 w-full min-w-0">
            <div className="min-w-0">
              <label className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Nome do Infectado
              </label>
              <input
                type="text"
                disabled={!canEdit}
                defaultValue={character.name}
                onBlur={(e) => {
                  const v = e.target.value.trim();
                  if (v && v !== character.name) {
                    void updateCharacter(campaign.id, character.id, { name: v });
                  }
                }}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm font-bold text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Geração
              </label>
              <input
                type="text"
                disabled={!canEdit}
                value={data.geracao}
                onChange={(e) => patchData((p) => ({ ...p, geracao: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Refúgio / XP
              </label>
              <div className="mt-1 flex gap-1.5">
                <input
                  type="text"
                  disabled={!canEdit}
                  value={data.refugio}
                  placeholder="Refúgio"
                  onChange={(e) => patchData((p) => ({ ...p, refugio: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
                />
                <input
                  type="number"
                  min={0}
                  disabled={!canEdit}
                  value={data.xpDisponivel}
                  title="Pontos de Experiência"
                  onChange={(e) =>
                    patchData((p) => ({
                      ...p,
                      xpDisponivel: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="font-mono-num w-14 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-2 py-2 text-center text-xs font-bold text-amber-300"
                />
              </div>
            </div>

            {/* Origens */}
            <div className="min-w-0">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Origem 1 — Evento Marcante
                </label>
                <label className="flex items-center gap-1 text-[10px] text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    disabled={!canEdit}
                    checked={data.eventoMarcanteUsado}
                    onChange={(e) =>
                      patchData((p) => ({ ...p, eventoMarcanteUsado: e.target.checked }))
                    }
                  />
                  Usado na sessão
                </label>
              </div>
              <input
                type="text"
                disabled={!canEdit}
                value={data.eventoMarcante}
                placeholder="Ex.: Sobreviveu ao incêndio do abrigo..."
                onChange={(e) =>
                  patchData((p) => ({ ...p, eventoMarcante: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Origem 2 — Ocupação
                </label>
                <label className="flex items-center gap-1 text-[10px] text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    disabled={!canEdit}
                    checked={data.ocupacaoUsada}
                    onChange={(e) =>
                      patchData((p) => ({ ...p, ocupacaoUsada: e.target.checked }))
                    }
                  />
                  Usada na sessão
                </label>
              </div>
              <input
                type="text"
                disabled={!canEdit}
                value={data.ocupacao}
                placeholder="Ex.: Socorrista, Mecânico, Batedora..."
                onChange={(e) => patchData((p) => ({ ...p, ocupacao: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>
        </div>
      </section>
      {/* Cabo de Guerra */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold tracking-wider text-[var(--text-primary)] uppercase">
            Cabo de Guerra (Soma = 10)
          </h2>
          <button
            type="button"
            onClick={() => handleRollAssimilationTest()}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-950/30 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-950/50"
          >
            <Dices className="h-3.5 w-3.5" />
            Teste Assimilação (1d10 + {data.assimilationLevel}d12)
          </button>
        </div>

        <div className="assim-track" role="group" aria-label="Cabo de Guerra">
          {Array.from({ length: 10 }, (_, index) => (
            <button
              key={index}
              type="button"
              disabled={!canEdit}
              aria-label={`Determinação ${index + 1}, Assimilação ${9 - index}`}
              aria-pressed={data.determinationLevel === index + 1}
              data-human={index < data.determinationLevel}
              onClick={() => changeDeterminationLevel(index + 1)}
            />
          ))}
        </div>

        <div className="assim-resources mt-3 grid gap-2">
          {/* Determinação */}
          <div className="assim-resource p-3" data-resource="determination">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-cyan-300 uppercase">
                Determinação
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={!canEdit || data.determinationLevel <= 0}
                  onClick={() => changeDeterminationLevel(data.determinationLevel - 1)}
                  className="h-6 w-6 rounded border border-[var(--border)] bg-[var(--bg-base)] text-xs font-bold disabled:opacity-40"
                >
                  -
                </button>
                <span className="font-mono-num w-6 text-center text-sm font-bold text-cyan-200">
                  {data.determinationLevel}
                </span>
                <button
                  type="button"
                  disabled={!canEdit || data.determinationLevel >= 10}
                  onClick={() => changeDeterminationLevel(data.determinationLevel + 1)}
                  className="h-6 w-6 rounded border border-[var(--border)] bg-[var(--bg-base)] text-xs font-bold disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Pontos atuais:</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!canEdit || data.determinationPoints <= 0}
                  onClick={() =>
                    patchData((p) => ({
                      ...p,
                      determinationPoints: Math.max(0, p.determinationPoints - 1),
                    }))
                  }
                  className="rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-0.5 text-xs font-bold disabled:opacity-40"
                >
                  -1
                </button>
                <span className="font-mono-num font-bold text-[var(--text-primary)]">
                  {data.determinationPoints}/{data.determinationLevel}
                </span>
                <button
                  type="button"
                  disabled={
                    !canEdit || data.determinationPoints >= data.determinationLevel
                  }
                  onClick={() =>
                    patchData((p) => ({
                      ...p,
                      determinationPoints: Math.min(
                        p.determinationLevel,
                        p.determinationPoints + 1
                      ),
                    }))
                  }
                  className="rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-0.5 text-xs font-bold disabled:opacity-40"
                >
                  +1
                </button>
              </div>
            </div>
          </div>

          {/* Assimilação */}
          <div className="assim-resource p-3" data-resource="assimilation">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-amber-300 uppercase">
                Assimilação
              </span>
              <span className="font-mono-num text-sm font-bold text-amber-200">
                Nível {data.assimilationLevel}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Pontos cena:</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!canEdit || data.assimilationPoints <= 0}
                  onClick={() =>
                    patchData((p) => ({
                      ...p,
                      assimilationPoints: Math.max(0, p.assimilationPoints - 1),
                    }))
                  }
                  className="rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-0.5 text-xs font-bold disabled:opacity-40"
                >
                  -1
                </button>
                <span className="font-mono-num font-bold text-[var(--text-primary)]">
                  {data.assimilationPoints}/{data.assimilationLevel}
                </span>
                <button
                  type="button"
                  disabled={!canEdit}
                  title="Recupera todos os pontos ao fim da cena"
                  onClick={() =>
                    patchData((p) => ({
                      ...p,
                      assimilationPoints: p.assimilationLevel,
                    }))
                  }
                  className="rounded border border-[var(--border)] bg-[var(--bg-base)] p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {data.determinationPoints === 0 ? (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/40 bg-rose-950/40 px-2.5 py-2 text-[11px] text-rose-200">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              Estado Suscetível: nova perda reduz Determinação, sobe Assimilação e dispara mutação!
            </span>
            {canEdit && data.determinationLevel > 0 ? (
              <button
                type="button"
                onClick={handleSusceptibleDeterminationLoss}
                className="rounded-md border border-rose-400/60 bg-rose-900/60 px-2.5 py-1 text-[11px] font-bold text-rose-100 hover:bg-rose-800/70"
              >
                Perder Det. (Suscetível)
              </button>
            ) : null}
          </div>
        ) : null}

        {isLostToAssimilation ? (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500 bg-rose-950/70 px-3 py-2 text-[11px] text-rose-100">
            <span className="font-bold">
              ⚠ Perda Definitiva: Pressões em Assimilações Inoportunas atingiram {accumulatedPressures}/10. O personagem foi consumido pela Assimilação (NPC).
            </span>
            {isStoryteller && data.lostToAssimilation && accumulatedPressures < 10 ? (
              <button
                type="button"
                onClick={() => patchData((p) => ({ ...p, lostToAssimilation: false }))}
                className="rounded border border-rose-300/40 px-2 py-0.5 text-[10px] hover:bg-rose-900/60"
              >
                Reverter (Mestre)
              </button>
            ) : null}
          </div>
        ) : null}
      </section>
      {/* Instintos (d6) */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <h3 className="mb-3 text-xs font-bold tracking-wider text-amber-300 uppercase">
          Instintos (d6)
        </h3>
        <div className="space-y-2">
          {ASSIMILACAO_INSTINCTS.map(({ key, label }) => {
            const val = data.instincts[key];
            const isSelected = selInstinct === key;
            return (
              <div
                key={key}
                className={cn(
                  "flex items-center justify-between rounded-xl border px-2.5 py-2 transition",
                  isSelected
                    ? "border-amber-400/70 bg-amber-950/25"
                    : "border-[var(--border)] bg-[var(--bg-base)]/70"
                )}
              >
                <button
                  type="button"
                  onClick={() => setSelInstinct(key)}
                  className="text-left text-xs font-semibold text-[var(--text-primary)] hover:text-amber-300"
                >
                  {label}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!canEdit || val <= 1}
                    onClick={() =>
                      patchData((p) => ({
                        ...p,
                        instincts: { ...p.instincts, [key]: Math.max(1, val - 1) },
                      }))
                    }
                    className="h-6 w-6 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="assim-rating" aria-label={`${val} pontos`}>
                    <span aria-hidden="true">{"■".repeat(val)}{"□".repeat(Math.max(0, 5 - val))}</span>
                  </span>
                  <button
                    type="button"
                    disabled={!canEdit || val >= 8}
                    onClick={() =>
                      patchData((p) => ({
                        ...p,
                        instincts: { ...p.instincts, [key]: Math.min(8, val + 1) },
                      }))
                    }
                    className="h-6 w-6 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {canEdit ? (
        <button
          type="button"
          onClick={() => void handleDelete()}
          className="inline-flex items-center gap-1 rounded-lg border border-red-900/60 bg-red-950/30 px-2.5 py-1.5 text-[11px] text-red-300 hover:bg-red-950/60"
        >
          <Trash2 className="h-3.5 w-3.5" /> Excluir
        </button>
      ) : null}
    </>
  );

  const journal = (
    <>
      {/* Saúde em 6 Níveis */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-rose-400" />
            <h2 className="text-xs font-bold tracking-wider text-[var(--text-primary)] uppercase">
              Saúde ({remainingHealth}/{totalHealthMax} pts · {healthPerLevel}/nível)
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!canEdit || data.healthDamage >= totalHealthMax}
              onClick={() =>
                patchData((p) => ({
                  ...p,
                  healthDamage: Math.min(totalHealthMax, p.healthDamage + 1),
                }))
              }
              className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-2.5 py-1 text-[11px] font-semibold text-rose-200 disabled:opacity-40"
            >
              +1 Dano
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
              className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 disabled:opacity-40"
            >
              -1 Curar
            </button>
            <button
              type="button"
              disabled={!canEdit || (data.healthDamage <= 0 && totalPendingDraws === 0)}
              title={`Repouso completo: recupera Potência + 1 (${data.instincts.potencia + 1}) pts${totalPendingDraws > 0 ? ` · ${totalPendingDraws} carta(s) pendente(s)` : ""}`}
              onClick={() => {
                if (data.healthDamage > 0) {
                  patchData((p) => ({
                    ...p,
                    healthDamage: Math.max(0, p.healthDamage - (p.instincts.potencia + 1)),
                  }));
                }
                if (totalPendingDraws > 0) {
                  setTab("mutacoes");
                  pushToast({
                    title: `${totalPendingDraws} carta(s) pendente(s) no Repouso`,
                    description: "Use o painel de Cartas Pendentes para sortear suas Assimilações.",
                    variant: "info",
                  });
                }
              }}
              className={cn(
                "rounded-lg border px-2 py-1 text-[11px] disabled:opacity-40",
                totalPendingDraws > 0
                  ? "border-amber-500/60 bg-amber-950/40 font-semibold text-amber-200"
                  : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
              )}
            >
              Repouso{totalPendingDraws > 0 ? ` (+${totalPendingDraws})` : ""}
            </button>
          </div>
        </div>

        <div className="assim-health mt-3">
          {ASSIMILACAO_HEALTH_LEVELS.map((lvl, lvlIdx) => {
            const lvlStart = lvlIdx * healthPerLevel;
            const isCurrent = lvlIdx === currentHealthLevelIndex && data.healthDamage > 0;
            return (
              <div
                key={lvl.level}
                data-band={lvl.level >= 5 ? "moss" : lvl.level >= 3 ? "rust" : "blood"}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5",
                  isCurrent
                    ? "border-rose-500/50 bg-rose-950/25"
                    : "border-[var(--border)] bg-[var(--bg-base)]/60"
                )}
              >
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                  {lvl.label}
                  <small className="block text-[var(--text-muted)]">{lvl.penalty}</small>
                </span>
                <div className="flex flex-wrap gap-1">
                  {Array.from({ length: healthPerLevel }, (_, boxIdx) => {
                    const globalIndex = lvlStart + boxIdx;
                    const damaged = globalIndex < data.healthDamage;
                    return (
                      <button
                        key={boxIdx}
                        aria-label={`${lvl.label}, ponto ${boxIdx + 1}`}
                        aria-pressed={damaged}
                        type="button"
                        disabled={!canEdit}
                        onClick={() =>
                          patchData((p) => ({
                            ...p,
                            healthDamage: damaged ? globalIndex : globalIndex + 1,
                          }))
                        }
                        className={cn(
                          "assim-drop",
                          damaged
                            ? "border-rose-500 bg-rose-500/80"
                            : "border-[var(--border)] bg-[var(--bg-surface)] hover:border-rose-400"
                        )}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        {activeHealthLevel ? (
          <p className="mt-2 text-[11px] text-[var(--text-muted)]">
            Estado atual: <strong className="text-[var(--text-secondary)]">{activeHealthLevel.label}</strong> —{" "}
            {activeHealthLevel.penalty}
          </p>
        ) : null}
      </section>
      {/* Navigation Tabs */}
      <div className="assim-tabs no-print flex flex-wrap gap-2">
        {(
          [
            { id: "traits", label: `Características (${data.traits.length})` },
            { id: "propositos", label: "Propósitos" },
            {
              id: "mutacoes",
              label: `Assimilações (${data.mutations.length})${totalPendingDraws > 0 ? ` · +${totalPendingDraws}` : ""}`,
            },
            { id: "equipamentos", label: `Equipamentos (${data.equipment.length})` },
            { id: "secrets", label: "Notas Secretas" },
          ] as { id: AssimTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            aria-pressed={tab === t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-semibold transition",
              tab === t.id
                ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text-primary)]"
                : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            {t.id === "secrets" ? <Lock className="mr-1.5 inline h-3.5 w-3.5" /> : null}
            {t.label}
          </button>
        ))}
      </div>
      {/* Propósitos e características também são montados para impressão. */}
      <div className="grid gap-4">
          {/* Propósitos */}
          <section data-inactive={tab !== "propositos"} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-cyan-400" />
              <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                Propósitos (2 Pessoais + 1 Coletivo)
              </h3>
            </div>
            {data.purposes.map((purp, idx) => (
              <div
                key={purp.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                    {purp.type === "coletivo" ? "Propósito Coletivo" : `Propósito Pessoal ${idx + 1}`}
                  </span>
                  <select
                    disabled={!canEdit}
                    value={purp.state}
                    onChange={(e) =>
                      patchData((p) => ({
                        ...p,
                        purposes: p.purposes.map((item) =>
                          item.id === purp.id
                            ? {
                                ...item,
                                state: e.target.value as "ativo" | "clareza" | "inerte",
                              }
                            : item
                        ),
                      }))
                    }
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] text-[var(--text-primary)]"
                  >
                    <option value="ativo">Ativo</option>
                    <option value="clareza">Clareza de Propósito</option>
                    <option value="inerte">Inerte</option>
                  </select>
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
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                />
              </div>
            ))}
          </section>

          {/* Características */}
          <section data-inactive={tab !== "traits"} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-3">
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
                className="btn-accent inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
              >
                <BookOpen className="h-3.5 w-3.5" /> Compêndio
              </button>
            </div>
            {data.traits.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--text-muted)]">
                Nenhuma característica adicionada. Abra o Compêndio para escolher!
              </p>
            ) : (
              <div className="space-y-2">
                {data.traits.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {t.name}
                        </span>{" "}
                        <span className="text-[10px] text-amber-300">({t.cost} pts)</span>
                        {t.requirement ? (
                          <span className="ml-2 text-[10px] text-cyan-300">
                            Req: {t.requirement}
                          </span>
                        ) : null}
                      </div>
                      {canEdit ? (
                        <button
                          type="button"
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
                    <details className="assim-rule">
                      <summary>Efeito de {t.name}</summary>
                      <p><AssimilationRuleText text={t.description} /></p>
                    </details>
                    <p className="hidden print:block"><AssimilationRuleText text={t.description} /></p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

      {/* Assimilações e mutações */}
      <section data-inactive={tab !== "mutacoes"} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Dna className="h-4 w-4 text-emerald-400" />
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
                Pressões Inoportunas: {accumulatedPressures} / 10
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isStoryteller && canEdit ? (
                <button
                  type="button"
                  onClick={() =>
                    patchData((p) => ({
                      ...p,
                      pendingAssimilationDraws: {
                        ...(p.pendingAssimilationDraws ?? createEmptyPendingDraws()),
                        singular: (p.pendingAssimilationDraws?.singular || 0) + 1,
                      },
                    }))
                  }
                  className="rounded-lg border border-cyan-500/40 bg-cyan-950/30 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-950/50"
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
                className="btn-accent inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-semibold"
              >
                <BookOpen className="h-3.5 w-3.5" /> Compêndio (52 Cartas)
              </button>
            </div>
          </div>

          {totalPendingDraws > 0 ? (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-amber-200">
                    Cartas Pendentes para Manifestação ({totalPendingDraws})
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Puxe no próximo Repouso (ou imediatamente) conforme os símbolos do Teste de Assimilação.
                  </p>
                </div>
                {canEdit ? (
                  <button
                    type="button"
                    onClick={() => handleDrawPendingMutations()}
                    className="btn-accent inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold"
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
                      tone: "border-emerald-500/40 bg-emerald-950/30 text-emerald-200",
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
                      tone: "border-cyan-500/40 bg-cyan-950/30 text-cyan-200",
                    },
                  ] as const
                ).map(({ cat, label, tone }) => {
                  const count = pendingDraws[cat];
                  return (
                    <div
                      key={cat}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-[11px]",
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
                          onClick={() => handleDrawPendingMutations(cat)}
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

          {recentDraws.length > 0 ? (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-emerald-200">
                  Últimas Cartas Sorteadas ({recentDraws.length})
                </p>
                <button
                  type="button"
                  onClick={() => setRecentDraws([])}
                  className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Fechar resumo
                </button>
              </div>
              <div className="space-y-1.5">
                {recentDraws.map(({ mutation, upgraded }, i) => (
                  <div
                    key={`${mutation.id}-${i}`}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)]/80 px-2.5 py-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-num rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-bold">
                        {mutation.cardCode}
                      </span>
                      <span className="font-bold text-[var(--text-primary)]">{mutation.name}</span>
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                        {upgraded ? `Evoluiu Nível ${mutation.rank}` : "Nova"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                      <AssimilationRuleText text={mutation.description} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {data.mutations.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--border)] p-6 text-center text-xs text-[var(--text-muted)]">
              Nenhuma Assimilação manifestada ainda.
            </p>
          ) : (
            <div className="grid gap-3">
              {data.mutations.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-num rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-bold">
                        {m.cardCode}
                      </span>
                      <span className="text-xs font-bold text-[var(--text-primary)]">
                        {m.name}
                      </span>
                      <span className="text-[10px] uppercase text-[var(--text-muted)]">
                        ({m.category})
                      </span>
                    </div>
                    {canEdit ? (
                      <button
                        type="button"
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
                  </div>
                  <details className="assim-rule">
                    <summary>Efeito de {m.name}</summary>
                    <p><AssimilationRuleText text={m.description} /></p>
                  </details>
                  <p className="hidden print:block"><AssimilationRuleText text={m.description} /></p>
                  <div className="flex items-center justify-between pt-1 text-[11px]">
                    <span className="text-[var(--text-muted)]">
                      Nível: <strong className="text-amber-300">{"✦".repeat(m.rank)}</strong>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[var(--text-muted)]">Pressões:</span>
                      <input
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
                                    pressures: Math.max(0, Number(e.target.value) || 0),
                                  }
                                : item
                            ),
                          }))
                        }
                        className="font-mono-num w-12 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-center text-xs text-rose-300"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      {/* Equipamentos e notas */}
      {tab === "equipamentos" ? (
        <div className="grid gap-4">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Backpack className="h-4 w-4 text-amber-400" />
                <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                  Equipamentos & Artefatos
                </h3>
              </div>
              {canEdit ? (
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const pkg = ASSIMILACAO_EQUIPMENT_PACKAGES.find(
                      (p) => p.id === e.target.value
                    );
                    if (!pkg) return;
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
                    e.target.value = "";
                    pushToast({ title: `${pkg.name} aplicado`, variant: "success" });
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1 text-[11px] text-[var(--text-primary)]"
                >
                  <option value="">+ Pacote Inicial...</option>
                  {ASSIMILACAO_EQUIPMENT_PACKAGES.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>

            {canEdit ? (
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newEquipName}
                  onChange={(e) => setNewEquipName(e.target.value)}
                  placeholder="Novo equipamento ou artefato..."
                  className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={newEquipNotes}
                  onChange={(e) => setNewEquipNotes(e.target.value)}
                  placeholder="Obs."
                  className="w-28 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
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
                  className="btn-accent rounded-xl px-3 text-xs font-bold"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            ) : null}

            <div className="space-y-2">
              {data.equipment.map((eq) => (
                <div
                  key={eq.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[var(--text-primary)]">{eq.name}</span>
                    {eq.notes ? (
                      <span className="ml-2 text-[11px] text-[var(--text-muted)]">
                        ({eq.notes})
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      disabled={!canEdit}
                      value={eq.quality}
                      onChange={(e) =>
                        patchData((p) => ({
                          ...p,
                          equipment: p.equipment.map((item) =>
                            item.id === eq.id
                              ? {
                                  ...item,
                                  quality: e.target.value as
                                    | "Intacto"
                                    | "Desgastado"
                                    | "Quebrado",
                                }
                              : item
                          ),
                        }))
                      }
                      className="rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[11px]"
                    >
                      <option value="Intacto">Intacto</option>
                      <option value="Desgastado">Desgastado</option>
                      <option value="Quebrado">Quebrado</option>
                    </select>
                    {canEdit ? (
                      <button
                        type="button"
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

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-2">
            <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
              Anotações Gerais
            </h3>
            <textarea
              rows={8}
              disabled={!canEdit}
              value={data.notes}
              onChange={(e) => patchData((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Histórico, cicatrizes, contatos do refúgio..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-xs text-[var(--text-primary)]"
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
      {/* Quick Dice Pool Bar */}
      <div className="assim-pool no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] p-4">
        <div>
          <p className="text-xs font-bold text-[var(--text-primary)]">
            Parada Selecionada: {instLabel} ({instDice}d6) + {secondLabel} (
            {secondDice}
            d10)
          </p>
        </div>
        <AssimilacaoPoolSelector sheet={data} instinct={selInstinct} aptitude={aptitude} onInstinct={setSelInstinct} onAptitude={setAptitude} />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleRollSelectedPool(false)}
            className="btn-accent inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
          >
            <Dices className="h-4 w-4" /> Rolar Parada
          </button>
          <button
            type="button"
            disabled={data.determinationPoints <= 0}
            onClick={() => handleRollSelectedPool(true)}
            title="Gasta 1 Ponto de Determinação para manter +1 dado"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-950/30 px-3 text-xs font-semibold text-cyan-200 hover:bg-cyan-950/50 disabled:opacity-40"
          >
            + Empenho (1 Det.)
          </button>
        </div>
      </div>
      {/* Conhecimentos (d10) */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <h3 className="mb-3 text-xs font-bold tracking-wider text-emerald-300 uppercase">
          Conhecimentos (d10)
        </h3>
        <div className="space-y-2">
          {ASSIMILACAO_KNOWLEDGES.map(({ key, label }) => {
            const val = data.knowledges[key];
            const isSelected = aptitude === key;
            return (
              <div
                key={key}
                className={cn(
                  "flex items-center justify-between rounded-xl border px-2.5 py-2 transition",
                  isSelected
                    ? "border-emerald-400/70 bg-emerald-950/25"
                    : "border-[var(--border)] bg-[var(--bg-base)]/70"
                )}
              >
                <button
                  type="button"
                  onClick={() => setAptitude(key)}
                  className="text-left text-xs font-semibold text-[var(--text-primary)] hover:text-emerald-300"
                >
                  {label}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!canEdit || val <= 0}
                    onClick={() =>
                      patchData((p) => ({
                        ...p,
                        knowledges: { ...p.knowledges, [key]: Math.max(0, val - 1) },
                      }))
                    }
                    className="h-6 w-6 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="assim-rating" aria-label={`${val} pontos`}>
                    <span aria-hidden="true">{"◆".repeat(val)}{"◇".repeat(Math.max(0, 5 - val))}</span>
                  </span>
                  <button
                    type="button"
                    disabled={!canEdit || val >= 8}
                    onClick={() =>
                      patchData((p) => ({
                        ...p,
                        knowledges: { ...p.knowledges, [key]: Math.min(8, val + 1) },
                      }))
                    }
                    className="h-6 w-6 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Práticas (d10) */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <h3 className="mb-3 text-xs font-bold tracking-wider text-cyan-300 uppercase">
          Práticas (d10)
        </h3>
        <div className="space-y-2">
          {ASSIMILACAO_PRACTICES.map(({ key, label }) => {
            const val = data.practices[key];
            const isSelected = aptitude === key;
            return (
              <div
                key={key}
                className={cn(
                  "flex items-center justify-between rounded-xl border px-2.5 py-2 transition",
                  isSelected
                    ? "border-cyan-400/70 bg-cyan-950/25"
                    : "border-[var(--border)] bg-[var(--bg-base)]/70"
                )}
              >
                <button
                  type="button"
                  onClick={() => setAptitude(key)}
                  className="text-left text-xs font-semibold text-[var(--text-primary)] hover:text-cyan-300"
                >
                  {label}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!canEdit || val <= 0}
                    onClick={() =>
                      patchData((p) => ({
                        ...p,
                        practices: { ...p.practices, [key]: Math.max(0, val - 1) },
                      }))
                    }
                    className="h-6 w-6 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="assim-rating" aria-label={`${val} pontos`}>
                    <span aria-hidden="true">{"◆".repeat(val)}{"◇".repeat(Math.max(0, 5 - val))}</span>
                  </span>
                  <button
                    type="button"
                    disabled={!canEdit || val >= 8}
                    onClick={() =>
                      patchData((p) => ({
                        ...p,
                        practices: { ...p.practices, [key]: Math.min(8, val + 1) },
                      }))
                    }
                    className="h-6 w-6 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );

  return (
    <div className="assim-sheet">
      <SheetCockpitLayout
        backHref={`/c/${campaign.id}/characters`}
        saveStatusText={saving ? "Salvando..." : canEdit ? "Sincronizado" : "Somente leitura"}
        mobileLabels={{ vitals: "Identidade", center: "Diário", skills: "Parada" }}
        onOpenTree={() => router.push(`/c/${campaign.id}/relations`)}
        onOpenDice={() => handleRollSelectedPool(false)}
        onOpenCompendium={() => setCompendiumOpen(true)}
        onPrint={() => window.print()}
        leftColumn={identity}
        centerColumn={journal}
        rightColumn={skills}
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
