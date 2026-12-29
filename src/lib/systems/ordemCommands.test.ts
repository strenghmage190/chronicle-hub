import { attackPool, arsenal } from "@/components/devkit/ordemCombat";
import { checkBonus } from "@/components/devkit/ordemBonuses";
import { standardOrder, exposesWeakness, weaknessBonuses } from "./ordemCommands";
import { expect, it } from "vitest";
import { validDamage, validMovementTargets } from "./ordemCommands";
import { commander } from "./ordemInspiration";

it("libera Estrategista em 40% e Brecha nos marcos próprios de cada livro", () => {
  expect(commander("arquivo", "Combatente", "Comandante de Campo", 40)).toMatchObject({
    strategist: true,
    breach: false,
  });
  expect(commander("arquivo", "Combatente", "Comandante de Campo", 60)?.breach).toBe(false);
  expect(commander("arquivo", "Combatente", "Comandante de Campo", 65)?.breach).toBe(true);
  expect(commander("legado", "", "Comandante de Campo", 60)?.breach).toBe(true);
  expect(commander("vigilia", "Combatente", "Comandante de Campo", 99)).toBeUndefined();
});

it("cobra por aliado distinto, exige dano efetivo e expira a brecha", () => {
  expect(validMovementTargets(["bia", "caio"], 2, "ana")).toBe(true);
  for (const targets of [[], ["bia", "bia"], ["ana"], ["bia", "caio", "dani"]])
    expect(validMovementTargets(targets, 2, "ana")).toBe(false);
  const signal = { id: "one", target: "Cultista", defense: 14, damage: 3, expires: 100 };
  expect(validDamage(signal, 50)).toBe(true);
  expect(validDamage({ ...signal, damage: 0 }, 50)).toBe(false);
  expect(validDamage(signal, 100)).toBe(false);
});

it("distingue ação, alcance, custo e terreno dos comandos de cada edição", () => {
  expect(standardOrder("arquivo", "lead", 99)).toBeUndefined();
  expect(standardOrder("arquivo", "official", 95)).toBeUndefined();
  expect(standardOrder("arquivo", "official", 99)).toMatchObject({
    cost: 5,
    reach: "médio",
    full: false,
    terrain: false,
  });
  expect(standardOrder("legado", "lead", 75)).toBeUndefined();
  expect(standardOrder("legado", "lead", 80)).toMatchObject({
    cost: 2,
    reach: "longo",
    full: false,
    terrain: false,
  });
  expect(standardOrder("legado", "official", 99)).toMatchObject({
    cost: 5,
    reach: "longo",
    full: true,
    terrain: true,
  });
  expect(exposesWeakness("arquivo", 99)).toBe(false);
  expect(exposesWeakness("legado", 85)).toBe(false);
  expect(exposesWeakness("legado", 90)).toBe(true);
  expect(weaknessBonuses()).toEqual({ attack: 3 });
});

it("aplica Indicar Fraquezas só ao ataque, com +3 na conversão do Legado", () => {
  const active = [
    { name: "Indicar Fraquezas", duration: "Turno", affinity: "", note: "", bonuses: weaknessBonuses() },
  ];
  const [weapon] = arsenal.legado;
  const before = attackPool("legado", weapon, 2, 5, 0);
  const after = attackPool("legado", weapon, 2, 5, 0, active);
  expect(after.bonus - before.bonus).toBe(3);
  expect(after).toHaveProperty("commanderWeakness", true);
  expect(checkBonus(active, "Pontaria")).toBe(0);
});
