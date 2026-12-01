"use client";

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
import type {
  AssimilacaoMutationCatalogEntry,
  AssimilacaoTraitCatalogEntry,
} from "@/lib/compendium/assimilacao";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
} from "@/lib/firebase/characters";
import {
  ASSIMILACAO_EQUIPMENT_PACKAGES,
  ASSIMILACAO_HEALTH_LEVELS,
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_KNOWLEDGES,
  ASSIMILACAO_PRACTICES,
  clampTugOfWar,
  getAccumulatedMutationPressures,
  getHealthPerLevel,
  getTotalHealthMax,
  normalizeAssimilacaoData,
  type AssimilacaoInstinctKey,
  type AssimilacaoKnowledgeKey,
  type AssimilacaoMutationCategory,
  type AssimilacaoPracticeKey,
  type AssimilacaoSheetData,
} from "@/lib/systems/assimilacao";
import { cn } from "@/lib/utils";
import type { CampaignMember, CharacterData } from "@/lib/v5/types";

type AssimTab = "aptidoes" | "propositos" | "mutacoes" | "equipamentos" | "secrets";

export function AssimilacaoCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();
  const router = useRouter();

  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [data, setData] = useState<AssimilacaoSheetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<AssimTab>("aptidoes");

  // Dice builder selection
  const [selInstinct, setSelInstinct] = useState<AssimilacaoInstinctKey>("percepcao");
  const [selSecondKind, setSelSecondKind] = useState<"knowledge" | "practice" | "instinct">(
    "practice"
  );
  const [selKnowledge, setSelKnowledge] = useState<AssimilacaoKnowledgeKey>("biologia");
  const [selPractice, setSelPractice] = useState<AssimilacaoPracticeKey>("sobrevivencia");
  const [selSecondInstinct, setSelSecondInstinct] =
    useState<AssimilacaoInstinctKey>("reacao");

  // Compendium drawer
  const [compendiumOpen, setCompendiumOpen] = useState(false);
  const [compendiumMode, setCompendiumMode] =
    useState<AssimilacaoCompendiumMode>("traits");

  // Equipment input
  const [newEquipName, setNewEquipName] = useState("");
  const [newEquipNotes, setNewEquipNotes] = useState("");

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLoading(true);
    const unsub = subscribeCharacter(
      campaign.id,
      characterId,
      (doc) => {
        setCharacter(doc);
        if (doc) setData(normalizeAssimilacaoData(doc.systemData));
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
    return () => unsub();
  }, [campaign.id, characterId, pushToast]);

  const canEdit = Boolean(
    character && user && (isStoryteller || character.userId === user.uid)
  );

  const persist = useCallback(
    (nextData: AssimilacaoSheetData, meta?: Partial<CharacterData>) => {
      if (!canEdit) return;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      setSaving(true);
      saveTimerRef.current = setTimeout(async () => {
        try {
          await updateCharacter(campaign.id, characterId, {
            ...meta,
            systemData: nextData as unknown as Record<string, unknown>,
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
      }, 320);
    },
    [campaign.id, canEdit, characterId, pushToast]
  );

  const patchData = useCallback(
    (updater: (prev: AssimilacaoSheetData) => AssimilacaoSheetData, meta?: Partial<CharacterData>) => {
      setData((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        persist(next, meta);
        return next;
      });
    },
    [persist]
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

  // Selected pool calculation
  const instLabel =
    ASSIMILACAO_INSTINCTS.find((i) => i.key === selInstinct)?.label ?? selInstinct;
  const instDice = data.instincts[selInstinct] ?? 1;
  const secondLabel =
    selSecondKind === "knowledge"
      ? ASSIMILACAO_KNOWLEDGES.find((k) => k.key === selKnowledge)?.label ?? selKnowledge
      : selSecondKind === "practice"
        ? ASSIMILACAO_PRACTICES.find((p) => p.key === selPractice)?.label ?? selPractice
        : ASSIMILACAO_INSTINCTS.find((i) => i.key === selSecondInstinct)?.label ??
          selSecondInstinct;
  const secondDice =
    selSecondKind === "knowledge"
      ? data.knowledges[selKnowledge] ?? 0
      : selSecondKind === "practice"
        ? data.practices[selPractice] ?? 0
        : data.instincts[selSecondInstinct] ?? 1;

  const isAssimilatedRoll = selSecondKind === "instinct";

  const handleRollSelectedPool = (useEmpenho = false) => {
    const keep = 1 + (useEmpenho ? 1 : 0) + (isAssimilatedRoll ? 1 : 0);
    if (useEmpenho && data.determinationPoints > 0 && canEdit) {
      patchData((prev) => ({
        ...prev,
        determinationPoints: Math.max(0, prev.determinationPoints - 1),
      }));
    }
    if (isAssimilatedRoll && data.assimilationPoints > 0 && canEdit) {
      patchData((prev) => ({
        ...prev,
        assimilationPoints: Math.max(0, prev.assimilationPoints - 1),
      }));
    }
    requestDiceRoll({
      label: `${instLabel} + ${secondLabel}${isAssimilatedRoll ? " (Assimilada)" : ""}${useEmpenho ? " (+Empenho)" : ""}`,
      characterId: character.id,
      characterName: character.name,
      assimD6: isAssimilatedRoll ? 0 : instDice,
      assimD10: isAssimilatedRoll ? 0 : secondDice,
      assimD12: isAssimilatedRoll ? instDice + secondDice : 0,
      assimKeep: keep,
    });
  };

  const handleRollAssimilationTest = () => {
    requestDiceRoll({
      label: `Teste de Assimilação (Nível ${data.assimilationLevel})`,
      characterId: character.id,
      characterName: character.name,
      assimD6: 0,
      assimD10: 1,
      assimD12: data.assimilationLevel,
      assimKeep: Math.max(1, 1 + data.assimilationLevel),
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
          description: m.levelOne ? `${m.description} — Nível 1: ${m.levelOne}` : m.description,
        },
      ],
    }));
    pushToast({ title: `${m.name} (${m.cardCode}) adicionada`, variant: "success" });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/c/${campaign.id}/characters`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Voltar às fichas
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-[var(--text-muted)]">
            {saving ? "Salvando..." : canEdit ? "Sincronizado" : "Somente leitura"}
          </span>
          {canEdit ? (
            <button
              type="button"
              onClick={() => void handleDelete()}
              className="inline-flex items-center gap-1 rounded-lg border border-red-900/60 bg-red-950/30 px-2.5 py-1.5 text-[11px] text-red-300 hover:bg-red-950/60"
            >
              <Trash2 className="h-3.5 w-3.5" /> Excluir
            </button>
          ) : null}
        </div>
      </div>

      {/* Header Card */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-base)]">
            {canEdit ? (
              <ImageUpload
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
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-[var(--text-muted)]">
                Sem foto
              </div>
            )}
          </div>

          <div className="grid flex-1 gap-3 sm:grid-cols-4">
            <div className="sm:col-span-2">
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
            <div className="sm:col-span-2">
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

            <div className="sm:col-span-2">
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

      {/* Cabo de Guerra + Saúde */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Cabo de Guerra */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold tracking-wider text-[var(--text-primary)] uppercase">
              Cabo de Guerra (Soma = 10)
            </h2>
            <button
              type="button"
              onClick={handleRollAssimilationTest}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-950/30 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-950/50"
            >
              <Dices className="h-3.5 w-3.5" />
              Teste Assimilação (1d10 + {data.assimilationLevel}d12)
            </button>
          </div>

          {/* Visual Bar */}
          <div className="mt-3 flex h-3 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-base)]">
            <div
              className="bg-cyan-500 transition-all"
              style={{ width: `${data.determinationLevel * 10}%` }}
            />
            <div
              className="bg-amber-500 transition-all"
              style={{ width: `${data.assimilationLevel * 10}%` }}
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            {/* Determinação */}
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-cyan-300 uppercase">
                  Determinação
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={!canEdit || data.determinationLevel <= 0}
                    onClick={() =>
                      patchData((p) => {
                        const tug = clampTugOfWar(p.determinationLevel - 1);
                        return {
                          ...p,
                          ...tug,
                          determinationPoints: Math.min(
                            p.determinationPoints,
                            tug.determinationLevel
                          ),
                          assimilationPoints: tug.assimilationLevel,
                        };
                      })
                    }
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
                    onClick={() =>
                      patchData((p) => {
                        const tug = clampTugOfWar(p.determinationLevel + 1);
                        return {
                          ...p,
                          ...tug,
                          assimilationPoints: Math.min(
                            p.assimilationPoints,
                            tug.assimilationLevel
                          ),
                        };
                      })
                    }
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
            <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3">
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
            <p className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/40 px-2.5 py-1.5 text-[11px] text-rose-200">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              Estado Suscetível: nova perda reduz Determinação, sobe Assimilação e dispara mutação!
            </p>
          ) : null}
        </section>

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
                disabled={!canEdit || data.healthDamage <= 0}
                title={`Repouso completo: recupera Potência + 1 (${data.instincts.potencia + 1}) pts`}
                onClick={() =>
                  patchData((p) => ({
                    ...p,
                    healthDamage: Math.max(0, p.healthDamage - (p.instincts.potencia + 1)),
                  }))
                }
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-[11px] text-[var(--text-secondary)] disabled:opacity-40"
              >
                Repouso
              </button>
            </div>
          </div>

          <div className="mt-3 space-y-1.5">
            {ASSIMILACAO_HEALTH_LEVELS.map((lvl, lvlIdx) => {
              const lvlStart = lvlIdx * healthPerLevel;
              const isCurrent = lvlIdx === currentHealthLevelIndex && data.healthDamage > 0;
              return (
                <div
                  key={lvl.level}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5",
                    isCurrent
                      ? "border-rose-500/50 bg-rose-950/25"
                      : "border-[var(--border)] bg-[var(--bg-base)]/60"
                  )}
                >
                  <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                    {lvl.label}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {Array.from({ length: healthPerLevel }, (_, boxIdx) => {
                      const globalIndex = lvlStart + boxIdx;
                      const damaged = globalIndex < data.healthDamage;
                      return (
                        <button
                          key={boxIdx}
                          type="button"
                          disabled={!canEdit}
                          onClick={() =>
                            patchData((p) => ({
                              ...p,
                              healthDamage: damaged ? globalIndex : globalIndex + 1,
                            }))
                          }
                          className={cn(
                            "h-4 w-4 rounded border transition",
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
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "aptidoes", label: "Aptidões & Rolador" },
            { id: "propositos", label: `Propósitos & Características (${data.traits.length})` },
            { id: "mutacoes", label: `Assimilações (${data.mutations.length})` },
            { id: "equipamentos", label: `Equipamentos (${data.equipment.length})` },
            { id: "secrets", label: "Notas Secretas" },
          ] as { id: AssimTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-xl border px-3.5 py-2 text-xs font-semibold transition",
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

      {/* TAB 1: Aptidões + Montador de Parada */}
      {tab === "aptidoes" ? (
        <div className="space-y-4">
          {/* Quick Dice Pool Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] p-4">
            <div>
              <p className="text-xs font-bold text-[var(--text-primary)]">
                Parada Selecionada: {instLabel} ({instDice}d6) + {secondLabel} (
                {secondDice}
                {isAssimilatedRoll ? "d6→d12" : "d10"})
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Clique em qualquer Instinto e em qualquer Conhecimento/Prática abaixo para montar a parada.
              </p>
            </div>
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

          <div className="grid gap-4 md:grid-cols-3">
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
                        <span className="font-mono-num w-5 text-center text-xs font-bold text-amber-300">
                          {val}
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

            {/* Conhecimentos (d10) */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
              <h3 className="mb-3 text-xs font-bold tracking-wider text-emerald-300 uppercase">
                Conhecimentos (d10)
              </h3>
              <div className="space-y-2">
                {ASSIMILACAO_KNOWLEDGES.map(({ key, label }) => {
                  const val = data.knowledges[key];
                  const isSelected = selSecondKind === "knowledge" && selKnowledge === key;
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
                        onClick={() => {
                          setSelSecondKind("knowledge");
                          setSelKnowledge(key);
                        }}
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
                        <span className="font-mono-num w-5 text-center text-xs font-bold text-emerald-300">
                          {val}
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
                  const isSelected = selSecondKind === "practice" && selPractice === key;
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
                        onClick={() => {
                          setSelSecondKind("practice");
                          setSelPractice(key);
                        }}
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
                        <span className="font-mono-num w-5 text-center text-xs font-bold text-cyan-300">
                          {val}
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
          </div>
        </div>
      ) : null}

      {/* TAB 2: Propósitos & Características */}
      {tab === "propositos" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Propósitos */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-3">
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
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-3">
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
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {t.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : null}

      {/* TAB 3: Assimilações & Mutações */}
      {tab === "mutacoes" ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-3">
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

          {data.mutations.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--border)] p-6 text-center text-xs text-[var(--text-muted)]">
              Nenhuma Assimilação manifestada ainda.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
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
                  <p className="text-xs text-[var(--text-secondary)]">{m.description}</p>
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
      ) : null}

      {/* TAB 4: Equipamentos & Notas */}
      {tab === "equipamentos" ? (
        <div className="grid gap-4 lg:grid-cols-2">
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
              <div className="flex gap-2">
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

      {/* TAB 5: Secret Notes */}
      {tab === "secrets" ? (
        <SecretNotesPanel
          campaignId={campaign.id}
          entityType="character"
          entityId={character.id}
          entityTitle={character.name}
        />
      ) : null}

      <AssimilacaoCompendiumDrawer
        open={compendiumOpen}
        onClose={() => setCompendiumOpen(false)}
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
