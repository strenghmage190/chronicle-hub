import type { Advantage } from "./types";

export function purchaseTotals(rows: Advantage[], status = 1) {
  let advDots = status - 1;
  let flawDots = 0;
  for (const row of rows) {
    if (row.type === "flaw") flawDots += row.dots;
    else advDots += row.dots;
  }
  return { advDots, flawDots };
}

export function withinPurchaseBudget(current: ReturnType<typeof purchaseTotals>, next: ReturnType<typeof purchaseTotals>, ancilla: boolean) {
  return next.advDots <= Math.max(current.advDots, ancilla ? 9 : 7)
    && next.flawDots <= Math.max(current.flawDots, ancilla ? 4 : 2);
}

export const havenOptions = [
  { name: "Localização", minHaven: 1, max: 1 },
  { name: "Arsenal oculto", minHaven: 1, max: 4 },
  { name: "Proteção mística", minHaven: 1, max: 4 },
  { name: "Cela", minHaven: 2, max: 4 },
  { name: "Biblioteca", minHaven: 1, max: 3 },
  { name: "Sistema de segurança", minHaven: 1, max: 4 },
  { name: "Laboratório", minHaven: 2, max: 4 },
  { name: "Posto médico", minHaven: 2, max: 3 },
  { name: "Passagem secreta", minHaven: 1, max: 4 },
  { name: "Guardas", minHaven: 1, max: 4 },
  { name: "Luxo", minHaven: 1, max: 1 },
  { name: "Assombrado", minHaven: 1, max: 5, flaw: true },
  { name: "Comprometido", minHaven: 1, max: 2, flaw: true },
  { name: "Sinistro", minHaven: 1, max: 1, flaw: true },
];
export const havenId = (name: string) => "haven:" + name;
export function havenLevels(option: typeof havenOptions[number], base: number) {
  if (base < option.minHaven) return [];
  if (option.name === "Comprometido") return [2];
  const max = option.name === "Biblioteca" && base === 1 ? 1 : option.max;
  return Array.from({ length: max }, (_, i) => i + 1);
}
export function setHavenPurchase(rows: Advantage[], name: string, dots: number): Advantage[] {
  if (name === "Refúgio") {
    const base = Math.min(3, Math.max(0, dots));
    const next = rows.filter(a => a.name !== name && !(base && a.name === "Sem Refúgio"));
    const adjusted = next.flatMap(a => {
      const option = havenOptions.find(o => havenId(o.name) === a.id);
      if (!option) return [a];
      const levels = havenLevels(option, base);
      return levels.length ? [{ ...a, dots: Math.min(a.dots, levels[levels.length - 1]) }] : [];
    });
    if (base) adjusted.push({ id: "haven", type: "background", name, dots: base, description: "Refúgio base" });
    return adjusted;
  }
  const option = havenOptions.find(o => o.name === name);
  if (!option) return rows;
  const base = rows.find(a => a.name === "Refúgio")?.dots ?? 0;
  if (dots && !havenLevels(option, base).includes(dots)) return rows;
  const next = rows.filter(a => a.id !== havenId(name));
  if (dots) next.push({ ...rows.find(row => row.id === havenId(name)), id: havenId(name), type: option.flaw ? "flaw" : "merit", name: "Refúgio · " + name, dots, description: option.flaw ? "Defeito do refúgio" : "Qualidade do refúgio" });
  return next;
}
export const loreClans: Record<string,string> = { "Descendente de Helena": "Toreador", "Descendente de Hardestadt": "Ventrue" };
export const loreId = (sheet: string, level: number) => "lore:" + sheet + ":" + level;
export function toggleLore(rows: Advantage[], sheet: string, dots: number, description: string): Advantage[] {
  const id = loreId(sheet, dots);
  return rows.some(a => a.id === id) ? rows.filter(a => a.id !== id) :
    [...rows, { id, name: sheet, dots, description, type: "loresheet" }];
}
