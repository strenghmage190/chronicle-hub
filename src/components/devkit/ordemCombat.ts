import { pool, resolve, type Edition } from "./ordemRoll";

export type Weapon = {
  name: string;
  icon: string;
  skill: "Luta" | "Pontaria";
  detail: string;
  capacity?: number;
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

export function attackPool(edition: Edition, weapon: Weapon, attr: number, skill: number, trade: number) {
  if ("highBonus" in weapon) {
    const pair = pool(edition, attr, skill);
    return { ...pair, bonus: weapon.accuracy, formula: pair.formula + (weapon.accuracy ? " +1" : "") };
  }
  return pool(edition, attr, skill + (edition === "legado" ? 20 - weapon.threat : 0), trade);
}

export function hit(dice: ReturnType<typeof pool>, weapon: Weapon, rolls: number[], defense: number) {
  const check = resolve(dice, rolls, defense);
  const success = check.outcome.startsWith("Sucesso");
  const critical = success && ("threat" in weapon && dice.edition === "arquivo"
    ? rolls[check.keptIndex!] >= weapon.threat : check.outcome === "Sucesso crítico");
  return { ...check, success, critical };
}

export function damage(weapon: Weapon, strength: number, critical: boolean, rolls: number[] = []) {
  if ("highBonus" in weapon) {
    const used = critical ? rolls : [Math.max(...rolls)];
    const source = rolls.length ? used.join(" + ") : "RA";
    return { formula: `${source} + ${weapon.highBonus}`, faces: [] as number[],
      fixed: weapon.highBonus + (rolls.length ? used.reduce((a, b) => a + b, 0) : 0) };
  }
  const count = weapon.count * (critical ? weapon.multiplier : 1);
  const fixed = weapon.skill === "Luta" ? strength : 0;
  return { formula: `${count}d${weapon.sides}` + (fixed ? ` + ${fixed}` : ""),
    faces: Array<number>(count).fill(weapon.sides), fixed };
}
