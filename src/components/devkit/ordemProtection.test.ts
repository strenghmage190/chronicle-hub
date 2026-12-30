import { expect, it } from "vitest";
import { initialBag, inventorySummary } from "./ordemInventory";
import { protections, studyCatalog, toggleProtection, wornProtection, resistance, protectionBonus } from "./ordemProtection";

const [light, heavy, shield] = protections;
const sample = initialBag("arquivo");
const worn = toggleProtection(sample, heavy);

it("troca só a proteção vestida e mantém o escudo, a mochila e o ajuste", () => {
  const free = { ...worn, Revólver: { quantity: 1, equipped: false } };
  const both = toggleProtection(free, shield);
  expect(inventorySummary("arquivo", both, 2, 0, studyCatalog)).toMatchObject({ used: 13, hands: 2, limit: 12 });
  expect(protectionBonus(wornProtection(both), [], -1, true)).toMatchObject({ total: 6, overload: -5 });
  const changed = toggleProtection(both, light);
  expect(changed[heavy.name]).toMatchObject({ quantity: 1, equipped: false });
  expect(changed["Mochila militar"].equipped).toBe(true);
  expect(protectionBonus(wornProtection(changed), [], 0, false).total).toBe(7);
  expect(wornProtection(toggleProtection(changed, light))).toEqual([shield]);
  expect(wornProtection(sample)).toEqual([]);
  expect(wornProtection({ [heavy.name]: { equipped: true, quantity: 0 } })).toEqual([]);
});

it("compara Armadura de Sangue à proteção, sem perder o escudo ou o ajuste", () => {
  const ritual = { name: "Armadura de Sangue", note: "", affinity: "", duration: "Cena", ritual: true, bonuses: { armor: 10 } };
  expect(protectionBonus([light, shield], [ritual], 1, false).total).toBe(13);
  expect(protectionBonus([heavy], [ritual], -1, false).total).toBe(9);
});

it("limita a RD da pesada aos quatro danos indicados e separa resistências por origem", () => {
  const manual = { Físico: 1, Corte: 3, Mental: 4, Paranormal: 2, Sangue: 4 };
  const rd = (type: string) => resistance(type, wornProtection(worn), [], manual).total;
  expect(["Balístico", "Corte", "Impacto", "Perfuração"].map(rd)).toEqual([3, 6, 3, 3]);
  expect(["Físico", "Mental", "Energia", "Sangue", "Medo", "Outro"].map(rd)).toEqual([1, 4, 2, 6, 2, 0]);
  expect(resistance("Corte", [light], [], {}).total).toBe(0);
});
