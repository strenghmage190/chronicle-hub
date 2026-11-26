export type OrdemClass = "Combatente" | "Especialista" | "Ocultista" | "Sobrevivente";
export type OrdemElement = "Sangue" | "Morte" | "Conhecimento" | "Energia" | "Medo" | "Nenhum";
export type OrdemAttributeKey = "agi" | "for" | "int" | "pre" | "vig";

export const ORDEM_CLASSES: OrdemClass[] = [
  "Combatente",
  "Especialista",
  "Ocultista",
  "Sobrevivente",
];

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

export type OrdemSkillName = (typeof ORDEM_SKILLS)[number];
export type OrdemTrainingBonus = 0 | 5 | 10 | 15;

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
  costPe: string;
  description: string;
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
  attributes: Record<OrdemAttributeKey, number>;
  skills: Record<string, OrdemTrainingBonus>;
  rituals: OrdemRitual[];
  abilities: OrdemAbility[];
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
