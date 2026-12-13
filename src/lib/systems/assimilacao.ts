import { mutationByCode } from "../compendium/assimilacao";
export type AssimilacaoInstinctKey =
  | "influencia"
  | "percepcao"
  | "potencia"
  | "reacao"
  | "resolucao"
  | "sagacidade";

export type AssimilacaoKnowledgeKey =
  | "biologia"
  | "erudicao"
  | "engenharia"
  | "geografia"
  | "medicina"
  | "seguranca";

export type AssimilacaoPracticeKey =
  | "armas"
  | "atletismo"
  | "expressao"
  | "furtividade"
  | "manufaturas"
  | "sobrevivencia";

export type AssimilacaoAptitude = AssimilacaoKnowledgeKey | AssimilacaoPracticeKey;
export type AssimilacaoFavoriteRoll = { instinct: AssimilacaoInstinctKey; aptitude: AssimilacaoAptitude };
export const ASSIMILACAO_FAVORITE_LIMIT = 5;

export type AssimilacaoMutationCategory =
  | "evolutiva"
  | "adaptativa"
  | "inoportuna"
  | "singular";

export const ASSIMILACAO_INSTINCTS: { key: AssimilacaoInstinctKey; label: string }[] = [
  { key: "influencia", label: "Influência" },
  { key: "percepcao", label: "Percepção" },
  { key: "potencia", label: "Potência" },
  { key: "reacao", label: "Reação" },
  { key: "resolucao", label: "Resolução" },
  { key: "sagacidade", label: "Sagacidade" },
];

export const ASSIMILACAO_KNOWLEDGES: { key: AssimilacaoKnowledgeKey; label: string }[] = [
  { key: "biologia", label: "Biologia" },
  { key: "erudicao", label: "Erudição" },
  { key: "engenharia", label: "Engenharia" },
  { key: "geografia", label: "Geografia" },
  { key: "medicina", label: "Medicina" },
  { key: "seguranca", label: "Segurança" },
];

export const ASSIMILACAO_PRACTICES: { key: AssimilacaoPracticeKey; label: string }[] = [
  { key: "armas", label: "Armas" },
  { key: "atletismo", label: "Atletismo" },
  { key: "expressao", label: "Expressão" },
  { key: "furtividade", label: "Furtividade" },
  { key: "manufaturas", label: "Manufaturas" },
  { key: "sobrevivencia", label: "Sobrevivência" },
];

export const ASSIMILACAO_HEALTH_LEVELS: {
  level: number;
  label: string;
  penalty: string;
}[] = [
  { level: 6, label: "Nível 6 — Saudável", penalty: "Sem penalidade. Recuperação após 8 horas de repouso com alimentação, hidratação e segurança." },
  { level: 5, label: "Nível 5 — Escoriação", penalty: "Sem penalidade. Recuperação após 8 horas de repouso com alimentação, hidratação e segurança." },
  { level: 4, label: "Nível 4 — Laceração", penalty: "−1 Sucesso em testes. Recuperação após uma semana com alimentação, hidratação e segurança." },
  { level: 3, label: "Nível 3 — Ferimentos", penalty: "−1 Sucesso em testes. Recuperação após uma semana com alimentação, hidratação e segurança." },
  {
    level: 2,
    label: "Nível 2 — Debilitação",
    penalty: "Mantém a consciência. Incapaz de agir, −2 Sucessos. Exige tratamento médico.",
  },
  {
    level: 1,
    label: "Nível 1 — Incapacitação",
    penalty: "Inconsciente. Ações com teste exigem 2 Adaptações. Exige tratamento médico.",
  },
];

export function sameAssimilacaoRoll(a: AssimilacaoFavoriteRoll, b: AssimilacaoFavoriteRoll): boolean {
  return a.instinct === b.instinct && a.aptitude === b.aptitude;
}

