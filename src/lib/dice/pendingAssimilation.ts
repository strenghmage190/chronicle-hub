import { ASSIMILACAO_FACE_TABLES, summarizeKeptDice, type AssimilacaoRollResult } from "./engine";
import {
  getHealthPerLevel,
  type AssimilacaoSheetData,
  type resolveAssimilationTestOutcome,
} from "../systems/assimilacao";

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
  damage?: boolean;
  origin?: "eventoMarcante" | "ocupacao";
  perseverance?: boolean;
  substitute?: boolean;
  penalty?: number;
  critical?: boolean;
  adaptHealth?: boolean;
  edition?: 2;
  testOutcome?: Omit<ReturnType<typeof resolveAssimilationTestOutcome>, "nextData">;
}

export function healthLevel(data?: AssimilacaoSheetData) {
  if (!data) return 6;
  const per = getHealthPerLevel(data.instincts.potencia, data.instincts.resolucao);
  return Math.max(1, 6 - Math.floor(data.healthDamage / per));
}

export function healthPenalty(data?: AssimilacaoSheetData) {
  const lost = 6 - healthLevel(data);
  return lost >= 4 ? 2 : lost >= 2 ? 1 : 0;
}

export function selectionTotals(roll: AssimilationTray, indices: number[]) {
  const kept = summarizeKeptDice(roll.res, indices);
  const penalty = roll.keepAll ? 0 : (roll.penalty ?? 0);
  const required = roll.critical ? 2 : 1;
  const ignored = penalty === 1 && roll.perseverance;
  const adapted = penalty && !ignored && roll.adaptHealth && kept.adaptacao >= required ? required : 0;
  return {
    ...kept,
    adapted,
    adaptacao: kept.adaptacao - adapted,
    sucesso: roll.critical && !adapted ? 0 : Math.max(0, kept.sucesso - (adapted || ignored ? 0 : penalty)),
    pressao: roll.clarity ? 0 : kept.pressao,
    damage: roll.damage ? kept.sucesso + kept.adaptacao + kept.pressao : 0,
  };
}

export function rollCost(
  roll: Pick<
    AssimilationTray,
    "res" | "sheetId" | "keepAll" | "byInstinct" | "origin" | "perseverance" | "substitute" | "penalty"
  >,
) {
  const linked = !!roll.sheetId && !roll.keepAll;
  const effort = Math.max(0, roll.res.keepCount - (roll.byInstinct ? 2 : 1) - Number(!!roll.origin));
  return {
    determination: linked
      ? effort +
        Number(!!roll.perseverance || roll.penalty === 2) +
        (roll.byInstinct && roll.substitute ? 2 : 0)
      : 0,
    assimilation: linked && roll.byInstinct && !roll.substitute ? 1 : 0,
  };
}

export function pendingKey(campaign: string, uid: string, sheet: string | undefined, gm: boolean) {
  return "chronicle:assim-tray:v1:" + JSON.stringify([campaign, uid, sheet, gm]);
}

// Instantâneos anteriores à correção da tabela. Nunca sorteie de novo ao reabrir.
const previousFaces = {
  d6: ["", "C", "C", "C", "B", "A"],
  d10: ["", "", "AA", "AA", "AC", "AC", "AB", "BC", "BC", "C"],
  d12: ["", "", "", "AA", "AA", "ACC", "AC", "AC", "ABC", "BBC", "BC", "BC"],
};

export function readPending(raw: string | null, sheet: string | undefined, gm: boolean) {
  if (!raw) return null;
  try {
    const { roll, kept }: { roll: AssimilationTray; kept: number[] } = JSON.parse(raw);
    if (
      roll.kind !== "assimilacao" ||
      roll.confirmed !== false ||
      roll.sheetId !== sheet ||
      typeof roll.id !== "string" ||
      !/^[\w-]{1,80}$/.test(roll.id) ||
      typeof roll.label !== "string" ||
      typeof roll.owner !== "string" ||
      typeof roll.secret !== "boolean" ||
      (roll.secret && !gm) ||
      typeof roll.keepAll !== "boolean" ||
      (roll.edition !== undefined && roll.edition !== 2) ||
      (roll.origin !== undefined && roll.origin !== "eventoMarcante" && roll.origin !== "ocupacao") ||
      (roll.penalty !== undefined && ![0, 1, 2].includes(roll.penalty)) ||
      (roll.damage && (!roll.keepAll || roll.isAssimilationTest)) ||
      (roll.isAssimilationTest && !roll.keepAll) ||
      (roll.substitute && !roll.byInstinct) ||
      ((roll.origin || roll.perseverance || roll.byInstinct) && (roll.keepAll || !sheet)) ||
      [
        roll.critical,
        roll.adaptHealth,
        roll.damage,
        roll.perseverance,
        roll.substitute,
        roll.byInstinct,
        roll.clarity,
        roll.isAssimilationTest,
      ].some((flag) => flag !== undefined && typeof flag !== "boolean") ||
      roll.logId ||
      roll.testOutcome ||
      (roll.clarity && !roll.isAssimilationTest)
    )
      return null;
    const { dice, keepCount } = roll.res;
    if (
      !Array.isArray(dice) ||
      !dice.length ||
      dice.length > 45 ||
      !Number.isInteger(keepCount) ||
      keepCount < 1 ||
      keepCount > dice.length ||
      (roll.keepAll ? keepCount !== dice.length : keepCount > 4) ||
      !Array.isArray(kept) ||
      (roll.keepAll && kept.length !== dice.length) ||
      new Set(kept).size !== kept.length ||
      kept.length > keepCount ||
      kept.some((i) => !Number.isInteger(i) || i < 0 || i >= dice.length)
    )
      return null;
    for (const die of dice) {
      const face = ASSIMILACAO_FACE_TABLES[die.dieType]?.[die.faceIndex];
      if (!Number.isInteger(die.faceIndex) || !face) return null;
      if (face.sucesso === die.sucesso && face.adaptacao === die.adaptacao && face.pressao === die.pressao)
        continue;
      if (
        roll.edition ||
        ![die.sucesso, die.adaptacao, die.pressao].every((n) => Number.isInteger(n) && n >= 0 && n <= 2) ||
        previousFaces[die.dieType][die.faceIndex] !==
          "A".repeat(die.sucesso) + "B".repeat(die.adaptacao) + "C".repeat(die.pressao)
      )
        return null;
    }
    return { roll, kept };
  } catch {
    return null;
  }
}
