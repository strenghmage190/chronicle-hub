import { normalizeSkill, pool, resolve, type Edition } from "./ordemRoll";

type Test = {
  actor: string; secret: boolean; attribute: string; skill?: string; dt: number;
  dice: ReturnType<typeof pool>; rolls: number[];
};
export type TableRoll = ReturnType<typeof recordTest>;
export type Audience = "all" | "public" | "secret";

export function recordTest(test: Test) {
  return { ...test, ...resolve(test.dice, test.rolls, test.dt) };
}

export type HistoryRow = Pick<TableRoll, "actor" | "secret" | "skill" | "attribute" | "rolls" | "keptIndex" | "outcome"> & {
  id?: string; total?: number; dt?: number; dice: { formula: string };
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
