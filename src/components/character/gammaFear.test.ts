import { it, expect } from "vitest";
import { fearStep, fearPlan, fearState, balancedColumns, criticalEffects } from "./gammaFear";
import { evaluate, prepare } from "./gamma";

it("recebe a partir de d6 e mantém d20 exclusivo de Pavor", () => {
  expect([0, 4, 6, 8, 10, 12, 20].map((n) => fearStep(n, 1))).toEqual([6, 6, 8, 10, 12, 20, 20]);
  expect(fearStep(20, -1)).toBe(12);
  expect(prepare(12, 12, [], 1, 1)).toEqual([12, 12]);
});
it("cobra somente o modo escolhido e converte o dado em bônus", () => {
  expect(fearPlan(0, "embrace")).toEqual({ die: 0, cost: 0, bonus: 0 });
  expect(fearPlan(6, "control")).toEqual({ die: 4, cost: 1, bonus: 0 });
  expect(fearPlan(12, "embrace")).toEqual({ die: 0, cost: 5, bonus: 12 });
  expect(evaluate([3, 1, 8], 0, 0, 7).total).toBe(12);
});
it("distingue empate, anulação parcial, falha total e vitória", () => {
  expect(fearState([6, 5], 3)).toBe("safe");
  expect(fearState([4, 2], 4)).toBe("partial");
  expect(fearState([3, 1], 5)).toBe("all");
  expect(fearState([7, 2, 3, 4], 5, 0)).toBe("all");
  expect(evaluate([3, 1], 5, 2, 1)).toMatchObject({ total: 0, outcome: "Falha crítica" });
  expect(fearState([2, 1], 1)).toBe("won");
  expect(criticalEffects).toHaveLength(8);
});
it("distribui os pontos em linhas equilibradas", () => {
  expect([1, 13, 20, 22, 25, 100].map(balancedColumns)).toEqual([1, 7, 10, 11, 9, 17]);
});
