import { skillDice, bonus, bonusDamage, checkBonus } from "./ordemBonuses";
import type { Bag } from "./ordemInventory";
import type { ActivePower } from "./ordemPowers";
import { pool, resolve, type Edition } from "./ordemRoll";

export type Weapon = {
  name: string;
  icon: string;
  skill: "Luta" | "Pontaria";
  detail: string;
  capacity?: number;
  key?: string;
  addStrength?: boolean;
} & (
  | { count: number; sides: number; threat: number; multiplier: number }
  | { highBonus: number; accuracy: number }
);

export const arsenal: Record<Edition, Weapon[]> = {
  arquivo: [
    { name: "Revólver", icon: "Revolver", skill: "Pontaria", detail: "Balístico · Curto", capacity: 6,
      count: 2, sides: 6, threat: 19, multiplier: 3 },
    { name: "Machete", icon: "Machete", skill: "Luta", detail: "Corte · Uma mão",
      count: 1, sides: 6, threat: 19, multiplier: 2 },
  ],
  vigilia: [
    { name: "Gládio", icon: "Espada", skill: "Luta", detail: "Marcial · +1 no ataque", highBonus: 4, accuracy: 1 },
    { name: "Balista", icon: "Balestra", skill: "Pontaria", detail: "Cerco · Ignora 5 de RD", capacity: 1,
      highBonus: 10, accuracy: 0 },
  ],
  legado: [
    { name: "Pistola", icon: "Pistola", skill: "Pontaria", detail: "Balístico · Curto", capacity: 12,
      count: 1, sides: 12, threat: 18, multiplier: 2 },
    { name: "Machado", icon: "Machado", skill: "Luta", detail: "Corte · Uma mão",
      count: 1, sides: 8, threat: 20, multiplier: 3 },
  ],
};

export function remainingAmmo(weapon: Weapon, ammo: Record<string, number>) {
  return ammo[weapon.key ?? weapon.name] ?? ammo[weapon.name] ?? weapon.capacity;
}

export function ammoChanges(available: Weapon[], weapon: Weapon, ammo: Record<string, number>, count: number) {
  const changes = { [weapon.key ?? weapon.name]: count };
  // Antes de alterar o contador antigo por nome, preserve o saldo das cópias sem chave gravada.
  if (!weapon.key) for (const other of available) {
    if (other.key && other.name === weapon.name && other.capacity && ammo[other.key] === undefined) {
      changes[other.key] = ammo[weapon.name] ?? other.capacity;
    }
  }
  return changes;
}

export function modifiedWeapon(weapon: Weapon, active: ActivePower[]): Weapon {
  if (!("threat" in weapon)) return weapon;
  const key = weapon.key ?? weapon.name;
  return { ...weapon, threat: Math.max(2, weapon.threat - bonus(active, weapon.skill === "Luta" ? ["threat", "meleeThreat"] : ["threat"], key)),
    multiplier: weapon.multiplier + bonus(active, ["multiplier"], key) };
}

export function attackPool(edition: Edition, weapon: Weapon, attr: number, skill: number, trade: number, active: ActivePower[] = [], skillName: string = weapon.skill) {
  if ("highBonus" in weapon) {
    const pair = pool(edition, attr, skill);
    return { ...pair, bonus: weapon.accuracy, formula: pair.formula + (weapon.accuracy ? " +1" : "") };
  }
  return pool(edition, skillDice(active, attr), skill + checkBonus(active, skillName, weapon) + (edition === "legado" ? 20 - weapon.threat : 0), trade);
}

export function hit(dice: ReturnType<typeof pool>, weapon: Weapon, rolls: number[], defense: number) {
  const check = resolve(dice, rolls, defense);
  const success = check.outcome.startsWith("Sucesso");
  const critical = success && ("threat" in weapon && dice.edition === "arquivo"
    ? rolls[check.keptIndex!] >= weapon.threat : check.outcome === "Sucesso crítico");
  return { ...check, success, critical };
}

export function damage(weapon: Weapon, strength: number, critical: boolean, rolls: number[] = [], active: ActivePower[] = []) {
  if ("highBonus" in weapon) {
    const used = critical ? rolls : [Math.max(...rolls)];
    const source = rolls.length ? used.join(" + ") : "RA";
    return { formula: `${source} + ${weapon.highBonus}`, faces: [] as number[],
      fixed: weapon.highBonus + (rolls.length ? used.reduce((a, b) => a + b, 0) : 0) };
  }
  const count = weapon.count * (critical ? weapon.multiplier : 1);
  const fixed = (weapon.addStrength ?? (weapon.skill === "Luta")) ? strength : 0;
  const extra = bonusDamage(active, weapon);
  const terms = [count + "d" + weapon.sides, ...(fixed ? [fixed] : []), ...extra.terms];
  return { formula: terms.join(" + ").replaceAll("+ -", "− "),
    faces: [...Array<number>(count).fill(weapon.sides), ...extra.faces], fixed: fixed + extra.fixed };
}

export function attackRecord(pool: ReturnType<typeof attackPool>, weapon: Weapon, dice: number[], difficulty: number) {
  const result = hit(pool, weapon, dice, difficulty);
  return {
    kind: "attack" as const, label: "Ataque · " + weapon.name, formula: pool.formula,
    dice, diceSides: pool.faces, total: result.total, difficulty,
    outcome: result.critical ? "Acerto crítico" : result.success ? "Acerto" : result.outcome,
  };
}

export function damageRecord(weapon: Weapon, harm: ReturnType<typeof damage>, wounds: number[], attack: number[], attackSides?: number[]) {
  return {
    kind: "damage" as const, label: "Dano · " + weapon.name, formula: harm.formula,
    diceSides: harm.faces.length ? harm.faces : attackSides,
    dice: harm.faces.length ? wounds : attack, total: wounds.reduce((sum, die) => sum + die, harm.fixed),
    outcome: "Dano",
  };
}
export type CombatRecord = ReturnType<typeof attackRecord | typeof damageRecord>;

// Livro Básico 1.3, tabela 1.3. A divisão é escolhida antes de rolar.
export function specialAttacks(active: ActivePower[], melee: boolean) {
  const steps = bonus(active, ["specialAttack"]);
  const unit = melee && bonus(active, ["doubleSpecial"]) ? 10 : 5;
  return Array.from({ length: steps }, (_, i) =>
    Array.from({ length: i + 2 }, (_, n) => ({
      cost: i + 2, attack: unit * (i + 1 - n), damage: unit * n,
    }))).flat();
}

export function equippedWeapons(available: Weapon[], bag: Bag, activePowers: ActivePower[], useSceneWeapon = false) {
  const weapons = available.filter(w => (useSceneWeapon && w.name === "Balista") || (bag[w.key ?? w.name]?.equipped && bag[w.key ?? w.name]?.quantity));
  const blood = activePowers.find(e => e.bonuses?.bloodWeapon);
  if (blood && available.some(w => "threat" in w)) weapons.push({ name: "Arma de Sangue", icon: "Espada", skill: "Luta", detail: "Sangue · Leve",
    count: 1, sides: blood.affinity ? 10 : 6, threat: 20, multiplier: 2 });
  return weapons;
}
