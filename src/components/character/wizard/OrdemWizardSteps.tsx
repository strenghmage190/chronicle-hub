"use client";

import { AlertTriangle, Check, ChevronLeft, ChevronRight, FileText, Sparkles, UserCheck, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CreationDraftStatus } from "./CreationDraftStatus";
import { creationDraftKey, draftField, draftStep, useRitualDraft } from "./useRitualDraft";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { ordemRitualFromCompendium } from "@/lib/compendium/ordemElement";
import { useWizardCatalog } from "@/lib/compendium/wizardCatalog";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCharacter } from "@/lib/firebase/characters";
import {
  calcOrdemFullStats,
  calcOrdemMaxLoad,
  calcOrdemUsedLoad,
  createDefaultOrdemData,
  getOrdemMaxRitualCircle,
  getOrdemStartingTrainingBonus,
  ORDEM_ATTRIBUTES,
  ORDEM_CLASSES,
  ORDEM_ORIGENS,
  ORDEM_PATENTES,
  ORDEM_SKILLS,
  type OrdemAbility,
  type OrdemAttributeKey,
  type OrdemClass,
  type OrdemDossierMeta,
  type OrdemElement,
  type OrdemInventoryItem,
  type OrdemOptionalRules,
  type OrdemRitual,
  type OrdemSkillName,
  type OrdemTrainingBonus,
} from "@/lib/systems/ordem";
import { ORDEM_BRAND_ASSETS } from "@/lib/systems/ordemAssets";
import { ORDEM_ORIGIN_DETAILS, ORDEM_STARTER_GEAR } from "@/lib/systems/ordemCatalogData";
import {
  getOrdemAttrRules,
  getOrdemSkillRules,
  ORDEM_VALID_NEX,
  validateOrdemCreation,
} from "@/lib/systems/wizardRules";
import { safeUuid } from "@/lib/utils";
import type { Campaign } from "@/lib/v5/types";
import { WizardShell, type WizardMode, type WizardStepDef } from "./WizardShell";
import { OrdemStepAttributes } from "./ordem/OrdemStepAttributes";
import { OrdemStepAuth } from "./ordem/OrdemStepAuth";
import { OrdemStepClass } from "./ordem/OrdemStepClass";
import { OrdemStepIntro } from "./ordem/OrdemStepIntro";
import { OrdemStepOrigins, type OrdemOriginEntry } from "./ordem/OrdemStepOrigins";
import { OrdemStepTrainingGear } from "./ordem/OrdemStepTrainingGear";
import { OrdemCredentialCutIn } from "./ordem/OrdemCredentialCutIn";
import { getOrdemNexExposureTier } from "./ordem/ordemWizardMotion";
import { quickArquivoPreset } from "./ordemCreation";
import { Travessia } from "./ordem/Travessia";
import { VigiliaActs } from "./ordem/VigiliaScenes";
import { LegadoWizard } from "./ordem/LegadoWizard";
import "./ordem-dossier.css";

export interface OrdemWizardStepsProps {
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

import { ordemEdition, ordemEditions } from "../ordemDossierData";

const DOSSIER_STEPS: readonly WizardStepDef[] = [
  { id: "intro", label: "Introdução" },
  { id: "atributos", label: "Atributos" },
  { id: "origem", label: "Origem" },
  { id: "classe", label: "Classe" },
  { id: "treinamento", label: "Treino & Rituais" },
  { id: "autenticacao", label: "Autenticação" },
];


export function resolveOrdemWizardPresentation(
  presentation?: "page" | "dialog"
): "page" | "dialog" {
  return presentation === "page" ? "page" : "dialog";
}

export function OrdemWizardSteps(props: OrdemWizardStepsProps) {
  const edition = ordemEdition(props.campaign.ordemEdition);
  const presentation = resolveOrdemWizardPresentation(props.presentation);
  if (edition === "vigilia") {
    return props.open ? <VigiliaActs key={JSON.stringify([props.campaign.id,props.userId])} {...props} presentation={presentation} /> : null;
  }
  if (edition === "legado") {
    return <LegadoWizard {...props} presentation={presentation} />;
  }
  return props.open ? <ArquivoWizard key={JSON.stringify([props.campaign.id,props.userId])} {...props} presentation={presentation} /> : null;
}

function ArquivoWizard(props: OrdemWizardStepsProps) {
  const [quick, setQuick] = useState(props.initialMode === "quick");
  return quick
    ? <ClassicWizard {...props} initialMode="quick" onGuided={() => setQuick(false)} />
    : <Travessia {...props} onQuick={() => setQuick(true)} />;
}

function ClassicWizard({
  onGuided,
  open,
  onClose,
  campaign,
  userId,
  defaultPlayerName,
  isStoryteller,
  onCreated,
  initialMode = "guided",
  presentation = "dialog",
}: OrdemWizardStepsProps & {onGuided:()=>void}) {
  const { pushToast } = useToast();
  const [isPrivate, setPrivate] = useState(false);
  const [mode, setMode] = useState<WizardMode>(initialMode);
  const [stepIndex, setStepIndex] = useState(0);
  const [stepDirection, setStepDirection] = useState<"initial" | "forward" | "backward">("initial");
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const [allowHouseRules, setAllowHouseRules] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stampedApproved, setStampedApproved] = useState(false);
  const [mobileCredentialOpen, setMobileCredentialOpen] = useState(false);
  const [cutInPayload, setCutInPayload] = useState<{
    id: string;
    name: string;
    classe: OrdemClass;
    trilha: string;
    patente: string;
    nex: number;
    survivorStage: number;
    avatarUrl: string;
    signature: string;
    protocolNumber: string;
  } | null>(null);