export function normalizeAssimilacaoFavoriteRolls(raw: unknown): AssimilacaoFavoriteRoll[] {
  const favorites: AssimilacaoFavoriteRoll[] = [];
  if (!Array.isArray(raw)) return favorites;
  for (const candidate of raw) {
    const instinct = ASSIMILACAO_INSTINCTS.find(({ key }) => key === candidate?.instinct)?.key;
    const aptitude = ASSIMILACAO_KNOWLEDGES.find(({ key }) => key === candidate?.aptitude)?.key
      ?? ASSIMILACAO_PRACTICES.find(({ key }) => key === candidate?.aptitude)?.key;
    if (!instinct || !aptitude) continue;
    const favorite = { instinct, aptitude };
    if (favorites.some((existing) => sameAssimilacaoRoll(existing, favorite))) continue;
    favorites.push(favorite);
    if (favorites.length === ASSIMILACAO_FAVORITE_LIMIT) break;
  }
  return favorites;
}

export const ASSIMILACAO_EQUIPMENT_PACKAGES: {
  id: string;
  name: string;
  items: string[];
}[] = [
  {
    id: "combatente",
    name: "Pacote Combatente",
    items: ["Bebida", "Corda (15 metros)", "Faca", "Lança", "Machado"],
  },
  {
    id: "curandeiro",
    name: "Pacote Curandeiro",
    items: ["Álcool", "Curativos", "Faca", "Kit de costura", "Serrote"],
  },
  {
    id: "desbravador",
    name: "Pacote Desbravador",
    items: ["Bússola", "Facão", "Mapas úteis", "Saco de dormir", "Tenda desmontável"],
  },
  {
    id: "estudioso",
    name: "Pacote Estudioso",
    items: ["Caderno de notas", "Caixa de velas", "Canivete", "Kit de escrita", "Três livros"],
  },
  {
    id: "mercador",
    name: "Pacote Mercador",
    items: ["Ábaco", "Balança", "Caderno de notas", "Kit de escrita", "Mapas úteis"],
  },
  {
    id: "nomade",
    name: "Pacote Nômade",
    items: ["Aljava com 10 flechas", "Arco", "Facão", "Manto camuflado", "Sinalizador"],
  },
  {
    id: "infiltrador",
    name: "Pacote Infiltrador",
    items: ["Corda (15 metros)", "Faca", "Gazuas", "Manto camuflado", "Pé de cabra"],
  },
  {
    id: "selvagem",
    name: "Pacote Selvagem",
    items: ["Faca de osso", "Lança", "Pintura ritualística", "Rede de dormir", "Rede de pesca"],
  },
  {
    id: "sobrevivente",
    name: "Pacote Sobrevivente",
    items: ["Corda (15 metros)", "Faca", "Machado", "Pederneira", "Saco de dormir"],
  },
];

export interface AssimilacaoPurpose {
  id: string;
  text: string;
  type: "pessoal" | "coletivo";
  state: "ativo" | "clareza" | "inerte";
}

export interface AssimilacaoTraitItem {
  id: string;
  name: string;
  cost: number;
  requirement: string;
  description: string;
}

export type AnatomicalZoneId = "head" | "torso" | "arms" | "legs" | "skin";
export type AssimilacaoAnatomyBody = "a" | "b";
export const ASSIMILACAO_APPEARANCE_NOTE_MAX_LENGTH = 160;

export interface AssimilacaoMutationItem {
  id: string;
  name: string;
  category: AssimilacaoMutationCategory;
  cardCode: string;
  acquiredLevels?: number[];
  anatomicalZone?: AnatomicalZoneId | null;
  appearanceNote?: string;
  rank: number; // 1..6 (A to AAAAAA)
  neutralized?: number;
  pressures: number; // Accumulated Pressões (especially for Inoportunas; 10 = permanent loss)
  description: string;
}

export function getAcquiredMutationLevels(mutation?: AssimilacaoMutationItem): number[] {
  if (!mutation) return [];
  if (mutation.acquiredLevels) return mutation.acquiredLevels;
  const max = mutationByCode.get(mutation.cardCode)?.levels.length ?? 6;
  const rank = Math.min(max, Math.max(1, mutation.rank || 1));
  return Array.from({ length: rank }, (_, index) => index + 1);
}

export interface AssimilacaoEquipmentItem {
  place?: "body" | "bag";
  size?: number;
  room?: number;
  grade?: number;
  wear?: number;
  uses?: number | null;
  bonuses?: number;
  category?: "Arma" | "Proteção" | "Equipamento" | "Consumível/Médico";
  strike?: {
    instinct: "potencia" | "reacao" | "percepcao";
    range: "Corpo a corpo" | "Curto" | "Distância";
    count: number;
    die: "d10" | "d12" | "fixo";
  } | null;
  maxUses?: number;
  perfilArsenal?: { tags?: string[]; categoria?: string; arma?: { formula?: string } };
  id: string;
  name: string;
  quality: "Intacto" | "Desgastado" | "Danificado" | "Quebrado";
  notes: string;
}

