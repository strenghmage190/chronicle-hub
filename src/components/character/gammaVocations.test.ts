import { it, expect } from "vitest";
import { initial } from "./gamma";
import { reportAid, helpSteps, clueMissed, mentorCredit, talentsFor, talentBonus } from "./gammaVocations";

it("separa ajuda comum do sucesso do Mentor e respeita limites de treino", () => {
  expect([0, 4, 6, 8, 10, 12].map(helpSteps)).toEqual([0, 0, 1, 1, 2, 2]);
  const aid = { id: "abc", source: "m", steps: 2, amount: 9 };
  const receipt = {
    id: "abc",
    source: "m",
    index: 0,
    status: "aplicada" as const,
    success: true,
    relevant: true,
  };
  expect(mentorCredit(aid.id, receipt, 3, 19, 20)).toBe(20);
  expect(mentorCredit("other", receipt, 3, 19, 20)).toBeUndefined();
  expect(mentorCredit(aid.id, { ...receipt, relevant: false }, 3, 10, 20)).toBeUndefined();
  expect(mentorCredit(aid.id, { ...receipt, success: false }, 3, 10, 20)).toBeUndefined();
  expect(mentorCredit(aid.id, receipt, 0, 10, 20)).toBeUndefined();
});
it("cobra somente se não houver nova informação em Examinar", () => {
  expect(clueMissed(8, 9, false)).toBe(true);
  expect(clueMissed(9, 9, true)).toBe(false);
  expect(clueMissed(12, 9, false)).toBe(false);
  expect(clueMissed(12, undefined, true)).toBe(true);
});
it("ativa apenas poderes gerais da ficha nos espaços de Talentoso desbloqueados", () => {
  const g = { ...initial, vocation: "Talentoso", talent1: "A", talent2: "B" };
  const powers = ["A", "B"].map((name) => ({ name, kind: "Poder geral", cost: 2 }));
  const list = talentsFor({ ...g, talentEffects: { A: "d6", B: "+1" } }, 6, powers);
  expect(talentBonus(list)).toEqual({ dice: [6], mod: 1, cost: 4, steps: 0, training: 0 });
  expect(talentsFor(g, 5, powers)).toHaveLength(1);
  expect(talentsFor(g, 6, [{ name: "A", kind: "Poder paranormal" }])).toHaveLength(0);
  expect(talentsFor({ ...g, talent2: "A" }, 6, powers)).toHaveLength(1);
  expect(talentsFor({ ...g, vocation: "Mentor" }, 6, powers)).toHaveLength(0);
});

it("mantém respostas de mentores distintos e descarta somente a anterior da mesma pessoa", () => {
  const aid = { id: "1", source: "ana", steps: 1, amount: 0 };
  const a = reportAid(initial, aid, true, true);
  const b = reportAid({ ...initial, mentorReports: a }, { ...aid, id: "2", source: "bia" }, false, true);
  const c = reportAid({ ...initial, mentorReports: b }, { ...aid, id: "3" });
  expect(c.map((r) => r.id)).toEqual(["2", "3"]);
  expect(c[1].status).toBe("recusada");
});
