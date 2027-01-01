import { skillDice, bonus, bonusDamage, checkBonus, type BonusSource } from "./ordemBonuses";
import type { Bag } from "./ordemInventory";
import type { ActivePower } from "./ordemPowers";
import { pool, resolve, type Edition } from "./ordemRoll";

export type Weapon = {
  training?: string;
  name: string;
  icon: string;
  skill: "Luta" | "Pontaria";
  detail: string;
  capacity?: number;
  ammoType?: string;
  key?: string;
  addStrength?: boolean;
  attackBonus?: number;
  damageBonus?: number;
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
    { name: "Gládio", training: "Históricas", icon: "Espada", skill: "Luta", detail: "Marcial · +1 no ataque", highBonus: 4, accuracy: 1 },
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

export type FearMode = "normal" | "control" | "embrace";
export type Fear = { sides: number; mode: FearMode; prepared?: boolean };

export function attackTraits(edition: Edition, nex: number, path: string, learned: string[], effects: { name: string }[], survivor?: { trail: string; stage: number }) {
  const legacy = edition === "legado";
  const warrior = legacy && (path === "Guerreiro" || learned.includes("Ataque Especial"));
  const levels = warrior ? [10, 40, 60, 80] : edition === "arquivo" && path === "Combatente" ? [5, 25, 55, 85] : [];
  const fears = edition === "vigilia" ? effects.filter(isFear).length : 0;
  return {
    ...(edition === "arquivo" && survivor && survivor.stage >= 4 && /^Durão$|^Indomável$/.test(survivor.trail) && { pancada: true }),
    steps: levels.filter(level => nex >= level).length,
    double: warrior && nex >= 99 && (path === "Guerreiro" || learned.includes("Potência Máxima")),
    curse: legacy && nex >= 35 && learned.includes("Golpes Amaldiçoados"),
    fear: fears ? Math.min(12, 4 + 2 * fears) : 0,
  };
}
export type AttackTraits = ReturnType<typeof attackTraits>;
export const isFear = (effect: { name: string }) => effect.name === "Pavor" || effect.name === "Pânico";

export function attackPool(edition: Edition, weapon: Weapon, attr: number, skill: number, trade: number, active: ActivePower[] = [], skillName: string = weapon.skill, fear?: Fear, sources?: BonusSource[]) {
  if ("highBonus" in weapon) {
    const pair = pool(edition, attr, skill);
    const sides = fear && (fear.mode === "control" ? Math.max(4, fear.sides - 2) : fear.sides);
    const suffix = sides ? (fear?.mode === "embrace" ? " + d" : " · Pavor d") + sides : "";
    return { ...pair, fear, faces: sides ? [...pair.faces, sides] : pair.faces,
      bonus: weapon.accuracy, formula: pair.formula + (weapon.accuracy ? " +1" : "") + suffix };
  }
  if (weapon.attackBonus) sources?.push([weapon.name, weapon.attackBonus]);
  const margin = edition === "legado" ? 20 - weapon.threat : 0;
  if (margin) sources?.push(["Margem", margin]);
  const commanderWeakness = edition === "legado" && active.some(power => power.name === "Indicar Fraquezas");
  return { ...pool(edition, skillDice(active, attr, weapon.skill === "Luta" ? "for" : "agi", true, skillName, true), skill + (weapon.attackBonus ?? 0) + checkBonus(active, skillName, weapon, false, sources) + margin, trade), fear: undefined, ...(commanderWeakness && {commanderWeakness:true}) };
}

export function hit(dice: ReturnType<typeof attackPool>, weapon: Weapon, rolls: number[], defense: number) {
  const check = resolve(dice, rolls, defense);
  const used = dice.fear && dice.fear.mode !== "embrace" ? rolls.slice(0, 2).filter(n => n >= rolls[2]) : rolls;
  if (dice.fear) {
    check.total = used.length ? used.reduce((sum, n) => sum + n, dice.bonus) : 0;
    check.outcome = !used.length || used.every(n => n === 1) ? "Falha crítica"
      : used.some((n, i) => n >= 6 && used.indexOf(n) !== i) ? "Sucesso crítico"
      : check.total >= defense ? "Sucesso" : "Falha";
  }
  const success = check.outcome.startsWith("Sucesso");
  const critical = success && ("threat" in weapon && dice.edition === "arquivo"
    ? rolls[check.keptIndex!] >= weapon.threat : check.outcome === "Sucesso crítico");
  return { ...check, success, critical, used };
}

export function damage(weapon: Weapon, strength: number, critical: boolean, rolls: number[] = [], active: ActivePower[] = [], sources?: BonusSource[]) {
  if ("highBonus" in weapon) {
    const used = [...rolls].sort((a,b) => b - a).slice(0, critical ? 2 : 1);
    const source = rolls.length ? used.join(" + ") : "RA";
    return { formula: `${source} + ${weapon.highBonus}`, faces: [] as number[],
      fixed: weapon.highBonus + (rolls.length ? used.reduce((a, b) => a + b, 0) : 0) };
  }
  const count = weapon.count * (critical ? weapon.multiplier : 1);
  const fixed = (weapon.addStrength ?? (weapon.skill === "Luta")) ? strength : 0;
  if (fixed) sources?.push(["Força", fixed]);
  const extra = bonusDamage(active, weapon, sources);
  if (weapon.damageBonus) {
    extra.terms.push(String(weapon.damageBonus));
    extra.fixed += weapon.damageBonus;
    sources?.push([weapon.name, weapon.damageBonus]);
  }
  if (bonus(active, ["bloodDie"], weapon.key ?? weapon.name)) {
    const blood = critical ? weapon.multiplier : 1;
    extra.faces.push(...Array<number>(blood).fill(8));
    extra.terms.push(blood + "d8");
  }
  const terms = [count + "d" + weapon.sides, ...(fixed ? [fixed] : []), ...extra.terms];
  return { formula: terms.join(" + ").replaceAll("+ -", "− "),
    faces: [...Array<number>(count).fill(weapon.sides), ...extra.faces], fixed: fixed + extra.fixed };
}

export function attackRecord(pool: ReturnType<typeof attackPool>, weapon: Weapon, dice: number[], difficulty: number, powers?: string[]) {
  const result = hit(pool, weapon, dice, difficulty);
  return {
    kind: "attack" as const, label: "Ataque · " + weapon.name, formula: pool.formula,
    powers, fear: pool.fear && { ...pool.fear, ended: pool.fear.mode !== "embrace" && dice[2] === 1 },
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
export function specialAttacks(active: ActivePower[], melee: boolean, traits?: AttackTraits) {
  const steps = Math.max(traits?.steps ?? 0, bonus(active, ["specialAttack"]));
  const unit = melee && (traits?.double || bonus(active, ["doubleSpecial"])) ? 10 : 5;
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

// Renascimento Legado, trilha Guerreiro, NEX 80%.
export function lethalRecoveryDice(damage: number) {
  return Number.isSafeInteger(damage) && damage >= 0 ? Math.min(4, Math.max(1, Math.floor(damage / 15))) : 0;
}
