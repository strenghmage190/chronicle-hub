export type OrdemClass = "Combatente" | "Especialista" | "Ocultista" | "Sobrevivente";
export type OrdemElement = "Sangue" | "Morte" | "Conhecimento" | "Energia" | "Medo" | "Nenhum";
export type OrdemAttributeKey = "agi" | "for" | "int" | "pre" | "vig";
export type OrdemItemCategory = "0" | "I" | "II" | "III" | "IV";

export const ORDEM_CLASSES: OrdemClass[] = [
  "Combatente",
  "Especialista",
  "Ocultista",
  "Sobrevivente",
];

export const ORDEM_TRILHAS_BY_CLASS: Record<OrdemClass, string[]> = {
  Combatente: [
    "Aniquilador",
    "Comandante de Campo",
    "Guerreiro",
    "Operações Especiais",
    "Tropa de Choque",
    "Agente Secreto",
    "Caçador",
  ],
  Especialista: [
    "Atirador de Elite",
    "Infiltrador",
    "Médico de Campo",
    "Negociador",
    "Técnico",
    "Bibliotecário",
    "Muambeiro",
  ],
  Ocultista: [
    "Conduíte",
    "Flagelador",
    "Graduado",
    "Intuitivo",
    "Lâmina Paranormal",
    "Possuído",
  ],
  Sobrevivente: ["Indomável", "Esperto", "Esotérico"],
};

export const ORDEM_PATENTES = [
  "Recruta",
  "Operador",
  "Agente Especial",
  "Oficial de Operações",
  "Agente de Elite",
] as const;

export const ORDEM_ORIGENS = [
  "Acadêmico",
  "Agente de Saúde",
  "Amnésico",
  "Artista",
  "Atleta",
  "Chef",
  "Criminoso",
  "Cultista Arrependido",
  "Desgarrado",
  "Engenheiro",
  "Executivo",
  "Investigador",
  "Lutador",
  "Magnata",
  "Mercenário",
  "Militar",
  "Operário",
  "Policial",
  "Religioso",
  "Servidor Público",
  "Teórico da Conspiração",
  "T.I.",
  "Trabalhador Rural",
  "Trambiqueiro",
  "Universitário",
  "Vítima",
] as const;

export const ORDEM_ITEM_CATEGORIES: OrdemItemCategory[] = ["0", "I", "II", "III", "IV"];

export const ORDEM_ELEMENTS: OrdemElement[] = [
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
  "Medo",
  "Nenhum",
];

export const ORDEM_ATTRIBUTES: Array<{ key: OrdemAttributeKey; label: string; short: string }> = [
  { key: "agi", label: "Agilidade", short: "AGI" },
  { key: "for", label: "Força", short: "FOR" },
  { key: "int", label: "Intelecto", short: "INT" },
  { key: "pre", label: "Presença", short: "PRE" },
  { key: "vig", label: "Vigor", short: "VIG" },
];

export const ORDEM_SKILLS = [
  "Acrobacia",
  "Adestramento",
  "Artes",
  "Atletismo",
  "Atualidades",
  "Ciências",
  "Crime",
  "Diplomacia",
  "Enganação",
  "Fortitude",
  "Furtividade",
  "Iniciativa",
  "Intimidação",
  "Intuição",
  "Investigação",
  "Luta",
  "Medicina",
  "Ocultismo",
  "Percepção",
  "Pilotagem",
  "Pontaria",
  "Profissão",
  "Reflexos",
  "Religião",
  "Sobrevivência",
  "Tática",
  "Tecnologia",
  "Vontade",
] as const;

export const ORDEM_SKILL_ATTRIBUTE: Record<string, OrdemAttributeKey> = {
  Acrobacia: "agi",
  Adestramento: "pre",
  Artes: "pre",
  Atletismo: "for",
  Atualidades: "int",
  Ciências: "int",
  Crime: "agi",
  Diplomacia: "pre",
  Enganação: "pre",
  Fortitude: "vig",
  Furtividade: "agi",
  Iniciativa: "agi",
  Intimidação: "pre",
  Intuição: "pre",
  Investigação: "int",
  Luta: "for",
  Medicina: "int",
  Ocultismo: "int",
  Percepção: "pre",
  Pilotagem: "agi",
  Pontaria: "agi",
  Profissão: "int",
  Reflexos: "agi",
  Religião: "pre",
  Sobrevivência: "int",
  Tática: "int",
  Tecnologia: "int",
  Vontade: "pre",
};

export function getOrdemExposureSteps(nex: number): number {
  return nex === 99 ? 20 : Math.max(1, Math.floor(nex / 5));
}

export const ORDEM_TRAINED_ONLY_SKILLS: ReadonlySet<string> = new Set([
  "Adestramento", "Artes", "Ciências", "Crime", "Ocultismo",
  "Pilotagem", "Profissão", "Religião", "Tática", "Tecnologia",
]);

