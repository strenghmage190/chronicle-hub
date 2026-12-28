import { expect, it } from "vitest";
import { catalog, initialBag, inventorySummary } from "./ordemInventory";

it("conta armas guardadas, consumíveis e a mochila sem cobrar espaço por ela", () => {
  const bag = initialBag("arquivo");
  expect(inventorySummary("arquivo", bag, 1)).toMatchObject({ used: 6, limit: 7, hands: 2 });
  bag["Revólver"].equipped = false;
  bag["Mochila militar"].equipped = false;
  expect(inventorySummary("arquivo", bag, 0)).toMatchObject({ used: 6, limit: 2, hands: 1 });
  bag.Cicatrizante.quantity--;
  expect(inventorySummary("arquivo", bag, 2, 1)).toMatchObject({ used: 6, limit: 10 });
});

it("separa equipamentos por edição e não usa carga moderna na Vigília", () => {
  const bag = initialBag("vigilia");
  expect(inventorySummary("vigilia", bag, 0)).toMatchObject({ armor: 2, limit: null });
  bag["Elmo de legionário"].equipped = true;
  expect(inventorySummary("vigilia", bag, 0).armor).toBe(3);
  expect(bag.Balista).toBeUndefined();
  expect(catalog.legado.some(i => i.name === "Pulseira Loki")).toBe(true);
  expect(initialBag("arquivo", true)).toEqual({});
});
