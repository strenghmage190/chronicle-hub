import { validateDiceFormula } from "../dice/formula";

export type RitualEffect = {
  formula: string;
  resource?: "PV" | "SAN" | "PE" | "PD";
  damageType?: string;
  half?: boolean;
  drainRatio?: number;
};

export function ritualEffectFromField(field: string, healing: boolean): RitualEffect | undefined {
  const match = /^(\d*d\d+(?:\s*(?:\+\s*\d*d\d+|[+-]\s*\d+))*)(?:\s+(?:·\s*|de\s+)?([\p{L} ]+))?$/iu.exec(field.trim().replaceAll("−", "-"));
  if (!match) return;
  const suffix = match[2]?.trim();
  if (!healing) return { formula: match[1], damageType: suffix };
  const resource = suffix?.toUpperCase().match(/^(PV|SAN|PE|PD)\b/)?.[1] as RitualEffect["resource"];
  return { formula: match[1], resource: resource ?? "PV" };
}

export function parseEffectFormula(formula: string) {
  if (formula.length > 100) return;
  const { valid, normalized } = validateDiceFormula(formula);
  if (!valid || !/^\d+d\d+(?: (?:\+ \d+d\d+|[+-] \d+))*$/.test(normalized)) return;
  const faces: number[] = [];
  let bonus = 0;
  for (const term of normalized.replaceAll(" ", "").match(/[+-]?\d+(?:d\d+)?/g) ?? []) {
    const [count, sides] = term.split("d").map(Number);
    if (!sides) bonus += count;
    else if (count + faces.length > 50) return;
    else faces.push(...Array<number>(count).fill(sides));
  }
  return { faces, bonus, normalized };
}

export function rollRitualEffect(spec: RitualEffect, roll: (sides: number) => number) {
  const parsed = parseEffectFormula(spec.formula);
  if (!parsed) return;
  const { faces, bonus, normalized } = parsed;
  const rolls = faces.map(roll);
  const total = Math.max(0, rolls.reduce((sum, n) => sum + n, bonus));
  const half = spec.half ? Math.floor(total / 2) : undefined;
  const drain = spec.drainRatio ? Math.floor(total * spec.drainRatio) : undefined;
  const label = spec.resource ? "Cura " + spec.resource : ["Dano", spec.damageType].filter(Boolean).join(" · ");
  const text = label + " " + normalized + " [" + rolls.join(", ") + "] = " + total +
    (half != null ? " · Metade " + half : "") + (drain != null ? " · Cura potencial " + drain : "");
  return { spec, label, resource: spec.resource, faces, rolls, bonus, total, half, drain, text };
}