export type OrdemSkillName = (typeof ORDEM_SKILLS)[number];
export type OrdemTrainingBonus = 0 | 5 | 10 | 15;

export function getOrdemStartingTrainingBonus(nex: number, improvedAt35: boolean, improvedAt70: boolean): OrdemTrainingBonus {
  const veteran = nex >= 35 && improvedAt35;
  const improvedAgain = nex >= 70 && improvedAt70;
  if (veteran && improvedAgain) return 15;
  return veteran || improvedAgain ? 10 : 5;
}

export interface OrdemRitual {
  id: string;
  name: string;
  element: OrdemElement;
  circle: number;
  costPe: number;
  execution: string;
  range: string;
  description: string;
}

export interface OrdemAbility {
  id: string;
  name: string;
  kind?: "habilidade" | "poder";
  element?: OrdemElement;
  costPe: string;
  description: string;
}

export interface OrdemInventoryItem {
  id: string;
  name: string;
  prestigeCategory: OrdemItemCategory;
  spaces: number;
  quantity: number;
  notes: string;
}

export interface OrdemSystemData {
  classe: OrdemClass;
  trilha: string;
  origem: string;
  patente: string;
  nex: number;
  defense: number;
  movement: string;
  pvCurrent: number;
  pvMax: number;
  sanCurrent: number;
  sanMax: number;
  peCurrent: number;
  peMax: number;
  maxLoadOverride?: number | null;
  attributes: Record<OrdemAttributeKey, number>;
  skills: Record<string, OrdemTrainingBonus>;
  rituals: OrdemRitual[];
  abilities: OrdemAbility[];
  ordemInventory: OrdemInventoryItem[];
}

export function calcOrdemMaxLoad(forAttribute: number, override?: number | null): number {
  if (typeof override === "number" && override > 0) {
    return Math.trunc(override);
  }
  return Math.max(2, Math.trunc(forAttribute) * 5);
}

export function calcOrdemUsedLoad(items: OrdemInventoryItem[]): number {
  return items.reduce(
    (sum, item) => sum + Math.max(0, Number(item.spaces) || 0) * Math.max(1, Number(item.quantity) || 1),
    0
  );
}

export function createDefaultOrdemData(): OrdemSystemData {
  const skills: Record<string, OrdemTrainingBonus> = {};
  for (const s of ORDEM_SKILLS) {
    skills[s] = 0;
  }

  return {
    classe: "Especialista",
    trilha: "",
    origem: "",
    patente: "Recruta",
    nex: 5,
    defense: 12,
    movement: "9m",
    pvCurrent: 16,
    pvMax: 16,
    sanCurrent: 16,
    sanMax: 16,
    peCurrent: 4,
    peMax: 4,
    maxLoadOverride: null,
    attributes: {
      agi: 2,
      for: 1,
      int: 2,
      pre: 2,
      vig: 1,
    },
    skills,
    rituals: [],
    abilities: [],
    ordemInventory: [],
  };
}

export function normalizeOrdemData(raw?: Record<string, unknown>): OrdemSystemData {
  const defaults = createDefaultOrdemData();
  if (!raw) return defaults;
  return {
    ...defaults,
    ...(raw as Partial<OrdemSystemData>),
    attributes: {
      ...defaults.attributes,
      ...((raw.attributes as Partial<Record<OrdemAttributeKey, number>>) ?? {}),
    },
    skills: {
      ...defaults.skills,
      ...((raw.skills as Record<string, OrdemTrainingBonus>) ?? {}),
    },
    rituals: Array.isArray(raw.rituals) ? (raw.rituals as OrdemRitual[]) : [],
    abilities: Array.isArray(raw.abilities) ? (raw.abilities as OrdemAbility[]) : [],
    ordemInventory: Array.isArray(raw.ordemInventory)
      ? (raw.ordemInventory as OrdemInventoryItem[])
      : [],
  };
}

export type OrdemResourceField = "pv" | "san" | "pe" | "nex";

export function applyOrdemResourceDelta(
  data: OrdemSystemData,
  field: OrdemResourceField,
  delta: number
): OrdemSystemData {
  switch (field) {
    case "pv":
      return {
        ...data,
        pvCurrent: Math.max(0, Math.min(data.pvMax, data.pvCurrent + delta)),
      };
    case "san":
      return {
        ...data,
        sanCurrent: Math.max(0, Math.min(data.sanMax, data.sanCurrent + delta)),
      };
    case "pe":
      return {
        ...data,
        peCurrent: Math.max(0, Math.min(data.peMax, data.peCurrent + delta)),
      };
    case "nex":
      return {
        ...data,
        nex: Math.max(0, Math.min(99, data.nex + delta)),
      };
  }
}
