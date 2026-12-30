import { curseElement, curseGroups } from "@/lib/compendium/ordemGear";
import type { Bag, Item, Slot } from "@/components/devkit/ordemInventory";

// Básico 1.3, PDF 154–157. O bônus depende de uso. O preço acompanha o portador.
export const forces = ["Conhecimento", "Energia", "Morte", "Sangue"];
const opposing = (a: string, b: string) => Math.abs(forces.indexOf(a) - forces.indexOf(b)) % 2 === 1;
export function elementOf(name: string) {
  if (name === "Escudo Mental") return "Conhecimento";
  if (name.startsWith("Proteção Elemental · ")) return name.split(" · ")[1];
  return curseElement(name);
}

export function curseOptions(item: Item) {
  if (item.weapon) return Object.values(curseGroups.Arma).flat().filter(c => c !== "Empuxo" || item.weapon?.skill === "Luta");
  if (item.icon.startsWith("protections/")) return Object.values(curseGroups.Proteção).flat();
  if (item.name !== "Utensílio" && item.name !== "Vestimenta") return [];
  return [...Object.values(curseGroups.Item).flat(), "Escudo Mental", ...forces.map(e => "Proteção Elemental · " + e)];
}
export const curseTier = (names: string[] = []) => names.length ? names.length + 1 : 0;

export function curseBlock(item: Item, slot: Slot, name: string) {
  const list = slot.curses ?? [];
  if (list.includes(name)) return "";
  if (!curseOptions(item).includes(name)) return "Incompatível";
  if (list.some(c => opposing(elementOf(c), elementOf(name)))) return "Elemento opressor";
  if (name.startsWith("Proteção Elemental") && list.some(c => c.startsWith("Proteção Elemental"))) return "Escolha um elemento";
  if (item.category === "IV" || (item.category === "III" && !list.length)) return "Acima de IV";
  return "";
}

export function bondGear(bag: Bag, between = false): Bag {
  return Object.fromEntries(Object.entries(bag).map(([key, slot]) => {
    const inUse = slot.quantity && slot.equipped ? slot.curses ?? [] : [];
    const bonds = [...new Set([...(between ? [] : slot.bonds ?? []), ...inUse])];
    return [key, bonds.length || slot.bonds ? { ...slot, bonds } : slot];
  }));
}
export function wornCurses(bag: Bag) {
  return [...new Set(Object.values(bag).flatMap(s => s.quantity && s.equipped ? s.curses ?? [] : []))];
}
const priceAttribute: Record<string, string> = { int: "Conhecimento", agi: "Energia", pre: "Morte", for: "Sangue", vig: "Sangue" };
export function cursePrice(bag: Bag, key: string) {
  return 2 * Object.values(bag).flatMap(s => s.bonds ?? []).filter(c => elementOf(c) === priceAttribute[key]).length;
}

export function curseBonuses(list: string[], heavy = false, suffered = 0) {
  const has = (c: string) => Number(list.includes(c));
  const sadistic = has("Sádica") * Math.floor(suffered / 10);
  const bonuses: Record<string, number> = {
    for: has("Pujança"), vig: has("Disposição"), pre: has("Carisma"), agi: has("Destreza"), int: has("Sagacidade"),
    ritualDt: has("Potência"), mental: 10 * has("Escudo Mental"), resistRitual: 5 * has("Abascanta"),
    speed: 3 * has("Lépida"), Atletismo: 10 * has("Lépida"), Furtividade: 5 * has("Sombria"),
    defense: Math.max(5 * has("Defesa"), 2 * (has("Repulsora") || has("Cinética") || has("Letárgica"))),
    rd: has("Cinética") * (heavy ? 5 : 2), attack: sadistic, damage: sadistic,
  };
  for (const [i, name] of ["Profética", "Voltaica", "Repulsiva", "Regenerativa"].entries()) {
    bonuses[forces[i]] = has(name) || has("Proteção Elemental · " + forces[i]) ? 10 : 0;
  }
  return bonuses;
}
