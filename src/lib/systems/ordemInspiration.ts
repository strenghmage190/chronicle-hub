import { adjustPool, resolve } from "@/components/devkit/ordemRoll";
import type { Edition } from "./ordemEdition";

export type InspirationPool = {
  count: number;
  bonus: number;
  low: boolean;
  extraD4: boolean;
  peritoDie?: number;
  lucky: boolean;
  attack?: boolean;
  threat?: number;
};
export type InspirationTest = {
  id: string;
  leader: string;
  label: string;
  difficulty: number;
  expires: number;
  pool: InspirationPool;
};
export type InspirationGrant = { id: string; target: string; extra: boolean };
export type InspirationState = {
  lastTest?: string;
  request?: InspirationTest | null;
  grant?: InspirationGrant | null;
};
export const inspirationPath = (edition: Edition) => "ordemDossiers." + edition + ".inspiration";

export function inspirationState(
  data: Record<string, unknown> | undefined,
  edition: Edition,
): InspirationState {
  return (
    (data?.ordemDossiers as Partial<Record<Edition, { inspiration?: InspirationState }>> | undefined)?.[
      edition
    ]?.inspiration ?? {}
  );
}

export function commander(edition: Edition, role: string, trail: string, nex: number) {
  if (
    edition === "vigilia" ||
    trail !== "Comandante de Campo" ||
    nex < 10 ||
    (edition === "arquivo" && role !== "Combatente")
  )
    return;
  return {
    strategist: nex >= 40,
    breach: nex >= (edition === "legado" ? 60 : 65),
    potential: edition === "legado" && nex >= 20,
    range:
      edition === "legado" && nex >= 70
        ? "longo"
        : nex >= (edition === "legado" ? 60 : 65)
          ? "médio"
          : "curto",
  };
}

export function validInspiration(test: InspirationTest, now: number) {
  const { count, bonus, low, extraD4, peritoDie, lucky } = test.pool;
  return (
    test.expires > now &&
    Number.isSafeInteger(count) &&
    count >= 1 &&
    count <= 30 &&
    Number.isSafeInteger(bonus) &&
    Math.abs(bonus) <= 999 &&
    typeof low === "boolean" &&
    typeof extraD4 === "boolean" &&
    (peritoDie === undefined || (!extraD4 && [6, 8, 10, 12].includes(peritoDie))) &&
    typeof lucky === "boolean" &&
    Number.isSafeInteger(test.difficulty) &&
    test.difficulty >= 1 &&
    test.difficulty <= 999
  );
}

export function inspiredRoll(
  edition: Exclude<Edition, "vigilia">,
  test: InspirationTest,
  extra: boolean,
  roll: (faces: number) => number,
) {
  const { count, bonus, low, extraD4, peritoDie, lucky } = test.pool;
  const faces = Array<number>(count + (extra ? 2 : 0)).fill(20);
  let luckyAvailable = lucky;
  const rolled = faces.map(() => {
    const face = roll(20);
    if (face !== 1 || !luckyAvailable) return face;
    luckyAvailable = false;
    return roll(20);
  });
  const extraSides = extraD4 ? 4 : peritoDie;
  const extraValue = extraSides ? roll(extraSides) : 0;
  const pool = {
    edition,
    faces,
    low,
    bonus,
    formula: faces.length + "d20" + (low ? " ↓" : "") + " +" + bonus,
  };
  const result = resolve(adjustPool(pool, extraValue), rolled, test.difficulty);
  return {
    ...result,
    dice: extraSides ? [...rolled, extraValue] : rolled,
    diceSides: extraSides ? [...faces, extraSides] : faces,
    formula: pool.formula + (extraSides ? " + 1d" + extraSides : ""),
    label: test.label,
    difficulty: test.difficulty,
  };
}
