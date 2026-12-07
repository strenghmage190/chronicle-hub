"use client";

import { Check, Plus, Search, ShieldAlert, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { OrdemElementSymbol } from "@/components/rpg/OrdemElementSymbol";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { useWizardCatalog } from "@/lib/compendium/wizardCatalog";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCharacter } from "@/lib/firebase/characters";
import {
  calcOrdemMaxLoad,
  createDefaultOrdemData,
  getOrdemExposureSteps,
  getOrdemStartingTrainingBonus,
  ORDEM_ATTRIBUTES,
  ORDEM_CLASSES,
  ORDEM_ELEMENTS,
  ORDEM_ORIGENS,
  ORDEM_PATENTES,
  ORDEM_SKILLS,
  ORDEM_TRILHAS_BY_CLASS,
  type OrdemAbility,
  type OrdemAttributeKey,
  type OrdemClass,
  type OrdemElement,
  type OrdemRitual,
  type OrdemSkillName,
  type OrdemTrainingBonus,
} from "@/lib/systems/ordem";
import { getOrdemElementSymbolSrc, ORDEM_PAPERS } from "@/lib/systems/ordemAssets";
import {
  getOrdemAttrRules,
  getOrdemRitualAllowance,
  getOrdemSkillRules,
  ORDEM_VALID_NEX,
  validateOrdemCreation,
} from "@/lib/systems/wizardRules";
import { cn } from "@/lib/utils";
import type { Campaign } from "@/lib/v5/types";
import { WizardShell, type WizardMode, type WizardStepDef } from "./WizardShell";

interface OrdemWizardStepsProps {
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
  { id: "dossie", label: "Dossiê & Origem" },
  { id: "atributos", label: "Atributos" },
  { id: "classe", label: "Classe & Trilha" },
  { id: "treinamento", label: "Treinamento & Rituais" },
  { id: "patente", label: "Patente, Carga & Revisão" },
];

interface OrigemInfo {
  name: string;
  skills: OrdemSkillName[];
  powerName: string;
  powerDesc: string;
  origem: "oficial" | "homebrew";
}

const OFFICIAL_ORIGEM_DETAILS: Record<
  string,
  { skills: OrdemSkillName[]; powerName: string; powerDesc: string }
> = {
  Acadêmico: {
    skills: ["Ciências", "Investigação"],
    powerName: "Saber é Poder",
    powerDesc: "Pode gastar 2 PE para receber +5 em testes de Intelecto.",
  },
  "Agente de Saúde": {
    skills: ["Intuição", "Medicina"],
    powerName: "Técnica Medicinal",
    powerDesc: "Adiciona seu Intelecto ao total de PV curados por habilidades e itens.",
  },
  Amnésico: {
    skills: [],
    powerName: "Vislumbres do Passado",
    powerDesc: "Uma vez por sessão, teste Intelecto (DT 10) para reconhecer alguém ou algum lugar do seu passado. Se passar, ganha 1d4 PE temporários e pode receber uma pista do mestre.",
  },
  Artista: {
    skills: ["Artes", "Enganação"],
    powerName: "Magnum Opus",
    powerDesc: "Recebe +5 em testes de Diplomacia, Enganação ou Intimidação com fãs/público.",
  },
  Atleta: {
    skills: ["Acrobacia", "Atletismo"],
    powerName: "110%",
    powerDesc: "Pode gastar 2 PE para receber +5 em testes de Força ou Agilidade.",
  },
  Chef: {
    skills: ["Fortitude", "Profissão"],
    powerName: "Ingrediente Secreto",
    powerDesc: "Prepara refeições especiais que concedem bônus temporários em descanso.",
  },
  Criminoso: {
    skills: ["Crime", "Furtividade"],
    powerName: "O Crime Compensa",
    powerDesc: "No fim da missão, pode escolher um item encontrado para manter na próxima.",
  },
  "Cultista Arrependido": {
    skills: ["Ocultismo", "Religião"],
    powerName: "Traços do Outro Lado",
    powerDesc: "Começa com 1 poder paranormal adicional (reduz Sanidade inicial pela metade).",
  },
  Desgarrado: {
    skills: ["Fortitude", "Sobrevivência"],
    powerName: "Calejado",
    powerDesc: "Recebe +1 PV por 5% de NEX.",
  },
  Engenheiro: {
    skills: ["Profissão", "Tecnologia"],
    powerName: "Ferramentas Favoritas",
    powerDesc: "Reduz em I a categoria de um equipamento escolhido.",
  },
  Executivo: {
    skills: ["Diplomacia", "Profissão"],
    powerName: "Processo Otimizado",
    powerDesc: "Pode gastar 2 PE para receber +5 em testes estendidos ou burocráticos.",
  },
  Investigador: {
    skills: ["Investigação", "Percepção"],
    powerName: "Faro para Pistas",
    powerDesc: "Pode gastar 1 PE para refazer um teste de Investigação ou Percepção.",
  },
  Lutador: {
    skills: ["Luta", "Reflexos"],
    powerName: "Mão Pesada",
    powerDesc: "Recebe +2 em rolagens de dano corpo a corpo.",
  },
  Magnata: {
    skills: ["Diplomacia", "Pilotagem"],
    powerName: "Patrocinador da Ordem",
    powerDesc: "Seu limite de crédito é considerado sempre um nível acima.",
  },
  Mercenário: {
    skills: ["Iniciativa", "Intimidação"],
    powerName: "Posição de Combate",
    powerDesc: "No primeiro turno de combate, pode gastar 2 PE para ganhar 1 ação de movimento.",
  },
  Militar: {
    skills: ["Pontaria", "Tática"],
    powerName: "Para Bellum",
    powerDesc: "Recebe +2 em rolagens de dano com armas de fogo.",
  },
  Operário: {
    skills: ["Fortitude", "Profissão"],
    powerName: "Ferramenta de Trabalho",
    powerDesc: "Escolhe uma arma simples/tática como ferramenta e recebe +1 em ataque e dano.",
  },
  Policial: {
    skills: ["Percepção", "Pontaria"],
    powerName: "Patrulha",
    powerDesc: "Recebe +2 na Defesa.",
  },
  Religioso: {
    skills: ["Religião", "Vontade"],
    powerName: "Acalentar",
    powerDesc: "Recebe +5 em testes de Religião para acalmar aliados e cura sanidade.",
  },
  "Servidor Público": {
    skills: ["Intuição", "Vontade"],
    powerName: "Espírito Cívico",
    powerDesc: "Pode gastar 1 PE para aumentar o bônus da ação Ajudar para +2.",
  },
  "Teórico da Conspiração": {
    skills: ["Investigação", "Ocultismo"],
    powerName: "Eu Já Sabia",
    powerDesc: "Recebe resistência a dano mental igual ao seu Intelecto.",
  },
  "T.I.": {
    skills: ["Investigação", "Tecnologia"],
    powerName: "Motor de Busca",
    powerDesc: "Pode usar Tecnologia no lugar de outras perícias quando tiver acesso à internet.",
  },
  "Trabalhador Rural": {
    skills: ["Adestramento", "Sobrevivência"],
    powerName: "Desbravador",
    powerDesc: "Não sofre penalidade de deslocamento por terreno difícil natural.",
  },
  Trambiqueiro: {
    skills: ["Crime", "Enganação"],
    powerName: "Impostor",
    powerDesc: "Pode gastar 2 PE para usar Enganação no lugar de outra perícia social.",
  },
  Universitário: {
    skills: ["Atualidades", "Investigação"],
    powerName: "Dedicação",
    powerDesc: "Recebe +1 PE adicional e +1 no limite de PE por turno em níveis ímpares.",
  },
  Vítima: {
    skills: ["Reflexos", "Vontade"],
    powerName: "Cicatrizes Psicológicas",
    powerDesc: "Recebe +1 de Sanidade por 5% de NEX.",
  },
};

