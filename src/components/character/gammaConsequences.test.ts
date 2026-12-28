import { expect, it } from "vitest";
import { sampleMeters } from "../devkit/OrdemMeters";
import { finish, initial, type Attempt } from "./gamma";
import { resolveCondition } from "./gammaConsequences";

const sheet = {
  ...sampleMeters("vigilia", false, false),
  effects: [],
  injuries: 1,
  traumas: 0,
  level: 3,
  pv: 0,
  pd: 24,
};
const attempt: Attempt = {
  id: "a",
  condition: "injuries",
  attr: "fis",
  name: "Lesão",
  dt: 10,
  faces: [8, 6],
  raw: [5, 6],
  rolls: [5, 6],
  fear: 0,
  modifier: 0,
  attack: false,
  damage: 0,
  rerolled: false,
  cost: 0,
};
it("usa o crítico ajustado e recupera um PV uma vez", () => {
  const { fields } = resolveCondition(finish(attempt, [6, 6], -1, false), sheet, initial, 30);
  expect(fields).toMatchObject({ "meters.pv": 1, "meters.injuries": 2 });
  expect(fields).not.toHaveProperty("meters.pd");
});
it("Pavor pode anular o teste e provocar falha crítica", () => {
  const r = finish({ ...attempt, fear: 7 }, [5, 6], -1, false);
  expect(resolveCondition(r, sheet, initial, 30).summary).toBe("Morte súbita");
});
it("aplica patamar apenas ao d20 e registra o dado de Pavor de Pânico", () => {
  const r = finish({ ...attempt, condition: "traumas", dt: 7 }, [2, 3], -1, false);
  const { fields, patch, summary } = resolveCondition(r, sheet, initial, 30, () => 14);
  expect(fields["meters.traumas"]).toBe(1);
  expect(patch.fear).toBe(6);
  expect(summary).toContain("14) + 1");
});
