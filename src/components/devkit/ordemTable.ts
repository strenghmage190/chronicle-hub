import { normalizeSkill, pool, resolve, type Edition } from "./ordemRoll";

type Test = {
  element?: string; actor: string; secret: boolean; attribute: string; skill?: string; dt: number;
  dice: ReturnType<typeof pool>; rolls: number[];
};
export type TableRoll = ReturnType<typeof recordTest>;
export type Audience = "all" | "public" | "secret";

export function recordTest(test: Test) {
  return { ...test, ...resolve(test.dice, test.rolls, test.dt) };
}

export type HistoryRow = Pick<TableRoll, "actor" | "secret" | "skill" | "attribute" | "rolls" | "keptIndex" | "outcome"> & {
  element?: string; id?: string; total?: number; dt?: number; dice: { formula: string; faces?: number[]; edition?: Edition };
};

export function tableHistory<T extends HistoryRow>(rows: T[], audience: Audience, query: string) {
  const q = normalizeSkill(query);
  return rows.filter(r => (audience === "all" || r.secret === (audience === "secret")) &&
    normalizeSkill([r.actor, r.attribute, r.skill].join(" ")).includes(q));
}

export function sampleHistory(edition: Edition) {
  const beta = edition === "vigilia";
  return [
    recordTest({ actor: "Helena Prado", secret: false, attribute: beta ? "Mente" : "Intelecto",
      skill: beta ? "Inspecionar" : "Investigação", dice: pool(edition, beta ? 10 : 3, 10),
      rolls: beta ? [6, 5] : [4, 17, 9], dt: beta ? 7 : 20 }),
    recordTest({ actor: "Rui Alves", secret: false, attribute: beta ? "Físico" : "Vigor",
      skill: beta ? "Vigor" : "Fortitude", dice: pool(edition, beta ? 10 : 3, beta ? 8 : 5),
      rolls: beta ? [8, 6] : [9, 5, 3], dt: beta ? 9 : 15 }),
    recordTest({ actor: "Lia Costa", secret: false, attribute: beta ? "Mente" : "Intelecto",
      skill: beta ? "Bruxaria" : "Ocultismo", dice: pool(edition, beta ? 8 : 2, 10),
      rolls: beta ? [5, 7] : [2, 1], dt: beta ? 8 : 15 }),
  ];
}

export function replayRoll(row: HistoryRow): import("./OrdemRecordedRoll").RecordedRoll | undefined {
  const { dice: { faces, edition }, rolls, keptIndex, total, outcome } = row;
  if (edition !== "arquivo" || total == null || !Number.isSafeInteger(total) || !faces?.length ||
    faces.length > 20 || faces.length !== rolls.length || faces.some((n,i) =>
      ![4,6,8,10,12,20].includes(n) || !Number.isInteger(rolls[i]) || rolls[i] < 1 || rolls[i] > n)) return;
  if (keptIndex !== null && (!Number.isInteger(keptIndex) || keptIndex < 0 || keptIndex >= rolls.length)) return;
  const bonus = total - (keptIndex === null ? rolls.reduce((sum,n) => sum + n, 0) : rolls[keptIndex]);
  return { faces, rolls, keptIndex, total, outcome, bonus, sources: bonus ? [["Modificador", bonus]] : [] };
}
