import { calcularDadosGratuitos, calcularResultado, rolarUmDado, type DadoRolado, type TipoDado } from "../../../packages/beyonders-sheet/utils/narrativeDiceSystem";
export { calcularResultado as evaluateBeyonders, selecionarDado as selectBeyondersDie, calcularDadosGratuitos as beyondersMastery } from "../../../packages/beyonders-sheet/utils/narrativeDiceSystem";
export type { DadoRolado as BeyondersDie } from "../../../packages/beyonders-sheet/utils/narrativeDiceSystem";

export function rollBeyondersPool(attribute: number, skill: number, modifier = 0, power = false,
  forceArcane = false, extraArcane = 0, rng = Math.random): DadoRolado[] {
  const dice: DadoRolado[] = [];
  function add(type: TipoDado, count: number) {
    if (!Number.isFinite(count)) throw new Error("Parada de dados inválida.");
    for (let i = 0; i < Math.trunc(count); i++) {
      dice.push(rolarUmDado(type, type + "-" + dice.length, rng));
    }
  }
  add(forceArcane || power ? "d12" : "d6", attribute + Math.min(0, skill + modifier));
  add(forceArcane ? "d12" : "d10", skill + modifier);
  add("d12", extraArcane);
  return dice;
}

export function rerollBeyondersDice(dice: DadoRolado[], ids: string[], rng = Math.random): DadoRolado[] {
  const selected = new Set(ids);
  if (!selected.size || selected.size > 3 || [...selected].some(id => !dice.some(d => d.id === id))) {
    throw Error("Escolha de um a três dados para relançar.");
  }
  return dice.map(d => selected.has(d.id) ? rolarUmDado(d.tipo, d.id, rng) :
    { ...d, selecionado:false, custoCorrupcao:false, selecaoTipo:undefined });
}

export function weaveBeyonders(
  base: { sucessos: number; corrupcao: number; atuacao: number },
  mitigation: number,
  extraSuccess: number,
  advantages: number,
) {
  const spent = mitigation + 2 * extraSuccess + advantages;
  if ([mitigation, extraSuccess, advantages].some(n => !Number.isInteger(n) || n < 0)
      || spent > base.atuacao || mitigation > base.corrupcao) {
    throw Error("Gasto de Atuação inválido.");
  }
  return {
    sucessos: base.sucessos + extraSuccess,
    corrupcao: base.corrupcao - mitigation,
    atuacao: base.atuacao - spent,
    spent,
  };
}

export type RngFn = () => number;

function rollDie(sides: number, rng: RngFn = Math.random): number {
  return Math.floor(rng() * sides) + 1;
}

export type V5Outcome =
  | "messy_critical"
  | "critical"
  | "success"
  | "failure"
  | "bestial_failure";

export interface V5RollResult {
  normalDice: number[];
  hungerDice: number[];
  successes: number;
  difficulty: number;
  outcome: V5Outcome;
  summary: string;
}

function evaluateV5Dice(
  normalDice: number[],
  hungerDice: number[],
  difficulty: number,
  isReroll = false
): V5RollResult {
  const safeDiff = Math.max(1, Math.min(15, Math.trunc(difficulty)));
  const allDice = [...normalDice, ...hungerDice];
  const baseSuccesses = allDice.filter((d) => d >= 6).length;
  const totalTens = allDice.filter((d) => d === 10).length;
  const hungerTens = hungerDice.filter((d) => d === 10).length;
  const hungerOnes = hungerDice.filter((d) => d === 1).length;

  const critPairs = Math.floor(totalTens / 2);
  const successes = baseSuccesses + critPairs * 2;
  const won = successes >= safeDiff;

  let outcome: V5Outcome;
  if (won && critPairs > 0) {
    outcome = hungerTens > 0 ? "messy_critical" : "critical";
  } else if (won) {
    outcome = "success";
  } else {
    outcome = hungerOnes > 0 ? "bestial_failure" : "failure";
  }

  const outcomeLabel: Record<V5Outcome, string> = {
    messy_critical: "Crítico Bagunçado!",
    critical: "Crítico!",
    success: "Sucesso",
    failure: "Falha",
    bestial_failure: "Falha Bestial!",
  };

  const rerollTag = isReroll ? " (Re-rolado c/ 1 FdV)" : "";

  return {
    normalDice,
    hungerDice,
    successes,
    difficulty: safeDiff,
    outcome,
    summary: `${successes} sucesso(s) vs Dif ${safeDiff} — ${outcomeLabel[outcome]}${rerollTag}`,
  };
}

