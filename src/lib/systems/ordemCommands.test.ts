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
