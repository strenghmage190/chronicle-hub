import { applyOrdemResourceDelta, createDefaultOrdemData } from "./ordem";
import { expect, it } from "vitest";
import { classNex, eclecticOptions, effortLimit, permitsEffort, peritoOptions, peritoSkills } from "./ordemEffort";

it("allows one minimum-cost exception and otherwise counts all spending until the turn resets", () => {
  expect(effortLimit(99, "Combatente", "")).toBe(20);
  expect(effortLimit(10, "Especialista", "Universitário")).toBe(3);
  expect(effortLimit(0, "Sobrevivente", "")).toBe(1);
  expect(effortLimit(75, "Combatente", "", 4)).toBe(4);
  expect(permitsEffort(1, 0, 2, 2)).toBe(true);
  expect(permitsEffort(1, 0, 3, 2)).toBe(false);
  expect(permitsEffort(1, 2, 1, 1)).toBe(false);
  expect(permitsEffort(6, 2, 4, 2)).toBe(true);
  expect(permitsEffort(6, 3, 4, 2)).toBe(false);
});

it("keeps Perito selections trained and offers the unlocked dice and training ranks", () => {
  const ficha = { ordemDossiers: { arquivo: { perito: ["Crime", "Crime", "Luta", "Medicina", "Pontaria", "Ciências"] } } };
  expect(peritoSkills(ficha, {Crime: 5, Luta: 10, Medicina: 0, Pontaria: 15, Ciências: 10})).toEqual(["Crime", "Ciências"]);
  expect(peritoOptions(55).map(choice => [choice.cost, choice.sides])).toEqual([[2, 6], [3, 8], [4, 10]]);
  expect(eclecticOptions(40, 5).map(choice => [choice.cost, choice.training])).toEqual([[4, 10]]);
  expect(eclecticOptions(75, 10).map(choice => choice.training)).toEqual([15]);
  expect(classNex(38, 20)).toBe(99);
});

it("o ajuste clássico desconta PD temporários antes de reduzir o saldo básico",()=>{
  const sheet={...createDefaultOrdemData(),pdCurrent:12,pdMax:10,ordemDossiers:{arquivo:{meters:{tempPD:2}}}};
  expect(applyOrdemResourceDelta(sheet,"pd",-1)).toMatchObject({pdCurrent:11,pdMax:10,ordemDossiers:{arquivo:{meters:{tempPD:1}}}});
});
