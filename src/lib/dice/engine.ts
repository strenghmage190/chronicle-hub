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

export function rollV5Pool(
  poolSize: number,
  hunger: number,
  difficulty = 1,
  rng: RngFn = Math.random
): V5RollResult {
  const safePool = Math.max(1, Math.min(30, Math.trunc(poolSize)));
  const safeHunger = Math.max(0, Math.min(5, Math.trunc(hunger)));
  const safeDiff = Math.max(1, Math.min(15, Math.trunc(difficulty)));

  const hungerCount = Math.min(safePool, safeHunger);
  const normalCount = safePool - hungerCount;

  const normalDice = Array.from({ length: normalCount }, () => rollDie(10, rng));
  const hungerDice = Array.from({ length: hungerCount }, () => rollDie(10, rng));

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
    messy_critical: "Crítico Bestial!",
    critical: "Crítico!",
    success: "Sucesso",
    failure: "Falha",
    bestial_failure: "Falha Bestial!",
  };

  return {
    normalDice,
    hungerDice,
    successes,
    difficulty: safeDiff,
    outcome,
    summary: `${successes} sucesso(s) vs Dif ${safeDiff} — ${outcomeLabel[outcome]}`,
  };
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
  rng: RngFn = Math.random
): OrdemRollResult {
  const safeAttr = Math.max(-5, Math.min(10, Math.trunc(attributeDice)));
  const safeBonus = Math.trunc(skillBonus);
  const disadvantage = safeAttr <= 0;
  const count = disadvantage ? 2 : safeAttr;

  const dice = Array.from({ length: count }, () => rollDie(20, rng));
  const chosen = disadvantage ? Math.min(...dice) : Math.max(...dice);
  const total = chosen + safeBonus;
  const outcome = chosen === 20 ? "critical" : chosen === 1 ? "fumble" : "normal";

  const modLabel = safeBonus >= 0 ? `+${safeBonus}` : `${safeBonus}`;
  const tag =
    outcome === "critical"
      ? " (20 Natural!)"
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