export function rollV5Pool(
  poolSize: number,
  hunger: number,
  difficulty = 1,
  rng: RngFn = Math.random
): V5RollResult {
  const safePool = Math.max(1, Math.min(30, Math.trunc(poolSize)));
  const safeHunger = Math.max(0, Math.min(5, Math.trunc(hunger)));

  const hungerCount = Math.min(safePool, safeHunger);
  const normalCount = safePool - hungerCount;

  const normalDice = Array.from({ length: normalCount }, () => rollDie(10, rng));
  const hungerDice = Array.from({ length: hungerCount }, () => rollDie(10, rng));

  return evaluateV5Dice(normalDice, hungerDice, difficulty, false);
}

/**
 * Re-rolls up to 3 selected normal dice using 1 point of Willpower.
 * Hunger dice are never eligible for Willpower rerolls per V5 rules.
 */
export function rerollV5WithWillpower(params: {
  normalDice: number[];
  hungerDice: number[];
  difficulty: number;
  selectedNormalIndices: number[];
  rng?: RngFn;
}): V5RollResult {
  const {
    normalDice,
    hungerDice,
    difficulty,
    selectedNormalIndices,
    rng = Math.random,
  } = params;

  const uniqueValidIndices = Array.from(
    new Set(
      selectedNormalIndices
        .map((i) => Math.trunc(i))
        .filter((i) => i >= 0 && i < normalDice.length)
    )
  ).slice(0, 3);

  const rerolledNormal = [...normalDice];
  for (const idx of uniqueValidIndices) {
    rerolledNormal[idx] = rollDie(10, rng);
  }

  return evaluateV5Dice(rerolledNormal, [...hungerDice], difficulty, true);
}

export function rollV5RouseCheck(rng: RngFn = Math.random): {
  die: number;
  passed: boolean;
  summary: string;
} {
  const die = rollDie(10, rng);
  const passed = die >= 6;
  return {
    die,
    passed,
    summary: passed
      ? `Teste de Sangue: ${die} — Fome mantida`
      : `Teste de Sangue: ${die} — +1 Fome`,
  };
}

export type V20Outcome = "critical" | "success" | "failure" | "botch";

export interface V20RollResult {
  dice: number[];
  rawSuccesses: number;
  ones: number;
  tens: number;
  successes: number;
  difficulty: number;
  specialty: boolean;
  outcome: V20Outcome;
  summary: string;
}

export function rollV20Pool(
  poolSize: number,
  difficulty = 6,
  specialty = false,
  rng: RngFn = Math.random,
  automaticSuccess = false,
): V20RollResult {
  const safePool = Math.max(1, Math.min(30, Math.trunc(poolSize)));
  const safeDiff = Math.max(2, Math.min(10, Math.trunc(difficulty)));

  const dice = Array.from({ length: safePool }, () => rollDie(10, rng));
  const tens = dice.filter((d) => d === 10).length;
  const ones = dice.filter((d) => d === 1).length;
  const baseSuccesses = dice.filter((d) => d >= safeDiff).length;
  const rawSuccesses = baseSuccesses + (specialty ? tens : 0);
  const netSuccesses = Math.max(0, rawSuccesses - ones) + Number(automaticSuccess);

  let outcome: V20Outcome;
  if (!automaticSuccess && rawSuccesses === 0 && ones > 0) {
    outcome = "botch";
  } else if (netSuccesses <= 0) {
    outcome = "failure";
  } else if (netSuccesses >= 5) {
    outcome = "critical";
  } else {
    outcome = "success";
  }

  const outcomeLabel: Record<V20Outcome, string> = {
    critical: "Sucesso Extraordinário!",
    success: "Sucesso",
    failure: "Falha",
    botch: "Falha Crítica!",
  };

  return {
    dice,
    rawSuccesses,
    ones,
    tens,
    successes: Math.max(0, netSuccesses),
    difficulty: safeDiff,
    specialty,
    outcome,
    summary: `${Math.max(0, netSuccesses)} sucesso(s) líq. vs Dif ${safeDiff} (${ones}× "1") — ${outcomeLabel[outcome]}`,
  };
}

export interface OrdemRollResult {
  dice: number[];
  chosen: number;
  bonus: number;
  total: number;
  disadvantage: boolean;
  outcome: "critical" | "fumble" | "normal";
  summary: string;
}

