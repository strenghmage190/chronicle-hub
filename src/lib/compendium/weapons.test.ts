import { describe, expect, it } from "vitest";
import { cloneItemAsHomebrew, CompendiumItemSchema } from "./schema";
import { createWeapon, resolveWeaponDamage, weaponModels } from "./weapons";

describe("armas da campanha", () => {
  it.each([
    "vtm_v5",
    "vtm_v20",
    "assimilacao",
    "ordem_paranormal",
    "generic",
  ] as const)(
    "preserva o perfil de todos os modelos em %s ao salvar e duplicar",
    (system) => {
      for (const model of weaponModels) {
        const weapon = createWeapon(system, model);
        const clone = cloneItemAsHomebrew(CompendiumItemSchema.parse(weapon));
        expect(clone.arma).toEqual(weapon.arma);
        expect(clone.rolagem.pericia).toBeTruthy();
      }
    },
  );
  it("soma a margem em V5 e usa o dano configurado em Assimilação", () => {
    expect(
      resolveWeaponDamage(createWeapon("vtm_v5"), 3, 2, true).summary,
    ).toBe("4 (3 de margem + 1 da arma)");
    expect(
      resolveWeaponDamage(createWeapon("assimilacao"), 3, 2, true).summary,
    ).toBe("1");
  });
  it("conta sucessos líquidos de dano de V20 antes da absorção", () => {
    const rolls = [0.9, 0, 0.6, 0.3];
    expect(
      resolveWeaponDamage(
        createWeapon("vtm_v20"),
        1,
        2,
        true,
        () => rolls.shift()!,
      ).summary,
    ).toContain("1 sucesso(s) em 4d10 [10, 1, 7, 4]");
    expect(
      resolveWeaponDamage(
        createWeapon("vtm_v20", "Pistola"),
        1,
        8,
        false,
        () => 0,
      ).summary,
    ).toContain("0 sucesso(s) em 5d10");
  });
  it("multiplica só os dados no crítico de Ordem", () => {
    const item = createWeapon("ordem_paranormal");
    item.arma!.formula = "1d6+3";
    expect(resolveWeaponDamage(item, 0, 0, true, () => 0).summary).toContain(
      "= 5",
    );
  });
});
