import { getOrdemExposureSteps } from "@/lib/systems/ordem";
import { calcOrdemInterludeRecovery, type OrdemInterludeActionId, type OrdemMealType, type OrdemRestCondition } from "@/lib/systems/ordemRules";
import type { CastingStats } from "./ordemCasting";

export const peMax = 18;
export const pdMax = 20;
export type Plan = {
  first: OrdemInterludeActionId;
  second: OrdemInterludeActionId | "";
  condition: OrdemRestCondition;
  limit: number;
  companions: number;
  meal: OrdemMealType;
};

type Stats = Omit<CastingStats, "used">;
export type RestPatch = Partial<Pick<Stats, "pv" | "pd" | "pe" | "san">>;

export function restLimit(edition: "arquivo" | "legado", nex: number, presence: number, origin: string) {
  const base = getOrdemExposureSteps(nex);
  return edition === "arquivo" ? base : base + presence * (origin === "Profetizado" && nex >= 5 ? 3 : 2);
}

export function vigilRecovery(stats: Stats, pv: number, pd: number, pdLimit = pdMax) {
  const patch: RestPatch = {};
  if (pv > 0) patch.pv = Math.min(stats.pvMax, stats.pv + Math.floor(pv));
  if (pd > 0) patch.pd = Math.min(pdLimit, stats.pd + Math.floor(pd));
  return patch;
}

// OPRPG pp. 92–93 e Sobrevivendo ao Horror (Determinação).
// Uma refeição modifica a ação correspondente, independentemente da ordem.
export function recovery(stats: Stats, plan: Plan, peLimit = peMax, pdLimit = pdMax) {
  const actions = [plan.first, plan.second];
  const meal = actions.includes("alimentar") ? plan.meal : null;
  const base = { pePerTurn: plan.limit, condition: plan.condition, usePd: stats.determination };
  const patch: RestPatch = {};
  if (actions.includes("dormir")) {
    const { pvGain, peGain } = calcOrdemInterludeRecovery({ ...base, action: "dormir" });
    patch.pv = Math.min(stats.pvMax, stats.pv + pvGain + (meal === "nutritivo" ? plan.limit : 0));
    if (!stats.determination) patch.pe = Math.min(peLimit, stats.pe + peGain + (meal === "energetico" ? plan.limit : 0));
  }
  if (actions.includes("relaxar")) {
    const { pdGain, sanGain } = calcOrdemInterludeRecovery({ ...base, action: "relaxar", companions: plan.companions });
    if (stats.determination) patch.pd = Math.min(pdLimit, stats.pd + pdGain);
    else patch.san = Math.min(stats.sanMax, stats.san + sanGain + (meal === "favorito" ? 2 : 0));
  }
  return patch;
}