const OFFICIAL_FIRST_CIRCLE_RITUALS: Array<{
  id: string;
  name: string;
  element: OrdemElement;
  costPe: number;
  execution: string;
  range: string;
  description: string;
}> = [
  { id: "r-arma-atroz", name: "Arma Atroz", element: "Sangue", costPe: 1, execution: "Padrão", range: "Toque", description: "Arma corpo a corpo recebe +2 em ataque e margem de ameaça." },
  { id: "r-corpo-adaptado", name: "Corpo Adaptado", element: "Sangue", costPe: 1, execution: "Padrão", range: "Toque", description: "Alvo fica imune a calor, frio e respira em ambientes hostis." },
  { id: "r-decadencia", name: "Decadência", element: "Morte", costPe: 1, execution: "Padrão", range: "Toque", description: "Causa 2d8+2 de dano de Morte (Fortitude reduz à metade)." },
  { id: "r-cicatrizacao", name: "Cicatrização", element: "Morte", costPe: 1, execution: "Padrão", range: "Toque", description: "Cura 3d8+3 PV ao custo de envelhecimento acelerado." },
  { id: "r-espirais-perdicao", name: "Espirais da Perdição", element: "Morte", costPe: 1, execution: "Padrão", range: "Curto", description: "Inimigo sofre -1d20 em ataques." },
  { id: "r-amaldicoar-arma", name: "Amaldiçoar Arma", element: "Conhecimento", costPe: 1, execution: "Padrão", range: "Toque", description: "Arma causa +1d6 de dano paranormal do elemento escolhido." },
  { id: "r-compreensao", name: "Compreensão Paranormal", element: "Conhecimento", costPe: 1, execution: "Padrão", range: "Toque", description: "Entende qualquer idioma escrito ou falado." },
  { id: "r-pertubacao", name: "Perturbação", element: "Conhecimento", costPe: 1, execution: "Padrão", range: "Curto", description: "Obriga o alvo a cumprir uma ordem simples (Vontade anula)." },
  { id: "r-terceiro-olho", name: "Terceiro Olho", element: "Conhecimento", costPe: 1, execution: "Padrão", range: "Pessoal", description: "Enxerga auras paranormais e manifestações do Outro Lado." },
  { id: "r-eletrocussao", name: "Eletrocussão", element: "Energia", costPe: 1, execution: "Padrão", range: "Curto", description: "Causa 3d6 de dano de Energia e pode deixar vulnerável." },
  { id: "r-embaralhar", name: "Embaralhar", element: "Energia", costPe: 1, execution: "Padrão", range: "Pessoal", description: "Cria 3 cópias ilusórias concedendo +6 na Defesa." },
  { id: "r-coincidencia-forcada", name: "Coincidência Forçada", element: "Energia", costPe: 1, execution: "Padrão", range: "Curto", description: "Aliados recebem +2 em testes de perícia." },
  { id: "r-cineraria", name: "Cinerária", element: "Medo", costPe: 1, execution: "Padrão", range: "Curto", description: "Névoa que fortalece rituais na área (+2 DT e dano máximo)." },
];

