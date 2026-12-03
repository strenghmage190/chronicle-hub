import catalog from "./beyondersBestiary.json";
import { enemyPreset } from "./enemies";

export const beyondersBestiary = catalog;
export function creatureEnemy(creature: typeof catalog[number]) {
  const tier = /lendário|épico|extremo|fim|muito alto/i.test(creature.threat) ? "boss"
    : /alto/i.test(creature.threat) ? "elite" : /^baixo$/i.test(creature.threat) ? "minion" : "standard";
  const block = enemyPreset("beyonders", tier, "Criatura");
  block.hpMax = block.hpCurrent = Math.max(1, creature.vitality ?? block.hpMax);
  block.defense = creature.defense ?? block.defense;
  block.armor = creature.absorption == null ? "" : "Absorção " + creature.absorption;
  const attributes = Object.entries(creature.attributes);
  block.attributes = attributes.map(([name, value]) => name + " " + value).join(" · ");
  block.tactics = creature.tactics;
  const defaultPool = block.attacks[0].poolOrFormula;
  block.disciplinesOrPowers = creature.abilities.filter(a => !a.attack).map(a => [a.name, a.notes, a.damage].filter(Boolean).join(" · "));
  block.attacks = creature.abilities.filter(a => a.attack).map((a, i) => {
    const count = Number(a.attack.match(/(\d+)\s*dados/i)?.[1]);
    const attribute = attributes.find(([name]) => a.attack.toLowerCase().includes(name.toLowerCase()))?.[1];
    const d6 = Math.min(count, attribute ?? count);
    const formula = count ? [d6 && d6 + "d6", count > d6 && (count - d6) + "d10"].filter(Boolean).join("+") : defaultPool;
    return { id: "action-" + i, name: a.name, poolOrFormula: formula,
      damageFormula: a.damage.match(/^\s*(\d*d\d+(?:\s*[+-]\s*\d+(?!\d*d))?)/i)?.[1]?.replace(/\s/g, "") ?? "",
      notes: [a.attack, a.damage, a.notes].filter(Boolean).join(" · ") };
  });
  return block;
}
