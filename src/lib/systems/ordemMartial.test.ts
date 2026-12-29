import { expect, it } from "vitest";
import { martialPowers, extraAttackLimit, shoveBonus, shoveDistance, recoverBreath } from "./ordemMartial";

it("separa trilhas, edição e habilidades secundárias realmente adquiridas", () => {
  expect(martialPowers("arquivo", "Guerreiro", 65, [])).toEqual({ extra: false, counter: true, force: true, breath: false });
  expect(martialPowers("arquivo", "Operações Especiais", 40, []).extra).toBe(true);
  expect(martialPowers("legado", "Infiltrador", 85, ["Revidar", "Pegar Fôlego"])).toEqual(
    { extra: false, counter: true, force: false, breath: true },
  );
  expect(martialPowers("vigilia", "Guerreiro", 99, ["Ataque Extra"]).extra).toBe(false);
});

it("escala ataques só no Legado, usa dano efetivo e limita a cura aos PV máximos", () => {
  expect([20, 59, 60, 80, 99].map(n => extraAttackLimit("legado", n))).toEqual([1, 1, 2, 3, 4]);
  expect(extraAttackLimit("arquivo", 99)).toBe(1);
  expect([0, 9, 10, 29, 30].map(shoveBonus)).toEqual([0, 0, 5, 10, 15]);
  expect([0, 1, 5, 14].map(shoveDistance)).toEqual([0, 1.5, 3, 4.5]);
  expect(recoverBreath(3, 10, 25, [2, 9])).toBe(25);
  expect(recoverBreath(2, 4, 25, [2, 3])).toBe(13);
});