  const [protocolNumber, setProtocolNumber] = useState(() => {
    const a = Math.floor(100000 + Math.random() * 899999);
    const b = Math.floor(100 + Math.random() * 899);
    return `${a}/${b}`;
  });

  // Core agent state
  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [nex, setNex] = useState(5);
  const [survivorStage, setSurvivorStage] = useState(1);
  const [optionalRules, setOptionalRules] = useState<OrdemOptionalRules>({
    nexAndXp: true,
    determinationPoints: false,
    ammoTracking: false,
  });

  const [origem, setOrigem] = useState<string>("");
  const [amnesicoSkills, setAmnesicoSkills] = useState<[OrdemSkillName, OrdemSkillName]>([
    "Intuição",
    "Percepção",
  ]);
  const [classe, setClasse] = useState<OrdemClass>("Especialista");
  const [trilha, setTrilha] = useState("");
  const [affinity, setAffinity] = useState<Exclude<OrdemElement, "Nenhum"> | "">("");
  const [patente, setPatente] = useState<string>("Recruta");

  const [attributes, setAttributes] = useState<Record<OrdemAttributeKey, number>>({
    agi: 2,
    for: 1,
    int: 2,
    pre: 2,
    vig: 1,
  });

  const [manualSkills, setManualSkills] = useState<OrdemSkillName[]>([]);
  const [improvedAt35, setImprovedAt35] = useState(false);
  const [improvedAt70, setImprovedAt70] = useState(false);
  const [selectedRituals, setSelectedRituals] = useState<OrdemRitual[]>([]);
  const [selectedEquipment, setSelectedEquipment] = useState<OrdemInventoryItem[]>([]);
  const [dossierMeta, setDossierMeta] = useState<OrdemDossierMeta>({
    protocolNumber,
    appearance: "",
    personality: "",
    backstory: "",
    goal: "",
    signature: "",
  });

  const draft = useRitualDraft(creationDraftKey("ordem_paranormal", campaign.id, userId), {
    isPrivate: draftField(isPrivate, setPrivate),
    stepIndex: draftStep(stepIndex, setStepIndex, DOSSIER_STEPS.length),
    mode: draftField(mode, () => setMode("quick")),
    name: draftField(name, setName),
    playerName: draftField(playerName, setPlayerName),
    avatarUrl: draftField(avatarUrl, setAvatarUrl),
    allowHouseRules: draftField(allowHouseRules, value => setAllowHouseRules(isStoryteller && value)),
    protocolNumber: draftField(protocolNumber, setProtocolNumber),
    nex: draftField(nex, setNex),
    survivorStage: draftField(survivorStage, setSurvivorStage),
    optionalRules: draftField(optionalRules, setOptionalRules),
    origem: draftField(origem, setOrigem),
    amnesicoSkills: draftField(amnesicoSkills, setAmnesicoSkills),
    classe: draftField(classe, setClasse),
    trilha: draftField(trilha, setTrilha),
    affinity: draftField(affinity, setAffinity),
    patente: draftField(patente, setPatente),
    attributes: draftField(attributes, setAttributes),
    manualSkills: draftField(manualSkills, setManualSkills),
    improvedAt35: draftField(improvedAt35, setImprovedAt35),
    improvedAt70: draftField(improvedAt70, setImprovedAt70),
    selectedRituals: draftField(selectedRituals, setSelectedRituals),
    selectedEquipment: draftField(selectedEquipment, setSelectedEquipment),
    dossierMeta: draftField(dossierMeta, setDossierMeta),
  });

  const { items: catalogItems } = useWizardCatalog({
    campaignId: campaign.id,
    system: "ordem_paranormal",
    isStoryteller,
  });

  const origensCatalog = useMemo<OrdemOriginEntry[]>(() => {
    const base: OrdemOriginEntry[] = ORDEM_ORIGENS.map((oName) => {
      const detail = ORDEM_ORIGIN_DETAILS[oName];
      return {
        name: oName,
        collection: detail?.collection ?? "livro_base",
        skills: detail?.skills ?? [],
        powerName: detail?.powerName ?? "Talento de Origem",
        powerDesc: detail?.powerDesc ?? "",
        summary: detail?.summary ?? "",
      };
    });

    const known = new Set(base.map((o) => o.name.toLowerCase()));
    const homebrew: OrdemOriginEntry[] = [];
    for (const item of catalogItems) {
      const cat = item.categoria.toLowerCase();
      if (!cat.includes("origem")) continue;
      if (known.has(item.nome.toLowerCase())) continue;
      known.add(item.nome.toLowerCase());
      const itemSkills = (item.tags ?? []).filter((t): t is OrdemSkillName =>
        (ORDEM_SKILLS as readonly string[]).includes(t)
      );
      homebrew.push({
        name: item.nome,
        collection: "homebrew",
        skills: itemSkills.slice(0, 2),
        powerName: item.subcategoria || "Poder de Origem",
        powerDesc: item.descricao || "",
        summary: item.descricao || "Origem personalizada da campanha.",
      });
    }
    return [...base, ...homebrew];
  }, [catalogItems]);