export interface AssimilacaoPendingDraws {
  evolutiva: number;
  adaptativa: number;
  inoportuna: number;
  singular: number;
}

export function createEmptyPendingDraws(): AssimilacaoPendingDraws {
  return { evolutiva: 0, adaptativa: 0, inoportuna: 0, singular: 0 };
}

export function getTotalPendingDraws(draws: AssimilacaoPendingDraws): number {
  return (
    Math.max(0, Math.trunc(draws.evolutiva || 0)) +
    Math.max(0, Math.trunc(draws.adaptativa || 0)) +
    Math.max(0, Math.trunc(draws.inoportuna || 0)) +
    Math.max(0, Math.trunc(draws.singular || 0))
  );
}

export interface AssimilacaoSheetData {
  geracao: string;
  anatomyBody: AssimilacaoAnatomyBody;
  favoriteRolls: AssimilacaoFavoriteRoll[];
  refugio: string;
  eventoMarcante: string;
  eventoMarcanteUsado: boolean;
  ocupacao: string;
  ocupacaoUsada: boolean;
  xpDisponivel: number;
  instincts: Record<AssimilacaoInstinctKey, number>;
  knowledges: Record<AssimilacaoKnowledgeKey, number>;
  practices: Record<AssimilacaoPracticeKey, number>;
  /** Cabo de Guerra: determinationLevel + assimilationLevel === 10 */
  determinationLevel: number;
  determinationPoints: number;
  assimilationLevel: number;
  assimilationPoints: number;
  /** Ajuste de tratamento só para o tempo de recuperação (p. 52). */
  treatment?: number;
  /** Damage taken from top (Nível 6) downward, in total health boxes */
  healthDamage: number;
  purposes: AssimilacaoPurpose[];
  traits: AssimilacaoTraitItem[];
  passedMutationCards: string[];
  mutationHand: string[];
  mutationBudget: { A: number; B: number; C: number };
  mutations: AssimilacaoMutationItem[];
  pendingAssimilationDraws: AssimilacaoPendingDraws;
  lostToAssimilation: boolean;
  equipment: AssimilacaoEquipmentItem[];
  notes: string;
}

export const ASSIMILACAO_GENERATIONS = ["Pré-Colapso", "Colapso", "Pós-Colapso"] as const;

export function getHealthPerLevel(potencia: number, resolucao: number): number {
  return Math.max(1, 1 + Math.trunc(potencia) + Math.trunc(resolucao));
}

export function getTotalHealthMax(potencia: number, resolucao: number): number {
  return 6 * getHealthPerLevel(potencia, resolucao);
}

export function getNaturalRecoveryAmount(data: AssimilacaoSheetData, period: "rest" | "week"): number {
  const { potencia, resolucao } = data.instincts;
  const perLevel = getHealthPerLevel(potencia, resolucao);
  const lostLevels = Math.max(0, Math.floor(data.healthDamage / perLevel) - (data.treatment ?? 0));
  const eligible = period === "rest" ? lostLevels < 2 : lostLevels >= 2 && lostLevels < 4;
  return eligible ? Math.min(data.healthDamage, potencia + 1) : 0;
}

export function clampTugOfWar(determinationLevel: number): {
  determinationLevel: number;
  assimilationLevel: number;
} {
  const det = Math.max(0, Math.min(10, Math.trunc(determinationLevel)));
  return {
    determinationLevel: det,
    assimilationLevel: 10 - det,
  };
}

export function getAccumulatedMutationPressures(mutations: AssimilacaoMutationItem[]): number {
  return mutations.reduce((acc, m) => acc + Math.max(0, Math.trunc(m.pressures || 0)), 0);
}

