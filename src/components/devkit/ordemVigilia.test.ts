import { expect, it } from "vitest";
import { advance, encounter, toggleUsed } from "./ordemEncounter";
import { creatures, testPair, vigiliaRoll } from "./ordemVigilia";

it("usa os dados da criatura e a RA do próprio teste", () => {
  const [afogado, aughisk, cria] = creatures;
  expect(testPair(afogado.vigilia!, "Luta")).toEqual([8,6]);
  expect(testPair(aughisk.vigilia!, "Luta")).toEqual([10,10]);
  expect(testPair(cria.vigilia!, "Luta")).toEqual([6,6]);
  expect(vigiliaRoll([8,6], 7, 1, () => .5)).toMatchObject({ total: 9, damage: 6, high: 5 });
});
it("soma ambos os dados num crítico e evita dano na falha ou manobra", () => {
  expect(vigiliaRoll([10,10], 7, 4, () => .5)).toMatchObject({ total: 12, damage: 16 });
  expect(vigiliaRoll([10,10], 7, 4, () => 0).damage).toBeNull();
  expect(vigiliaRoll([6,6], 7, null, () => .9).damage).toBeNull();
});
it("permite fase final da missão sem renovar a ação antes da hora", () => {
  const start = toggleUsed({ ...encounter("vigilia"), finalPhase: true, phase: 2 }, "agent-0");
  const last = advance(start,1);
  expect(last).toMatchObject({ phase: 3, round: 1, used: ["agent-0"] });
  expect(advance(advance(last,1),-1)).toEqual(last);
});