const PATENTE_CATEGORY_LIMITS: Record<string, string> = {
  Recruta: "Cat. I: 2 · Cat. II: 0 · Cat. III: 0 · Cat. IV: 0",
  Operador: "Cat. I: 3 · Cat. II: 1 · Cat. III: 0 · Cat. IV: 0",
  "Agente Especial": "Cat. I: 3 · Cat. II: 2 · Cat. III: 1 · Cat. IV: 0",
  "Oficial de Operações": "Cat. I: 3 · Cat. II: 3 · Cat. III: 2 · Cat. IV: 1",
  "Agente de Elite": "Cat. I: 3 · Cat. II: 3 · Cat. III: 3 · Cat. IV: 2",
};

function calcOrdemStats(
  classe: OrdemClass,
  nex: number,
  vig: number,
  pre: number
): { pvMax: number; sanMax: number; peMax: number; peLimit: number } {
  if (classe === "Sobrevivente" || nex === 0) {
    return {
      pvMax: Math.max(1, 8 + vig),
      sanMax: 8,
      peMax: Math.max(1, 2 + pre),
      peLimit: 1,
    };
  }
  const steps = getOrdemExposureSteps(nex);
  const extraSteps = Math.max(0, steps - 1);
  if (classe === "Combatente") {
    return {
      pvMax: Math.max(1, 20 + vig + extraSteps * (4 + vig)),
      sanMax: 12 + extraSteps * 3,
      peMax: Math.max(1, 2 + pre + extraSteps * (2 + pre)),
      peLimit: steps,
    };
  }
  if (classe === "Ocultista") {
    return {
      pvMax: Math.max(1, 12 + vig + extraSteps * (2 + vig)),
      sanMax: 20 + extraSteps * 5,
      peMax: Math.max(1, 4 + pre + extraSteps * (4 + pre)),
      peLimit: steps,
    };
  }
  return {
    pvMax: Math.max(1, 16 + vig + extraSteps * (3 + vig)),
    sanMax: 16 + extraSteps * 4,
    peMax: Math.max(1, 3 + pre + extraSteps * (3 + pre)),
    peLimit: steps,
  };
}

