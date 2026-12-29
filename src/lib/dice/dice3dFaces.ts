import type { DiceLogEntry } from "@/lib/v5/types";

export interface VisualDieFace {
  id: string;
  value: number;
  sides: number;
  discarded?: boolean;
  tone: "normal" | "hunger" | "crit" | "botch" | "arcane";
}

function asNumberArray(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
}

export function extractVisualDiceFromLog(entry: DiceLogEntry, limit = 16): VisualDieFace[] {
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
    return faces.slice(0, limit);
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
    return faces.slice(0, limit);
  }

  // Narrative dice are stored differently by the sheet and the shared tray.
  for (const pool of [details.dados, details.dice]) {
    if (!Array.isArray(pool)) continue;
    pool.forEach((item, idx) => {
      if (!item || typeof item !== "object") return;
      const die = item as Record<string, unknown>;
      const kind = die.tipo ?? die.dieType;
      const sides = die.sides ?? (kind === "d12" ? 12 : kind === "d6" ? 6 : 10);
      const value = die.valorNumerico ?? die.valor ?? die.value ??
        (entry.system === "assimilacao" && typeof die.faceIndex === "number" ? die.faceIndex + 1 : null);
      if (typeof value !== "number" || !Number.isInteger(value) || typeof sides !== "number" ||
          !Number.isInteger(sides) || sides < 2 || sides > 100 || value < 1 || value > sides) return;
      faces.push({
        id: `b-${idx}`, value, sides,
        discarded: die.kept === false || die.selecionado === false || die.discarded === true,
        tone: sides === 12 ? "arcane" : "normal",
      });
    });
    if (faces.length) return faces.slice(0, limit);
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

  const ordem = entry.system === "ordem_paranormal";
  const pair = ordem && details.edition === "vigilia" && genericRolls.length === 2 && entry.rollType !== "ordem_damage";
  const legacy = pair && typeof details.formula === "string"
    ? /^d(4|6|8|10|12)\s*\+\s*d(4|6|8|10|12)(?:\s*[+−-]\s*\d+)?$/i.exec(details.formula.trim())
    : null;
  const sizes = ordem && Array.isArray(details.diceSides) ? details.diceSides : legacy?.slice(1).map(Number);
  const valid = sizes?.length === genericRolls.length && sizes.every((n, i) =>
    Number.isInteger(n) && n >= 2 && n <= 100 && genericRolls[i] >= 1 && genericRolls[i] <= n);
  const fear = ordem && valid && details.edition === "vigilia" && genericRolls.length === 3 &&
    details.fear && typeof details.fear === "object" ? (details.fear as {mode?: string}).mode : undefined;
  const threshold = fear === "normal" || fear === "control" ? genericRolls[2] : 0;
  const used = threshold ? genericRolls.slice(0, 2).filter(n => n >= threshold) : genericRolls;
  genericRolls.forEach((value, idx) => {
    const size = valid ? sizes[idx] : sides;
    const dread = threshold > 0 && idx === 2;
    faces.push({
      id: `g-${idx}`,
      value,
      sides: size,
      ...(threshold && !dread && value < threshold ? { discarded: true } : {}),
      tone: dread ? "arcane" : (pair || fear) && valid
        ? value >= 6 && used.filter(n => n === value).length >= 2 ? "crit" : used.every(n => n === 1) ? "botch" : "normal"
        : value === size ? "crit" : value === 1 ? "botch" : "normal",
    });
  });

  return faces.slice(0, limit);
}
