import { rollOrdemCheck, type RngFn } from "@/lib/dice/engine";
import { calcOrdemPdMax, calcParanormalCost, type OrdemSystemData } from "./ordem";
import { rollOrdemDiceFormula, type OrdemRitualVersionView } from "./ordemRitualParser";

// Livro Básico 1.3, PDF p. 98. O Mestre confirma o gatilho da reação.
export function defenseReactions({ skills, defense }: OrdemSystemData) {
  return [
    { label: `Esquiva · DEF ${defense + (skills.Reflexos ?? 0)}`, trained: skills.Reflexos > 0, skill: "Reflexos", when: "Antes do ataque" },
    { label: `Bloqueio · RD ${skills.Fortitude ?? 0}`, trained: skills.Fortitude > 0, skill: "Fortitude", when: "Antes do ataque corpo a corpo" },
    { label: "Contra-ataque", trained: skills.Luta > 0, skill: "Luta", when: "Após erro corpo a corpo" },
  ];
}

export function ritualBudget(o: OrdemSystemData, cost: number | undefined) {
  const pd = !!o.optionalRules?.determinationPoints;
  const available = pd
    ? o.pdCurrent ?? o.pdMax ?? calcOrdemPdMax(o.classe, o.nex, o.attributes.pre, o.survivorStage)
    : o.peCurrent;
  const remaining = cost !== undefined && Number.isInteger(cost) && cost >= 0 ? available - cost : null;
  return { unit: pd ? "PD" : "PE", available, remaining, allowed: remaining !== null && remaining >= 0 };
}

export function resolveRitual(o: OrdemSystemData, version: OrdemRitualVersionView, rng: RngFn = Math.random) {
  const occultAttr = o.attributes.int;
  const occultBonus = o.skills.Ocultismo ?? 0;
  const occultRes = rollOrdemCheck(occultAttr, occultBonus, rng, 20, 0);
  const costInfo = calcParanormalCost(version.costPe);
  const passed = occultRes.total >= costInfo.dt;
  const severeFail = !passed && costInfo.dt - occultRes.total >= costInfo.permanentLossMargin;
  const dmgRes = version.damage ? rollOrdemDiceFormula(version.damage.formula, rng) : null;
  const parts = [
    `Ocultismo: ${occultRes.summary} (DT ${costInfo.dt} · ${passed ? "Passou" : severeFail ? "Falha ≥5" : "Falhou"})`,
  ];
  if (dmgRes && version.damage) {
    parts.push(`${version.damage.kind === "cura" ? "Cura" : "Dano"} ${dmgRes.summary}`);
  }
  return { occultAttr, occultBonus, occultRes, costInfo, passed, severeFail, dmgRes, summary: parts.join(" | ") };
}
