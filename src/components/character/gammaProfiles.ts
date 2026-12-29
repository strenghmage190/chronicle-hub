import { loss, type Gamma } from "./gamma";

// Playtest Gamma pp. 90–93. A mesa determina a relevância narrativa.
export function actionsLeft(g: Gamma) {
  return Math.max(0, 1 + Number(g.extraAction) - g.actionsUsed);
}

export function analyze(g: Gamma) {
  if (g.pending || g.analysis >= 4 || !actionsLeft(g)) return null;
  return { analysis: Math.min(4, g.analysis + 2), actionsUsed: g.actionsUsed + 1 };
}

export function analysisCost(raw: number[], rolls: number[], faces: number[], balance: number) {
  if (rolls.length !== raw.length || rolls.some((v,i) => !Number.isInteger(v) || v < 1 || v > Math.max(raw[i],faces[i]))) return null;
  const cost = rolls.reduce((sum,v,i) => sum + Math.abs(v-raw[i]),0);
  return cost <= balance ? cost : null;
}

export function impulseAfter(count: number, role: string, outcome: string, relevant: boolean) {
  return role === "Executor" && relevant && outcome.startsWith("Falha") ? Math.min(3,count+1) : count;
}

export const eligibleDie = (rolls: number[], index: number) =>
  rolls[index] > 1 ? index : rolls.findIndex(v=>v>1);

export function readiness(g: Gamma, pd: number, face: number) {
  if (g.readyUsed || !(face > 1) || pd + g.tempPD < 2) return null;
  const paid = loss(pd, g.tempPD, 2);
  return { pd: paid.current, tempPD: paid.temp, readyUsed: true };
}
