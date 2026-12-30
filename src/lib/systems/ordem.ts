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
  Sobrevivente: ["Durão", "Esperto", "Esotérico"],
};

export const ORDEM_PATENTES = [
  "Recruta",
  "Operador",
  "Agente Especial",
  "Oficial de Operações",
  "Agente de Elite",
] as const;

export const ORDEM_ORIGENS_BASE = [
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

export const ORDEM_ORIGENS_SURVIVOR = [
  "Amigo dos Animais",
  "Astronauta",
  "Chef do Outro Lado",
  "Colegial",
  "Cosplayer",
  "Diplomata",
  "Experimento",
  "Explorador",
  "Fanático por Criaturas",
  "Fotógrafo",
  "Inventor Paranormal",
  "Jovem Místico",
  "Legista do Turno da Noite",
  "Mateiro",
  "Mergulhador",
  "Motorista",
  "Nerd Entusiasta",
  "Profetizado",
  "Psicólogo",
  "Repórter Investigativo",
] as const;

export const ORDEM_ORIGENS = [
  ...ORDEM_ORIGENS_BASE,
  ...ORDEM_ORIGENS_SURVIVOR,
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

export type OrdemRitualVersionKey = "Normal" | "Discente" | "Verdadeira";

export interface OrdemRitualVersionOverride {
  costPe?: number;
  execution?: string;
  range?: string;
  target?: string;
  duration?: string;
  resistance?: string;
  damageFormula?: string;
  damageType?: string;
}

export interface OrdemRitual {
  id: string;
  name: string;
  element: OrdemElement;
  circle: number;
  costPe: number;
  execution: string;
  range: string;
  target?: string;
  duration?: string;
  resistance?: string;
  damageFormula?: string;
  damageType?: string;
  versions?: Partial<Record<OrdemRitualVersionKey, OrdemRitualVersionOverride>>;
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

export interface OrdemOptionalRules {
  nexAndXp?: boolean;
  determinationPoints?: boolean;
  ammoTracking?: boolean;
}

export interface OrdemDossierMeta {
  protocolNumber?: string;
  appearance?: string;
  personality?: string;
  backstory?: string;
  goal?: string;
  signature?: string;
}

export interface OrdemSystemData {
  classe: OrdemClass;
  trilha: string;
  origem: string;
  patente: string;
  nex: number;
  survivorStage?: number;
  optionalRules?: OrdemOptionalRules;
  affinity?: Exclude<OrdemElement, "Nenhum"> | "";
  defense: number;
  movement: string;
  pvCurrent: number;
  pvMax: number;
  sanCurrent: number;
  sanMax: number;
  peCurrent: number;
  peMax: number;
  ordemDossiers?: { arquivo?: { meters?: { tempPD?: number } } };
  pdCurrent?: number;
  pdMax?: number;
  dyingRounds?: number;
  maddeningRounds?: number;
  maxLoadOverride?: number | null;
  attributes: Record<OrdemAttributeKey, number>;
  skills: Record<string, OrdemTrainingBonus>;
  rituals: OrdemRitual[];
  abilities: OrdemAbility[];
  ordemInventory: OrdemInventoryItem[];
  dossierMeta?: OrdemDossierMeta;
}

export function calcOrdemStats(
  classe: OrdemClass,
  nex: number,
  vig: number,
  pre: number,
  survivorStage = 1
): { pvMax: number; sanMax: number; peMax: number; peLimit: number } {
  if (classe === "Sobrevivente" || nex === 0) {
    const stage = Math.max(1, Math.min(5, Math.trunc(survivorStage || 1)));
    const extraStages = stage - 1;
    return {
      pvMax: Math.max(1, 8 + vig + extraStages * 2),
      sanMax: 8 + extraStages * 2,
      peMax: Math.max(1, 2 + pre + extraStages),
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

export function calcOrdemPdMax(
  classe: OrdemClass,
  nex: number,
  pre: number,
  survivorStage = 1
): number {
  if (classe === "Sobrevivente" || nex === 0) {
    const stage = Math.max(1, Math.min(5, Math.trunc(survivorStage || 1)));
    const extraStages = stage - 1;
    return Math.max(1, 4 + pre + extraStages * 2);
  }
  const steps = getOrdemExposureSteps(nex);
  const extraSteps = Math.max(0, steps - 1);
  if (classe === "Combatente") {
    return Math.max(1, 6 + pre + extraSteps * (3 + pre));
  }
  if (classe === "Ocultista") {
    return Math.max(1, 10 + pre + extraSteps * (5 + pre));
  }
  return Math.max(1, 8 + pre + extraSteps * (4 + pre));
}

export function calcOrdemFullStats(
  classe: OrdemClass,
  nex: number,
  vig: number,
  pre: number,
  survivorStage = 1
) {
  return {
    ...calcOrdemStats(classe, nex, vig, pre, survivorStage),
    pdMax: calcOrdemPdMax(classe, nex, pre, survivorStage),
  };
}

export function calcParanormalCost(peSpent: number): {
  dt: number;
  sanLossOnFail: number;
  permanentLossMargin: number;
} {
  const spent = Math.max(0, Math.trunc(peSpent));
  return {
    dt: 20 + spent,
    sanLossOnFail: spent,
    permanentLossMargin: 5,
  };
}

export function calcOrdemRitualDt(
  nex: number,
  pre: number,
  classe?: OrdemClass,
  survivorStage = 1
): number {
  const limit =
    classe === "Sobrevivente"
      ? 1
      : getOrdemExposureSteps(nex);
  return 10 + limit + Math.trunc(pre || 0);
}

export const ORDEM_PATENTE_LIMITS: Record<string, Record<Exclude<OrdemItemCategory, "0">, number>> = {
  Recruta: { I: 2, II: 0, III: 0, IV: 0 },
  Operador: { I: 3, II: 1, III: 0, IV: 0 },
  "Agente Especial": { I: 3, II: 2, III: 1, IV: 0 },
  "Oficial de Operações": { I: 3, II: 3, III: 2, IV: 1 },
  "Agente de Elite": { I: 3, II: 3, III: 3, IV: 2 },
};

export function getOrdemCategoryLimits(patente: string): Record<Exclude<OrdemItemCategory, "0">, number> {
  return ORDEM_PATENTE_LIMITS[patente] ?? ORDEM_PATENTE_LIMITS.Recruta;
}

export function changeOrdemAttribute(sheet: OrdemSystemData, key: OrdemAttributeKey, value: number): Partial<OrdemSystemData> {
  const delta = value - sheet.attributes[key];
  if (!delta) return {};
  const attributes = { ...sheet.attributes, [key]: value };
  if (key === "agi") return { attributes, defense: Math.max(0, sheet.defense + delta) };
  if (key !== "vig" && key !== "pre") return { attributes };

  const stage = sheet.survivorStage ?? 1;
  const before = calcOrdemStats(sheet.classe, sheet.nex, sheet.attributes.vig, sheet.attributes.pre, stage);
  const after = calcOrdemStats(sheet.classe, sheet.nex, attributes.vig, attributes.pre, stage);
  const maximum = key === "vig" ? "pvMax" : "peMax";
  const current = key === "vig" ? "pvCurrent" : "peCurrent";
  // Apply only the attribute contribution so equipment and manual bonuses survive.
  const max = Math.max(1, sheet[maximum] + after[maximum] - before[maximum]);
  const result: Partial<OrdemSystemData> = {
    attributes,
    [maximum]: max,
    ...(sheet[current] > max && { [current]: max }),
  };
  if (key === "pre" && typeof sheet.pdMax === "number") {
    const pdBefore = calcOrdemPdMax(sheet.classe, sheet.nex, sheet.attributes.pre, stage);
    const pdAfter = calcOrdemPdMax(sheet.classe, sheet.nex, attributes.pre, stage);
    const pdMax = Math.max(1, sheet.pdMax + pdAfter - pdBefore);
    result.pdMax = pdMax;
    if ((sheet.pdCurrent ?? pdMax) > pdMax) result.pdCurrent = pdMax;
  }
  return result;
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
    pdCurrent: 10,
    pdMax: 10,
    survivorStage: 1,
    optionalRules: {
      nexAndXp: true,
      determinationPoints: false,
      ammoTracking: false,
    },
    affinity: "",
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

// Renascimento Legado, pp. 9–11. 99% é o vigésimo passo.
export function legacyLimits(nex: number, vig: number, pre: number) {
  const advances = Math.max(0, getOrdemExposureSteps(nex) - 1);
  return {
    pv: 10 + 2 * vig + advances * (2 + 2 * vig),
    pe: 2 + 2 * pre + advances * (1 + 2 * pre),
    san: 15 + 3 * advances,
  };
}

export function changeOrdemNex(sheet: OrdemSystemData, value: number): Partial<OrdemSystemData> {
  const nex = Math.max(0, Math.min(99, Math.trunc(value)));
  if (nex === sheet.nex) return {};
  const { vig, pre } = sheet.attributes;
  const stage = sheet.survivorStage ?? 1;
  const before = calcOrdemStats(sheet.classe, sheet.nex, vig, pre, stage);
  const after = calcOrdemStats(sheet.classe, nex, vig, pre, stage);
  const pvMax = Math.max(1, sheet.pvMax + after.pvMax - before.pvMax);
  const sanMax = Math.max(1, sheet.sanMax + after.sanMax - before.sanMax);
  const peMax = Math.max(1, sheet.peMax + after.peMax - before.peMax);
  const pdBefore = calcOrdemPdMax(sheet.classe, sheet.nex, pre, stage);
  const pdAfter = calcOrdemPdMax(sheet.classe, nex, pre, stage);
  const pdBaseMax = sheet.pdMax ?? pdBefore;
  const pdMax = Math.max(1, pdBaseMax + pdAfter - pdBefore);
  return {
    nex, pvMax, sanMax, peMax, pdMax,
    pvCurrent: Math.min(sheet.pvCurrent, pvMax),
    sanCurrent: Math.min(sheet.sanCurrent, sanMax),
    peCurrent: Math.min(sheet.peCurrent, peMax),
    pdCurrent: Math.min(sheet.pdCurrent ?? pdMax, pdMax),
  };
}

export type OrdemResourceField = "pv" | "san" | "pe" | "pd" | "nex";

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
    case "pd": {
      const max = data.pdMax ?? calcOrdemPdMax(data.classe, data.nex, data.attributes.pre, data.survivorStage ?? 1);
      const cur = data.pdCurrent ?? max;
      const archive = data.ordemDossiers?.arquivo;
      const temp = archive?.meters?.tempPD ?? 0;
      return {
        ...data,
        pdMax: max,
        pdCurrent: Math.max(0, Math.min(max + temp, cur + delta)),
        ...(temp && delta < 0 && { ordemDossiers: { ...data.ordemDossiers, arquivo: {
          ...archive, meters: { ...archive?.meters, tempPD: Math.max(0, temp + delta) },
        } } }),
      };
    }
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
