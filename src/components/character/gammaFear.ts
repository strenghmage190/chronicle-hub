const scale = [4, 6, 8, 10, 12, 20];
export type FearMode = "" | "control" | "embrace";
export function fearStep(die: number, direction: 1 | -1) {
  if (!die) return direction === 1 ? 6 : 0;
  return scale[Math.max(0, Math.min(scale.length - 1, scale.indexOf(die) + direction))];
}
export function fearPlan(die: number, mode: FearMode) {
  if (die && mode === "control") return { die: fearStep(die, -1), cost: 1, bonus: 0 };
  if (die && mode === "embrace") return { die: 0, cost: 5, bonus: die };
  return { die, cost: 0, bonus: 0 };
}
export function fearState(rolls: number[], fear: number, discard = -1) {
  if (!fear) return "none";
  if (fear === 1) return "won";
  const dice = rolls.filter((_, i) => i !== discard);
  return dice.every((v) => v < fear) ? "all" : dice.some((v) => v < fear) ? "partial" : "safe";
}
export const criticalEffects = [
  "Vexame · Narre uma gafe do agente.",
  "Contusão · Físico perde um passo.",
  "Desatenção · Mente perde um passo.",
  "Irritação · Emoção perde um passo.",
  "Acidente · Perca 1d4 PV.",
  "Frustração · Perca 1d4 PD.",
  "Perda · Remova um item ou um espaço de compra.",
  "Nenhum efeito adicional.",
];
export function balancedColumns(max: number) {
  const rows = Math.ceil(max / (max > 40 ? 18 : 12));
  return Math.max(1, Math.ceil(max / Math.max(1, rows)));
}