export function OrdemWizardSteps({
  open,
  onClose,
  campaign,
  userId,
  defaultPlayerName,
  isStoryteller,
  onCreated,
  initialMode = "guided",
}: OrdemWizardStepsProps) {
  const { pushToast } = useToast();
  const [mode, setMode] = useState<WizardMode>(initialMode);
  const [stepIndex, setStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [nex, setNex] = useState<number>(5);
  const [origem, setOrigem] = useState<string>(ORDEM_ORIGENS[0]);
  const [classe, setClasse] = useState<OrdemClass>("Especialista");
  const [trilha, setTrilha] = useState<string>("");
  const [patente, setPatente] = useState<string>("Recruta");

  const [attributes, setAttributes] = useState<Record<OrdemAttributeKey, number>>({
    agi: 1,
    for: 1,
    int: 1,
    pre: 1,
    vig: 1,
  });

  const [amnesiacSkills, setAmnesiacSkills] = useState<OrdemSkillName[]>([]);
  const [manualSkills, setManualSkills] = useState<OrdemSkillName[]>([]);
  const [veteranSkills, setVeteranSkills] = useState<OrdemSkillName[]>([]);
  const [rank70Skills, setRank70Skills] = useState<OrdemSkillName[]>([]);
  const [selectedRituals, setSelectedRituals] = useState<OrdemRitual[]>([]);
  const [ritualElementFilter, setRitualElementFilter] = useState<string>("Todos");
  const [ritualSearch, setRitualSearch] = useState("");
  const [allowHouseRules, setAllowHouseRules] = useState(false);

  const strict = mode === "guided" && !allowHouseRules;

  const { items: catalogItems } = useWizardCatalog({
    campaignId: campaign.id,
    system: "ordem_paranormal",
    isStoryteller,
    allowPlayerHomebrew: campaign.allowPlayerHomebrew,
  });

  const origemOptions = useMemo<OrigemInfo[]>(() => {
    const official: OrigemInfo[] = ORDEM_ORIGENS.map((origName) => {
      const info = OFFICIAL_ORIGEM_DETAILS[origName];
      return {
        name: origName,
        skills: info?.skills ?? ["Investigação", "Percepção"],
        powerName: info?.powerName ?? `Poder de ${origName}`,
        powerDesc: info?.powerDesc ?? "Habilidade característica da origem.",
        origem: "oficial",
      };
    });

    const homebrew: OrigemInfo[] = catalogItems
      .filter((item) => item.origem === "homebrew" && /origem/i.test(item.categoria))
      .map((item) => ({
        name: item.nome,
        skills: ["Investigação", "Percepção"],
        powerName: item.nome,
        powerDesc: item.descricao,
        origem: "homebrew",
      }));

    return [...homebrew, ...official];
  }, [catalogItems]);

  const currentOrigem = useMemo(
    () => origemOptions.find((o) => o.name === origem) ?? origemOptions[0],
    [origemOptions, origem]
  );

  const ritualCatalog = useMemo(() => {
    const official = OFFICIAL_FIRST_CIRCLE_RITUALS.map((r) => ({
      ...r,
      origem: "oficial" as const,
    }));
    const homebrew = catalogItems
      .filter((item) => item.origem === "homebrew" && /ritual/i.test(item.categoria))
      .map((item) => {
        const elMatch = ORDEM_ELEMENTS.find((el) =>
          (item.subcategoria || item.tags.join(" ")).toLowerCase().includes(el.toLowerCase())
        );
        return {
          id: item.id,
          name: item.nome,
          element: (elMatch ?? "Medo") as OrdemElement,
          costPe: item.custos[0]?.quantidade ?? 1,
          execution: "Padrão",
          range: item.alcance || "Curto",
          description: item.descricao,
          origem: "homebrew" as const,
        };
      });

    return [...homebrew, ...official].filter((r) => {
      if (ritualElementFilter !== "Todos" && r.element !== ritualElementFilter) return false;
      if (ritualSearch.trim() && !r.name.toLowerCase().includes(ritualSearch.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [catalogItems, ritualElementFilter, ritualSearch]);

  const derivedStats = useMemo(
    () => calcOrdemStats(classe, nex, attributes.vig, attributes.pre),
    [classe, nex, attributes.vig, attributes.pre]
  );
  const maxLoad = calcOrdemMaxLoad(attributes.for);

  const chooseAmnesiacSkills = currentOrigem?.name === "Amnésico" && currentOrigem.origem === "oficial";
  const originSkills = useMemo(
    () => chooseAmnesiacSkills ? amnesiacSkills : currentOrigem?.skills ?? [],
    [amnesiacSkills, chooseAmnesiacSkills, currentOrigem]
  );
  const skillRules = useMemo(
    () => getOrdemSkillRules(classe, attributes.int),
    [classe, attributes.int]
  );
  const attrRules = useMemo(() => getOrdemAttrRules(classe, nex), [classe, nex]);
  const ritualAllowance = useMemo(() => getOrdemRitualAllowance(classe, nex), [classe, nex]);

  const selectedSkills = useMemo(() => {
    const merged = new Set<OrdemSkillName>(originSkills);
    if (strict) {
      for (const req of skillRules.mandatoryFixed) {
        merged.add(req);
      }
    }
    for (const sk of manualSkills) {
      merged.add(sk);
    }
    return Array.from(merged);
  }, [originSkills, strict, skillRules.mandatoryFixed, manualSkills]);

  const validation = useMemo(
    () =>
      validateOrdemCreation({
        nex,
        classe,
        trilha,
        attributes,
        originSkills,
        selectedSkills,
        selectedRituals,
      }),
    [nex, classe, trilha, attributes, originSkills, selectedSkills, selectedRituals]
  );

  const { attrRemaining, zeroedCount, nonOriginTrainedCount: extraTrainedCount, skillTarget: classSkillTarget } =
    validation;

  const qualifiedVeterans = nex >= 35 ? veteranSkills.filter((skill) => selectedSkills.includes(skill)) : [];
  const qualifiedRank70 = nex >= 70 ? rank70Skills.filter((skill) => selectedSkills.includes(skill)) : [];
  const rankTarget = (classe === "Combatente" ? 2 : classe === "Especialista" ? 5 : 3) + attributes.int;
  const incompleteRanks = strict && (
    (nex >= 35 && qualifiedVeterans.length !== rankTarget) ||
    (nex >= 70 && qualifiedRank70.length !== rankTarget)
  );

  const needsOriginSkills = chooseAmnesiacSkills && amnesiacSkills.length !== 2;

  const handleSelectOrigem = (nextOrigemName: string) => {
    setOrigem(nextOrigemName);
  };

  const handleNexChange = (nextNex: number) => {
    setNex(nextNex);
    if (nextNex === 0) {
      setClasse("Sobrevivente");
      setTrilha("");
      if (strict) setSelectedRituals([]);
    } else {
      if (classe === "Sobrevivente") {
        setClasse("Especialista");
      }
      if (nextNex < 10) {
        setTrilha("");
      }
    }
    if (strict) {
      const { maxAttr } = getOrdemAttrRules(nextNex === 0 ? "Sobrevivente" : "Especialista", nextNex);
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

  const handleSubmit = async () => {
    const cleanName = name.trim();
    if (!cleanName) {
      pushToast({ title: "Informe o nome do Agente", variant: "error" });
      return;
    }

    if (needsOriginSkills || incompleteRanks) return;

    setSubmitting(true);
    try {
      const defaults = createDefaultOrdemData();
      const skillsMap: Record<string, OrdemTrainingBonus> = { ...defaults.skills };
      for (const sk of selectedSkills) {
        skillsMap[sk] = getOrdemStartingTrainingBonus(nex, qualifiedVeterans.includes(sk), qualifiedRank70.includes(sk));
      }

      const abilities: OrdemAbility[] = [];
      if (currentOrigem) {
        abilities.push({
          id: `orig-${Date.now().toString(36)}`,
          name: `${currentOrigem.powerName} (Origem: ${currentOrigem.name})`,
          kind: "habilidade",
          costPe: "—",
          description: currentOrigem.powerDesc,
        });
      }

      const systemData = {
        ...defaults,
        classe,
        trilha: trilha.trim(),
        origem,
        patente,
        nex,
        defense: 10 + attributes.agi,
        pvCurrent: derivedStats.pvMax,
        pvMax: derivedStats.pvMax,
        sanCurrent: derivedStats.sanMax,
        sanMax: derivedStats.sanMax,
        peCurrent: derivedStats.peMax,
        peMax: derivedStats.peMax,
        attributes,
        skills: skillsMap,
        rituals: selectedRituals,
        abilities,
      };

      const id = await createCharacter({
        campaignId: campaign.id,
        userId,
        name: cleanName,
        playerName: playerName.trim() || defaultPlayerName,
        clan: classe,
        concept: origem,
        system: "ordem_paranormal",
        initialCharacter: {
          avatarUrl: avatarUrl || null,
        },
        initialSystemData: systemData as unknown as Record<string, unknown>,
      });

      pushToast({ title: "Dossiê de Agente criado!", variant: "success" });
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

  const elementWatermark =
    ritualElementFilter !== "Todos" ? getOrdemElementSymbolSrc(ritualElementFilter) : null;

  const amnesiacSkillFields = chooseAmnesiacSkills ? (
    <fieldset className="space-y-1.5">
      <legend className="text-xs font-medium">Perícias da origem Amnésico (escolha do mestre)</legend>
      <div className="grid grid-cols-2 gap-2">
        {[0, 1].map((index) => (
          <select
            key={index}
            aria-label={`Perícia da origem ${index + 1}`}
            className="input-dark min-w-0 rounded-xl px-3 py-2 text-xs"
            value={amnesiacSkills[index] ?? ""}
            disabled={index === 1 && !amnesiacSkills[0]}
            onChange={(event) => {
              const skill = event.target.value as OrdemSkillName;
              setAmnesiacSkills((previous) => {
                const next = [...previous];
                if (skill) next[index] = skill;
                else next.splice(index, 1);
                return next.filter(Boolean);
              });
            }}
          >
            <option value="">Escolha uma perícia</option>
            {ORDEM_SKILLS.filter((skill) => skill !== amnesiacSkills[1 - index]).map((skill) => (
              <option key={skill} value={skill}>{skill}</option>
            ))}
          </select>
        ))}
      </div>
    </fieldset>
  ) : null;

  const ordemLivePreview = (
    <div className="space-y-3 text-xs">
      <div className="flex items-center gap-3">
        {avatarUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={avatarUrl}
            alt={name || "Agente"}
            className="h-14 w-14 shrink-0 rounded-xl border border-emerald-500/35 object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-950/40 font-mono text-lg font-bold text-emerald-200">
            {(name || "?").slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate font-mono text-sm font-bold text-emerald-100">
            {name.trim() || "RECRUTA // SEM NOME"}
          </p>
          <p className="truncate text-[11px] text-emerald-300/85">
            {classe}
            {trilha ? ` · ${trilha}` : ""} · NEX {nex}%
          </p>
          <p className="truncate text-[11px] text-[var(--text-muted)]">
            {origem} · {patente}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-emerald-500/20 bg-black/40 p-2.5 text-center font-mono">
        <div>
          <p className="text-[10px] text-[var(--text-muted)]">PV MÁX</p>
          <p className="text-sm font-bold text-red-300">{derivedStats.pvMax}</p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--text-muted)]">SAN MÁX</p>
          <p className="text-sm font-bold text-sky-300">{derivedStats.sanMax}</p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--text-muted)]">PE MÁX</p>
          <p className="text-sm font-bold text-amber-300">{derivedStats.peMax}</p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--text-muted)]">LIMITE PE</p>
          <p className="text-sm font-bold text-emerald-300">{derivedStats.peLimit}/turno</p>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 font-mono text-[11px]">
        <span>Defesa: {10 + attributes.agi}</span>
        <span>Carga: {maxLoad} esp.</span>
        <span>Rituais: {selectedRituals.length}</span>
      </div>

      <div className="space-y-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Perícias da Origem
        </p>
        <p className="text-[11px] text-emerald-200">{originSkills.join(" · ")}</p>
      </div>
    </div>
  );

  return (
    <WizardShell
      open={open}
      onClose={onClose}
      system="ordem_paranormal"
      title="Dossiê Ordo Realitas"
      subtitle="Ordem Paranormal RPG — Registro tático de agente ou sobrevivente."
      mode={mode}
      onModeChange={setMode}
      steps={STEPS}
      stepIndex={stepIndex}
      onStepChange={setStepIndex}
      ruleErrors={mode === "guided" ? [
        ...validation.errors,
        ...(needsOriginSkills ? ["Escolha as duas perícias da origem Amnésico."] : []),
        ...(incompleteRanks ? ["Complete as escolhas de grau de treinamento do seu NEX."] : []),
      ] : []}
      stepErrors={mode === "guided" ? {
        ...validation.stepErrors,
        ...(needsOriginSkills ? { dossie: ["Escolha as duas perícias da origem Amnésico."] } : {}),
        ...(incompleteRanks ? { treinamento: [
          ...(validation.stepErrors.treinamento ?? []),
          "Complete as escolhas de grau de treinamento do seu NEX.",
        ] } : {}),
      } : undefined}
      isStoryteller={isStoryteller}
      allowHouseRules={allowHouseRules}
      onToggleHouseRules={setAllowHouseRules}
      canSubmit={Boolean(name.trim()) && !needsOriginSkills && !incompleteRanks && (mode === "quick" || allowHouseRules || validation.isValid)}
      submitting={submitting}
      submitLabel="Arquivar Dossiê"
      onSubmit={handleSubmit}
      watermarkSrc={elementWatermark}
      livePreview={ordemLivePreview}
    >
      {mode === "quick" ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Nome do Agente *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Arthur Cervero"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Jogador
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
                Classe
              </label>
              <select
                value={classe}
                onChange={(e) => handleClassChange(e.target.value as OrdemClass)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                {ORDEM_CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Origem (2 perícias automáticas)
              </label>
              <select
                value={origem}
                onChange={(e) => handleSelectOrigem(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                {origemOptions.map((o) => (
                  <option key={o.name} value={o.name}>
                    {o.name} {o.origem === "homebrew" ? "(Homebrew)" : ""}
                  </option>
                ))}
              </select>
            </div>
            {amnesiacSkillFields}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                NEX inicial (%)
              </label>
              <select
                value={nex}
                onChange={(e) => handleNexChange(Number(e.target.value))}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                {ORDEM_VALID_NEX.map((n) => (
                  <option key={n} value={n}>
                    {n}% {n === 0 ? "(Sobrevivente)" : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Patente
              </label>
              <select
                value={patente}
                onChange={(e) => setPatente(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                {ORDEM_PATENTES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-3 text-center font-mono text-xs">
            <div>
              <p className="text-[10px] text-[var(--text-muted)]">PV MÁX</p>
              <p className="font-bold text-red-300">{derivedStats.pvMax}</p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--text-muted)]">SAN MÁX</p>
              <p className="font-bold text-sky-300">{derivedStats.sanMax}</p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--text-muted)]">PE MÁX</p>
              <p className="font-bold text-amber-300">{derivedStats.peMax}</p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--text-muted)]">LIMITE PE</p>
              <p className="font-bold text-emerald-300">{derivedStats.peLimit}/turno</p>
            </div>
          </div>
        </div>
      ) : stepIndex === 0 ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Nome do Agente *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Arthur Cervero"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Jogador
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
                NEX Inicial (%)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNexChange(0)}
                  className={cn(
                    "min-h-[40px] rounded-xl border px-3 text-xs font-semibold transition",
                    nex === 0
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
                      : "border-white/10 bg-black/30 text-[var(--text-secondary)]"
                  )}
                >
                  0% (Sobrevivente)
                </button>
                <select
                  value={nex}
                  onChange={(e) => handleNexChange(Number(e.target.value))}
                  className="input-dark w-28 rounded-xl px-3 py-2 text-center font-mono text-sm"
                >
                  {ORDEM_VALID_NEX.map((n) => (
                    <option key={n} value={n}>
                      {n}%
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Origem
              </label>
              <select
                value={origem}
                onChange={(e) => handleSelectOrigem(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                {origemOptions.map((o) => (
                  <option key={o.name} value={o.name}>
                    {o.name} {o.origem === "homebrew" ? "(Homebrew)" : ""}
                  </option>
                ))}
              </select>
            </div>
            {amnesiacSkillFields}
          </div>

          {currentOrigem ? (
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-emerald-200">
                  Poder da Origem: {currentOrigem.powerName}
                </span>
                <span className="rounded-full border border-emerald-400/30 bg-black/35 px-2 py-0.5 text-[10px] uppercase text-emerald-300">
                  {currentOrigem.origem}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{currentOrigem.powerDesc}</p>
              <p className="text-[11px] font-medium text-emerald-300">
                Perícias marcadas automaticamente: {currentOrigem.skills.join(" e ")}
              </p>
            </div>
          ) : null}

          <ImageUpload value={avatarUrl} onChange={setAvatarUrl} label="Foto do Dossiê" showPreview />
        </div>
      ) : stepIndex === 1 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-950/20 px-4 py-3 font-mono text-xs">
            <span className="font-semibold text-emerald-200">
              Pontos restantes: {attrRemaining} / {attrRules.budget}
            </span>
            <span className="text-[11px] text-[var(--text-secondary)]">
              Base 1 · Teto {attrRules.maxAttr} (NEX {nex}%) · Pode zerar 1 atributo para +1 pt
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {ORDEM_ATTRIBUTES.map((attr) => {
              const val = attributes[attr.key];
              const disableMinus = val <= 0 || (strict && val === 1 && zeroedCount >= 1);
              const disablePlus =
                val >= (strict ? attrRules.maxAttr : 5) || (strict && attrRemaining <= 0);
              return (
                <div
                  key={attr.key}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3.5 py-2.5"
                >
                  <div>
                    <span className="font-mono text-xs font-bold text-emerald-300">
                      {attr.short}
                    </span>
                    <p className="text-xs text-[var(--text-secondary)]">{attr.label}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={disableMinus}
                      onClick={() =>
                        setAttributes((prev) => ({
                          ...prev,
                          [attr.key]: Math.max(0, prev[attr.key] - 1),
                        }))
                      }
                      className="btn-ghost-glass h-9 w-9 rounded-lg text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="w-7 text-center font-mono text-base font-bold text-white">
                      {val}
                    </span>
                    <button
                      type="button"
                      disabled={disablePlus}
                      onClick={() =>
                        setAttributes((prev) => ({
                          ...prev,
                          [attr.key]: Math.min(strict ? attrRules.maxAttr : 5, prev[attr.key] + 1),
                        }))
                      }
                      className="btn-ghost-glass h-9 w-9 rounded-lg text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : stepIndex === 2 ? (
        <div className="space-y-4">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {ORDEM_CLASSES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => handleClassChange(c)}
                className={cn(
                  "rounded-xl border p-3.5 text-left transition",
                  classe === c
                    ? "border-emerald-400 bg-emerald-500/15"
                    : "border-white/10 bg-black/30 hover:border-white/25"
                )}
              >
                <p className="font-mono text-sm font-bold text-white">{c}</p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  {c === "Combatente"
                    ? "Linha de frente, resistência e combate."
                    : c === "Especialista"
                      ? "Versatilidade, perícias e suporte tático."
                      : c === "Ocultista"
                        ? "Rituais, paranormal e alto PE."
                        : "NEX 0%, sobrevivência antes do recrutamento."}
                </p>
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Trilha ({nex >= 10 ? "Disponível" : "Desbloqueada apenas em NEX 10%"})
            </label>
            <select
              value={trilha}
              disabled={strict && nex < 10}
              onChange={(e) => setTrilha(e.target.value)}
              className="input-dark w-full rounded-xl px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">Sem trilha definida</option>
              {ORDEM_TRILHAS_BY_CLASS[classe].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-3.5 text-center font-mono sm:grid-cols-4">
            <div>
              <p className="text-[10px] text-[var(--text-muted)]">PV MÁX</p>
              <p className="text-lg font-bold text-red-300">{derivedStats.pvMax}</p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--text-muted)]">SAN MÁX</p>
              <p className="text-lg font-bold text-sky-300">{derivedStats.sanMax}</p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--text-muted)]">PE MÁX</p>
              <p className="text-lg font-bold text-amber-300">{derivedStats.peMax}</p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--text-muted)]">LIMITE PE / TURNO</p>
              <p className="text-lg font-bold text-emerald-300">{derivedStats.peLimit}</p>
            </div>
          </div>
        </div>
      ) : stepIndex === 3 ? (
        <div className="space-y-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-950/20 px-4 py-2.5 text-xs">
              <span className="font-mono font-semibold text-emerald-200">
                Perícias Treinadas (+5): {extraTrainedCount} / {classSkillTarget} (Classe + INT)
              </span>
              <span className="text-[11px] text-[var(--text-secondary)]">
                +2 da Origem ({originSkills.join(", ")})
                {skillRules.mandatoryFixed.length > 0
                  ? ` · Obrigatórias: ${skillRules.mandatoryFixed.join(", ")}`
                  : skillRules.mandatoryGroups.length > 0
                    ? ` · Obrigatórias: ${skillRules.mandatoryGroups.map((g) => g.join(" ou ")).join(" + ")}`
                    : ""}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {ORDEM_SKILLS.map((sk) => {
                const isOrigin = originSkills.includes(sk);
                const isMandatoryFixed = strict && skillRules.mandatoryFixed.includes(sk);
                const isSelected = selectedSkills.includes(sk);
                const locked = isOrigin || isMandatoryFixed;
                const atLimit = strict && !isSelected && extraTrainedCount >= classSkillTarget;
                return (
                  <button
                    key={sk}
                    type="button"
                    disabled={locked || atLimit}
                    onClick={() => {
                      if (locked) return;
                      if (isSelected) {
                        setVeteranSkills((previous) => previous.filter((skill) => skill !== sk));
                        setRank70Skills((previous) => previous.filter((skill) => skill !== sk));
                      }
                      setManualSkills((prev) => {
                        if (prev.includes(sk)) return prev.filter((item) => item !== sk);
                        if (strict && extraTrainedCount >= classSkillTarget) return prev;
                        return [...prev, sk];
                      });
                    }}
                    className={cn(
                      "flex min-h-[38px] items-center justify-between rounded-lg border px-2.5 text-xs transition disabled:cursor-not-allowed",
                      locked
                        ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                        : isSelected
                          ? "border-sky-400/60 bg-sky-500/15 text-sky-100"
                          : atLimit
                            ? "border-white/5 bg-black/20 text-[var(--text-muted)] opacity-50"
                            : "border-white/10 bg-black/30 text-[var(--text-secondary)] hover:border-white/25"
                    )}
                  >
                    <span className="truncate">{sk}</span>
                    {isSelected ? <Check className="h-3.5 w-3.5 shrink-0" /> : null}
                  </button>
                );
              })}
            </div>
          </div>

          {nex >= 35 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <fieldset className="space-y-1 rounded-xl border border-white/10 p-2.5">
                <legend className="text-xs font-semibold">Aumento em NEX 35% (+10) · {qualifiedVeterans.length}/{rankTarget}</legend>
                {selectedSkills.map((skill) => (
                  <label className="flex items-center gap-2 text-xs" key={skill}>
                    <input
                      type="checkbox"
                      checked={qualifiedVeterans.includes(skill)}
                      disabled={strict && qualifiedVeterans.length >= rankTarget && !qualifiedVeterans.includes(skill)}
                      onChange={(event) => {
                        setVeteranSkills(event.target.checked
                          ? [...qualifiedVeterans, skill]
                          : qualifiedVeterans.filter((value) => value !== skill));
                      }}
                    />
                    {skill}
                  </label>
                ))}
              </fieldset>
              {nex >= 70 ? (
                <fieldset className="space-y-1 rounded-xl border border-white/10 p-2.5">
                  <legend className="text-xs font-semibold">Aumento em NEX 70% · {qualifiedRank70.length}/{rankTarget}</legend>
                  {selectedSkills.map((skill) => (
                    <label className="flex items-center gap-2 text-xs" key={skill}>
                      <input
                        type="checkbox"
                        checked={qualifiedRank70.includes(skill)}
                        disabled={strict && qualifiedRank70.length >= rankTarget && !qualifiedRank70.includes(skill)}
                        onChange={(event) => setRank70Skills(event.target.checked
                          ? [...qualifiedRank70, skill]
                          : qualifiedRank70.filter((value) => value !== skill))}
                      />
                      {skill} ({qualifiedVeterans.includes(skill) ? "+10 → +15" : "+5 → +10"})
                    </label>
                  ))}
                </fieldset>
              ) : null}
            </div>
          ) : null}

          {/* Rituals section */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Rituais Iniciais ({selectedRituals.length}
                {strict
                  ? ritualAllowance.max > 0
                    ? ` / ${ritualAllowance.max} · mín. ${ritualAllowance.min}`
                    : " — exclusivo de Ocultista"
                  : ""}
                )
              </h3>
              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={ritualSearch}
                  onChange={(e) => setRitualSearch(e.target.value)}
                  placeholder="Filtrar ritual..."
                  className="input-dark w-full rounded-xl py-1.5 pl-8 pr-3 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["Todos", "Sangue", "Morte", "Conhecimento", "Energia", "Medo"].map((el) => (
                <button
                  key={el}
                  type="button"
                  onClick={() => setRitualElementFilter(el)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                    ritualElementFilter === el
                      ? "border-emerald-400 bg-emerald-500/20 text-white"
                      : "border-white/10 bg-black/30 text-[var(--text-secondary)]"
                  )}
                >
                  {el !== "Todos" ? <OrdemElementSymbol element={el} size="sm" /> : null}
                  {el}
                </button>
              ))}
            </div>

            <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
              {ritualCatalog.map((r) => {
                const selected = selectedRituals.some((item) => item.id === r.id);
                const ritualLocked =
                  strict && !selected && selectedRituals.length >= ritualAllowance.max;
                return (
                  <button
                    key={r.id}
                    type="button"
                    disabled={ritualLocked}
                    onClick={() =>
                      setSelectedRituals((prev) =>
                        selected
                          ? prev.filter((item) => item.id !== r.id)
                          : [
                              ...prev,
                              {
                                id: r.id,
                                name: r.name,
                                element: r.element,
                                circle: 1,
                                costPe: r.costPe,
                                execution: r.execution,
                                range: r.range,
                                description: r.description,
                              },
                            ]
                      )
                    }
                    className={cn(
                      "w-full rounded-xl border p-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-45",
                      selected
                        ? "border-emerald-400/60 bg-emerald-500/15"
                        : "border-white/10 bg-black/30 hover:border-white/25"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <OrdemElementSymbol element={r.element} size="md" />
                        <span className="text-xs font-semibold text-white">{r.name}</span>
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] uppercase",
                            r.origem === "homebrew"
                              ? "border-purple-400/40 bg-purple-950/50 text-purple-200"
                              : "border-white/15 bg-white/5 text-[var(--text-secondary)]"
                          )}
                        >
                          {r.origem === "homebrew" ? "Homebrew" : "Oficial"}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                        {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        {r.costPe} PE
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      {r.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div
          className="relative space-y-4 overflow-hidden rounded-xl border border-emerald-500/25 bg-[#0c120f] p-4"
          style={{
            backgroundImage: `linear-gradient(rgba(10,16,13,0.9), rgba(10,16,13,0.92)), url(${ORDEM_PAPERS[0]})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Patente na Ordem
              </label>
              <select
                value={patente}
                onChange={(e) => setPatente(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                {ORDEM_PATENTES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/50 p-3 font-mono text-xs">
              <p className="text-[10px] uppercase text-[var(--text-muted)]">
                Limites de Categoria ({patente})
              </p>
              <p className="mt-1 font-semibold text-emerald-200">
                {PATENTE_CATEGORY_LIMITS[patente] ?? PATENTE_CATEGORY_LIMITS.Recruta}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-black/50 p-3 font-mono text-xs">
              <p className="text-[10px] uppercase text-[var(--text-muted)]">Carga Máxima</p>
              <p className="mt-1 text-base font-bold text-white">
                {maxLoad} espaços{" "}
                <span className="text-[11px] font-normal text-[var(--text-secondary)]">
                  (FOR {attributes.for} × 5)
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/50 p-3 font-mono text-xs">
              <p className="text-[10px] uppercase text-[var(--text-muted)]">Defesa & Resumo</p>
              <p className="mt-1 text-xs text-emerald-200">
                Defesa {10 + attributes.agi} · {selectedSkills.length} Perícias ·{" "}
                {selectedRituals.length} Rituais
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-black/45 px-3 py-2 text-[11px] text-[var(--text-secondary)]">
            <ShieldAlert className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Dossiê pronto: {name || "Agente"} · {classe} ({nex}%) · Origem {origem}.
            </span>
          </div>
        </div>
      )}
    </WizardShell>
  );
}