  const currentOrigem = useMemo(
    () => origensCatalog.find((o) => o.name === origem) ?? null,
    [origensCatalog, origem]
  );

  const originSkills = useMemo<OrdemSkillName[]>(() => {
    if (!currentOrigem) return [];
    if (currentOrigem.name === "Amnésico") return amnesicoSkills;
    return currentOrigem.skills;
  }, [currentOrigem, amnesicoSkills]);

  const skillRules = useMemo(
    () => getOrdemSkillRules(classe, attributes.int),
    [classe, attributes.int]
  );

  const selectedSkills = useMemo<OrdemSkillName[]>(() => {
    const set = new Set<OrdemSkillName>([
      ...originSkills,
      ...skillRules.mandatoryFixed,
      ...manualSkills,
    ]);
    return [...set];
  }, [originSkills, skillRules.mandatoryFixed, manualSkills]);

  const maxRitualCircle = useMemo(
    () => (allowHouseRules ? 4 : getOrdemMaxRitualCircle(nex)),
    [allowHouseRules, nex]
  );

  const availableRituals = useMemo<OrdemRitual[]>(() => {
    const seen = new Set<string>();
    const list: OrdemRitual[] = [];
    for (const item of catalogItems) {
      if (!item.categoria.toLowerCase().includes("ritual")) continue;
      const ritual = ordemRitualFromCompendium(item);
      if (ritual.circle > maxRitualCircle) continue;
      const key = ritual.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(ritual);
    }
    return list.sort((a, b) => a.circle - b.circle || a.name.localeCompare(b.name, "pt-BR"));
  }, [catalogItems, maxRitualCircle]);

  const derivedStats = useMemo(
    () => calcOrdemFullStats(classe, nex, attributes.vig, attributes.pre, survivorStage),
    [classe, nex, attributes.vig, attributes.pre, survivorStage]
  );

  const validation = useMemo(
    () =>
      validateOrdemCreation({
        nex,
        survivorStage,
        classe,
        trilha,
        patente,
        attributes,
        originSkills,
        selectedSkills,
        selectedRituals,
        selectedEquipment,
      }),
    [nex, survivorStage, classe, trilha, patente, attributes, originSkills, selectedSkills, selectedRituals, selectedEquipment]
  );

  const strict = !(isStoryteller && allowHouseRules);
  const usePd = Boolean(optionalRules.determinationPoints);

  const handleNexChange = (nextNex: number) => {
    setNex(nextNex);
    if (nextNex === 0) {
      setClasse("Sobrevivente");
      setTrilha("");
      if (strict) setSelectedRituals([]);
    } else {
      if (classe === "Sobrevivente") setClasse("Especialista");
      if (nextNex < 10) setTrilha("");
    }
    if (strict) {
      const { maxAttr } = getOrdemAttrRules(nextNex === 0 ? "Sobrevivente" : classe, nextNex);
      setAttributes((prev) => ({
        agi: Math.min(maxAttr, prev.agi),
        for: Math.min(maxAttr, prev.for),
        int: Math.min(maxAttr, prev.int),
        pre: Math.min(maxAttr, prev.pre),
        vig: Math.min(maxAttr, prev.vig),
      }));
    }
  };

  const handleClassChange = (nextClass: OrdemClass) => {
    setClasse(nextClass);
    setTrilha("");
    if (nextClass === "Sobrevivente") {
      setNex(0);
    } else if (nex === 0) {
      setNex(5);
    }
    if (strict && nextClass !== "Ocultista") {
      setSelectedRituals([]);
    }
  };

