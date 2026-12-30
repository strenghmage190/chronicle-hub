import { it, expect } from "vitest";
import { existsSync } from "node:fs";
import { inventorySummary, initialBag, type Bag } from "./ordemInventory";
import { attackPool, damage, modifiedWeapon } from "./ordemCombat";
import { checkBonus } from "./ordemBonuses";
import { protections, toggleProtection, wornProtection } from "./ordemProtection";
import { bookItems } from "./ordemStudyCatalog";
import { equipmentChecks, improvedCatalog, improvementOptions } from "./ordemStudyGear";

const sample = initialBag("arquivo");
const slot = (mods: string[]) => ({ quantity: 1, equipped: true, mods });
const load = (bag: Bag) => inventorySummary("arquivo", bag, 2, 0, improvedCatalog(bookItems, bag));

it("oferece o livro sem repetir os itens iniciais, com os SVGs e duas mãos quando aplicável", () => {
  expect(bookItems.filter(i => i.weapon)).toHaveLength(34);
  expect(new Set(bookItems.map(i => i.name.toLowerCase())).size).toBe(bookItems.length);
  expect(bookItems.filter(i => i.icon && !existsSync("public/images/ordem/icons/" + i.icon + ".svg")).map(i => i.name)).toEqual([]);
  expect(load({ Katana: slot([]) })).toMatchObject({ used: 2, hands: 2 });
  expect(load(sample)).toMatchObject({ used: 6, limit: 12 });
});

it("preserva zero, personaliza os espaços e só concede capacidade quando vestida", () => {
  const pack = { ...slot([]), capacity: 0, spaces: 1 };
  expect(load({ "Mochila militar": pack })).toMatchObject({ used: 1, limit: 10 });
  expect(load({ "Mochila militar": { ...pack, capacity: 8, spaces: 0 } })).toMatchObject({ used: 0, limit: 18 });
  expect(load({ "Mochila militar": { ...pack, equipped: false, capacity: 8 } }).limit).toBe(10);
});

it("propaga modificações de ataque, dano, crítico e categoria por arma", () => {
  const bag = { Revólver: slot(["Alongada", "Calibre Grosso", "Mira Laser"]), Machete: slot(["Cruel", "Discreta"]) };
  const items = improvedCatalog(bookItems, bag);
  const checks = equipmentChecks(items, bag, false);
  const gun = items.find(i => i.name === "Revólver")!;
  const blade = items.find(i => i.name === "Machete")!;
  expect(gun.category).toBe("IV");
  expect(modifiedWeapon(gun.weapon!, checks)).toMatchObject({ threat: 17, count: 3 });
  expect(attackPool("arquivo", gun.weapon!, 2, 5, 0, checks).bonus).toBe(7);
  expect(attackPool("arquivo", blade.weapon!, 2, 5, 0, checks).bonus).toBe(5);
  expect(damage(blade.weapon!, 2, true, [], checks).fixed).toBe(4);
  expect(blade.spaces).toBe(0);
  expect(improvementOptions(blade)).not.toContain("Mira Laser");
});

it("mantém as melhorias ao guardar e vestir, com RD e defesa da proteção correta", () => {
  const bag = { "Proteção pesada": slot(["Blindada", "Reforçada"]) };
  expect(load(bag).used).toBe(7);
  expect(wornProtection(bag)[0]).toMatchObject({ defense: 12, rd: 5 });
  const stored = toggleProtection(bag, protections[1]);
  expect(wornProtection(stored)).toEqual([]);
  expect(wornProtection(toggleProtection(stored, protections[1]))[0].rd).toBe(5);
  expect(improvementOptions(protections[0])).not.toContain("Blindada");
});

it("aplica só o maior bônus de acessório e discrimina a origem", () => {
  const bag = { Vestimenta: { ...slot(["Aprimorado"]), skill: "Investigação" }, Utensílio: { ...slot([]), skill: "Investigação" } };
  const sources: [string,number][] = [];
  expect(checkBonus(equipmentChecks(bookItems, bag, false), "Investigação", undefined, false, sources)).toBe(5);
  expect(sources).toEqual([["Vestimenta", 5]]);
});

it("separa balas por tipo, remove efeito ao guardar e deixa o dado extra fora do crítico", () => {
  const bag = { Revólver: slot([]), "Balas Curtas": slot(["Dum dum", "Explosiva"]) };
  const gun = bookItems.find(item => item.name === "Revólver")!.weapon!;
  const checks = equipmentChecks(bookItems, bag, false);
  expect(damage(modifiedWeapon(gun, checks), 0, true, [], checks).formula).toBe("8d6 + 2d6");
  bag["Balas Curtas"].equipped = false;
  expect(equipmentChecks(bookItems, bag, false)).toEqual([]);
});

it("permite equipar o kit com função adicional, sem conceder bônus apenas por carregar", () => {
  const bag = { "Kit de Medicina": { ...slot(["Função Adicional"]), secondSkill: "Ciências" } };
  const items = improvedCatalog(bookItems, bag);
  expect(items.find(i => i.name === "Kit de Medicina")?.action).toBe("Equipar");
  expect(checkBonus(equipmentChecks(items, bag, false), "Ciências")).toBe(2);
  bag["Kit de Medicina"].equipped = false;
  expect(checkBonus(equipmentChecks(items, bag, false), "Ciências")).toBe(0);
});
