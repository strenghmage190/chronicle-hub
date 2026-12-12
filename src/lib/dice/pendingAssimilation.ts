import { ASSIMILACAO_FACE_TABLES, type AssimilacaoRollResult } from "./engine";
import type { resolveAssimilationTestOutcome } from "../systems/assimilacao";

export interface AssimilationTray {
  kind: "assimilacao";
  id: string;
  label: string;
  res: AssimilacaoRollResult;
  confirmed: boolean;
  logId?: string;
  owner: string;
  secret: boolean;
  sheetId?: string;
  keepAll: boolean;
  byInstinct?: boolean;
  isAssimilationTest?: boolean;
  clarity?: boolean;
  testOutcome?: Omit<ReturnType<typeof resolveAssimilationTestOutcome>, "nextData">;
}

export function rollCost(roll: Pick<AssimilationTray, "res" | "sheetId" | "keepAll" | "byInstinct">) {
  const linked = !!roll.sheetId && !roll.keepAll;
  return {
    determination: linked ? Math.max(0, roll.res.keepCount - (roll.byInstinct ? 2 : 1)) : 0,
    assimilation: linked && roll.byInstinct ? 1 : 0,
  };
}

export function pendingKey(campaign: string, uid: string, sheet: string | undefined, gm: boolean) {
  return "chronicle:assim-tray:v1:" + JSON.stringify([campaign, uid, sheet, gm]);
}

export function readPending(raw: string | null, sheet: string | undefined, gm: boolean) {
  if (!raw) return null;
  try {
    const { roll, kept }: { roll: AssimilationTray; kept: number[] } = JSON.parse(raw);
    if (roll.kind !== "assimilacao" || roll.confirmed !== false || roll.sheetId !== sheet ||
      typeof roll.id !== "string" || !/^[\w-]{1,80}$/.test(roll.id) ||
      typeof roll.label !== "string" || typeof roll.owner !== "string" ||
      typeof roll.secret !== "boolean" || (roll.secret && !gm) || typeof roll.keepAll !== "boolean" ||
      [roll.byInstinct, roll.clarity, roll.isAssimilationTest].some(flag => flag !== undefined && typeof flag !== "boolean") ||
      roll.logId || roll.testOutcome || (roll.clarity && !roll.isAssimilationTest)) return null;
    const { dice, keepCount } = roll.res;
    if (!Array.isArray(dice) || !dice.length || dice.length > 45 || !Number.isInteger(keepCount) ||
      keepCount < 1 || keepCount > dice.length || (roll.keepAll ? keepCount !== dice.length : keepCount > 4) ||
      !Array.isArray(kept) || (roll.keepAll && kept.length !== dice.length) || new Set(kept).size !== kept.length || kept.length > keepCount ||
      kept.some(i => !Number.isInteger(i) || i < 0 || i >= dice.length)) return null;
    for (const die of dice) {
      const face = ASSIMILACAO_FACE_TABLES[die.dieType]?.[die.faceIndex];
      if (!Number.isInteger(die.faceIndex) || !face || face.sucesso !== die.sucesso ||
          face.adaptacao !== die.adaptacao || face.pressao !== die.pressao) return null;
    }
    return { roll, kept };
  } catch {
    return null;
  }
}