  const handleToggleSkill = (skill: OrdemSkillName) => {
    if (originSkills.includes(skill)) return;
    setManualSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleToggleRitual = (ritual: OrdemRitual) => {
    setSelectedRituals((prev) => {
      const exists = prev.some((r) => r.name === ritual.name);
      if (exists) return prev.filter((r) => r.name !== ritual.name);
      if (strict && validation.ritualAllowance.max > 0 && prev.length >= validation.ritualAllowance.max) {
        return prev;
      }
      return [...prev, ritual];
    });
  };

  const handleToggleEquipment = (templateId: string) => {
    const tpl = ORDEM_STARTER_GEAR.find((g) => g.id === templateId);
    if (!tpl) return;
    setSelectedEquipment((prev) => {
      const exists = prev.some((item) => item.name === tpl.name);
      if (exists) return prev.filter((item) => item.name !== tpl.name);
      return [
        ...prev,
        {
          id: safeUuid(),
          name: tpl.name,
          prestigeCategory: tpl.prestigeCategory,
          spaces: tpl.spaces,
          quantity: 1,
          notes: tpl.notes,
        },
      ];
    });
  };

  const goToStep = (next: number) => {
    const clamped = Math.max(0, Math.min(DOSSIER_STEPS.length - 1, next));
    if (clamped === stepIndex) return;
    setStepDirection(clamped > stepIndex ? "forward" : "backward");
    setStepIndex(clamped);
    scrollBodyRef.current?.scrollTo({ top: 0 });
  };

  const handleSubmit = async (withStamp = false) => {
    const cleanName = name.trim();
    if (!cleanName) {
      pushToast({ title: "Informe o nome do Agente", variant: "error" });
      return;
    }

    if (withStamp) {
      setStampedApproved(true);
    }

    setSubmitting(true);
    try {
      const defaults = createDefaultOrdemData();
      const skillsMap: Record<string, OrdemTrainingBonus> = { ...defaults.skills };
      for (const sk of selectedSkills) {
        skillsMap[sk] = getOrdemStartingTrainingBonus(nex, improvedAt35, improvedAt70);
      }

      const abilities: OrdemAbility[] = [];
      if (currentOrigem) {
        abilities.push({
          id: `orig-${safeUuid()}`,
          name: `${currentOrigem.powerName} (Origem: ${currentOrigem.name})`,
          kind: "habilidade",
          costPe: "—",
          description: currentOrigem.powerDesc,
        });
      }

      const resolvedSignature = dossierMeta.signature?.trim() || cleanName;
      const systemData = {
        ...defaults,
        ordemEdition: campaign.ordemEdition ?? "arquivo",
        classe,
        trilha: trilha.trim(),
        origem: origem || "Desconhecida",
        patente,
        nex,
        survivorStage: classe === "Sobrevivente" ? survivorStage : 1,
        optionalRules,
        affinity: nex >= 50 ? affinity : "",
        defense: 10 + attributes.agi,
        pvCurrent: derivedStats.pvMax,
        pvMax: derivedStats.pvMax,
        sanCurrent: derivedStats.sanMax,
        sanMax: derivedStats.sanMax,
        peCurrent: derivedStats.peMax,
        peMax: derivedStats.peMax,
        pdCurrent: derivedStats.pdMax,
        pdMax: derivedStats.pdMax,
        attributes,
        skills: skillsMap,
        rituals: selectedRituals,
        abilities,
        ordemInventory: selectedEquipment,
        dossierMeta: {
          ...dossierMeta,
          protocolNumber,
          signature: resolvedSignature,
        },
      };

      const id = await createCharacter({
        isPrivate,
        campaignId: campaign.id,
        userId,
        name: cleanName,
        playerName: playerName.trim() || defaultPlayerName,
        clan: classe,
        concept: origem || "Agente da Ordo Realitas",
        system: "ordem_paranormal",
        initialCharacter: { avatarUrl: avatarUrl || null },
        initialSystemData: systemData,
      });

      pushToast({ title: "Dossiê arquivado na Ordo Realitas", variant: "success" });
      draft.clear();
      if (withStamp) {
        setCutInPayload({
          id,
          name: cleanName,
          classe,
          trilha: trilha.trim(),
          patente,
          nex,
          survivorStage,
          avatarUrl,
          signature: resolvedSignature,
          protocolNumber,
        });
      } else {
        onCreated(id);
      }
    } catch (error) {
      pushToast({ title: formatFirebaseError(error), variant: "error" });
      setStampedApproved(false);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!open || mode !== "guided" || cutInPayload || presentation !== "dialog") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, mode, cutInPayload, presentation, onClose]);

  useEffect(() => {
    if (!open || mode !== "quick") return;
    if (!origem && manualSkills.length === 0) {
      const preset = quickArquivoPreset();
      setOrigem(preset.origem);
      setClasse(preset.classe);
      setNex(preset.nex);
      setPatente(preset.patente);
      setAttributes(preset.attributes);
      setManualSkills(preset.manualSkills);
    }
  }, [open, mode, origem, manualSkills.length]);

  if (!open) return null;
  const isPage = presentation === "page";
  const edition = ordemEditions[ordemEdition(campaign.ordemEdition)];

