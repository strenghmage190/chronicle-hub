import { rewards } from "./gammaLevel";
import { vocationEffect, type Gamma, type MentorAid, type Receipt } from "./gamma";

// Playtest Gamma pp. 53, 74, 90, 94–95. Relevância e pistas não são inferidas da DT do teste.
export const helpSteps = (die: number) => (die >= 10 ? 2 : die >= 6 ? 1 : 0);
export const clueMissed = (total: number, next: number | undefined, manual: boolean) =>
  next === undefined ? manual : total < next;

// Uma resposta por Mentor, para que outra ajuda não apague um crédito enquanto ele está offline.
export function reportAid(g: Gamma, aid: MentorAid, success?: boolean, relevant = false): Receipt[] {
  const { id, source } = aid;
  return [
    ...g.mentorReports.filter((r) => r.source !== source),
    {
      id,
      source,
      index: 0,
      status: success === undefined ? "recusada" : "aplicada",
      success: !!success,
      relevant,
    },
  ];
}

export function mentorCredit(
  id: string,
  receipt: Receipt | undefined,
  rank: number,
  pd: number,
  limit: number,
) {
  if (!rank || receipt?.id !== id || receipt.status !== "aplicada" || !receipt.success || !receipt.relevant)
    return;
  return Math.min(limit, pd + rank);
}

// O Gamma não traz o catálogo de poderes gerais (p. 110). São efeitos opcionais definidos pela mesa.
export type GeneralPower = { name: string; kind: string; cost?: number; resource?: string; text?: string };
export const generalPower = (p: GeneralPower) => /^poder geral$/i.test(p.kind);
export const talentOptions = ["d4", "d6", "d8", "d10", "d12", "+1", "+2", "Atributo", "Treino"];
// Só reconhecer descrições completas e inequívocas. Condições exigem configuração da mesa.
export function automaticEffect(power: GeneralPower) {
  const text = power.text?.trim().toLowerCase().replace(/\.$/, "") ?? "";
  const bonus = /^\+?(d4|d6|d8|d10|d12|\+1|\+2)(?: (?:em testes|no teste))?$/.exec(text);
  if (bonus) return bonus[1];
  if (/^\+1 passo no atributo$/.test(text)) return "Atributo";
  if (/^\+1 passo no (treino|treinamento)$/.test(text)) return "Treino";
  return "";
}
export function talentsFor(g: Gamma, level: number, powers: GeneralPower[]) {
  const names = [g.talent1, g.talent2].slice(0, vocationEffect(g, level).slots);
  names.push(...g.levelPowers.slice(0, rewards(level).powers));
  return Array.from(new Set(names)).flatMap((name) => {
    const power = powers.find((p) => p.name === name && generalPower(p));
    if (!power || (power.resource && power.resource !== "PD")) return [];
    const effect = g.talentEffects?.[name] ?? automaticEffect(power);
    return [{ name, effect: talentOptions.includes(effect) ? effect : "", cost: Math.max(0, power.cost ?? 0) }];
  });
}
export function talentBonus(talents: ReturnType<typeof talentsFor>) {
  const result = { dice: [] as number[], mod: 0, cost: 0, steps: 0, training: 0 };
  for (const { effect, cost } of talents) {
    if (!effect) continue;
    result.cost += cost;
    if (effect.startsWith("d")) result.dice.push(Number(effect.slice(1)));
    if (effect.startsWith("+")) result.mod += Number(effect);
    if (effect === "Atributo") result.steps++;
    if (effect === "Treino") result.training++;
  }
  return result;
}
