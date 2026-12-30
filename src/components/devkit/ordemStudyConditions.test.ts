import { expect, it } from "vitest";
import { addCondition, conditions, conditionState, tickConditions, vitalConditions } from "./ordemStudyConditions";
import { nextScene, type Effect } from "./ordemEffects";
import { skillDice } from "./ordemBonuses";
import { initialDanger } from "./ordemGuard";

const apply = (...names: string[]) => names.reduce<Effect[]>((list, name) => addCondition(list, name, "Cena"), []);

it("cobre o apêndice 1.3, inclui os quatro estados da ficha e usa a DT da edição", () => {
  expect(new Set(conditions.map(c => c.name)).size).toBe(38);
  expect(apply("Sangrando")[0].note).toContain("DT 20");
  expect(vitalConditions({ pv: 0, pvMax: 12, san: 0, sanMax: 12, determination: false, danger: initialDanger(true) })
    .map(e => e.name).sort()).toEqual(["Enlouquecendo", "Machucado", "Morrendo", "Perturbado"]);
});

it("agrava sem duplicar, remove só o que termina e conserva lesões", () => {
  const effects = apply("Fraco", "Fraco", "Debilitado", "Abalado", "Abalado");
  expect(effects.map(e => e.name)).toEqual(["Inconsciente", "Apavorado"]);
  const fixed = addCondition([], "Surdo", "Manual");
  const round = addCondition(fixed, "Lento", 2);
  expect(tickConditions(round)[1].rounds).toBe(1);
  expect(tickConditions(tickConditions(round))).toEqual(fixed);
  expect(nextScene(round)).toEqual(fixed);
});

it("resolve condições encadeadas, usa a maior penalidade e distingue ataque e perícia", () => {
  const state = conditionState(apply("Exausto", "Agarrado", "Fraco"));
  expect(state.defense).toBe(-5);
  expect(state.movement(9)).toBe(0);
  expect(conditionState(apply("Enredado")).movement(9)).toBe(4.5);
  expect(conditionState(apply("Paralisado")).defense).toBe(-10);
  expect(skillDice([state.penalty], 3, "agi")).toBe(1);
  expect(skillDice([state.penalty], 3, "int")).toBe(3);
  expect(skillDice([state.penalty], 3, "int", true, "Luta", true)).toBe(2);
  expect(skillDice([conditionState(apply("Surdo")).penalty], 3, "agi", true, "Iniciativa")).toBe(1);
});
