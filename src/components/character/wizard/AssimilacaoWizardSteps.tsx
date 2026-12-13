"use client";

import { AlertTriangle, Check, Plus, Search, Shield, Sparkles, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { CollectibleArcanaCard } from "@/components/rpg/CollectibleArcanaCard";
import { Specimen } from "@/components/rpg/MutationSpecimen";
import { creationDraftKey, draftField, useRitualDraft } from "./useRitualDraft";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { ASSIMILACAO_TRAITS_CATALOG } from "@/lib/compendium/assimilacao";
import { useWizardCatalog } from "@/lib/compendium/wizardCatalog";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCharacter } from "@/lib/firebase/characters";
import {
  ASSIMILACAO_GENERATIONS,
  ASSIMILACAO_HEALTH_LEVELS,
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_KNOWLEDGES,
  ASSIMILACAO_PRACTICES,
  clampTugOfWar,
  createDefaultAssimilacaoData,
  getHealthPerLevel,
  getTotalHealthMax,
  type AssimilacaoInstinctKey,
  type AssimilacaoKnowledgeKey,
  type AssimilacaoPracticeKey,
  type AssimilacaoTraitItem,
} from "@/lib/systems/assimilacao";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import {
  ASSIMILACAO_APTITUDE_BUDGET,
  ASSIMILACAO_APTITUDE_MAX_CREATION,
  ASSIMILACAO_INSTINCT_BUDGET,
  ASSIMILACAO_INSTINCT_MAX_CREATION,
  ASSIMILACAO_STARTING_XP,
  getAssimilacaoAptitudeXp,
  meetsAssimilacaoTraitRequirement,
  validateAssimilacaoCreation,
  type AssimilacaoAptitudeKey,
} from "@/lib/systems/wizardRules";
import { cn } from "@/lib/utils";
import type { Campaign } from "@/lib/v5/types";
import { WizardShell, type WizardMode, type WizardStepDef } from "./WizardShell";

import { JournalEntry } from "./AssimilacaoJournal";
import { AssimilacaoBench, BenchTension } from "./AssimilacaoBench";
import "./assimilacao-journal.css";
import "./assimilacao-bench.css";

interface AssimilacaoWizardStepsProps {
  open: boolean;
  onClose: () => void;
  campaign: Campaign;
  userId: string;
  defaultPlayerName: string;
  isStoryteller: boolean;
  onCreated: (characterId: string) => void;
  initialMode?: WizardMode;
}

const STEPS: readonly WizardStepDef[] = [
  { id: "concepcao", label: "Concepção" },
  { id: "origens", label: "Origens" },
  { id: "propositos", label: "Propósitos" },
  { id: "aptidoes", label: "Aptidões" },
  { id: "revisao", label: "Cabo de guerra e saúde" },
  { id: "caracteristicas", label: "Características" },
];

const INFECTADO_PORTRAITS = ASSIMILACAO_ART_GALLERY.filter(
  (asset) => asset.category === "infectados"
);

function SquarePipRating({
  value,
  min = 0,
  max = 5,
  onChange,
}: {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: max }, (_, idx) => {
        const dotValue = idx + 1;
        const filled = dotValue <= value;
        return (
          <button
            key={dotValue}
            type="button"
            onClick={() => {
              if (dotValue === value && value > min) {
                onChange(Math.max(min, dotValue - 1));
              } else {
                onChange(Math.max(min, dotValue));
              }
            }}
            aria-label={`Definir para ${dotValue}`}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded border text-xs transition",
              filled
                ? "border-amber-400 bg-amber-500 text-stone-950 font-bold"
                : "border-white/15 bg-black/40 text-zinc-500 hover:border-amber-400/50"
            )}
          >
            ■
          </button>
        );
      })}
    </div>
  );
}

function DiamondPipRating({
  value,
  max = 5,
  onChange,
}: {
  value: number;
  max?: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: max }, (_, idx) => {
        const dotValue = idx + 1;
        const filled = dotValue <= value;
        return (
          <button
            key={dotValue}
            type="button"
            onClick={() => onChange(dotValue === value ? dotValue - 1 : dotValue)}
            aria-label={`Definir para ${dotValue}`}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded border text-xs transition",
              filled
                ? "border-[var(--assim-moss,#74804c)] bg-[var(--assim-moss,#74804c)]/85 text-stone-950 font-bold"
                : "border-white/15 bg-black/40 text-zinc-500 hover:border-[var(--assim-moss,#74804c)]/50"
            )}
          >
            ◆
          </button>
        );
      })}
    </div>
  );
}

function isAdvancedStageTrait(idOrName: string): boolean {
  const norm = idOrName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return norm.includes("estagio avancado") || norm.includes("est-gio-avan-ado");
}

