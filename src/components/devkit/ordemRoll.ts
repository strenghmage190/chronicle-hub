import type { Edition } from "@/lib/systems/ordemEdition";
export type { Edition };

export function pool(edition: Edition, attr: number, skill = 0, exchange = 0) {
  if (edition === "vigilia") {
    return { edition, faces: [attr, skill], low: false, bonus: 0, formula: `d${attr} + d${skill}` };
  }
  const traded = edition === "legado" ? Math.max(0, Math.min(attr - 1, exchange)) : 0;
  const count = attr ? attr - traded : 2;
  const bonus = skill + 3 * traded;
  return {
    edition, faces: Array<number>(count).fill(20), low: !attr, bonus,
    formula: `${count}d20${attr ? "" : " ↓"} ${bonus < 0 ? "−" : "+"}${Math.abs(bonus)}`,
  };
}

export function resolve({ edition, low, bonus }: ReturnType<typeof pool>, rolls: number[], dt: number) {
  const pair = edition === "vigilia";
  const kept = low ? Math.min(...rolls) : Math.max(...rolls);
  const total = (pair ? rolls[0] + rolls[1] : kept) + bonus;
  const margin = total - dt;
  let outcome = margin >= 0 ? "Sucesso" : "Falha";
  if (pair && rolls[0] === rolls[1]) {
    if (rolls[0] === 1) outcome = "Falha crítica";
    if (rolls[0] >= 6) outcome = "Sucesso crítico";
  }
  if (edition === "arquivo" && kept === 20) outcome = "Sucesso automático";
  if (edition === "legado" && Math.abs(margin) >= 10) outcome = margin > 0 ? "Sucesso crítico" : "Falha crítica";
  return { total, outcome, keptIndex: pair ? null : rolls.indexOf(kept) };
}

// A marca é visual. Um 1 que ainda passa na DT não é desastre.
export function rollOmen(result: { keptIndex: number | null; critical?: boolean; outcome?: string }, rolls: number[]) {
  if (result.keptIndex == null || !rolls.length) return;
  if (result.critical) return "critical";
  if (result.outcome === "Sucesso automático") return "natural";
  if (result.outcome === "Falha" && rolls.every(n => n === 1)) return "disaster";
}

export const normalizeSkill = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export function adjustPool(dice: ReturnType<typeof pool>, modifier: number) {
  if (!Number.isSafeInteger(modifier) || !modifier) return dice;
  return { ...dice, bonus: dice.bonus + modifier,
    formula: `${dice.formula} ${modifier > 0 ? "+" : "−"} ${Math.abs(modifier)}` };
}
