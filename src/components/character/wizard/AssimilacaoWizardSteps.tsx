"use client";

import { AlertTriangle, Check, Leaf, Search, Trash2 } from "lucide-react";
import { useLayoutEffect, useMemo, useState, useRef, type CSSProperties } from "react";
import { AssimilationGlyph, AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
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
import { fieldInput, livingStage } from "../AssimFieldTheme";
import { useEntryEffects } from "../AssimEntryEffects";
import { WizardShell, type WizardMode, type WizardStepDef } from "./WizardShell";

import { JournalEntry } from "./AssimilacaoJournal";
import { AssimilacaoBench, BenchTension } from "./AssimilacaoBench";
import "./assimilacao-journal.css";
import "./assimilacao-bench.css";
import { startingKit, type ExtraMode } from "@/lib/systems/assimilacaoKit";
import { HealthLadder, KitSelection, TrainingRow } from "./AssimilacaoTraining";
import "./assimilacao-training.css";
import { TensionScale, TensionWire, Heartbeat, FieldBanner, Notes, Registered, Symbology } from "./AssimilacaoScenes";
import "./assimilacao-scenes.css";

interface AssimilacaoWizardStepsProps {
  open: boolean;
  onClose: () => void;
  campaign: Campaign;
  userId: string;
  defaultPlayerName: string;
  isStoryteller: boolean;
  onCreated: (characterId: string) => void;
  initialMode?: WizardMode;
  presentation?: "page" | "dialog";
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
  presentation,
}: AssimilacaoWizardStepsProps) {
  const effects = useEntryEffects();
  const { pushToast } = useToast();
  const [isPrivate, setPrivate] = useState(false);
  const [mode, setMode] = useState<WizardMode>(initialMode);
  const [crossing, setCrossing] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [age, setAge] = useState("");
  const [memory, setMemory] = useState("");
  const [jobDetail, setJobDetail] = useState("");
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
  const [traitLimit, setTraitLimit] = useState(8);
  const [eligible, setEligible] = useState(false);
  const [cost, setCost] = useState(0);
  const [equipmentOpen, setEquipmentOpen] = useState(false);
  const [packageId, choosePackage] = useState("");
  const [extraMode, setExtraMode] = useState<ExtraMode>("nenhum");
  const [common, setCommon] = useState(["", "", ""]);
  const [artifact, setArtifact] = useState("");
  const [carried, setCarried] = useState([0, 1, 2]);
  const extras = extraMode === "artefato" ? [artifact] : common;
  const kit = startingKit(packageId, extraMode, extras, carried);
  const completion = useRef<HTMLDivElement>(null);
  const [registered, setRegistered] = useState<{id:string;name:string;photo:string|null} | null>(null);
  const [lastInstinct, setLastInstinct] = useState(ASSIMILACAO_INSTINCTS[0]);
  const [lastAptitude, setLastAptitude] = useState<{key:AssimilacaoAptitudeKey;label:string}>(ASSIMILACAO_KNOWLEDGES[0]);
  const [traitQuery, setTraitQuery] = useState("");

  const [determinationLevel, setDeterminationLevel] = useState(9);

  const draft = useRitualDraft(creationDraftKey("assimilacao", campaign.id, userId), {
    isPrivate: draftField(isPrivate, setPrivate),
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
    jobDetail: draftField(jobDetail, setJobDetail),
    allyPurpose: draftField(allyPurpose, setAllyPurpose),
    supported: draftField(supported, setSupported),
    mode: draftField(mode, value => {
      if (initialMode !== "quick") setMode(value === "quick" ? "quick" : "guided");
    }),
    name: draftField(name, setName),
    playerName: draftField(playerName, setPlayerName),
    avatarUrl: draftField(avatarUrl ?? "", value => setAvatarUrl(value || null)),
    crossing: draftField(crossing, setCrossing),
    geracao: draftField(geracao, saved => {
      if (ASSIMILACAO_GENERATIONS.some(g => g === saved)) setGeracao(saved);
    }),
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
    packageId: draftField(packageId, choosePackage),
    extraMode: draftField(extraMode, value => {
      if (["nenhum", "comuns", "artefato"].includes(value)) setExtraMode(value);
    }),
    common: draftField(common, values => {
      if (values.length === 3 && values.every(v => typeof v === "string")) setCommon(values);
    }),
    artifact: draftField(artifact, setArtifact),
    carried: draftField(carried, setCarried),
    equipmentOpen: draftField(equipmentOpen, setEquipmentOpen),
    selectedTraits: draftField(selectedTraits, saved => setSelectedTraits(
      saved.map(trait => ASSIMILACAO_TRAITS_CATALOG.find(item => item.id === trait.id) ?? trait)
    )),
    determinationLevel: draftField(determinationLevel, setDeterminationLevel),
  });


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
        cost: Math.max(1, Number.parseInt(item.nivelOuCirculo || "1", 10) || 1),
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

  const instinctTotal = Object.values(instincts).reduce((sum, v) => sum + v, 0);
  const hasAdvancedStage = selectedTraits.some(
    (t) => isAdvancedStageTrait(t.id) || isAdvancedStageTrait(t.name)
  );
  const canAdjustDetermination = isStoryteller;
  const minDetermination = !hasAdvancedStage ? 1 : 0;
  const maxDetermination = 9 - Number(hasAdvancedStage);
  const validation = useMemo(
    () =>
      validateAssimilacaoCreation({
        name, generation: geracao, event: eventoMarcante, occupation: ocupacao,
        personalPurpose1, personalPurpose2, packageId, kitValid: kit.valid,
        instincts,
        knowledges,
        practices,
        selectedTraits,
        aptitudeUpgrades,
        determinationLevel,
        startingDeterminationLevel: isStoryteller ? determinationLevel + Number(hasAdvancedStage) : undefined,
        hasAdvancedStage,
      }),
    [instincts, knowledges, practices, selectedTraits, name, geracao, eventoMarcante, ocupacao, personalPurpose1, personalPurpose2, packageId, kit.valid, aptitudeUpgrades, determinationLevel, hasAdvancedStage, isStoryteller]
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

  const healthPerLevel = getHealthPerLevel(instincts.potencia, instincts.resolucao);
  const healthMax = getTotalHealthMax(instincts.potencia, instincts.resolucao);
  const tugOfWar = clampTugOfWar(determinationLevel);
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

  const visibleTraits = traitOptions.filter(trait => {
    if (cost && trait.cost !== cost) return false;
    if (!eligible || selectedTraits.some(item => item.id === trait.id)) return true;
    return meetsAssimilacaoTraitRequirement(trait.requirement, ratingsMap) && trait.cost <= xpRemaining;
  });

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
    if (!exists && trait.cost > xpRemaining) {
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

  const stepErrors: Record<string, string[]> = {
    ...validation.stepErrors,
    aptidoes: [...(validation.stepErrors.instintos ?? []), ...(validation.stepErrors.aptidoes ?? [])],
    caracteristicas: [
      ...(validation.stepErrors.caracteristicas ?? []),
      ...(equipmentOpen ? validation.stepErrors.equipamentos ?? [] : []),
    ],
  };
  const pending = STEPS.findIndex(step => stepErrors[step.id]?.length);
  // Rascunhos anteriores podiam pular etapas ou ignorar as regras da mesa.
  useLayoutEffect(() => {
    if (pending >= 0 && pending < stepIndex) {
      setCrossing(false);
      setStepIndex(pending);
    }
  }, [pending, stepIndex]);

  const continueQuick = () => {
    setCrossing(false);
    setMode("guided");
    setStepIndex(pending >= 0 ? pending : STEPS.length - 1);
  };
  const openEquipment = () => {
    setEquipmentOpen(true);
    completion.current?.closest("main")?.scrollTo(0, 0);
  };
  const handleSubmit = async () => {
    if (submitting || mode !== "guided" || !validation.isValid) return;
    const cleanName = name.trim();
    setSubmitting(true);
    try {
      const defaults = createDefaultAssimilacaoData();
      const finalAptitudes = <Key extends AssimilacaoAptitudeKey,>(ratings: Record<Key, number>) => {
        const final = { ...ratings };
        for (const key of Object.keys(final) as Key[]) {
          final[key] += aptitudeUpgrades[key] ?? 0;
        }
        return final;
      };
      const systemData = {
        ...defaults,
        notes: [
          age && `Idade: ${age} anos`,
          memory.trim() && `Memória do evento: ${memory.trim()}`,
          jobDetail.trim() && `Detalhe da ocupação: ${jobDetail.trim()}`,
        ].filter(Boolean).join("\n"),
        geracao,
        refugio: refugio.trim(),
        eventoMarcante: eventoMarcante.trim(),
        ocupacao: ocupacao.trim(),
        instincts,
        knowledges: finalAptitudes(knowledges),
        practices: finalAptitudes(practices),
        xpDisponivel: xpRemaining,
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
            state: supported ? "ativo" as const : "inerte" as const,
          },
          ...(allyPurpose.trim() ? [{
            id: "c2",
            text: allyPurpose.trim(),
            type: "coletivo" as const,
            state: "ativo" as const,
          }] : []),
        ],
        equipment: kit.equipment,
        traits: selectedTraits,
      };

      const id = await createCharacter({
        isPrivate,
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

      draft.clear();
      if (!completion.current) return;
      setRegistered({id, name: cleanName, photo: avatarUrl});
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

  const atBench = mode === "guided";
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
              disabled={!active && xp > xpRemaining + getAssimilacaoAptitudeXp(base, current)}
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
                  ? "border-[var(--assim-moss,#77b279)] bg-[var(--assim-moss,#77b279)]/22 text-[var(--text-primary)] shadow-[0_0_8px_rgba(119,178,121,0.28)]"
                  : "border-white/15 bg-black/40 text-[var(--text-secondary)] hover:border-[var(--assim-moss,#77b279)]/50 hover:text-[var(--text-primary)]"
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
            className="h-14 w-14 shrink-0 rounded-xl border border-[var(--assim-moss,#77b279)]/40 object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[var(--assim-moss,#77b279)]/35 bg-stone-900 font-display text-lg font-bold text-[var(--assim-spore,#b4c789)]">
            {(name || "?").slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold text-[var(--text-primary)]">
            {name.trim() || "Infectado Sem Nome"}
          </p>
          <p className="truncate text-[11px] text-[var(--assim-spore,#b4c789)]">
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
          <p className="font-mono text-sm font-bold text-[var(--assim-spore,#b4c789)]">{healthPerLevel} ■</p>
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
        <div className="af-wire" aria-hidden="true">
          <TensionWire determinationLevel={tugOfWar.determinationLevel} />
          <span className="af-eye" style={{ transform: `translateX(${tugOfWar.determinationLevel * 10}cqw)` }}><i /></span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
        <span>Instintos: {instinctTotal} ■</span>
        <span>Aptidões: {aptitudeSpent} ◆</span>
        <span>Carac.: {selectedTraits.length}</span>
      </div>
    </div>
  );

  if (!open) return null;
  if (registered) return <div {...fieldInput} className="ae-creation" data-depth={livingStage(tugOfWar.assimilationLevel)} data-fx={effects.fx}><Registered name={registered.name} photo={registered.photo} finish={()=>{
    if (presentation !== "page") onClose();
    onCreated(registered.id);
  }}/></div>;

  const d10 = {...knowledges,...practices}[lastAptitude.key] + (aptitudeUpgrades[lastAptitude.key] ?? 0);
  const banner = <FieldBanner
    title={stepIndex===3 ? "O que o corpo lembra?" : stepIndex===4 ? "Cabo de guerra" : equipmentOpen ? "Diário de sobrevivência" : "Características"}
    detail={stepIndex===3 ? `Prévia · ${lastInstinct.label} + ${lastAptitude.label}` :
      stepIndex===4 ? `Saúde ${healthMax} · Teste de Assimilação` : `${kit.equipment.length} itens · ${xpRemaining} XP livres · Assimilação`}
    pool={stepIndex===3 ? {d6:instincts[lastInstinct.key], d10} : {d12:tugOfWar.assimilationLevel}}
    level={tugOfWar.assimilationLevel}
  />;
  return (
    <div {...fieldInput} className="ae-creation" data-depth={livingStage(tugOfWar.assimilationLevel)} data-fx={effects.fx}>
    <WizardShell
      presentation={presentation}
      privacy={{ checked: isPrivate, onChange: setPrivate }}
      headerAction={effects.control}
      draft={draft}
      open={open}
      onClose={onClose}
      system="assimilacao"
      title="Registro de Infectado"
      subtitle="Assimilação RPG — Complete as etapas para registrar seu Infectado."
      mode={mode}
      onModeChange={next => next === "guided" ? continueQuick() : setMode(next)}
      steps={STEPS}
      stepIndex={stepIndex}
      onStepChange={index=>{
        setCrossing(index===0 && stepIndex===1);
        setStepIndex(index);
      }}
      previousAction={atBench && stepIndex === 5 && equipmentOpen ? () => setEquipmentOpen(false) :
        atBench && stepIndex === 0 && crossing ? () => setCrossing(false) : undefined}
      nextAction={atBench && stepIndex===0 && !crossing ? {label:"Geração",disabled:!name.trim(),run:()=>setCrossing(true)} : undefined}
      ruleErrors={mode === "guided" ? validation.errors : []}
      nextLabel={stepIndex === 3 ? "Cabo de guerra" : STEPS[stepIndex + 1]?.label}
      secondaryAction={mode === "guided" && (
        <span className="aj-seeds" aria-hidden>
          {STEPS.map((step, index) => <i key={step.id} data-grown={index <= stepIndex} />)}
        </span>
      )}
      stepErrors={stepErrors}
      isStoryteller={isStoryteller}
      canSubmit={mode === "quick" || (pending < 0 && (!equipmentOpen || validation.isValid))}
      atmosphere={{ "--ak-infection": tugOfWar.assimilationLevel / 10 } as CSSProperties}
      submitting={submitting}
      submitLabel={mode === "quick" ? "Continuar criação" : equipmentOpen ? "Registrar Infectado" : "Equipamentos"}
      onSubmit={mode === "quick" ? continueQuick : equipmentOpen ? handleSubmit : openEquipment}
      backdropUrl={atBench ? `/images/assimilacao/artes/arte-${["33","04","28","32","37","30"][stepIndex]}.webp` : backdropArt}
      footerStatus={atBench && (stepIndex === 5 && !equipmentOpen ? (
        <div className="ak-xp" role="status" aria-atomic="true">
          <strong>{xpRemaining} / {ASSIMILACAO_STARTING_XP} XP livres</strong>
          <span aria-hidden="true">{Array.from({length: ASSIMILACAO_STARTING_XP}, (_, i) =>
            <i key={i} data-free={i < xpRemaining} />)}</span>
          <small>Características {traitsCostTotal} · Aptidões {aptitudeXp}</small>
        </div>
      ) : stepIndex === 3 ? (
        <p className="ak-formula font-mono-num" aria-live="polite">
          Saúde por nível · 1 + {instincts.potencia} + {instincts.resolucao} = {healthPerLevel} · Total {healthMax}
        </p>
      ) : <BenchTension {...tugOfWar} />)}
      livePreview={atBench ? (
        <div className="ab-archive font-mono-num">
          <strong key={geracao}>{geracao}</strong>
          <h3>{name.trim() || "Sem identificação"}</h3>
          <Heartbeat />
          <dl>
            <dt>Saúde total</dt><dd>{healthMax}</dd>
            <dt>Por nível</dt><dd>{healthPerLevel}</dd>
            <dt>Instintos</dt><dd>{instinctTotal}</dd>
            <dt>Aptidões</dt><dd>{aptitudeSpent}</dd>
            {stepIndex >= 3 && <><dt>XP livre</dt><dd>{xpRemaining}</dd></>}
          </dl>
        </div>
      ) : assimilacaoLivePreview}
    >
      <div ref={completion} hidden />
      {mode === "quick" ? (
        <div className="space-y-4">
          <p>Preencha os dados básicos e continue para completar as etapas obrigatórias.</p>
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
                      ? "border-[var(--assim-moss,#77b279)] ring-2 ring-[var(--assim-moss,#77b279)]/50"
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
        <AssimilacaoBench crossing={crossing} name={[name, setName]} player={[playerName, setPlayerName]} age={[age, setAge]}
          refuge={[refugio, setRefugio]} generation={[geracao, setGeracao]} photo={avatarUrl}>
            <ImageUpload
              value={avatarUrl}
              onChange={setAvatarUrl}
              label="Retrato personalizado (URL ou upload)"
              showPreview
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--assim-spore,#b4c789)]">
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
                        ? "border-[var(--assim-moss,#77b279)] ring-2 ring-[var(--assim-moss,#77b279)]/60 scale-[1.03]"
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
          <Symbology/>
          <h3 className="font-display">O que te moldou e como você sobrevive hoje?</h3>
          <div className="aj-records">
            <div>
              <p className="font-mono-num">01 / Passado</p>
              <JournalEntry kind="event" title="Evento marcante" value={eventoMarcante} onChange={setEventoMarcante} />
              <label>Memória do evento (opcional)
                <textarea className="input-dark" rows={3} placeholder="O que ficou daquele dia?" value={memory} onChange={e => setMemory(e.target.value)} />
              </label>
              <Notes lines={[memory]}/>
            </div>
            <div>
              <p className="font-mono-num">02 / Presente</p>
              <JournalEntry kind="job" title="Ocupação" value={ocupacao} onChange={setOcupacao} />
              <label>Detalhe da ocupação (opcional)
                <textarea
                  className="input-dark"
                  rows={3}
                  placeholder="O que você faz de diferente nesse trabalho?"
                  value={jobDetail}
                  onChange={e => setJobDetail(e.target.value)}
                />
              </label>
              <Notes lines={[jobDetail]} />
            </div>
          </div>
          <p className="aj-rule">Uma vez por sessão, cada Origem permite manter um dado extra em um teste ligado à sua história.</p>
        </section>
      ) : stepIndex === 2 ? (
        <section className="aj-page">
          <Symbology/>
          <h3 className="font-display">Pelo que você ainda luta?</h3>
          <div className="aj-pair">
            <JournalEntry kind="personal" title="Propósito pessoal 1" value={personalPurpose1} exclude={personalPurpose2} onChange={setPersonalPurpose1} />
            <JournalEntry kind="personal" title="Propósito pessoal 2" value={personalPurpose2} exclude={personalPurpose1} onChange={setPersonalPurpose2} />
          </div>
          <fieldset>
            <legend>Propósitos coletivos</legend>
            <p>Vocês podem definir os dois coletivos juntos antes da primeira sessão.</p>
            <div className="aj-pair">
              <JournalEntry kind="group" title="Sua proposta ao grupo" value={collectivePurpose} onChange={setCollectivePurpose} />
              <div><label>Proposta de um aliado<input className="input-dark" placeholder="Escolha com o grupo" value={allyPurpose} onChange={e => setAllyPurpose(e.target.value)} /></label><Notes lines={[allyPurpose]}/></div>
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
        <section className="ak-sheet">
          {banner}
          {aptitudeXp > 0 && (
            <button type="button" className="studio-back" onClick={()=>setAptitudeUpgrades({})}>
              Desfazer melhorias de Aptidões · recuperar {aptitudeXp} XP
            </button>
          )}
          <div className="ak-columns">
            <section>
              <h4>Instintos · d6</h4>
              <p className="ac-seeds" aria-live="polite">
                {Array.from({length:ASSIMILACAO_INSTINCT_BUDGET},(_,i)=>
                  <i key={i} data-lit={i<ASSIMILACAO_INSTINCT_BUDGET-instinctSpent} aria-hidden/>)}
                  {ASSIMILACAO_INSTINCT_BUDGET-instinctSpent}/{ASSIMILACAO_INSTINCT_BUDGET} livres
              </p>
              {ASSIMILACAO_INSTINCTS.map(stat =>
                <TrainingRow key={stat.key} stat={stat} instinct value={instincts[stat.key]}
                  max={ASSIMILACAO_INSTINCT_MAX_CREATION}
                  full={instinctSpent >= ASSIMILACAO_INSTINCT_BUDGET}
                  onChange={value => { setLastInstinct(stat); setInstincts(prev=>({...prev,[stat.key]:value})); }} />
              )}
            </section>
            {[ASSIMILACAO_KNOWLEDGES, ASSIMILACAO_PRACTICES].map((group, index) => (
              <section key={index}>
                <h4>{index ? "Práticas" : "Conhecimentos"} · d10</h4>
                <p>{index ? practiceSpent : knowledgeSpent} pontos · base 0</p>
                {group.map(stat => (
                  <TrainingRow key={stat.key} stat={stat} value={{...knowledges,...practices}[stat.key]}
                    extra={aptitudeUpgrades[stat.key]}
                    remaining={ASSIMILACAO_APTITUDE_BUDGET - aptitudeSpent}
                    max={ASSIMILACAO_APTITUDE_MAX_CREATION}
                    onChange={value => {
                      setLastAptitude(stat);
                      if (index) setPractices(prev=>({...prev,[stat.key]:value}));
                      else setKnowledges(prev=>({...prev,[stat.key]:value}));
                      setAptitudeUpgrades(prev=>({...prev,[stat.key]:Math.min(prev[stat.key] ?? 0, 5-value)}));
                    }} />
                ))}
              </section>
            ))}
          </div>
          <p className="aj-rule">Conhecimentos e Práticas compartilham {ASSIMILACAO_APTITUDE_BUDGET} pontos. Você distribuiu {aptitudeSpent}. Clique de novo no último símbolo marcado para retirar um ponto.</p>
        </section>
      ) : stepIndex === 4 ? (
        <section className="ak-sheet">
          {banner}
          <div className="ak-balance">
            <TensionScale determination={tugOfWar.determinationLevel} enabled={canAdjustDetermination}
              min={minDetermination} max={maxDetermination} change={setDeterminationLevel} />
          </div>
          <p>{canAdjustDetermination ? "Ajuste a divisão inicial da mesa." : "O Assimilador define a divisão inicial."} {hasAdvancedStage && "Estágio Avançado já aplicado."}</p>
          {tugOfWar.assimilationLevel > 1 && <p>Faça o teste de Assimilação na ficha para definir as mutações iniciais.</p>}
          <h4>Saúde · {healthPerLevel} por nível · {healthMax} no total</h4>
          <HealthLadder points={healthPerLevel}/>
          <details className="ak-fold">
            <summary>Consultar o baralho botânico</summary>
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

          </details>
        </section>
      ) : (
        <div className="ak-sheet">
          {banner}
          <div className="ak-choices">
            <button type="button" aria-pressed={!equipmentOpen} onClick={()=>setEquipmentOpen(false)}>Características · {selectedTraits.length}</button>
            <button type="button" aria-pressed={equipmentOpen} onClick={openEquipment}>Equipamentos · {kit.equipment.length}</button>
          </div>
          {!kit.valid && !equipmentOpen && <p role="alert">Confira o espaço no corpo e na mochila em Equipamentos.</p>}
          {!name.trim() && <button type="button" className="studio-back" onClick={() => { setCrossing(false); setStepIndex(0); }}>Informar nome do Infectado</button>}
          {equipmentOpen ? (
            <div className="ac-review">
            <article>
              <h3 className="font-display">{name || "Sem identificação"}</h3>
              <p>{geracao} · {refugio || "Sem refúgio"}</p>
              <h4>Origens</h4>
              <Notes lines={[eventoMarcante,ocupacao]}/>
              <h4>Propósitos</h4>
              <Notes lines={[personalPurpose1,personalPurpose2,collectivePurpose,allyPurpose]}/>
              <h4>Características</h4>
              <Notes lines={selectedTraits.map(t=>t.name)}/>
              <h4>Inventário</h4>
              <Notes lines={kit.entries.map(e=>e.name)}/>
            </article>
            <KitSelection kit={kit} packageId={packageId} choose={choosePackage} mode={extraMode}
              changeMode={setExtraMode} extras={extras} carried={carried} move={setCarried}
              edit={values => extraMode === "artefato" ? setArtifact(values[0]) : setCommon(values)}/>
            </div>
          ) : (
            <div className="space-y-3">
              <details className="ak-fold">
                <summary>Melhorar Conhecimentos e Práticas · {aptitudeXp} XP gastos</summary>
                <p>Cada avanço custa o dobro do novo nível. Selecione o mesmo valor para desfazer.</p>
                {[...ASSIMILACAO_KNOWLEDGES,...ASSIMILACAO_PRACTICES].map(({key,label}) => {
                  const base = {...knowledges,...practices}[key];
                  return <div key={key} className="ak-item">
                    <span>{label} · {base + (aptitudeUpgrades[key] ?? 0)}</span>
                    {renderAptitudeUpgrade(key,label,base)}
                  </div>;
                })}
              </details>
              <div className="ak-choices">
                <label><input type="checkbox" checked={eligible} onChange={e=>{setEligible(e.target.checked); setTraitLimit(8);}}/> Só elegíveis</label>
                <select aria-label="Custo em XP" className="input-dark" value={cost} onChange={e=>{setCost(Number(e.target.value)); setTraitLimit(8);}}>
                  {[0,1,2,3,4,5].map(n=><option key={n} value={n}>{n ? n+" XP" : "Todos os custos"}</option>)}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--assim-spore,#b4c789)]">
                  {selectedTraits.length === 1 ? "1 característica selecionada" : `${selectedTraits.length} características selecionadas`}
                </span>
                <div className="ak-search relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    value={traitQuery}
                    onChange={e=>{setTraitQuery(e.target.value); setTraitLimit(8);}}
                    aria-label="Buscar característica"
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
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--assim-moss,#77b279)]/40 bg-[var(--assim-moss,#77b279)]/15 px-2.5 py-1 text-xs text-[var(--assim-spore,#b4c789)]"
                    >
                      <span>{t.name} ({t.cost} XP)</span>
                      <Trash2 className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              ) : null}

              {(blockedTraitWarning || invalidSelectedTraits.length > 0) && (
                <div
                  role="alert"
                  className="rounded-xl border border-[var(--assim-moss,#77b279)]/50 bg-[var(--bg-surface-elevated)]/90 p-3 text-xs text-[var(--text-primary)]"
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--assim-spore,#b4c789)]" />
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
                          className="rounded-lg border border-[var(--assim-moss,#77b279)]/50 bg-[var(--assim-moss,#77b279)]/15 px-2.5 py-1 text-[11px] font-semibold text-[var(--assim-spore,#b4c789)] hover:bg-[var(--assim-moss,#77b279)]/22"
                        >
                          Voltar para Aptidões
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="ak-catalog">
                {!visibleTraits.length && <p>Nenhuma característica encontrada. Revise os filtros.</p>}
                {visibleTraits.slice(0, traitLimit).map((trait) => {
                  const order = selectedTraits.findIndex(t=>t.id===trait.id);
                  const selected = order >= 0;
                  const emblem = /\b(C|Pressão)\b/.test(trait.description) ? "pressao" :
                    /\b(B|Adaptação)\b/.test(trait.description) ? "adaptacao" :
                    /\bSucesso\b|\d+ A\b/.test(trait.description) ? "sucesso" : null;
                  const meetsReq =
                    !trait.requirement ||
                    meetsAssimilacaoTraitRequirement(trait.requirement, ratingsMap);
                  const locked = !selected && !meetsReq;
                  return (
                    <button
                      key={trait.id}
                      aria-pressed={selected}
                      data-faded={!selected && (locked || trait.cost>xpRemaining)}
                      type="button"
                      onClick={() => toggleTrait(trait)}
                      className={cn(
                        "w-full rounded-xl border p-3 text-left transition",
                        selected
                          ? "border-[var(--assim-moss,#77b279)]/60 bg-[var(--assim-moss,#77b279)]/10"
                          : locked
                            ? "border-red-500/25 bg-black/20 opacity-70 hover:border-red-500/45"
                            : "border-white/10 bg-black/30 hover:border-white/25"
                      )}
                    >
                      <div className="ac-emblem" aria-hidden>
                        {emblem ? <AssimilationGlyph kind={emblem}/> : <Leaf size={48} strokeWidth={1.4}/>}
                        {selected && <b className="ac-stamp">{String(order+1).padStart(2,"0")}</b>}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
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
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--assim-spore,#b4c789)]">
                          {selected ? <Check className="h-3.5 w-3.5" /> : "Custa"} {trait.cost} XP
                          {!selected && trait.cost > xpRemaining &&
                            ` · ${trait.cost - xpRemaining === 1 ? "Falta" : "Faltam"} ${trait.cost - xpRemaining} XP`}
                        </span>
                      </div>
                      {trait.requirement ? (
                        <p className="mt-1 text-[11px] text-[var(--assim-spore,#b4c789)]">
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
              {visibleTraits.length > traitLimit && (
                <button type="button" className="studio-back" onClick={()=>setTraitLimit(traitLimit + 8)}>
                  Ver mais características ({visibleTraits.length - traitLimit} restantes)
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </WizardShell>
    </div>
  );
}
