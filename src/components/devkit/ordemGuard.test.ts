import { expect, it } from "vitest";
import { defenses, danger, initialDanger } from "./ordemGuard";
import { initialBag, inventorySummary, spendArmor } from "./ordemInventory";

const value = (key: string) => ({ agi: 2, for: 4, vig: 5, Reflexos: 10, Fortitude: 5 }[key] ?? 0);

it("aplica força, vigor e resistência apenas no Legado", () => {
  expect(defenses("arquivo", value, 0)).toMatchObject({ defense: 12, dodge: 22, movement: 9, limit: 3, rd: 0 });
  expect(defenses("legado", value, -2)).toMatchObject({ defense: 12, movement: 12, limit: 5, rd: 10 });
});

it("preserva morrendo após cura e distingue gasto de PD de perda de SAN", () => {
  const stats = { pv: 7, san: 8, pd: 4, determination: false, danger: initialDanger(false) };
  const hit = danger(stats, { pv: 0, san: 0 });
  expect(hit).toMatchObject({ dying: true, mad: true });
  expect(danger({ ...stats, danger: hit, pv: 0, san: 0 }, { pv: 1, san: 1 })).toMatchObject({ dying: true, mad: false });
  expect(danger({ ...stats, determination: true }, { pd: 0 }).mad).toBe(false);
});

it("desconta armadura da peça usada mesmo ao trocar o equipamento", () => {
  const bag = initialBag("vigilia");
  const spent = spendArmor(bag);
  expect(inventorySummary("vigilia", spent, 0).armor).toBe(1);
  expect(inventorySummary("vigilia", bag, 0).armor).toBe(2);
  expect(inventorySummary("vigilia", spendArmor(spendArmor(spent)), 0).armor).toBe(0);
});
