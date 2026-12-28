import { expect, it } from "vitest";
import { recovery, restLimit, vigilRecovery, type Plan } from "./ordemRest";

const stats = { pv: 1, pvMax: 30, pe: 0, pd: 6, san: 1, sanMax: 24, determination: false };
const plan: Plan = { first: "dormir", second: "alimentar", meal: "nutritivo", companions: 0, condition: "confortavel", limit: 7 };

it("soma uma recuperação base ao prato, sem dobrar o conforto", () => {
  expect(recovery(stats, plan)).toEqual({ pv: 22, pe: 14 });
  expect(recovery(stats, { ...plan, meal: "energetico" })).toEqual({ pv: 15, pe: 18 });
  expect(recovery(stats, { ...plan, second: "dormir" })).toEqual({ pv: 15, pe: 14 });
});

it("exige relaxar para o prato favorito e preserva a sanidade máxima reduzida", () => {
  expect(recovery(stats, { ...plan, first: "ler", meal: "favorito" })).toEqual({});
  expect(recovery(stats, { ...plan, first: "relaxar", companions: 2, meal: "favorito" })).toEqual({ san: 19 });
  expect(recovery({ ...stats, sanMax: 9 }, { ...plan, first: "relaxar" })).toEqual({ san: 9 });
});

it("separa dormir de relaxar com determinação e limita recursos", () => {
  const pd = { ...stats, determination: true };
  expect(recovery(pd, plan)).toEqual({ pv: 22 });
  expect(recovery(pd, { ...plan, second: "relaxar" })).toEqual({ pv: 15, pd: 20 });
  expect(vigilRecovery(pd, 35, 70)).toEqual({ pv: 30, pd: 20 });
  expect(vigilRecovery(pd, -1, 0)).toEqual({});
});

it("considera exposição, presença e origem na sugestão do limite", () => {
  expect(restLimit("arquivo", 99, 2, "Investigador")).toBe(20);
  expect(restLimit("legado", 35, 2, "Investigador")).toBe(11);
  expect(restLimit("legado", 35, 2, "Profetizado")).toBe(13);
});
