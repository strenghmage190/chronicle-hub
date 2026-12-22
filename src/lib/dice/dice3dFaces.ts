import type { DiceLogEntry } from "@/lib/v5/types";

export interface VisualDieFace {
  id: string;
  value: number;
  sides: number;
  tone: "normal" | "hunger" | "crit" | "botch" | "arcane";
}

function asNumberArray(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
}

export function extractVisualDiceFromLog(entry: DiceLogEntry): VisualDieFace[] {
  const details = entry.details ?? {};
  const faces: VisualDieFace[] = [];

  // 1. Vampiro V5: normalDice + hungerDice (d10)
  const normalDice = asNumberArray(details.normalDice);
  const hungerDice = asNumberArray(details.hungerDice);
  if (normalDice.length > 0 || hungerDice.length > 0) {
    normalDice.forEach((value, idx) => {
      faces.push({
        id: `v5-n-${idx}`,
        value,
        sides: 10,
        tone: value === 10 ? "crit" : "normal",
      });
    });
    hungerDice.forEach((value, idx) => {
      faces.push({
        id: `v5-h-${idx}`,
        value,
        sides: 10,
        tone: value === 1 ? "botch" : "hunger",
      });
    });
    return faces.slice(0, 16);
  }

  // 2. Beyonders / Assimilação: d6 / d10 / d12 arrays ou dados[]
  const d6 = asNumberArray(details.d6);
  const d10 = asNumberArray(details.d10);
  const d12 = asNumberArray(details.d12);
  if (d6.length > 0 || d10.length > 0 || d12.length > 0) {
    d6.forEach((value, idx) =>
      faces.push({ id: `d6-${idx}`, value, sides: 6, tone: value === 6 ? "crit" : "normal" })
    );
    d10.forEach((value, idx) =>
      faces.push({ id: `d10-${idx}`, value, sides: 10, tone: value >= 9 ? "crit" : "normal" })
    );
    d12.forEach((value, idx) =>
      faces.push({ id: `d12-${idx}`, value, sides: 12, tone: "arcane" })
    );
    return faces.slice(0, 16);
  }

  if (Array.isArray(details.dados)) {
    details.dados.forEach((item, idx) => {
      if (!item || typeof item !== "object") return;
      const obj = item as Record<string, unknown>;
      const rawVal = typeof obj.valor === "number" ? obj.valor : typeof obj.value === "number" ? obj.value : null;
      if (rawVal === null || !Number.isFinite(rawVal)) return;
      const tipo = typeof obj.tipo === "string" ? obj.tipo : "d10";
      const sides = tipo === "d12" ? 12 : tipo === "d6" ? 6 : 10;
      faces.push({
        id: `b-${idx}`,
        value: rawVal,
        sides,
        tone: sides === 12 ? "arcane" : "normal",
      });
    });
    if (faces.length > 0) return faces.slice(0, 16);
  }

  // 3. Genérico / Ordem / V20 / Etmos: dice | rolls
  const sides =
    typeof details.sides === "number" && Number.isFinite(details.sides)
      ? Math.max(2, Math.min(100, Math.trunc(details.sides)))
      : entry.system === "ordem_paranormal"
        ? 20
        : entry.system === "etmos"
          ? 6
          : 10;

  const genericRolls = asNumberArray(details.dice).length > 0
    ? asNumberArray(details.dice)
    : asNumberArray(details.rolls);

  genericRolls.forEach((value, idx) => {
    faces.push({
      id: `g-${idx}`,
      value,
      sides,
      tone: value === sides ? "crit" : value === 1 ? "botch" : "normal",
    });
  });

  return faces.slice(0, 16);
}
