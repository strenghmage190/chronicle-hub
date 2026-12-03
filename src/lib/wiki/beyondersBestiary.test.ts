import { expect, it } from "vitest";
import { beyondersBestiary, creatureEnemy } from "./beyondersBestiary";
import { enemyRoll } from "./enemies";

it("preserva as ações das criaturas e permite rolar os ataques importados", () => {
  for (const creature of beyondersBestiary) {
    const block = creatureEnemy(creature);
    expect(block.hpMax).toBeGreaterThan(0);
    expect(block.attacks.length + block.disciplinesOrPowers.length).toBe(creature.abilities.length);
    for (const attack of block.attacks) {
      expect(enemyRoll("beyonders", creature.name, attack.name, attack.poolOrFormula)?.beyondersPool).toBeTruthy();
      if (attack.damageFormula) expect(enemyRoll("beyonders", creature.name, attack.name, attack.damageFormula, true)).toBeTruthy();
    }
  }
  const spider = creatureEnemy(beyondersBestiary.find(c => c.id === "black-hunting-spider")!);
  expect(spider).toMatchObject({ hpMax: 25, defense: 6, attacks: [{ poolOrFormula: "5d6+3d10", damageFormula: "1d8" }] });
});
