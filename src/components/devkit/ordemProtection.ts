import { arsenal } from "./ordemCombat";
import { improve } from "./ordemStudyGear";
import { bonus, guardBonus } from "./ordemBonuses";
import { elements } from "./ordemCatalogEffects";
import { catalog, type Bag, type Item } from "./ordemInventory";
import type { ActivePower } from "./ordemPowers";

// Livro Básico 1.3, tabela 3.6. Apenas a bancada de Ordem 1 usa este catálogo.
type Protection = Item & { defense: number; spaces: number; rd?: number };
export const protections: Protection[] = [
  { name: "Proteção leve", kind: "Proteção", action: "Vestir", defense: 5, category: "I", spaces: 2,
    icon: "protections/protecao-leve", description: "Substitui a proteção que você estiver vestindo." },
  { name: "Proteção pesada", kind: "Proteção", action: "Vestir", defense: 10, category: "II", spaces: 5, rd: 2,
    icon: "protections/protecao-pesada", description: "Resiste a balístico, corte, impacto e perfuração. Impõe −5 nos testes afetados por carga e substitui a proteção vestida." },
  { name: "Escudo", kind: "Proteção", action: "Empunhar", defense: 2, category: "I", spaces: 2,
    icon: "protections/escudo", description: "Ocupa uma mão e acumula com a proteção vestida." },
];
export const studyCatalog: Item[] = [...protections, ...catalog.arquivo.map(item => {
  const weapon = arsenal.arquivo.find(w => w.name === item.name);
  if (weapon) return { ...item, weapon: { ...weapon, ammoType: weapon.capacity ? "Balas Curtas" : undefined }, family: weapon.capacity ? "Fogo" : "Corpo a corpo", category: weapon.capacity ? "I" : "0" };
  return item.name === "Kit de Medicina" ? { ...item, family: "Acessórios" } : item;
})];
export const physicalTypes = ["Balístico", "Corte", "Impacto", "Perfuração"];
export const damageTypes = ["Físico", ...physicalTypes, "Mental", "Paranormal", ...elements, "Medo", "Fogo", "Veneno", "Outro"];

export function fittedProtection(bag: Bag) {
  return protections.map(p => {
    const slot = bag[p.name];
    if (!slot?.quantity) return p;
    const mods = slot.mods ?? [];
    return { ...p, ...improve(p, slot), defense: p.defense + (mods.includes("Reforçada") ? 2 : 0),
      rd: mods.includes("Blindada") ? 5 : p.rd };
  });
}

export function wornProtection(bag: Bag) {
  return fittedProtection(bag).filter(({ name }) => bag[name]?.quantity && bag[name].equipped);
}

export function toggleProtection(bag: Bag, item: Protection): Bag {
  const slot = bag[item.name];
  const next = { ...bag, [item.name]: { ...slot, quantity: slot?.quantity || 1, equipped: !slot?.equipped } };
  if (item.action === "Vestir" && !slot?.equipped) {
    for (const other of wornProtection(bag)) {
      if (other.action === "Vestir") next[other.name] = { ...bag[other.name], equipped: false };
    }
  }
  return next;
}

export function protectionBonus(worn: Protection[], active: ActivePower[], adjustment: number, overloaded: boolean) {
  const armor = worn.find(item => item.action === "Vestir")?.defense ?? 0;
  const shield = worn.find(item => item.action === "Empunhar")?.defense ?? 0;
  const effects = guardBonus(active, armor, "Físico").defense;
  const overload = overloaded ? -5 : 0;
  return { effects, overload, total: armor + shield + effects + adjustment + overload };
}

export function resistance(type: string, worn: Protection[], active: ActivePower[], manual: Record<string, number>) {
  const physical = physicalTypes.includes(type);
  const group = physical ? "Físico" : elements.includes(type) || type === "Medo" ? "Paranormal" : undefined;
  const gear = physical ? worn.find(item => item.rd)?.rd ?? 0 : 0;
  const damage = physical ? "Físico" : type === "Medo" ? "Paranormal" : type;
  const effects = type === "Mental" ? bonus(active, ["mental"]) : guardBonus(active, 0, damage).rd;
  const inherited = group ? manual[group] ?? 0 : 0;
  return { gear, effects, group, inherited, total: gear + effects + inherited + (manual[type] ?? 0) };
}

export type StudyProtection = {
  options?: Protection[];
  worn: Protection[];
  overloaded: boolean;
  counter?: { name: string; attack: () => void };
  toggle: (item: Protection) => void;
  reason: (item: Protection) => string;
};