  // === MODO RÁPIDO (Mantido intacto via WizardShell) ===
  if (mode === "quick") {
    return (
      <WizardShell
        draft={draft}
        open={open}
        onClose={onClose}
        system="ordem_paranormal"
        title="Novo Agente — Criação Rápida"
        backdropUrl="/images/ordem/scenes/ordo-desk.webp"
        subtitle={campaign.name + " · " + edition}
        mode={mode}
        onModeChange={mode => { if(mode==="guided") onGuided(); }}
        steps={DOSSIER_STEPS}
        stepIndex={stepIndex}
        onStepChange={setStepIndex}
        isStoryteller={isStoryteller}
        allowHouseRules={allowHouseRules}
        onToggleHouseRules={setAllowHouseRules}
        canSubmit={name.trim().length > 0 && (!strict || validation.isValid)}
        submitting={submitting}
        submitLabel="Criar Agente"
        presentation={presentation}
        onSubmit={() => void handleSubmit(false)}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs">
              <span className="text-[var(--text-secondary)]">Nome do Agente *</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-11 w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-[var(--text-secondary)]">Jogador</span>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="min-h-11 w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <label className="space-y-1 text-xs">
              <span className="text-[var(--text-secondary)]">Classe</span>
              <select
                value={classe}
                onChange={(e) => handleClassChange(e.target.value as OrdemClass)}
                className="min-h-11 w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                {ORDEM_CLASSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-[var(--text-secondary)]">Origem</span>
              <select
                value={origem}
                onChange={(e) => setOrigem(e.target.value)}
                className="min-h-11 w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                <option value="">Selecione...</option>
                {origensCatalog.map((o) => (
                  <option key={o.name} value={o.name}>{o.name}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-[var(--text-secondary)]">NEX</span>
              <select
                value={nex}
                onChange={(e) => handleNexChange(Number(e.target.value))}
                className="min-h-11 w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                {ORDEM_VALID_NEX.map((n) => (
                  <option key={n} value={n}>{n}%</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-[var(--text-secondary)]">Patente</span>
              <select
                value={patente}
                onChange={(e) => setPatente(e.target.value)}
                className="min-h-11 w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                {ORDEM_PATENTES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </label>
          </div>

          <ImageUpload label="Foto do Agente" value={avatarUrl} onChange={(url) => setAvatarUrl(url ?? "")} />
        </div>
      </WizardShell>
    );
  }

  // === MODO GUIADO: DOSSIÊ CONFIDENCIAL ORDO REALITAS ===
  const usedLoad = calcOrdemUsedLoad(selectedEquipment);
  const maxLoad = calcOrdemMaxLoad(attributes.for);
  const nexTier = getOrdemNexExposureTier(nex);
  const canProceed = name.trim().length > 0 && (stepIndex < DOSSIER_STEPS.length - 1 || !strict || validation.isValid);
  const stepErrorsByIndex: Record<number, string[]> = {
    0: [
      ...(name.trim().length === 0 ? ["Informe o nome do agente na etapa 1. Introdução."] : []),
      ...(validation.stepErrors.dossie ?? []),
    ],
    1: validation.stepErrors.atributos ?? [],
    2: !origem ? ["Selecione uma Origem na etapa 3."] : [],
    3: validation.stepErrors.classe ?? [],
    4: validation.stepErrors.treinamento ?? [],
  };
  const firstBlockingStep = strict
    ? DOSSIER_STEPS.findIndex((_, idx) => (stepErrorsByIndex[idx]?.length ?? 0) > 0)
    : -1;
  const currentStepErrors = strict ? (stepErrorsByIndex[stepIndex] ?? []) : [];
  const pendingItems = strict
    ? [
        ...(name.trim().length === 0 ? [{ step: 0, text: "Informe o nome do agente." }] : []),
        ...(validation.stepErrors.dossie ?? []).map((text) => ({ step: 0, text })),
        ...(validation.stepErrors.atributos ?? []).map((text) => ({ step: 1, text })),
        ...(!origem ? [{ step: 2, text: "Selecione uma Origem." }] : []),
        ...(validation.stepErrors.classe ?? []).map((text) => ({ step: 3, text })),
        ...(validation.stepErrors.treinamento ?? []).map((text) => ({ step: 4, text })),
      ]
    : [];

  const credentialCard = (
    <div className="ordem-credential-badge rounded-md p-4">
      <div className="ordem-brass-clip mx-auto -mt-6 mb-2" aria-hidden="true" />
      <div className="flex items-center justify-between border-b border-dashed border-[var(--dossier-ink)]/30 pb-2">
        <div>
          <p className="ordem-typewriter text-[10px] uppercase tracking-widest text-[var(--dossier-crimson)]">
            Credencial do Agente
          </p>
          <p className="ordem-typewriter text-sm font-bold text-[var(--dossier-ink)]">
            {name.trim() || "Agente Não Identificado"}
          </p>
        </div>
        <span className="ordem-typewriter rounded bg-[var(--dossier-ink)] px-2 py-0.5 text-[10px] font-bold text-[var(--dossier-paper-light)]">
          {classe === "Sobrevivente" ? `EST. ${survivorStage}` : `${nex}%`}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded border border-[var(--dossier-ink)]/20 bg-[var(--dossier-paper)]/60 p-2">
          <span className="ordem-typewriter block text-[10px] text-[var(--dossier-ink-muted)]">PV</span>
          <strong className="font-mono-num text-sm text-[var(--dossier-ink)]">{derivedStats.pvMax}</strong>
        </div>
        {usePd ? (
          <div className="rounded border border-[var(--dossier-ink)]/20 bg-[var(--dossier-paper)]/60 p-2">
            <span className="ordem-typewriter block text-[10px] text-[var(--dossier-crimson)]">PD</span>
            <strong className="font-mono-num text-sm text-[var(--dossier-ink)]">{derivedStats.pdMax}</strong>
          </div>
        ) : (
          <>
            <div className="rounded border border-[var(--dossier-ink)]/20 bg-[var(--dossier-paper)]/60 p-2">
              <span className="ordem-typewriter block text-[10px] text-[var(--dossier-ink-muted)]">SAN</span>
              <strong className="font-mono-num text-sm text-[var(--dossier-ink)]">{derivedStats.sanMax}</strong>
            </div>
            <div className="rounded border border-[var(--dossier-ink)]/20 bg-[var(--dossier-paper)]/60 p-2">
              <span className="ordem-typewriter block text-[10px] text-[var(--dossier-ink-muted)]">PE</span>
              <strong className="font-mono-num text-sm text-[var(--dossier-ink)]">{derivedStats.peMax}</strong>
            </div>
          </>
        )}
        <div className="rounded border border-[var(--dossier-ink)]/20 bg-[var(--dossier-paper)]/60 p-2">
          <span className="ordem-typewriter block text-[10px] text-[var(--dossier-ink-muted)]">Limite PE</span>
          <strong className="font-mono-num text-sm text-[var(--dossier-ink)]">{derivedStats.peLimit}/turno</strong>
        </div>
        <div className="rounded border border-[var(--dossier-ink)]/20 bg-[var(--dossier-paper)]/60 p-2">
          <span className="ordem-typewriter block text-[10px] text-[var(--dossier-ink-muted)]">Defesa</span>
          <strong className="font-mono-num text-sm text-[var(--dossier-ink)]">{10 + attributes.agi}</strong>
        </div>
        <div className="rounded border border-[var(--dossier-ink)]/20 bg-[var(--dossier-paper)]/60 p-2">
          <span className="ordem-typewriter block text-[10px] text-[var(--dossier-ink-muted)]">Carga</span>
          <strong className="font-mono-num text-sm text-[var(--dossier-ink)]">
            {usedLoad}/{maxLoad}
          </strong>
        </div>
      </div>

      <div className="mt-3 border-t border-dashed border-[var(--dossier-ink)]/25 pt-2.5 text-[11px]">
        <p className="ordem-typewriter text-[var(--dossier-ink-muted)]">
          Origem: <strong className="text-[var(--dossier-ink)]">{origem || "—"}</strong>
        </p>
        <p className="ordem-typewriter mt-0.5 text-[var(--dossier-ink-muted)]">
          Classe: <strong className="text-[var(--dossier-ink)]">{classe}{trilha ? ` · ${trilha}` : ""}</strong>
        </p>
        {originSkills.length > 0 ? (
          <p className="mt-1 text-[var(--dossier-ink-muted)]">
            Perícias Origem: <strong className="text-[var(--dossier-ink)]">{originSkills.join(", ")}</strong>
          </p>
        ) : null}
      </div>

      <ul className="mt-3 space-y-1 border-t border-dashed border-[var(--dossier-ink)]/25 pt-2.5 text-[11px]">
        {DOSSIER_STEPS.map((st, idx) => {
          const hasErr = strict && (stepErrorsByIndex[idx]?.length ?? 0) > 0;
          const done = idx < stepIndex && !hasErr;
          const active = idx === stepIndex;
          return (
            <li key={st.id} className="flex items-center gap-1.5">
              <span
                className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold ${
                  hasErr
                    ? "bg-[var(--dossier-crimson)]/15 text-[var(--dossier-crimson)] ring-1 ring-[var(--dossier-crimson)]"
                    : done
                      ? "bg-[var(--dossier-ink)] text-[var(--dossier-paper-light)]"
                      : active
                        ? "bg-[var(--dossier-crimson)] text-[var(--dossier-paper-bright)]"
                        : "border border-[var(--dossier-ink)]/35 text-[var(--dossier-ink-muted)]"
                }`}
              >
                {hasErr ? "!" : done ? <Check className="h-2.5 w-2.5" /> : idx + 1}
              </span>
              <button
                type="button"
                disabled={firstBlockingStep !== -1 && idx > firstBlockingStep}
                onClick={() => goToStep(idx)}
                className={`ordem-typewriter text-left disabled:cursor-not-allowed disabled:opacity-45 ${
                  active
                    ? "font-bold text-[var(--dossier-crimson)]"
                    : hasErr
                      ? "font-semibold text-[var(--dossier-crimson)] hover:underline"
                      : "text-[var(--dossier-ink-muted)] hover:text-[var(--dossier-ink)]"
                }`}
              >
                {st.label}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div
      role={isPage ? undefined : "dialog"}
      aria-modal={!isPage || undefined}
      aria-label="Dossiê Confidencial Ordo Realitas"
      data-nex-tier={nexTier}
      data-presentation={presentation}
      className={
        isPage
          ? "ordem-dossier-desk flex min-h-dvh w-full items-stretch justify-center p-0 sm:p-4 lg:p-6"
          : "ordem-dossier-desk fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-2 sm:p-4 lg:p-6"
      }
    >
      <div
        className={
          isPage
            ? "ordem-dossier-frame flex w-full max-w-6xl min-w-0 gap-5"
            : "ordem-dossier-frame flex max-h-[94vh] w-full max-w-6xl min-w-0 gap-5"
        }
      >
        {/* Folha Principal em Papel Manila */}
        <div
          data-nex-tier={nexTier}
          className="ordem-dossier-sheet flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-md"
        >
          {/* Cabeçalho Oficial */}
          <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--dossier-ink)]/25 bg-[var(--dossier-paper-aged)]/55 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <img
                src={ORDEM_BRAND_ASSETS.ordoLogo}
                alt="Ordo Realitas"
                className="h-9 w-auto shrink-0 object-contain"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="ordem-typewriter truncate text-xs font-bold tracking-[0.2em] text-[var(--dossier-ink)]">
                    ORDO REALITAS · {edition}
                  </p>
                  {nexTier === "high" ? (
                    <span className="ordem-typewriter inline-flex items-center gap-1 rounded bg-[var(--dossier-crimson)] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--dossier-paper-bright)]">
                      <AlertTriangle className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      EXPOSIÇÃO ELEVADA
                    </span>
                  ) : null}
                </div>
                <p className="ordem-typewriter truncate text-[11px] text-[var(--dossier-crimson)]">
                  <span className="ordem-doc-glitch" data-nex-tier={nexTier}>
                    Documento oficial nº {protocolNumber}
                  </span>{" "}
                  · CONFIDENCIAL
                </p>
                <CreationDraftStatus draft={draft} busy={submitting} />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setMode("quick")}
                className="ordem-stamp-btn ordem-typewriter min-h-10 rounded px-2.5 py-1 text-[11px] font-bold"
              >
                Modo Rápido
              </button>
              <button
                type="button"
                aria-label={isPage ? "Voltar à lista de fichas" : "Fechar Dossiê"}
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded border border-[var(--dossier-ink)]/30 text-[var(--dossier-ink)] hover:bg-[var(--dossier-ink)]/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Barra Horizontal de 6 Etapas */}
          <nav
            aria-label="Etapas do Dossiê"
            className="flex gap-1 overflow-x-auto border-b border-dashed border-[var(--dossier-ink)]/30 bg-[var(--dossier-paper)]/80 px-4 py-2 sm:px-6"
          >
            {DOSSIER_STEPS.map((st, idx) => {
              const active = idx === stepIndex;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => goToStep(idx)}
                  className={`ordem-typewriter shrink-0 whitespace-nowrap rounded px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? "bg-[var(--dossier-crimson)] text-[var(--dossier-paper-bright)]"
                      : idx < stepIndex
                        ? "bg-[var(--dossier-ink)]/12 text-[var(--dossier-ink)]"
                        : "text-[var(--dossier-ink-muted)] hover:bg-[var(--dossier-ink)]/8"
                  }`}
                >
                  {idx + 1}. {st.label}
                </button>
              );
            })}
          </nav>

          {/* Corpo Rolável do Papel */}
          <div
            ref={scrollBodyRef}
            className="ordem-dossier-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 py-5 sm:px-6"
          >
            <div
              key={stepIndex}
              data-direction={stepDirection}
              className="ordem-dossier-page"
            >
            {stepIndex === 0 ? (
              <OrdemStepIntro
                name={name}
                playerName={playerName}
                protocolNumber={protocolNumber}
                nex={nex}
                survivorStage={survivorStage}
                optionalRules={optionalRules}
                onNameChange={setName}
                onPlayerNameChange={setPlayerName}
                onNexChange={handleNexChange}
                onSurvivorStageChange={setSurvivorStage}
                onToggleOptionalRule={(key) =>
                  setOptionalRules((prev) => ({ ...prev, [key]: !prev[key] }))
                }
              />
            ) : null}

            {stepIndex === 1 ? (
              <OrdemStepAttributes
                attributes={attributes}
                budget={validation.attrBudget}
                remaining={validation.attrRemaining}
                maxAttr={validation.maxAttr}
                zeroedCount={validation.zeroedCount}
                onChange={(key, val) => setAttributes((prev) => ({ ...prev, [key]: val }))}
                onReset={() =>
                  setAttributes({ agi: 1, for: 1, int: 1, pre: 1, vig: 1 })
                }
              />
            ) : null}

            {stepIndex === 2 ? (
              <OrdemStepOrigins
                origins={origensCatalog}
                selectedOrigin={origem}
                amnesicoSkills={amnesicoSkills}
                onSelectOrigin={setOrigem}
                onChangeAmnesicoSkill={(slot, sk) =>
                  setAmnesicoSkills((prev) =>
                    slot === 0 ? [sk, prev[1]] : [prev[0], sk]
                  )
                }
              />
            ) : null}

            {stepIndex === 3 ? (
              <OrdemStepClass
                classe={classe}
                trilha={trilha}
                nex={nex}
                survivorStage={survivorStage}
                usePd={usePd}
                affinity={affinity}
                onSelectClass={handleClassChange}
                onSelectTrilha={setTrilha}
                onSelectAffinity={setAffinity}
              />
            ) : null}

            {stepIndex === 4 ? (
              <OrdemStepTrainingGear
                classe={classe}
                nex={nex}
                forAttr={attributes.for}
                patente={patente}
                originSkills={originSkills}
                selectedSkills={selectedSkills}
                skillTarget={validation.skillTarget}
                nonOriginTrainedCount={validation.nonOriginTrainedCount}
                improvedAt35={improvedAt35}
                improvedAt70={improvedAt70}
                ritualAllowance={validation.ritualAllowance}
                availableRituals={availableRituals}
                selectedRituals={selectedRituals}
                selectedEquipment={selectedEquipment}
                onToggleSkill={handleToggleSkill}
                onToggleImproved35={() => setImprovedAt35((v) => !v)}
                onToggleImproved70={() => setImprovedAt70((v) => !v)}
                onToggleRitual={handleToggleRitual}
                onSelectPatente={setPatente}
                onToggleEquipment={handleToggleEquipment}
              />
            ) : null}

            {stepIndex === 5 ? (
              <div className="space-y-4">
                <OrdemStepAuth
                  name={name}
                  nex={nex}
                  survivorStage={survivorStage}
                  origem={origem}
                  classe={classe}
                  trilha={trilha}
                  patente={patente}
                  avatarUrl={avatarUrl}
                  attributes={attributes}
                  dossierMeta={dossierMeta}
                  stampedApproved={stampedApproved}
                  onAvatarChange={setAvatarUrl}
                  onMetaChange={(field, value) =>
                    setDossierMeta((prev) => ({ ...prev, [field]: value }))
                  }
                />

                {pendingItems.length > 0 ? (
                  <div
                    role="alert"
                    className="rounded border border-[var(--dossier-crimson)]/45 bg-[var(--dossier-crimson)]/10 p-3 text-xs text-[var(--dossier-ink)]"
                  >
                    <div className="flex items-center gap-1.5 font-bold text-[var(--dossier-crimson)]">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>Pendências para autenticar o dossiê:</span>
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {pendingItems.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dossier-crimson)]/15 pt-1.5"
                        >
                          <span>{item.text}</span>
                          <button
                            type="button"
                            onClick={() => goToStep(item.step)}
                            className="ordem-typewriter shrink-0 rounded border border-[var(--dossier-crimson)]/40 bg-[var(--dossier-paper-bright)] px-2 py-0.5 text-[11px] font-bold text-[var(--dossier-crimson)] hover:bg-[var(--dossier-crimson)] hover:text-[var(--dossier-paper-bright)]"
                          >
                            Corrigir ({idx === 0 && item.step === 0 ? "Etapa 1" : `Etapa ${item.step + 1}`})
                          </button>
                        </li>
                      ))}
                    </ul>
                    {isStoryteller ? (
                      <p className="mt-2 text-[11px] text-[var(--dossier-ink-muted)]">
                        Como Mestre, você também pode ativar o <strong>Modo Mestre</strong> abaixo para liberar o arquivamento com regras da casa.
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}
            </div>
          </div>

          {/* Drawer Mobile de Credencial (sem sobrepor navegação) */}
          {mobileCredentialOpen ? (
            <div className="max-h-[45dvh] overflow-y-auto border-t border-[var(--dossier-ink)]/25 bg-[var(--dossier-paper-aged)] p-3 lg:hidden">
              {credentialCard}
            </div>
          ) : null}

          {/* Rodapé de Navegação */}
          {currentStepErrors.length > 0 && stepIndex < DOSSIER_STEPS.length - 1 ? (
            <div
              role="status"
              className="border-t border-[var(--dossier-crimson)]/30 bg-[var(--dossier-crimson)]/10 px-4 py-2 text-xs font-medium text-[var(--dossier-crimson)] sm:px-6"
            >
              <strong>Pendência para avançar:</strong> {currentStepErrors[0]}
            </div>
          ) : null}
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[var(--dossier-ink)]/25 bg-[var(--dossier-paper-aged)]/75 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => goToStep(stepIndex - 1)}
                className="ordem-stamp-btn ordem-typewriter inline-flex min-h-11 items-center gap-1 rounded px-3 py-1.5 text-xs font-bold disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
                Anterior
              </button>

              <button
                type="button"
                onClick={() => setMobileCredentialOpen((v) => !v)}
                className="ordem-stamp-btn ordem-typewriter inline-flex min-h-11 items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold lg:hidden"
              >
                <FileText className="h-3.5 w-3.5 text-[var(--dossier-crimson)]" />
                {mobileCredentialOpen ? "Ocultar Credencial" : "Credencial"}
              </button>
            </div>

            <div className="flex items-center gap-2">
              {isStoryteller ? (
                <button
                  type="button"
                  data-active={allowHouseRules}
                  onClick={() => setAllowHouseRules((v) => !v)}
                  className="ordem-stamp-btn hidden min-h-11 items-center gap-1 rounded px-3 py-1.5 text-[11px] font-semibold sm:inline-flex"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Modo Mestre
                </button>
              ) : null}

              {stepIndex < DOSSIER_STEPS.length - 1 ? (
                <button
                  type="button"
                  disabled={currentStepErrors.length > 0}
                  onClick={() => goToStep(stepIndex + 1)}
                  className="ordem-stamp-btn ordem-typewriter inline-flex min-h-11 items-center gap-1 rounded bg-[var(--dossier-ink)] px-4 py-1.5 text-xs font-bold text-[var(--dossier-paper-light)] hover:bg-[var(--dossier-crimson)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Próxima Etapa
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting || !canProceed}
                  onClick={() => void handleSubmit(true)}
                  className="ordem-typewriter inline-flex min-h-11 items-center gap-1.5 rounded bg-[var(--dossier-crimson)] px-4 py-2 text-xs font-bold text-[var(--dossier-paper-bright)] shadow-md transition hover:bg-[var(--dossier-crimson-blood)] disabled:opacity-45"
                >
                  <Sparkles className="h-4 w-4" />
                  {submitting ? "Arquivando..." : "Autenticar e Arquivar Dossiê"}
                </button>
              )}
            </div>
          </footer>
        </div>

        {/* Sidebar Direita: Credencial do Agente (Desktop) */}
        <aside className="hidden max-h-full w-72 shrink-0 self-start overflow-y-auto pt-4 lg:block">
          {credentialCard}
        </aside>
      </div>

      {cutInPayload ? (
        <OrdemCredentialCutIn
          protocolNumber={cutInPayload.protocolNumber}
          name={cutInPayload.name}
          classe={cutInPayload.classe}
          trilha={cutInPayload.trilha}
          patente={cutInPayload.patente}
          nex={cutInPayload.nex}
          survivorStage={cutInPayload.survivorStage}
          avatarUrl={cutInPayload.avatarUrl}
          signature={cutInPayload.signature}
          onComplete={() => {
            const createdId = cutInPayload.id;
            setCutInPayload(null);
            onCreated(createdId);
          }}
        />
      ) : null}
    </div>
  );
}