export function createDefaultAssimilacaoData(): AssimilacaoSheetData {
  return {
    geracao: "Pós-Colapso",
    anatomyBody: "a",
    favoriteRolls: [],
    refugio: "",
    eventoMarcante: "",
    eventoMarcanteUsado: false,
    ocupacao: "",
    ocupacaoUsada: false,
    xpDisponivel: 7,
    instincts: {
      influencia: 1,
      percepcao: 2,
      potencia: 2,
      reacao: 2,
      resolucao: 1,
      sagacidade: 1,
    },
    knowledges: {
      biologia: 1,
      erudicao: 0,
      engenharia: 0,
      geografia: 1,
      medicina: 1,
      seguranca: 0,
    },
    practices: {
      armas: 1,
      atletismo: 1,
      expressao: 0,
      furtividade: 1,
      manufaturas: 0,
      sobrevivencia: 1,
    },
    determinationLevel: 9,
    determinationPoints: 9,
    assimilationLevel: 1,
    assimilationPoints: 1,
    healthDamage: 0,
    purposes: [
      { id: "p1", text: "", type: "pessoal", state: "ativo" },
      { id: "p2", text: "", type: "pessoal", state: "ativo" },
      { id: "c1", text: "", type: "coletivo", state: "ativo" },
    ],
    traits: [],
    passedMutationCards: [],
    mutationHand: [],
    mutationBudget: { A: 0, B: 0, C: 0 },
    mutations: [],
    pendingAssimilationDraws: createEmptyPendingDraws(),
    lostToAssimilation: false,
    equipment: [],
    notes: "",
  };
}

export function normalizeAssimilacaoData(raw: unknown): AssimilacaoSheetData {
  const base = createDefaultAssimilacaoData();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;

  const instincts = { ...base.instincts };
  if (r.instincts && typeof r.instincts === "object") {
    const src = r.instincts as Record<string, unknown>;
    for (const { key } of ASSIMILACAO_INSTINCTS) {
      if (typeof src[key] === "number" && Number.isFinite(src[key])) {
        instincts[key] = Math.max(1, Math.min(8, Math.trunc(src[key] as number)));
      }
    }
  }

  const knowledges = { ...base.knowledges };
  if (r.knowledges && typeof r.knowledges === "object") {
    const src = r.knowledges as Record<string, unknown>;
    for (const { key } of ASSIMILACAO_KNOWLEDGES) {
      if (typeof src[key] === "number" && Number.isFinite(src[key])) {
        knowledges[key] = Math.max(0, Math.min(8, Math.trunc(src[key] as number)));
      }
    }
  }

  const practices = { ...base.practices };
  if (r.practices && typeof r.practices === "object") {
    const src = r.practices as Record<string, unknown>;
    for (const { key } of ASSIMILACAO_PRACTICES) {
      if (typeof src[key] === "number" && Number.isFinite(src[key])) {
        practices[key] = Math.max(0, Math.min(8, Math.trunc(src[key] as number)));
      }
    }
  }

  const rawDetLevel =
    typeof r.determinationLevel === "number" ? r.determinationLevel : base.determinationLevel;
  const { determinationLevel, assimilationLevel } = clampTugOfWar(rawDetLevel);
  const determinationPoints =
    typeof r.determinationPoints === "number"
      ? Math.max(0, Math.min(determinationLevel, Math.trunc(r.determinationPoints)))
      : determinationLevel;
  const assimilationPoints =
    typeof r.assimilationPoints === "number"
      ? Math.max(0, Math.min(assimilationLevel, Math.trunc(r.assimilationPoints)))
      : assimilationLevel;

  const totalHealth = getTotalHealthMax(instincts.potencia, instincts.resolucao);
  const healthDamage =
    typeof r.healthDamage === "number"
      ? Math.max(0, Math.min(totalHealth, Math.trunc(r.healthDamage)))
      : 0;

  const mutations = Array.isArray(r.mutations) ? (r.mutations as AssimilacaoMutationItem[]) : [];
  const budget = (r.mutationBudget ?? {}) as Record<string, unknown>;
  const rawPending =
    r.pendingAssimilationDraws && typeof r.pendingAssimilationDraws === "object"
      ? (r.pendingAssimilationDraws as Record<string, unknown>)
      : {};
  const toNonNegInt = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.trunc(v)) : 0;
  const pendingAssimilationDraws: AssimilacaoPendingDraws = {
    evolutiva: toNonNegInt(rawPending.evolutiva),
    adaptativa: toNonNegInt(rawPending.adaptativa),
    inoportuna: toNonNegInt(rawPending.inoportuna),
    singular: toNonNegInt(rawPending.singular),
  };
  const lostToAssimilation =
    Boolean(r.lostToAssimilation) || getAccumulatedMutationPressures(mutations) >= 10;

  return {
    geracao: typeof r.geracao === "string" ? r.geracao : base.geracao,
    anatomyBody: r.anatomyBody === "b" ? "b" : base.anatomyBody,
    favoriteRolls: normalizeAssimilacaoFavoriteRolls(r.favoriteRolls),
    refugio: typeof r.refugio === "string" ? r.refugio : "",
    eventoMarcante: typeof r.eventoMarcante === "string" ? r.eventoMarcante : "",
    eventoMarcanteUsado: Boolean(r.eventoMarcanteUsado),
    ocupacao: typeof r.ocupacao === "string" ? r.ocupacao : "",
    ocupacaoUsada: Boolean(r.ocupacaoUsada),
    xpDisponivel: typeof r.xpDisponivel === "number" ? Math.max(0, Math.trunc(r.xpDisponivel)) : base.xpDisponivel,
    instincts,
    knowledges,
    practices,
    determinationLevel,
    determinationPoints,
    assimilationLevel,
    assimilationPoints,
    healthDamage,
    treatment: healthDamage ? Math.min(5, toNonNegInt(r.treatment)) : 0,
    purposes: Array.isArray(r.purposes) ? (r.purposes as AssimilacaoPurpose[]) : base.purposes,
    traits: Array.isArray(r.traits) ? (r.traits as AssimilacaoTraitItem[]) : [],
    passedMutationCards: Array.isArray(r.passedMutationCards) ? r.passedMutationCards.filter((v): v is string => typeof v === "string") : [],
    mutationHand: Array.isArray(r.mutationHand) ? [...new Set(r.mutationHand.filter((code): code is string => typeof code === "string" && mutationByCode.has(code)))] : [],
    mutationBudget: { A: toNonNegInt(budget.A), B: toNonNegInt(budget.B), C: toNonNegInt(budget.C) },
    mutations: mutations.filter(m => m && typeof m.name === "string").map(({ appearanceNote, ...m }) => {
      const official = mutationByCode.get(m.cardCode);
      const description = official?.name === m.name ? official.description : sanitizeMutationText(m.description);
      return {
        ...m,
        description,
        acquiredLevels: getAcquiredMutationLevels(m),
        ...(typeof appearanceNote === "string" && {
          appearanceNote: appearanceNote.slice(0, ASSIMILACAO_APPEARANCE_NOTE_MAX_LENGTH),
        }),
      };
    }),
    pendingAssimilationDraws,
    lostToAssimilation,
    equipment: Array.isArray(r.equipment) ? (r.equipment as AssimilacaoEquipmentItem[]) : [],
    notes: typeof r.notes === "string" ? r.notes : "",
  };
}