export function rollOrdemCheck(
  attributeDice: number,
  skillBonus = 0,
  rng: RngFn = Math.random,
  criticalThreshold = 20,
  extraDice = 0,
): OrdemRollResult {
  const safeAttr = Math.max(-5, Math.min(10, Math.trunc(attributeDice)));
  const safeBonus = Math.trunc(skillBonus);
  const disadvantage = safeAttr <= 0;
  const count = Math.max(1, (disadvantage ? 2 : safeAttr) + extraDice);

  const dice = Array.from({ length: count }, () => rollDie(20, rng));
  const chosen = disadvantage ? Math.min(...dice) : Math.max(...dice);
  const total = chosen + safeBonus;
  const outcome = chosen >= criticalThreshold ? "critical" : chosen === 1 ? "fumble" : "normal";

  const modLabel = safeBonus >= 0 ? `+${safeBonus}` : `${safeBonus}`;
  const tag =
    chosen === 20
      ? " (20 Natural!)"
      : outcome === "critical"
        ? ` (Crítico na margem ${criticalThreshold}+)`
        : outcome === "fumble"
          ? " (Desastre 1)"
          : "";

  return {
    dice,
    chosen,
    bonus: safeBonus,
    total,
    disadvantage,
    outcome,
    summary: `[${dice.join(", ")}] -> ${chosen} ${modLabel} = ${total}${tag}`,
  };
}

export interface GenericRollResult {
  dice: number[];
  sides: number;
  modifier: number;
  total: number;
  summary: string;
}

export function rollGenericDice(
  count: number,
  sides: number,
  modifier = 0,
  rng: RngFn = Math.random
): GenericRollResult {
  const safeCount = Math.max(1, Math.min(30, Math.trunc(count)));
  const safeSides = Math.max(2, Math.min(1000, Math.trunc(sides)));
  const safeMod = Math.trunc(modifier);

  const dice = Array.from({ length: safeCount }, () => rollDie(safeSides, rng));
  const sum = dice.reduce((acc, d) => acc + d, 0);
  const total = sum + safeMod;
  const modText =
    safeMod === 0 ? "" : safeMod > 0 ? ` + ${safeMod}` : ` - ${Math.abs(safeMod)}`;

  return {
    dice,
    sides: safeSides,
    modifier: safeMod,
    total,
    summary: `${safeCount}d${safeSides}${modText}: [${dice.join(", ")}] = ${total}`,
  };
}

export type AssimilacaoDieType = "d6" | "d10" | "d12";

export interface AssimilacaoFace {
  sucesso: number;
  adaptacao: number;
  pressao: number;
}

const ASSIMILACAO_D6_FACES: AssimilacaoFace[] = [
  { sucesso: 0, adaptacao: 0, pressao: 0 },
  { sucesso: 0, adaptacao: 0, pressao: 1 },
  { sucesso: 0, adaptacao: 0, pressao: 1 },
  { sucesso: 0, adaptacao: 0, pressao: 1 },
  { sucesso: 0, adaptacao: 1, pressao: 0 },
  { sucesso: 1, adaptacao: 0, pressao: 0 },
];

const ASSIMILACAO_D10_FACES: AssimilacaoFace[] = [
  { sucesso: 0, adaptacao: 0, pressao: 0 },
  { sucesso: 0, adaptacao: 0, pressao: 0 },
  { sucesso: 2, adaptacao: 0, pressao: 0 },
  { sucesso: 2, adaptacao: 0, pressao: 0 },
  { sucesso: 1, adaptacao: 0, pressao: 1 },
  { sucesso: 1, adaptacao: 0, pressao: 1 },
  { sucesso: 1, adaptacao: 1, pressao: 0 },
  { sucesso: 0, adaptacao: 1, pressao: 1 },
  { sucesso: 0, adaptacao: 1, pressao: 1 },
  { sucesso: 0, adaptacao: 0, pressao: 1 },
];

const ASSIMILACAO_D12_FACES: AssimilacaoFace[] = [
  { sucesso: 0, adaptacao: 0, pressao: 0 },
  { sucesso: 0, adaptacao: 0, pressao: 0 },
  { sucesso: 0, adaptacao: 0, pressao: 0 },
  { sucesso: 2, adaptacao: 0, pressao: 0 },
  { sucesso: 2, adaptacao: 0, pressao: 0 },
  { sucesso: 1, adaptacao: 0, pressao: 2 },
  { sucesso: 1, adaptacao: 0, pressao: 1 },
  { sucesso: 1, adaptacao: 0, pressao: 1 },
  { sucesso: 1, adaptacao: 1, pressao: 1 },
  { sucesso: 0, adaptacao: 2, pressao: 1 },
  { sucesso: 0, adaptacao: 1, pressao: 1 },
  { sucesso: 0, adaptacao: 1, pressao: 1 },
];

export const ASSIMILACAO_FACE_TABLES: Record<AssimilacaoDieType, AssimilacaoFace[]> = {
  d6: ASSIMILACAO_D6_FACES,
  d10: ASSIMILACAO_D10_FACES,
  d12: ASSIMILACAO_D12_FACES,
};

export interface AssimilacaoDieRoll {
  dieType: AssimilacaoDieType;
  faceIndex: number;
  sucesso: number;
  adaptacao: number;
  pressao: number;
}

