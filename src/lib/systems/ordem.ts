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

export const ORDEM_RITUAL_CIRCLE_NEX = [5, 25, 55, 85] as const;

export function getOrdemMaxRitualCircle(nex: number): number {
  return ORDEM_RITUAL_CIRCLE_NEX.filter((threshold) => nex >= threshold).length;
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
  curseElement?: OrdemElement | "";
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

export function calcOrdemStats(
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

export function changeOrdemAttribute(sheet: OrdemSystemData, key: OrdemAttributeKey, value: number): Partial<OrdemSystemData> {
  const delta = value - sheet.attributes[key];
  if (!delta) return {};
  const attributes = { ...sheet.attributes, [key]: value };
  if (key === "agi") return { attributes, defense: Math.max(0, sheet.defense + delta) };
  if (key !== "vig" && key !== "pre") return { attributes };

  const before = calcOrdemStats(sheet.classe, sheet.nex, sheet.attributes.vig, sheet.attributes.pre);
  const after = calcOrdemStats(sheet.classe, sheet.nex, attributes.vig, attributes.pre);
  const maximum = key === "vig" ? "pvMax" : "peMax";
  const current = key === "vig" ? "pvCurrent" : "peCurrent";
  // Apply only the attribute contribution so equipment and manual bonuses survive.
  const max = Math.max(1, sheet[maximum] + after[maximum] - before[maximum]);
  return {
    attributes,
    [maximum]: max,
    ...(sheet[current] > max && { [current]: max }),
  };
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

export function changeOrdemNex(sheet: OrdemSystemData, value: number): Partial<OrdemSystemData> {
  const nex = Math.max(0, Math.min(99, Math.trunc(value)));
  if (nex === sheet.nex) return {};
  const { vig, pre } = sheet.attributes;
  const before = calcOrdemStats(sheet.classe, sheet.nex, vig, pre);
  const after = calcOrdemStats(sheet.classe, nex, vig, pre);
  const pvMax = Math.max(1, sheet.pvMax + after.pvMax - before.pvMax);
  const sanMax = Math.max(1, sheet.sanMax + after.sanMax - before.sanMax);
  const peMax = Math.max(1, sheet.peMax + after.peMax - before.peMax);
  return {
    nex, pvMax, sanMax, peMax,
    pvCurrent: Math.min(sheet.pvCurrent, pvMax),
    sanCurrent: Math.min(sheet.sanCurrent, sanMax),
    peCurrent: Math.min(sheet.peCurrent, peMax),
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
      return { ...data, ...changeOrdemNex(data, data.nex + delta) };
  }
}

export function ritualPeOptions(baseCost: number, description: string) {
  const options = [{ name: "Normal", cost: baseCost }];
  for (const [name, pattern] of [
    ["Discente", /discente\b[\s*:–—(-]*(\+?)\s*(\d+)\s*PE\b/i],
    ["Verdadeira", /verdadeir[oa]\b[\s*:–—(-]*(\+?)\s*(\d+)\s*PE\b/i],
  ] as const) {
    const match = description.match(pattern);
    if (match) options.push({ name, cost: Number(match[2]) + (match[1] ? baseCost : 0) });
  }
  return options;
}