export type AssimilacaoResourceField =
  | "healthDamage"
  | "determinationPoints"
  | "assimilationPoints"
  | "determinationLevel";

export function applyAssimilacaoResourceDelta(
  data: AssimilacaoSheetData,
  field: AssimilacaoResourceField,
  delta: number
): AssimilacaoSheetData {
  const totalHealth = getTotalHealthMax(data.instincts.potencia, data.instincts.resolucao);
  switch (field) {
    case "healthDamage":
      return {
        ...data,
        healthDamage: Math.max(0, Math.min(totalHealth, data.healthDamage + delta)),
        ...(delta > 0 || data.healthDamage + delta <= 0 ? {treatment: 0} : {}),
      };
    case "determinationPoints":
      return {
        ...data,
        determinationPoints: Math.max(
          0,
          Math.min(data.determinationLevel, data.determinationPoints + delta)
        ),
      };
    case "assimilationPoints":
      return {
        ...data,
        assimilationPoints: Math.max(
          0,
          Math.min(data.assimilationLevel, data.assimilationPoints + delta)
        ),
      };
    case "determinationLevel": {
      const { determinationLevel, assimilationLevel } = clampTugOfWar(
        data.determinationLevel + delta
      );
      return {
        ...data,
        determinationLevel,
        assimilationLevel,
        determinationPoints: Math.min(data.determinationPoints, determinationLevel),
        assimilationPoints: Math.min(data.assimilationPoints, assimilationLevel),
      };
    }
  }
}

