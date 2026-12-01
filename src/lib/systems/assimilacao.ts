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
  { level: 6, label: "Nível 6 — Saudável", penalty: "Sem penalidade; recupera em repouso completo." },
  { level: 5, label: "Nível 5 — Escoriações", penalty: "Sem penalidade; recupera em repouso completo." },
  { level: 4, label: "Nível 4 — Ferido", penalty: "Dificuldade para agir; recupera semanalmente." },
  { level: 3, label: "Nível 3 — Debilitado", penalty: "Dificuldade para agir; recupera semanalmente." },
  {
    level: 2,
    label: "Nível 2 — Ferimentos Graves",
    penalty: "Gaste 1 Determinação para agir sem penalidade; só recupera com Medicina.",
  },
  {
    level: 1,
    label: "Nível 1 — Coma Profundo",
    penalty: "Gaste 1 Determinação/rodada para manter consciência; só recupera com Medicina. Esgotar = Morte.",
  },
];

export const ASSIMILACAO_EQUIPMENT_PACKAGES: {
  id: string;
  name: string;
  items: string[];
}[] = [
  {
    id: "combatente",
    name: "Pacote Combatente",
    items: ["Bebida", "Corda (15 metros)", "Faca", "Duas armas brancas (ex: lança e machado)"],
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

export interface AssimilacaoMutationItem {
  id: string;
  name: string;
  category: AssimilacaoMutationCategory;
  cardCode: string;
  rank: number; // 1..6 (A to AAAAAA)
  pressures: number; // Accumulated Pressões (especially for Inoportunas; 10 = permanent loss)
  description: string;
}

export interface AssimilacaoEquipmentItem {
  id: string;
  name: string;
  quality: "Intacto" | "Desgastado" | "Quebrado";
  notes: string;
}

export interface AssimilacaoSheetData {
  geracao: string;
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
  /** Damage taken from top (Nível 6) downward, in total health boxes */
  healthDamage: number;
  purposes: AssimilacaoPurpose[];
  traits: AssimilacaoTraitItem[];
  mutations: AssimilacaoMutationItem[];
  equipment: AssimilacaoEquipmentItem[];
  notes: string;
}

export function getHealthPerLevel(potencia: number, resolucao: number): number {
  return Math.max(1, 1 + Math.trunc(potencia) + Math.trunc(resolucao));
}

export function getTotalHealthMax(potencia: number, resolucao: number): number {
  return 6 * getHealthPerLevel(potencia, resolucao);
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
    mutations: [],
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

  return {
    geracao: typeof r.geracao === "string" ? r.geracao : base.geracao,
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
    purposes: Array.isArray(r.purposes) ? (r.purposes as AssimilacaoPurpose[]) : base.purposes,
    traits: Array.isArray(r.traits) ? (r.traits as AssimilacaoTraitItem[]) : [],
    mutations: Array.isArray(r.mutations) ? (r.mutations as AssimilacaoMutationItem[]) : [],
    equipment: Array.isArray(r.equipment) ? (r.equipment as AssimilacaoEquipmentItem[]) : [],
    notes: typeof r.notes === "string" ? r.notes : "",
  };
}
