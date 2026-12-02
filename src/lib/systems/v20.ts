// Vampire: The Masquerade 20th Anniversary Edition (V20) structured ruleset
// Extracted directly from Vampire The Masquerade - 20th Anniversary Edition_compressed.pdf

export type V20AttributeKey =
  | "strength"
  | "dexterity"
  | "stamina"
  | "charisma"
  | "manipulation"
  | "appearance"
  | "perception"
  | "intelligence"
  | "wits";

export interface V20AttributeDef {
  key: V20AttributeKey;
  label: string;
  category: "physical" | "social" | "mental";
}

export const V20_ATTRIBUTES: V20AttributeDef[] = [
  // Físicos
  { key: "strength", label: "Força", category: "physical" },
  { key: "dexterity", label: "Destreza", category: "physical" },
  { key: "stamina", label: "Vigor", category: "physical" },
  // Sociais
  { key: "charisma", label: "Carisma", category: "social" },
  { key: "manipulation", label: "Manipulação", category: "social" },
  { key: "appearance", label: "Aparência", category: "social" },
  // Mentais
  { key: "perception", label: "Percepção", category: "mental" },
  { key: "intelligence", label: "Inteligência", category: "mental" },
  { key: "wits", label: "Raciocínio", category: "mental" },
];

export type V20AbilityCategory = "talents" | "skills" | "knowledges";

export interface V20AbilityDef {
  key: string;
  label: string;
  category: V20AbilityCategory;
}

export const V20_ABILITIES: V20AbilityDef[] = [
  // Talentos (10)
  { key: "alertness", label: "Prontidão", category: "talents" },
  { key: "athletics", label: "Esportes", category: "talents" },
  { key: "awareness", label: "Consciência", category: "talents" },
  { key: "brawl", label: "Briga", category: "talents" },
  { key: "empathy", label: "Empatia", category: "talents" },
  { key: "expression", label: "Expressão", category: "talents" },
  { key: "intimidation", label: "Intimidação", category: "talents" },
  { key: "leadership", label: "Liderança", category: "talents" },
  { key: "streetwise", label: "Manha", category: "talents" },
  { key: "subterfuge", label: "Lábia", category: "talents" },
  // Perícias (10)
  { key: "animal_ken", label: "Empatia c/ Animais", category: "skills" },
  { key: "crafts", label: "Ofícios", category: "skills" },
  { key: "drive", label: "Condução", category: "skills" },
  { key: "etiquette", label: "Etiqueta", category: "skills" },
  { key: "firearms", label: "Armas de Fogo", category: "skills" },
  { key: "larceny", label: "Furto", category: "skills" },
  { key: "melee", label: "Armas Brancas", category: "skills" },
  { key: "performance", label: "Performance", category: "skills" },
  { key: "stealth", label: "Furtividade", category: "skills" },
  { key: "survival", label: "Sobrevivência", category: "skills" },
  // Conhecimentos (10)
  { key: "academics", label: "Acadêmicos", category: "knowledges" },
  { key: "computer", label: "Computador", category: "knowledges" },
  { key: "finance", label: "Finanças", category: "knowledges" },
  { key: "investigation", label: "Investigação", category: "knowledges" },
  { key: "law", label: "Direito", category: "knowledges" },
  { key: "medicine", label: "Medicina", category: "knowledges" },
  { key: "occult", label: "Ocultismo", category: "knowledges" },
  { key: "politics", label: "Política", category: "knowledges" },
  { key: "science", label: "Ciência", category: "knowledges" },
  { key: "technology", label: "Tecnologia", category: "knowledges" },
];

export interface V20ClanDef {
  name: string;
  nickname: string;
  disciplines: string[];
  weakness: string;
}