export function applyAssimilacaoMutationPressure(
  data: AssimilacaoSheetData,
  mutationId: string,
  delta: number
): AssimilacaoSheetData {
  const nextMutations = data.mutations.map((m) =>
    m.id === mutationId
      ? { ...m, pressures: Math.max(0, Math.min(10, (m.pressures || 0) + delta)) }
      : m
  );
  return {
    ...data,
    mutations: nextMutations,
    lostToAssimilation: data.lostToAssimilation || getAccumulatedMutationPressures(nextMutations) >= 10,
  };
}

export interface AssimilacaoMutationCardInput {
  id: string;
  name: string;
  cardCode: string;
  category: AssimilacaoMutationCategory;
  description: string;
  levelOne?: string;
}

/**
 * Formats a mutation description without literal JSX tokens.
 */
export function sanitizeMutationText(text: string) {
  return (text || "").replace(/(?:liberado|licenciado) para[^\n]*?(?:[\w.+-]+@[\w.-]+|(?=PÁGINA|---|$))/gi, "")
    .replace(/[\w.+-]+@[\w.-]+|PÁGINA\s+\d+|---+/gi, "").replace(/dO\(a\)/g, "do(a)").replace(/D\(a\)/g, "o(a)").replace(/\bDna\b/g, "DNA").trim();
}

export function formatMutationDescription(description: string, levelOne?: string): string {
  const trimmedLevelOne = levelOne?.trim();
  return trimmedLevelOne ? `${description} — Nível 1: ${trimmedLevelOne}` : description;
}

/**
 * Applies Determination loss according to the Cabo de Guerra rules.
 * When determinationPoints === 0 (Estado Suscetível), shifts the Cabo de Guerra
 * toward Assimilation and signals that a Teste de Assimilação must be rolled.
 */
export function applyDeterminationLoss(
  data: AssimilacaoSheetData,
  amount = 1
): {
  nextData: AssimilacaoSheetData;
  triggeredAssimilationTest: boolean;
  assimilationStepsGained: number;
} {
  const loss = Math.max(0, Math.trunc(amount));
  if (loss === 0) {
    return { nextData: data, triggeredAssimilationTest: false, assimilationStepsGained: 0 };
  }

  if (data.determinationPoints >= loss) {
    return {
      nextData: {
        ...data,
        determinationPoints: data.determinationPoints - loss,
      },
      triggeredAssimilationTest: false,
      assimilationStepsGained: 0,
    };
  }

  const overflow = loss - data.determinationPoints;
  const tug = clampTugOfWar(data.determinationLevel - overflow);
  const assimilationStepsGained = Math.max(0, tug.assimilationLevel - data.assimilationLevel);

  return {
    nextData: {
      ...data,
      ...tug,
      determinationPoints: 0,
      assimilationPoints:
        assimilationStepsGained > 0
          ? tug.assimilationLevel
          : Math.min(data.assimilationPoints, tug.assimilationLevel),
    },
    triggeredAssimilationTest: assimilationStepsGained > 0,
    assimilationStepsGained,
  };
}

/**
 * Converts a confirmed Teste de Assimilação roll into pending card draws
 * (Sucesso -> Evolutiva, Adaptação -> Adaptativa, Pressão -> Inoportuna)
 * and checks whether accumulated Inoportuna pressures reached 10 (Perda Definitiva).
 */
export function resolveAssimilationTestOutcome(
  data: AssimilacaoSheetData,
  roll: { sucesso: number; adaptacao: number; pressao: number }
): {
  nextData: AssimilacaoSheetData;
  addedDraws: Pick<AssimilacaoPendingDraws, "evolutiva" | "adaptativa" | "inoportuna">;
  projectedPressures: number;
  lostToAssimilation: boolean;
} {
  const addedDraws = {
    evolutiva: Math.max(0, Math.trunc(roll.sucesso || 0)),
    adaptativa: Math.max(0, Math.trunc(roll.adaptacao || 0)),
    inoportuna: Math.max(0, Math.trunc(roll.pressao || 0)),
  };

  const currentPressures = getAccumulatedMutationPressures(data.mutations);
  const projectedPressures = currentPressures + data.pendingAssimilationDraws.inoportuna + data.mutationBudget.C + addedDraws.inoportuna;
  const lostToAssimilation = data.lostToAssimilation || projectedPressures >= 10;

  return {
    nextData: {
      ...data,
      pendingAssimilationDraws: {
        evolutiva: (data.pendingAssimilationDraws?.evolutiva || 0) + addedDraws.evolutiva,
        adaptativa: (data.pendingAssimilationDraws?.adaptativa || 0) + addedDraws.adaptativa,
        inoportuna: (data.pendingAssimilationDraws?.inoportuna || 0) + addedDraws.inoportuna,
        singular: data.pendingAssimilationDraws?.singular || 0,
      },
      lostToAssimilation,
    },
    addedDraws,
    projectedPressures,
    lostToAssimilation,
  };
}