export function AssimilacaoWizardSteps({
  open,
  onClose,
  campaign,
  userId,
  defaultPlayerName,
  isStoryteller,
  onCreated,
  initialMode = "guided",
}: AssimilacaoWizardStepsProps) {
  const { pushToast } = useToast();
  const [mode, setMode] = useState<WizardMode>(initialMode);
  const [stepIndex, setStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [age, setAge] = useState("");
  const [memory, setMemory] = useState("");
  const [allyPurpose, setAllyPurpose] = useState("");
  const [supported, setSupported] = useState(false);
  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(INFECTADO_PORTRAITS[0]?.src ?? null);
  const [geracao, setGeracao] = useState<string>("Pós-Colapso");
  const [refugio, setRefugio] = useState("");
  const [eventoMarcante, setEventoMarcante] = useState("");
  const [ocupacao, setOcupacao] = useState("");

  const [instincts, setInstincts] = useState<Record<AssimilacaoInstinctKey, number>>({
    influencia: 1,
    percepcao: 1,
    potencia: 1,
    reacao: 1,
    resolucao: 1,
    sagacidade: 1,
  });

  const [knowledges, setKnowledges] = useState<Record<AssimilacaoKnowledgeKey, number>>({
    biologia: 0,
    erudicao: 0,
    engenharia: 0,
    geografia: 0,
    medicina: 0,
    seguranca: 0,
  });

  const [practices, setPractices] = useState<Record<AssimilacaoPracticeKey, number>>({
    armas: 0,
    atletismo: 0,
    expressao: 0,
    furtividade: 0,
    manufaturas: 0,
    sobrevivencia: 0,
  });

  const [aptitudeUpgrades, setAptitudeUpgrades] = useState<Partial<Record<AssimilacaoAptitudeKey, number>>>({});

  const [personalPurpose1, setPersonalPurpose1] = useState("");
  const [personalPurpose2, setPersonalPurpose2] = useState("");
  const [collectivePurpose, setCollectivePurpose] = useState("");

  const [selectedTraits, setSelectedTraits] = useState<AssimilacaoTraitItem[]>([]);
  const [traitQuery, setTraitQuery] = useState("");

  const [determinationLevel, setDeterminationLevel] = useState(9);
  const [allowHouseRules, setAllowHouseRules] = useState(false);

  const draft = useRitualDraft(creationDraftKey("assimilacao", campaign.id, userId), {
    stepIndex: {
      value: STEPS[stepIndex].id,
      restore(saved: unknown) {
        // O fluxo anterior gravava índices e sempre ativava a proposta do jogador.
        if (typeof saved === "number" && Number.isInteger(saved) && saved >= 0 && saved < 5) {
          setStepIndex([0, 3, 3, 2, 4][saved]);
          setSupported(true);
          return;
        }
        const index = STEPS.findIndex(step => step.id === saved);
        if (index >= 0) setStepIndex(index);
      },
    },
    age: draftField(age, setAge),
    memory: draftField(memory, setMemory),
    allyPurpose: draftField(allyPurpose, setAllyPurpose),
    supported: draftField(supported, setSupported),
    mode: draftField(mode, value => setMode(value === "quick" ? "quick" : "guided")),
    name: draftField(name, setName),
    playerName: draftField(playerName, setPlayerName),
    avatarUrl: draftField(avatarUrl ?? "", value => setAvatarUrl(value || null)),
    allowHouseRules: draftField(allowHouseRules, value => setAllowHouseRules(isStoryteller && value)),
    geracao: draftField(geracao, setGeracao),
    refugio: draftField(refugio, setRefugio),
    eventoMarcante: draftField(eventoMarcante, setEventoMarcante),
    ocupacao: draftField(ocupacao, setOcupacao),
    instincts: draftField(instincts, setInstincts),
    knowledges: draftField(knowledges, setKnowledges),
    practices: draftField(practices, setPractices),
    aptitudeUpgrades: draftField(aptitudeUpgrades, setAptitudeUpgrades),
    personalPurpose1: draftField(personalPurpose1, setPersonalPurpose1),
    personalPurpose2: draftField(personalPurpose2, setPersonalPurpose2),
    collectivePurpose: draftField(collectivePurpose, setCollectivePurpose),
    selectedTraits: draftField(selectedTraits, setSelectedTraits),
    determinationLevel: draftField(determinationLevel, setDeterminationLevel),
  });

  const strict = mode === "guided" && !allowHouseRules;

  const { items: catalogItems } = useWizardCatalog({
    campaignId: campaign.id,
    system: "assimilacao",
    isStoryteller,
    allowPlayerHomebrew: campaign.allowPlayerHomebrew,
  });

  const traitOptions = useMemo(() => {
    const official = ASSIMILACAO_TRAITS_CATALOG.map((t) => ({
      id: t.id,
      name: t.name,
      cost: t.cost,
      requirement: t.requirement,
      description: t.description,
      origem: "oficial" as const,
    }));

    const homebrew = catalogItems
      .filter(
        (item) =>
          item.origem === "homebrew" &&
          /caracter|vantagem|habilidade|talento/i.test(item.categoria)
      )
      .map((item) => ({
        id: item.id,
        name: item.nome,
        cost: Number.parseInt(item.nivelOuCirculo || "1", 10) || 1,
        requirement: item.prerequisitos,
        description: item.descricao,
        origem: "homebrew" as const,
      }));

    const combined = [...homebrew, ...official];
    const q = traitQuery.trim().toLowerCase();
    if (!q) return combined;
    return combined.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.requirement.toLowerCase().includes(q)
    );
  }, [catalogItems, traitQuery]);

  const quickData = useMemo(() => createDefaultAssimilacaoData(), []);
  const displayedInstincts = mode === "quick" ? quickData.instincts : instincts;
  const instinctTotal = Object.values(displayedInstincts).reduce((sum, v) => sum + v, 0);
  const hasAdvancedStage = selectedTraits.some(
    (t) => isAdvancedStageTrait(t.id) || isAdvancedStageTrait(t.name)
  );
  const canAdjustDetermination = !strict || isStoryteller;
  const minDetermination = strict && !hasAdvancedStage ? 1 : 0;
  const maxDetermination = strict ? 9 - Number(hasAdvancedStage) : 10;
  const validation = useMemo(
    () =>
      validateAssimilacaoCreation({
        instincts,
        knowledges,
        practices,
        selectedTraits,
        aptitudeUpgrades: strict ? aptitudeUpgrades : undefined,
        determinationLevel,
        startingDeterminationLevel: isStoryteller ? determinationLevel + Number(hasAdvancedStage) : undefined,
        hasAdvancedStage,
      }),
    [instincts, knowledges, practices, selectedTraits, strict, aptitudeUpgrades, determinationLevel, hasAdvancedStage, isStoryteller]
  );
  const {
    instinctSpent,
    aptitudeSpent,
    traitsCostTotal,
    aptitudeXp,
    xpRemaining,
  } = validation;
  const knowledgeSpent = Object.values(knowledges).reduce((sum, v) => sum + v, 0);
  const practiceSpent = Object.values(practices).reduce((sum, v) => sum + v, 0);

  const healthPerLevel = getHealthPerLevel(displayedInstincts.potencia, displayedInstincts.resolucao);
  const healthMax = getTotalHealthMax(displayedInstincts.potencia, displayedInstincts.resolucao);
  const tugOfWar = clampTugOfWar(mode === "quick" ? 9 : determinationLevel);
  const [blockedTraitWarning, setBlockedTraitWarning] = useState<{
    name: string;
    requirement: string;
  } | null>(null);

  const ratingsMap = useMemo(() => {
    const map = new Map<string, number>([
      ["Assimilação", 10 - tugOfWar.determinationLevel],
      ...ASSIMILACAO_INSTINCTS.map(({ key, label }) => [label, instincts[key]] as const),
      ...ASSIMILACAO_KNOWLEDGES.map(({ key, label }) => [
        label,
        (knowledges[key] ?? 0) + (aptitudeUpgrades[key] ?? 0),
      ] as const),
      ...ASSIMILACAO_PRACTICES.map(({ key, label }) => [
        label,
        (practices[key] ?? 0) + (aptitudeUpgrades[key] ?? 0),
      ] as const),
    ]);
    return map;
  }, [tugOfWar.determinationLevel, instincts, knowledges, practices, aptitudeUpgrades]);

  const invalidSelectedTraits = useMemo(
    () =>
      selectedTraits.filter(
        (t) =>
          t.requirement &&
          !meetsAssimilacaoTraitRequirement(t.requirement, ratingsMap),
      ),
    [selectedTraits, ratingsMap],
  );

  const toggleTrait = (trait: {
    id: string;
    name: string;
    cost: number;
    requirement: string;
    description: string;
  }) => {
    const exists = selectedTraits.some((t) => t.id === trait.id);
    if (
      !exists &&
      strict &&
      trait.requirement &&
      !meetsAssimilacaoTraitRequirement(trait.requirement, ratingsMap)
    ) {
      setBlockedTraitWarning({
        name: trait.name,
        requirement: trait.requirement,
      });
      pushToast({
        title: "Pré-requisito não atendido",
        description: `${trait.name} exige ${trait.requirement}. Volte para Instintos ou Aptidões para ajustar.`,
        variant: "error",
      });
      return;
    }
    if (!exists && strict && trait.cost > xpRemaining) {
      pushToast({
        title: "XP inicial insuficiente",
        description: `Você possui ${xpRemaining} XP disponível(is) de ${ASSIMILACAO_STARTING_XP} XP iniciais.`,
        variant: "error",
      });
      return;
    }
    setBlockedTraitWarning(null);
    const next = exists
      ? selectedTraits.filter((t) => t.id !== trait.id)
      : [
          ...selectedTraits,
          {
            id: trait.id,
            name: trait.name,
            cost: trait.cost,
            requirement: trait.requirement,
            description: trait.description,
          },
        ];
    setSelectedTraits(next);

    if (isAdvancedStageTrait(trait.id) || isAdvancedStageTrait(trait.name)) {
      setDeterminationLevel((previous) => exists ? Math.min(10, previous + 1) : Math.max(0, previous - 1));
    }
  };

  const handleSubmit = async () => {
    const cleanName = name.trim();
    if (!cleanName) {
      pushToast({ title: "Informe o nome do Infectado", variant: "error" });
      return;
    }

    setSubmitting(true);
    try {
      const defaults = createDefaultAssimilacaoData();
      const finalAptitudes = <Key extends AssimilacaoAptitudeKey,>(ratings: Record<Key, number>) => {
        const final = { ...ratings };
        for (const key of Object.keys(final) as Key[]) {
          final[key] += strict ? aptitudeUpgrades[key] ?? 0 : 0;
        }
        return final;
      };
      const systemData = {
        ...defaults,
        notes: [age && `Idade: ${age} anos`, memory.trim() && `Memória do evento: ${memory.trim()}`].filter(Boolean).join("\n"),
        geracao,
        refugio: refugio.trim(),
        eventoMarcante: eventoMarcante.trim(),
        ocupacao: ocupacao.trim(),
        instincts: mode === "quick" ? defaults.instincts : instincts,
        knowledges: mode === "quick" ? defaults.knowledges : finalAptitudes(knowledges),
        practices: mode === "quick" ? defaults.practices : finalAptitudes(practices),
        xpDisponivel: mode === "quick" ? defaults.xpDisponivel : Math.max(0, xpRemaining),
        determinationLevel: tugOfWar.determinationLevel,
        determinationPoints: tugOfWar.determinationLevel,
        assimilationLevel: tugOfWar.assimilationLevel,
        assimilationPoints: tugOfWar.assimilationLevel,
        purposes: [
          {
            id: "p1",
            text: personalPurpose1.trim(),
            type: "pessoal" as const,
            state: "ativo" as const,
          },
          {
            id: "p2",
            text: personalPurpose2.trim(),
            type: "pessoal" as const,
            state: "ativo" as const,
          },
          {
            id: "c1",
            text: collectivePurpose.trim(),
            type: "coletivo" as const,
            state: (supported || (mode === "quick" && !collectivePurpose.trim())) ? "ativo" as const : "inerte" as const,
          },
          ...(allyPurpose.trim() ? [{
            id: "c2",
            text: allyPurpose.trim(),
            type: "coletivo" as const,
            state: "ativo" as const,
          }] : []),
        ],
        traits: mode === "quick" ? defaults.traits : selectedTraits,
      };

      const id = await createCharacter({
        campaignId: campaign.id,
        userId,
        name: cleanName,
        playerName: playerName.trim() || defaultPlayerName,
        clan: geracao,
        concept: ocupacao.trim() || eventoMarcante.trim() || "Infectado",
        system: "assimilacao",
        initialCharacter: {
          avatarUrl: avatarUrl || null,
        },
        initialSystemData: systemData as unknown as Record<string, unknown>,
      });

      pushToast({ title: "Registro de Infectado criado!", variant: "success" });
      draft.clear();
      onClose();
      onCreated(id);
    } catch (err) {
      pushToast({
        title: "Erro ao criar ficha",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const atBench = mode === "guided" && stepIndex === 0;
  const backdropArt =
    ASSIMILACAO_ART_GALLERY.find((asset) => asset.id === "arte-03")?.src ??
    "/images/themes/assimilacao.jpg";

  const renderAptitudeUpgrade = (key: AssimilacaoAptitudeKey, label: string, base: number) => {
    const current = aptitudeUpgrades[key] ?? 0;
    const maxExtra = Math.max(0, 5 - base);
    if (maxExtra === 0) return null;
    return (
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label={`Melhorar ${label} com XP`}>
        {Array.from({ length: maxExtra }, (_, index) => index + 1).map((dots) => {
          const active = current === dots;
          const xp = getAssimilacaoAptitudeXp(base, dots);
          return (
            <button
              key={dots}
              type="button"
              aria-pressed={active}
              title={`Elevar ${label} para ${base + dots} ◆ (${xp} XP)`}
              onClick={() =>
                setAptitudeUpgrades((previous) => ({
                  ...previous,
                  [key]: active ? 0 : dots,
                }))
              }
              className={cn(
                "font-mono-num rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition",
                active
                  ? "border-amber-400 bg-amber-500/25 text-amber-100 shadow-[0_0_8px_rgba(217,155,38,0.28)]"
                  : "border-white/15 bg-black/40 text-[var(--text-secondary)] hover:border-amber-400/50 hover:text-[var(--text-primary)]"
              )}
            >
              +{dots} ({xp} XP)
            </button>
          );
        })}
      </div>
    );
  };

  const assimilacaoLivePreview = (
    <div className="space-y-3 text-xs">
      <div className="studio-identity flex items-center gap-3">
        {avatarUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={avatarUrl}
            alt={name || "Infectado"}
            className="h-14 w-14 shrink-0 rounded-xl border border-amber-500/40 object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-amber-500/35 bg-stone-900 font-display text-lg font-bold text-amber-200">
            {(name || "?").slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold text-amber-100">
            {name.trim() || "Infectado Sem Nome"}
          </p>
          <p className="truncate text-[11px] text-amber-300/85">
            {geracao}{age && ` · ${age} anos`}
            {refugio.trim() ? ` · ${refugio.trim()}` : ""}
          </p>
          {ocupacao.trim() ? (
            <p className="truncate text-[11px] text-[var(--text-muted)]">{ocupacao.trim()}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-black/35 p-2.5 text-center">
        <div>
          <p className="text-[10px] text-[var(--text-muted)]">Saúde / Nível</p>
          <p className="font-mono text-sm font-bold text-amber-200">{healthPerLevel} ■</p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--text-muted)]">Saúde Total (6 níveis)</p>
          <p className="font-mono text-sm font-bold text-[var(--text-secondary)]">{healthMax}</p>
        </div>
      </div>

      <div className="space-y-1.5 rounded-xl border border-white/10 bg-black/30 p-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[var(--aj-human)]">▷ Det. {tugOfWar.determinationLevel}</span>
          <span className="text-[var(--aj-parasite)]">Ass. {tugOfWar.assimilationLevel} ◁</span>
        </div>
        <div className="flex h-2.5 overflow-hidden rounded-full bg-black/60">
          <div className="bg-[var(--aj-blood)]" style={{ width: `${tugOfWar.determinationLevel * 10}%` }} />
          <div className="bg-[var(--aj-sea)]" style={{ width: `${tugOfWar.assimilationLevel * 10}%` }} />
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
        <span>Instintos: {instinctTotal} ■</span>
        <span>Aptidões: {mode === "quick" ? ASSIMILACAO_APTITUDE_BUDGET : aptitudeSpent} ◆</span>
        <span>Carac.: {mode === "quick" ? 0 : selectedTraits.length}</span>
      </div>
    </div>
  );

  return (
    <WizardShell
      draft={draft}
      open={open}
      onClose={onClose}
      system="assimilacao"
      title="Registro de Infectado"
      subtitle="Assimilação RPG — Preencha passo a passo ou crie em segundos."
      mode={mode}
      onModeChange={setMode}
      steps={STEPS}
      stepIndex={stepIndex}
      onStepChange={setStepIndex}
      ruleErrors={mode === "guided" ? validation.errors : []}
      nextLabel={stepIndex === 3 ? "Cabo de guerra" : STEPS[stepIndex + 1]?.label}
      secondaryAction={mode === "guided" && (
        <span className="aj-seeds" aria-hidden>
          {STEPS.map((step, index) => <i key={step.id} data-grown={index <= stepIndex} />)}
        </span>
      )}
      stepErrors={mode === "guided" ? {
        aptidoes: [...(validation.stepErrors.instintos ?? []), ...(validation.stepErrors.aptidoes ?? [])],
        revisao: validation.stepErrors.revisao,
        caracteristicas: validation.stepErrors.propositos,
      } : undefined}
      isStoryteller={isStoryteller}
      allowHouseRules={allowHouseRules}
      onToggleHouseRules={setAllowHouseRules}
      canSubmit={Boolean(name.trim()) && (mode === "quick" || allowHouseRules || validation.isValid)}
      submitting={submitting}
      submitLabel="Registrar Infectado"
      onSubmit={handleSubmit}
      backdropUrl={atBench ? "/images/assimilacao/scenes/overgrown-desk.webp" : backdropArt}
      footerStatus={atBench && <BenchTension {...tugOfWar} />}
      livePreview={atBench ? (
        <div className="ab-archive font-mono-num">
          <strong key={geracao}>{geracao}</strong>
          <h3>{name.trim() || "Sem identificação"}</h3>
          <svg className="ab-ecg" viewBox="0 0 210 35" aria-hidden>
            <path d="M0 19h17q4-7 8 0h11l4 5 5-22 5 30 4-13h8q8-13 17 0h23l3 3 5-15 4 20 3-8h9q7-9 14 0h12l4 6 5-23 5 30 4-13h9q9-13 17 0h14" />
          </svg>
          <dl>
            <dt>Saúde total</dt><dd>{healthMax}</dd>
            <dt>Por nível</dt><dd>{healthPerLevel}</dd>
            <dt>Instintos</dt><dd>{instinctTotal}</dd>
            <dt>Aptidões</dt><dd>{aptitudeSpent}</dd>
          </dl>
        </div>
      ) : assimilacaoLivePreview}
    >
      {mode === "quick" ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Nome do Infectado *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Clara Mendes"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Nome do Jogador
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Geração
              </label>
              <select
                value={geracao}
                onChange={(e) => setGeracao(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                {ASSIMILACAO_GENERATIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Refúgio
              </label>
              <input
                type="text"
                value={refugio}
                onChange={(e) => setRefugio(e.target.value)}
                placeholder="Ex.: Estação Sul"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Evento Marcante
              </label>
              <input
                type="text"
                value={eventoMarcante}
                onChange={(e) => setEventoMarcante(e.target.value)}
                placeholder="Ex.: Queda da Ponte"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Ocupação
              </label>
              <input
                type="text"
                value={ocupacao}
                onChange={(e) => setOcupacao(e.target.value)}
                placeholder="Ex.: Socorrista"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-[var(--text-secondary)]">
              Retrato rápido ({INFECTADO_PORTRAITS.length} Infectados)
            </span>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-11">
              {INFECTADO_PORTRAITS.map((art) => (
                <button
                  key={art.id}
                  aria-pressed={avatarUrl === art.src}
                  type="button"
                  onClick={() => setAvatarUrl(art.src)}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-lg border transition",
                    avatarUrl === art.src
                      ? "border-amber-400 ring-2 ring-amber-400/50"
                      : "border-white/10 opacity-75 hover:opacity-100"
                  )}
                >
                  <img src={art.src} alt={art.id} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : stepIndex === 0 ? (
        <AssimilacaoBench name={[name, setName]} player={[playerName, setPlayerName]} age={[age, setAge]}
          refuge={[refugio, setRefugio]} generation={[geracao, setGeracao]} photo={avatarUrl}>
            <ImageUpload
              value={avatarUrl}
              onChange={setAvatarUrl}
              label="Retrato personalizado (URL ou upload)"
              showPreview
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-200">
                  Galeria de Infectados ({INFECTADO_PORTRAITS.length} retratos)
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">Clique para aplicar</span>
              </div>
              <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 md:grid-cols-8">
                {INFECTADO_PORTRAITS.map((art) => (
                  <button
                    key={art.id}
                    aria-pressed={avatarUrl === art.src}
                    type="button"
                    onClick={() => setAvatarUrl(art.src)}
                    className={cn(
                      "relative aspect-square overflow-hidden rounded-xl border transition",
                      avatarUrl === art.src
                        ? "border-amber-400 ring-2 ring-amber-400/60 scale-[1.03]"
                        : "border-white/15 opacity-80 hover:opacity-100"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={art.src}
                      alt={art.id}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
        </AssimilacaoBench>
      ) : stepIndex === 1 ? (
        <section className="aj-page">
          <h3 className="font-display">O que te moldou e como você sobrevive hoje?</h3>
          <div className="aj-records">
            <div>
              <p className="font-mono-num">01 / Passado</p>
              <JournalEntry kind="event" title="Evento marcante" value={eventoMarcante} onChange={setEventoMarcante} />
              <label>Memória do evento (opcional)
                <textarea className="input-dark" rows={3} placeholder="O que ficou daquele dia?" value={memory} onChange={e => setMemory(e.target.value)} />
              </label>
            </div>
            <div>
              <p className="font-mono-num">02 / Presente</p>
              <JournalEntry kind="job" title="Ocupação" value={ocupacao} onChange={setOcupacao} />
              <p>Que detalhe distingue você de quem faz o mesmo trabalho?</p>
            </div>
          </div>
          <p className="aj-rule">Uma vez por sessão, cada Origem permite manter um dado extra em um teste ligado à sua história.</p>
        </section>
      ) : stepIndex === 2 ? (
        <section className="aj-page">
          <h3 className="font-display">Pelo que você ainda luta?</h3>
          <div className="aj-pair">
            <JournalEntry kind="personal" title="Propósito pessoal 1" value={personalPurpose1} exclude={personalPurpose2} onChange={setPersonalPurpose1} />
            <JournalEntry kind="personal" title="Propósito pessoal 2" value={personalPurpose2} exclude={personalPurpose1} onChange={setPersonalPurpose2} />
          </div>
          <fieldset>
            <legend>Propósitos coletivos</legend>
            <div className="aj-pair">
              <JournalEntry kind="group" title="Sua proposta ao grupo" value={collectivePurpose} onChange={setCollectivePurpose} />
              <label>Proposta de um aliado<input className="input-dark" placeholder="Escolha com o grupo" value={allyPurpose} onChange={e => setAllyPurpose(e.target.value)} /></label>
            </div>
            <div className="aj-status">
              {["Inerte", "Ativo"].map((label, index) => (
                <button type="button" key={label} aria-pressed={supported === Boolean(index)} onClick={() => setSupported(Boolean(index))}>{label}</button>
              ))}
              <span>Marque sua proposta como ativa quando outro jogador também a escolher.</span>
            </div>
          </fieldset>
          <p className="aj-rule"><strong>Clareza de Propósito</strong> · Ao cumprir um propósito ativo, recupere um nível de Determinação ou retire uma Pressão de uma Assimilação Inoportuna.</p>
        </section>
      ) : stepIndex === 3 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-amber-950/25 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-amber-200">
                Instintos (■) — Pontos distribuídos: {instinctSpent} / {ASSIMILACAO_INSTINCT_BUDGET}
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Todos os Instintos começam em 1■ {strict ? `(máximo ${ASSIMILACAO_INSTINCT_MAX_CREATION}■ na criação)` : "(sem limite)"}.
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono-num text-sm font-bold text-amber-300">
                Saúde: {healthPerLevel}/nível ({healthMax} total)
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                (1 + Potência {instincts.potencia} + Resolução {instincts.resolucao}) × 6 níveis
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {ASSIMILACAO_INSTINCTS.map((inst) => (
              <div
                key={inst.key}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3.5 py-2.5"
              >
                <span className="text-sm font-medium text-[var(--text-primary)]">{inst.label}</span>
                <SquarePipRating
                  value={instincts[inst.key]}
                  min={1}
                  max={strict ? ASSIMILACAO_INSTINCT_MAX_CREATION : 5}
                  onChange={(val) =>
                    setInstincts((prev) => ({ ...prev, [inst.key]: val }))
                  }
                />
              </div>
            ))}
          </div>
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--assim-moss,#74804c)]/25 bg-[var(--assim-moss,#74804c)]/20 px-4 py-3">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Conhecimentos & Práticas (◆) — {aptitudeSpent} / {ASSIMILACAO_APTITUDE_BUDGET} pontos {strict ? `(máx ${ASSIMILACAO_APTITUDE_MAX_CREATION}◆)` : ""}
              </span>
              <span className="text-[11px] text-[var(--text-secondary)]">
                Conhecimentos: {knowledgeSpent} ◆ · Práticas: {practiceSpent} ◆
              </span>
            </div>

            {strict ? (
              <p className="text-xs text-[var(--text-secondary)]">
                Distribua os 7 pontos iniciais. Você pode comprar melhorias com os mesmos 7 XP usados
                em Características. Disponível após as escolhas atuais: {xpRemaining} XP.
              </p>
            ) : null}

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Conhecimentos
                </h3>
                <div className="space-y-2">
                  {ASSIMILACAO_KNOWLEDGES.map((k) => (
                    <div
                      key={k.key}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/35 px-3 py-2"
                    >
                      <span className="text-xs font-medium text-[var(--text-primary)]">
                        {k.label}
                      </span>
                      <DiamondPipRating
                        value={knowledges[k.key]}
                        max={strict ? ASSIMILACAO_APTITUDE_MAX_CREATION : 5}
                        onChange={(val) => {
                          setKnowledges((prev) => ({ ...prev, [k.key]: val }));
                          setAptitudeUpgrades((prev) => ({ ...prev, [k.key]: Math.min(prev[k.key] ?? 0, 5 - val) }));
                        }}
                      />
                      {strict ? renderAptitudeUpgrade(k.key, k.label, knowledges[k.key]) : null}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Práticas
                </h3>
                <div className="space-y-2">
                  {ASSIMILACAO_PRACTICES.map((p) => (
                    <div
                      key={p.key}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/35 px-3 py-2"
                    >
                      <span className="text-xs font-medium text-[var(--text-primary)]">
                        {p.label}
                      </span>
                      <DiamondPipRating
                        value={practices[p.key]}
                        max={strict ? ASSIMILACAO_APTITUDE_MAX_CREATION : 5}
                        onChange={(val) => {
                          setPractices((prev) => ({ ...prev, [p.key]: val }));
                          setAptitudeUpgrades((prev) => ({ ...prev, [p.key]: Math.min(prev[p.key] ?? 0, 5 - val) }));
                        }}
                      />
                      {strict ? renderAptitudeUpgrade(p.key, p.label, practices[p.key]) : null}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : stepIndex === 4 ? (
        <div className="space-y-5">
          {/* Cabo de Guerra */}
          <div className="rounded-xl border border-amber-500/25 bg-black/35 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-[var(--aj-human)]" />
                <span className="text-xs font-semibold text-[var(--aj-human)]">
                  Determinação (▷): {tugOfWar.determinationLevel}
                </span>
              </div>
              <span className="text-xs font-bold text-amber-300">▷◁ Cabo de Guerra</span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[var(--aj-parasite)]">
                  Assimilação (◁): {tugOfWar.assimilationLevel}
                </span>
                <Sparkles className="h-4 w-4 text-[var(--aj-parasite)]" />
              </div>
            </div>

            {/* Corda Trançada (⋈⋈⋈) */}
            <div className="relative my-2 px-1">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 top-1/2 h-[2px] -translate-y-1/2 rounded-full opacity-60"
                style={{
                  background: `linear-gradient(90deg, #d99b26 0%, #d99b26 ${tugOfWar.determinationLevel * 10}%, #52b788 ${tugOfWar.determinationLevel * 10}%, #52b788 100%)`,
                }}
              />
              <div className="relative grid grid-cols-10 gap-0.5">
                {Array.from({ length: 10 }, (_, idx) => {
                  const isHuman = idx < tugOfWar.determinationLevel;
                  return (
                    <div key={idx} className="flex h-7 items-center justify-center">
                      <svg viewBox="0 0 36 24" className="h-6 w-full overflow-visible" aria-hidden="true">
                        <path
                          d="M2,4 C9,4 14,10 18,12 C22,10 27,4 34,4 L34,20 C27,20 22,14 18,12 C14,14 9,20 2,20 Z"
                          fill={isHuman ? "#D99B26" : "#52B788"}
                          stroke={isHuman ? "#f3c874" : "#84cc16"}
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-300"
                style={{ left: `calc(0.25rem + (100% - 0.5rem) * ${tugOfWar.determinationLevel / 10})` }}
              >
                <div className="flex h-8 w-3 items-center justify-center rounded-full border-2 border-[#090e0b] bg-gradient-to-b from-[#f3ebd8] via-[#d8cbb0] to-[#9b8d72] shadow-[0_0_10px_rgba(230,223,204,0.7)]" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                disabled={!canAdjustDetermination || determinationLevel <= minDetermination}
                onClick={() => setDeterminationLevel((prev) => Math.max(minDetermination, prev - 1))}
                className="btn-ghost-glass min-h-[36px] rounded-lg px-3 disabled:cursor-not-allowed disabled:opacity-45"
              >
                −1 Determinação
              </button>
              <span className="text-center text-[11px] text-[var(--text-muted)]">
                {strict
                  ? "Início recomendado em 9/1. Estágio Avançado reduz a Determinação em 1."
                  : "Soma sempre igual a 10"}
              </span>
              <button
                type="button"
                disabled={!canAdjustDetermination || determinationLevel >= maxDetermination}
                onClick={() => setDeterminationLevel((prev) => Math.min(maxDetermination, prev + 1))}
                className="btn-ghost-glass min-h-[36px] rounded-lg px-3 disabled:cursor-not-allowed disabled:opacity-45"
              >
                +1 Determinação
              </button>
            </div>
            {tugOfWar.assimilationLevel > 1 && (
              <p className="text-xs text-[var(--text-secondary)]">
                Antes de jogar, faça o Teste de Assimilação na ficha para definir as mutações iniciais.
              </p>
            )}
          </div>

          {/* Cartas Botânicas de Assimilação */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Cartas Botânicas de Assimilação
              </h3>
              <span className="text-[11px] text-[var(--text-muted)]">
                Sorteadas na ficha conforme os resultados do Teste de Assimilação ({tugOfWar.assimilationLevel}d12)
              </span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {(
                [
                  { suit: "hearts", code: "A♥", title: "Evolutiva", desc: "Sucessos (Joaninha) geram adaptações orgânicas estáveis." },
                  { suit: "diamonds", code: "A♦", title: "Adaptativa", desc: "Adaptações (Cervo) moldam o corpo ao ambiente hostil." },
                  { suit: "spades", code: "A♠", title: "Inoportuna", desc: "Pressões (Coruja) despertam mutações instáveis — 10 Pressões = perda." },
                  { suit: "clubs", code: "A♣", title: "Singular", desc: "Expressão rara do micélio fora dos padrões comuns." },
                ] as const
              ).map((c) => (
                <CollectibleArcanaCard
                  key={c.code}
                  title={c.title}
                  subtitle="Baralho Botânico"
                  inscription={c.code}
                  theme={{ system: "assimilacao", suit: c.suit }}
                  art={
                    <>
                      <Specimen code={c.code} />
                      <span className="assim-card-corner">{c.code}</span>
                    </>
                  }
                >
                  <p>{c.desc}</p>
                </CollectibleArcanaCard>
              ))}
            </div>
          </div>

          {/* 3 Health Bands */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Faixas de Saúde ({healthPerLevel} caixas/nível · {healthMax} total)
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {[
                {
                  title: "Faixa Superior (6–5)",
                  tone: "border-[var(--assim-moss,#74804c)]/30 bg-[var(--assim-moss,#74804c)]/20 text-[var(--text-secondary)]",
                  levels: ASSIMILACAO_HEALTH_LEVELS.slice(0, 2),
                },
                {
                  title: "Faixa Média (4–3)",
                  tone: "border-amber-500/30 bg-amber-950/20 text-amber-200",
                  levels: ASSIMILACAO_HEALTH_LEVELS.slice(2, 4),
                },
                {
                  title: "Faixa Crítica (2–1)",
                  tone: "border-red-500/30 bg-red-950/20 text-red-200",
                  levels: ASSIMILACAO_HEALTH_LEVELS.slice(4, 6),
                },
              ].map((band) => (
                <div key={band.title} className={cn("rounded-xl border p-3 space-y-1.5", band.tone)}>
                  <p className="text-xs font-bold">{band.title}</p>
                  {band.levels.map((lvl) => (
                    <div key={lvl.level} className="text-[11px] opacity-90">
                      <span className="font-semibold">{lvl.label}</span>
                      <p className="text-[10px] opacity-75">{lvl.penalty}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {!name.trim() && <button type="button" className="studio-back" onClick={() => setStepIndex(0)}>Informar nome do Infectado</button>}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-amber-200">
                  Características ({selectedTraits.length} selecionada(s))
                </span>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  XP Inicial:{" "}
                  <strong className={xpRemaining < 0 ? "text-red-300" : "text-[var(--text-secondary)]"}>
                    {xpRemaining} / {ASSIMILACAO_STARTING_XP} XP disponíveis
                  </strong>{" "}
                  (Características: {traitsCostTotal} XP · Aptidões: {aptitudeXp} XP)
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={traitQuery}
                  onChange={(e) => setTraitQuery(e.target.value)}
                  placeholder="Buscar característica..."
                  className="input-dark w-full rounded-xl py-1.5 pl-8 pr-3 text-xs"
                />
              </div>
            </div>

            {selectedTraits.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {selectedTraits.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTrait(t)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-xs text-amber-200"
                  >
                    <span>{t.name} ({t.cost} XP)</span>
                    <Trash2 className="h-3 w-3" />
                  </button>
                ))}
              </div>
            ) : null}

            {(blockedTraitWarning || (strict && invalidSelectedTraits.length > 0)) && (
              <div
                role="alert"
                className="rounded-xl border border-amber-500/50 bg-amber-950/35 p-3 text-xs text-amber-100"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <p>
                      {blockedTraitWarning ? (
                        <>
                          Não é possível pegar <strong>{blockedTraitWarning.name}</strong>: pré-requisito{" "}
                          <strong>{blockedTraitWarning.requirement}</strong> não atendido.
                        </>
                      ) : (
                        <>
                          A característica{" "}
                          <strong>{invalidSelectedTraits[0].name}</strong> exige{" "}
                          <strong>{invalidSelectedTraits[0].requirement}</strong>.
                        </>
                      )}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBlockedTraitWarning(null);
                          setStepIndex(3);
                        }}
                        className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
                      >
                        Voltar para Aptidões
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {traitOptions.slice(0, 40).map((trait) => {
                const selected = selectedTraits.some((t) => t.id === trait.id);
                const meetsReq =
                  !trait.requirement ||
                  meetsAssimilacaoTraitRequirement(trait.requirement, ratingsMap);
                const locked = strict && !selected && !meetsReq;
                return (
                  <button
                    key={trait.id}
                    type="button"
                    onClick={() => toggleTrait(trait)}
                    className={cn(
                      "w-full rounded-xl border p-3 text-left transition",
                      selected
                        ? "border-amber-400/60 bg-amber-500/10"
                        : locked
                          ? "border-red-500/25 bg-black/20 opacity-70 hover:border-red-500/45"
                          : "border-white/10 bg-black/30 hover:border-white/25"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {trait.name}
                        </span>
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase",
                            trait.origem === "homebrew"
                              ? "border-[var(--aj-sea)] bg-[var(--aj-sea)]/25 text-[var(--aj-parasite)]"
                              : "border-white/15 bg-white/5 text-[var(--text-secondary)]"
                          )}
                        >
                          {trait.origem === "homebrew" ? "Homebrew" : "Oficial"}
                        </span>
                        {locked ? (
                          <span className="rounded-full border border-red-400/40 bg-red-950/40 px-2 py-0.5 text-[10px] font-semibold text-red-200">
                            Requisito não atendido
                          </span>
                        ) : null}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300">
                        {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        Custo {trait.cost}
                      </span>
                    </div>
                    {trait.requirement ? (
                      <p className="mt-1 text-[11px] text-amber-300">
                        <strong>Pré-requisito: {trait.requirement}</strong>
                      </p>
                    ) : null}
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      <AssimilationRuleText text={trait.description} />
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </WizardShell>
  );
}