export interface AssimilacaoRollResult {
  dice: AssimilacaoDieRoll[];
  keepCount: number;
  totalSucesso: number;
  totalAdaptacao: number;
  totalPressao: number;
  summary: string;
}

export function formatAssimilacaoFace(face: AssimilacaoFace): string {
  const tokens: string[] = [];
  if (face.sucesso > 0) tokens.push("✦".repeat(face.sucesso));
  if (face.adaptacao > 0) tokens.push("◈".repeat(face.adaptacao));
  if (face.pressao > 0) tokens.push("⚠".repeat(face.pressao));
  return tokens.length > 0 ? tokens.join(" ") : "○";
}

export function summarizeKeptDice(roll: AssimilacaoRollResult, indices: number[]) {
  const unique = [...new Set(indices)].filter(i => Number.isInteger(i) && i >= 0 && i < roll.dice.length);
  const dice = unique.slice(0, roll.keepCount).map(i => roll.dice[i]);
  const sucesso = dice.reduce((sum, die) => sum + die.sucesso, 0);
  const adaptacao = dice.reduce((sum, die) => sum + die.adaptacao, 0);
  const pressao = dice.reduce((sum, die) => sum + die.pressao, 0);
  return { dice, sucesso, adaptacao, pressao };
}

export function rollAssimilacaoPool(
  params: {
    d6Count?: number;
    d10Count?: number;
    d12Count?: number;
    secondInstinct?: number;
    keepAll?: boolean;
    keepCount?: number;
    rng?: RngFn;
  }
): AssimilacaoRollResult {
  const rng = params.rng ?? Math.random;
  const d6 = Math.max(0, Math.min(15, Math.trunc(params.d6Count ?? 0)));
  const d10 = Math.max(0, Math.min(15, Math.trunc(params.d10Count ?? 0)));
  const d12 = Math.max(0, Math.min(15, Math.trunc(params.d12Count ?? 0)));
  const instinct = params.secondInstinct;
  const instinctDice = instinct === undefined ? 0 : Math.max(1, Math.min(8, Math.trunc(instinct)));

  const dice: AssimilacaoDieRoll[] = [];
  const rollType = (dieType: AssimilacaoDieType, count: number) => {
    const table = ASSIMILACAO_FACE_TABLES[dieType];
    for (let i = 0; i < count; i++) {
      const faceIndex = Math.floor(rng() * table.length);
      const face = table[faceIndex];
      dice.push({ dieType, faceIndex, ...face });
    }
  };

  if (instinct === undefined) {
    rollType("d6", d6);
    rollType("d10", d10);
    rollType("d12", d12);
  } else {
    rollType("d12", d12 + d6 + instinctDice);
  }

  if (dice.length === 0) {
    rollType("d6", 1);
  }

  const keepCount = params.keepAll ? dice.length : Math.min(dice.length, 4, Math.max(1, Math.trunc(params.keepCount ?? 1)) + (instinct === undefined ? 0 : 1));
  const totalSucesso = dice.reduce((acc, d) => acc + d.sucesso, 0);
  const totalAdaptacao = dice.reduce((acc, d) => acc + d.adaptacao, 0);
  const totalPressao = dice.reduce((acc, d) => acc + d.pressao, 0);

  return {
    dice,
    keepCount,
    totalSucesso,
    totalAdaptacao,
    totalPressao,
    summary: `Assimilação (${d6}d6 ${d10}d10 ${d12}d12, manter ${keepCount}): ${totalSucesso}✦ Sucesso · ${totalAdaptacao}◈ Adaptação · ${totalPressao}⚠ Pressão`,
  };
}

/** Automatic stability check for the potion ritual, keeping the best free mastery dice. */
export function rollPotionStability(vigor: number, autocontrole: number, sequence: number) {
  const pool = rollBeyondersPool(Math.max(1, vigor), Math.max(1, autocontrole));
  // Keep successes first, then the least corrupted face within the free mastery allowance.
  const score = (die: typeof pool[number]) => die.simbolos.reduce((n, face) => n + (face === 'S' ? 10 : face === 'C' ? -1 : 0), 0);
  const kept = [...pool].sort((a, b) => score(b) - score(a)).slice(0, calcularDadosGratuitos(sequence));
  const dice = pool.map(die => ({ ...die, selecionado: kept.includes(die) }));
  const result = calcularResultado(dice);
  return { dice, successes: result.sucessos, corruption: result.corrupcao };
}

export function summarizeBeyondersRoll(result: { sucessos: number; corrupcao: number; atuacao: number; atuacaoGasta?: number }) {
  return `Sucessos: ${result.sucessos} · Corrupção: ${result.corrupcao} · Atuação: ${result.atuacao} (gasta: ${result.atuacaoGasta ?? 0})`;
}
export { rollEtmos, rerollEtmos, winsContest } from "./etmos";