/**
 * Draws a mutation card from the given category, preferring unowned cards
 * and falling back to an upgrade candidate if all cards in that suit are owned.
 */
export function drawAssimilacaoCard<T extends AssimilacaoMutationCardInput>(
  category: AssimilacaoMutationCategory,
  catalog: T[],
  ownedMutations: AssimilacaoMutationItem[],
  rng: () => number = Math.random
): { card: T; isUpgrade: boolean } | null {
  const suitCards = catalog.filter((c) => c.category === category);
  if (suitCards.length === 0) return null;

  const ownedCodes = new Set(ownedMutations.map((m) => m.cardCode.trim().toLowerCase()));
  const ownedNames = new Set(ownedMutations.map((m) => m.name.trim().toLowerCase()));

  const unowned = suitCards.filter(
    (c) =>
      !ownedCodes.has(c.cardCode.trim().toLowerCase()) &&
      !ownedNames.has(c.name.trim().toLowerCase())
  );

  const pool = unowned.length > 0 ? unowned : suitCards;
  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(rng() * pool.length)));
  return {
    card: pool[idx],
    isUpgrade: unowned.length === 0,
  };
}

/**
 * Applies a drawn mutation card to the sheet (adding it or upgrading rank up to 6),
 * optionally consuming one pending draw of that category and updating loss state.
 */
export function applyDrawnMutation(
  data: AssimilacaoSheetData,
  card: AssimilacaoMutationCardInput,
  consumePending = true,
  idSuffix?: string
): {
  nextData: AssimilacaoSheetData;
  upgraded: boolean;
  mutation: AssimilacaoMutationItem;
} {
  const codeKey = card.cardCode.trim().toLowerCase();
  const nameKey = card.name.trim().toLowerCase();
  const existingIdx = data.mutations.findIndex(
    (m) =>
      m.cardCode.trim().toLowerCase() === codeKey || m.name.trim().toLowerCase() === nameKey
  );

  let nextMutations: AssimilacaoMutationItem[];
  let resultingMutation: AssimilacaoMutationItem;
  let upgraded = false;

  if (existingIdx >= 0) {
    upgraded = true;
    const existing = data.mutations[existingIdx];
    resultingMutation = {
      ...existing,
      rank: Math.min(6, (existing.rank || 1) + 1),
      pressures:
        card.category === "inoportuna"
          ? Math.min(10, (existing.pressures || 0) + 1)
          : existing.pressures || 0,
    };
    nextMutations = data.mutations.map((m, i) => (i === existingIdx ? resultingMutation : m));
  } else {
    resultingMutation = {
      id: `${card.id}-${idSuffix ?? Date.now()}`,
      name: card.name,
      category: card.category,
      cardCode: card.cardCode,
      rank: 1,
      pressures: card.category === "inoportuna" ? 1 : 0,
      description: formatMutationDescription(card.description, card.levelOne),
    };
    nextMutations = [...data.mutations, resultingMutation];
  }

  const currentDraws = data.pendingAssimilationDraws ?? createEmptyPendingDraws();
  const nextPendingDraws: AssimilacaoPendingDraws = consumePending
    ? {
        ...currentDraws,
        [card.category]: Math.max(0, (currentDraws[card.category] || 0) - 1),
      }
    : currentDraws;

  return {
    nextData: {
      ...data,
      mutations: nextMutations,
      pendingAssimilationDraws: nextPendingDraws,
      lostToAssimilation:
        data.lostToAssimilation || getAccumulatedMutationPressures(nextMutations) >= 10,
    },
    upgraded,
    mutation: resultingMutation,
  };
}