export const V20_CLANS: V20ClanDef[] = [
  {
    name: "Assamita",
    nickname: "Assassinos",
    disciplines: ["Rapidez", "Ofuscação", "Quietus"],
    weakness: "Vício em sangue de Membros (ou maldição Tremere conforme a crônica).",
  },
  {
    name: "Brujah",
    nickname: "Ralé",
    disciplines: ["Rapidez", "Potência", "Presença"],
    weakness: "+2 na dificuldade para resistir ou controlar Frenesi.",
  },
  {
    name: "Seguidores de Set",
    nickname: "Serpentes",
    disciplines: ["Ofuscação", "Presença", "Serpentis"],
    weakness: "Sensibilidade extrema à luz intensa (+2 níveis de dano solar; -1 dado em luz forte).",
  },
  {
    name: "Gangrel",
    nickname: "Forasteiros",
    disciplines: ["Animalismo", "Fortitude", "Metamorfose"],
    weakness: "Adquire traço animal temporário ou permanente a cada Frenesi.",
  },
  {
    name: "Giovanni",
    nickname: "Necromantes",
    disciplines: ["Dominação", "Necromancia", "Potência"],
    weakness: "O Beijo causa dor agonizante (dobro de dano em vítimas mortais).",
  },
  {
    name: "Lasombra",
    nickname: "Guardiões",
    disciplines: ["Dominação", "Tenebrosidade", "Potência"],
    weakness: "Não projeta reflexo em espelhos, águas ou superfícies polidas.",
  },
  {
    name: "Malkaviano",
    nickname: "Lunáticos",
    disciplines: ["Auspícios", "Demência", "Ofuscação"],
    weakness: "Perturbação mental permanente incurável desde o Abraço.",
  },
  {
    name: "Nosferatu",
    nickname: "Ratos de Esgoto",
    disciplines: ["Animalismo", "Ofuscação", "Potência"],
    weakness: "Aparência 0 permanente (aparência monstruosa viola a Máscara).",
  },
  {
    name: "Ravnos",
    nickname: "Enganadores",
    disciplines: ["Animalismo", "Quimerismo", "Fortitude"],
    weakness: "Compulsão específica por vício ou crime (teste de Autocontrole dif. 6).",
  },
  {
    name: "Toreador",
    nickname: "Degenerados",
    disciplines: ["Auspícios", "Rapidez", "Presença"],
    weakness: "Fascinado por beleza excepcional (teste de Autocontrole dif. 6 para agir).",
  },
  {
    name: "Tremere",
    nickname: "Feiticeiros",
    disciplines: ["Auspícios", "Dominação", "Taumaturgia"],
    weakness: "A dois passos de um Laço de Sangue com o Conselho dos Sete.",
  },
  {
    name: "Tzimisce",
    nickname: "Demônios",
    disciplines: ["Animalismo", "Auspícios", "Vicissitude"],
    weakness: "Deve descansar com dois punhados de terra de sua terra natal (senão perde metade das paradas por noite).",
  },
  {
    name: "Ventrue",
    nickname: "Sangue Azul",
    disciplines: ["Dominação", "Fortitude", "Presença"],
    weakness: "Paladar refinado: só obtém sustento de um tipo específico de recipiente mortal.",
  },
  {
    name: "Caitiff",
    nickname: "Sem Clã",
    disciplines: ["Livre"],
    weakness: "Sem Disciplinas de Clã; custo de XP elevado (+6x nível atual) e estigma social.",
  },
];

export const V20_DISCIPLINES = [
  "Animalismo",
  "Auspícios",
  "Rapidez",
  "Quimerismo",
  "Demência",
  "Dominação",
  "Fortitude",
  "Necromancia",
  "Ofuscação",
  "Tenebrosidade",
  "Potência",
  "Presença",
  "Metamorfose",
  "Quietus",
  "Serpentis",
  "Taumaturgia",
  "Vicissitude",
] as const;

export const V20_BACKGROUNDS = [
  "Aliados",
  "Identidade Alternativa",
  "Contatos",
  "Domínio",
  "Fama",
  "Geração",
  "Rebanho",
  "Influência",
  "Mentor",
  "Recursos",
  "Lacaios",
  "Status",
] as const;

export interface V20GenerationRule {
  generation: number;
  maxTrait: number;
  bloodPoolMax: number;
  bloodPerTurn: number;
}

// V20 Corebook p. 270
export const V20_GENERATION_TABLE: V20GenerationRule[] = [
  { generation: 4, maxTrait: 9, bloodPoolMax: 50, bloodPerTurn: 10 },
  { generation: 5, maxTrait: 8, bloodPoolMax: 40, bloodPerTurn: 8 },
  { generation: 6, maxTrait: 7, bloodPoolMax: 30, bloodPerTurn: 6 },
  { generation: 7, maxTrait: 6, bloodPoolMax: 20, bloodPerTurn: 4 },
  { generation: 8, maxTrait: 5, bloodPoolMax: 15, bloodPerTurn: 3 },
  { generation: 9, maxTrait: 5, bloodPoolMax: 14, bloodPerTurn: 2 },
  { generation: 10, maxTrait: 5, bloodPoolMax: 13, bloodPerTurn: 1 },
  { generation: 11, maxTrait: 5, bloodPoolMax: 12, bloodPerTurn: 1 },
  { generation: 12, maxTrait: 5, bloodPoolMax: 11, bloodPerTurn: 1 },
  { generation: 13, maxTrait: 5, bloodPoolMax: 10, bloodPerTurn: 1 },
  { generation: 14, maxTrait: 5, bloodPoolMax: 10, bloodPerTurn: 1 },
  { generation: 15, maxTrait: 5, bloodPoolMax: 10, bloodPerTurn: 1 },
];

