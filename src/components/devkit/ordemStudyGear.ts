import { curseTier } from "@/lib/systems/ordemCurses";
import { ammunitionMods, armorMods, firearmMods, meleeMods } from "@/lib/compendium/ordemGear";
import type { Bag, Item, Slot } from "./ordemInventory";
import type { ActivePower } from "./ordemPowers";

const categories = ["0", "I", "II", "III", "IV"];
const automatic = ["Metralhadora", "Fuzil de Assalto", "Submetralhadora"];

export function improvementOptions(item: Item) {
  if (item.weapon) return item.family !== "Fogo" ? meleeMods :
    firearmMods.filter(m => m !== "Automática" || !automatic.includes(item.name));
  if (item.name === "Proteção pesada") return armorMods.filter(m => m !== "Discreta");
  if (item.name === "Proteção leve") return ["Discreta", "Reforçada"];
  if (item.name === "Escudo") return ["Reforçada"];
  if (item.family === "Acessórios") return [
    ...(["Vestimenta", "Utensílio"].includes(item.name) ? ["Aprimorado"] : []), "Discreto", "Função Adicional", "Instrumental",
  ];
  return ["Balas Curtas", "Balas Longas"].includes(item.name) ? ammunitionMods : [];
}

export function toggleMod(item: Item, slot: Slot, name: string) {
  const mods = slot.mods ?? [];
  if (mods.includes(name)) return mods.filter(m => m !== name && !(name === "Automática" && m === "Compensador") &&
    !(name === "Função Adicional" && m === "Aprimorar função"));
  if (item.category === "IV" || (name === "Compensador" && !automatic.includes(item.name) && !mods.includes("Automática")) ||
      (name === "Reforçada" && mods.includes("Discreta")) || (name === "Discreta" && mods.includes("Reforçada"))) return mods;
  return [...mods, name];
}

export function improve(item: Item, slot?: Slot): Item {
  if (!slot?.quantity) return item;
  const mods = slot.mods ?? [];
  const has = (mod: string) => mods.includes(mod);
  const delta = Number(has("Reforçada")) + Number(has("Blindada")) - Number(has("Discreta") || has("Discreto"));
  const category = categories[Math.max(0, categories.indexOf(item.category ?? "0")) + mods.length + curseTier(slot.curses)];
  const spaces = slot.spaces ?? Math.max(0, (item.spaces ?? (item.extra != null ? 0 : 1)) + delta);
  const result = { ...item, spaces, category: mods.length || slot.curses?.length ? category : item.category };
  if (item.family === "Acessórios" && !item.action) result.action = "Equipar";
  if (item.extra != null) result.extra = slot.capacity ?? item.extra;
  if (item.weapon && "count" in item.weapon) {
    const w = item.weapon;
    const predator = slot.curses?.includes("Predadora");
    const range: Record<string,string> = { Curto: "Médio", Médio: "Longo", Longo: "Extremo" };
    const increase = (detail: string) => detail.replace(/Curto|Médio|Longo/, r => range[r]);
    const detail = has("Mira Telescópica") ? increase(w.detail) : w.detail;
    result.weapon = { ...w, threat: predator ? Math.max(2, 21 - 2 * (21 - w.threat)) : w.threat,
      count: w.count + Number(has("Calibre Grosso")),
      detail: predator && w.skill === "Pontaria" ? increase(detail) : detail };
  }
  return result;
}

export const improvedCatalog = (items: Item[], bag: Bag) => items.map(item => improve(item, bag[item.name]));

export function equipmentChecks(items: Item[], bag: Bag, overloaded: boolean) {
  const effects: ActivePower[] = [];
  function add(name: string, bonuses: Record<string, number>, weapon?: string, damageDice?: string) {
    effects.push({ name, bonuses, weapon, damageDice, duration: "Em uso", note: "", affinity: "" });
  }
  const skills = new Map<string, { name: string; value: number }>();
  function accessory(name: string, skill: string | undefined, value: number) {
    if (skill && (skills.get(skill)?.value ?? 0) < value) skills.set(skill, { name, value });
  }
  for (const item of items) {
    const slot = bag[item.name];
    if (!slot?.quantity || !slot.equipped) continue;
    const mods = slot.mods ?? [];
    if (item.family === "Acessórios") {
      if (item.name === "Vestimenta" || item.name === "Utensílio") accessory(item.name, slot.skill, mods.includes("Aprimorado") ? 5 : 2);
      if (mods.includes("Função Adicional")) accessory(item.name, slot.secondSkill, mods.includes("Aprimorar função") ? 5 : 2);
    }
    if (item.weapon) {
      if (slot.curses?.includes("Lancinante")) add("Lancinante", { bloodDie: 1 }, item.name);
      if (slot.curses?.includes("Erosiva")) add("Erosiva", {}, item.name, "1d8");
      for (const mod of mods) {
        if (mod === "Certeira" || mod === "Alongada") add(mod, { attack: 2 }, item.name);
        if (mod === "Cruel") add(mod, { damage: 2 }, item.name);
        if (mod === "Perigosa" || mod === "Mira Laser") add(mod, { threat: 2 }, item.name);
      }
      const ammo = item.weapon.ammoType && bag[item.weapon.ammoType];
      if (ammo && ammo.equipped && ammo.quantity) {
        if (ammo.mods?.includes("Dum dum")) add("Dum dum", { multiplier: 1 }, item.name);
        if (ammo.mods?.includes("Explosiva")) add("Explosiva", {}, item.name, "2d6");
      }
    }
  }
  for (const [skill, { name, value }] of skills) add(name, { [skill]: value });
  for (const source of ["Proteção pesada", "Sobrecarga"]) {
    if (source === "Sobrecarga" ? overloaded : bag[source]?.quantity && bag[source].equipped)
      add(source, { Acrobacia: -5, Crime: -5, Furtividade: Object.values(bag).some(s => s.equipped && s.curses?.includes("Sombria")) ? 0 : -5 });
  }
  return effects;
}