export function getV20GenerationRules(generation: number): V20GenerationRule {
  const clamped = Math.max(4, Math.min(15, Math.trunc(generation)));
  return (
    V20_GENERATION_TABLE.find((g) => g.generation === clamped) ??
    V20_GENERATION_TABLE[V20_GENERATION_TABLE.length - 1]
  );
}

export type V20HealthDamage = "none" | "bashing" | "lethal" | "aggravated";

export interface V20HealthLevelDef {
  index: number;
  label: string;
  penalty: number | null; // null = Incapacitated
}

// V20 Corebook p. 122
export const V20_HEALTH_LEVELS: V20HealthLevelDef[] = [
  { index: 0, label: "Escoriado", penalty: 0 },
  { index: 1, label: "Machucado", penalty: -1 },
  { index: 2, label: "Ferido", penalty: -1 },
  { index: 3, label: "Ferido Gravemente", penalty: -2 },
  { index: 4, label: "Espancado", penalty: -2 },
  { index: 5, label: "Aleijado", penalty: -5 },
  { index: 6, label: "Incapacitado", penalty: null },
];

export function getV20WoundPenalty(boxes: V20HealthDamage[]): number | null {
  let worstIndex = -1;
  for (let i = 0; i < V20_HEALTH_LEVELS.length; i++) {
    if (boxes[i] && boxes[i] !== "none") {
      worstIndex = i;
    }
  }
  if (worstIndex < 0) return 0;
  return V20_HEALTH_LEVELS[worstIndex]?.penalty ?? null;
}

const HEALTH_CYCLE: V20HealthDamage[] = ["none", "bashing", "lethal", "aggravated"];

export function cycleV20HealthBox(
  boxes: V20HealthDamage[],
  index: number
): V20HealthDamage[] {
  const padded: V20HealthDamage[] = Array.from(
    { length: 7 },
    (_, i) => boxes[i] ?? "none"
  );
  if (index < 0 || index >= 7) return padded;
  const current = padded[index];
  const next = HEALTH_CYCLE[(HEALTH_CYCLE.indexOf(current) + 1) % HEALTH_CYCLE.length];
  padded[index] = next;
  return padded;
}

export interface V20NamedTrait {
  id: string;
  name: string;
  rating: number;
  notes?: string;
}

export interface V20SystemData {
  nature: string;
  demeanor: string;
  attributes: Record<V20AttributeKey, number>;
  abilities: Record<string, number>;
  bloodPoolCurrent: number;
  bloodPoolMax: number;
  willpowerPerm: number;
  willpowerTemp: number;
  virtues: {
    conscience: number;
    conscienceLabel: "Consciência" | "Convicção";
    selfControl: number;
    selfControlLabel: "Autocontrole" | "Instinto";
    courage: number;
  };
  pathName: string;
  pathRating: number;
  healthBoxes: V20HealthDamage[];
  backgrounds: V20NamedTrait[];
  merits: V20NamedTrait[];
  flaws: V20NamedTrait[];
  weakness: string;
}

export function createDefaultV20Data(generation = 13): V20SystemData {
  const genRules = getV20GenerationRules(generation);
  const abilities: Record<string, number> = {};
  for (const ab of V20_ABILITIES) {
    abilities[ab.key] = 0;
  }

  return {
    nature: "",
    demeanor: "",
    attributes: {
      strength: 2,
      dexterity: 2,
      stamina: 2,
      charisma: 2,
      manipulation: 2,
      appearance: 2,
      perception: 2,
      intelligence: 2,
      wits: 2,
    },
    abilities,
    bloodPoolCurrent: genRules.bloodPoolMax,
    bloodPoolMax: genRules.bloodPoolMax,
    willpowerPerm: 5,
    willpowerTemp: 5,
    virtues: {
      conscience: 3,
      conscienceLabel: "Consciência",
      selfControl: 3,
      selfControlLabel: "Autocontrole",
      courage: 3,
    },
    pathName: "Humanidade",
    pathRating: 6,
    healthBoxes: ["none", "none", "none", "none", "none", "none", "none"],
    backgrounds: [],
    merits: [],
    flaws: [],
    weakness: "",
  };
}

export function normalizeV20Data(
  raw?: Record<string, unknown>,
  generation = 13
): V20SystemData {
  const defaults = createDefaultV20Data(generation);
  if (!raw) return defaults;

  const partial = raw as Partial<V20SystemData>;
  const boxesRaw = Array.isArray(partial.healthBoxes) ? partial.healthBoxes : [];
  const healthBoxes: V20HealthDamage[] = Array.from({ length: 7 }, (_, i) => {
    const val = boxesRaw[i];
    return val === "bashing" || val === "lethal" || val === "aggravated" ? val : "none";
  });

  const genRules = getV20GenerationRules(generation);
  const bloodPoolMax =
    typeof partial.bloodPoolMax === "number" && partial.bloodPoolMax > 0
      ? partial.bloodPoolMax
      : genRules.bloodPoolMax;

  return {
    ...defaults,
    ...partial,
    attributes: {
      ...defaults.attributes,
      ...(partial.attributes ?? {}),
    },
    abilities: {
      ...defaults.abilities,
      ...(partial.abilities ?? {}),
    },
    virtues: {
      ...defaults.virtues,
      ...(partial.virtues ?? {}),
    },
    bloodPoolMax,
    bloodPoolCurrent: Math.max(
      0,
      Math.min(
        bloodPoolMax,
        typeof partial.bloodPoolCurrent === "number"
          ? partial.bloodPoolCurrent
          : bloodPoolMax
      )
    ),
    willpowerPerm: Math.max(1, Math.min(10, partial.willpowerPerm ?? defaults.willpowerPerm)),
    willpowerTemp: Math.max(0, Math.min(10, partial.willpowerTemp ?? defaults.willpowerTemp)),
    pathRating: Math.max(0, Math.min(10, partial.pathRating ?? defaults.pathRating)),
    healthBoxes,
    backgrounds: Array.isArray(partial.backgrounds) ? partial.backgrounds : [],
    merits: Array.isArray(partial.merits) ? partial.merits : [],
    flaws: Array.isArray(partial.flaws) ? partial.flaws : [],
  };
}

export type V20ResourceField = "blood" | "willpowerTemp" | "willpowerPerm" | "pathRating";

export function applyV20ResourceDelta(
  data: V20SystemData,
  field: V20ResourceField,
  delta: number
): V20SystemData {
  switch (field) {
    case "blood":
      return {
        ...data,
        bloodPoolCurrent: Math.max(
          0,
          Math.min(data.bloodPoolMax, data.bloodPoolCurrent + delta)
        ),
      };
    case "willpowerTemp":
      return {
        ...data,
        willpowerTemp: Math.max(
          0,
          Math.min(data.willpowerPerm, data.willpowerTemp + delta)
        ),
      };
    case "willpowerPerm": {
      const nextPerm = Math.max(1, Math.min(10, data.willpowerPerm + delta));
      return {
        ...data,
        willpowerPerm: nextPerm,
        willpowerTemp: Math.min(data.willpowerTemp, nextPerm),
      };
    }
    case "pathRating":
      return {
        ...data,
        pathRating: Math.max(0, Math.min(10, data.pathRating + delta)),
      };
  }
}

const V20_DAMAGE_ORDER: Record<V20HealthDamage, number> = {
  aggravated: 3,
  lethal: 2,
  bashing: 1,
  none: 0,
};

export function applyV20HealthDelta(
  data: V20SystemData,
  kind: Exclude<V20HealthDamage, "none">,
  delta: 1 | -1
): V20SystemData {
  const boxes: V20HealthDamage[] = Array.from({ length: 7 }, (_, i) => data.healthBoxes[i] ?? "none");
  if (delta > 0) {
    const emptyIdx = boxes.indexOf("none");
    if (emptyIdx === -1) return data;
    boxes[emptyIdx] = kind;
    boxes.sort((a, b) => V20_DAMAGE_ORDER[b] - V20_DAMAGE_ORDER[a]);
    return { ...data, healthBoxes: boxes };
  }

  let healIdx = boxes.lastIndexOf(kind);
  if (healIdx === -1) {
    for (let i = boxes.length - 1; i >= 0; i -= 1) {
      if (boxes[i] !== "none") {
        healIdx = i;
        break;
      }
    }
  }
  if (healIdx === -1) return data;
  boxes[healIdx] = "none";
  boxes.sort((a, b) => V20_DAMAGE_ORDER[b] - V20_DAMAGE_ORDER[a]);
  return { ...data, healthBoxes: boxes };
}
