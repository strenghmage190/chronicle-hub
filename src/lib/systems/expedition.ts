import { REFUGIO_RESERVE_TYPE_META, type RefugioReserveBreakdown } from "./groupSheet";
export const emptyCargo = (): RefugioReserveBreakdown => ({
  water: 0,
  plants: 0,
  animals: 0,
  wood: 0,
  minerals: 0,
  biomass: 0,
});
export type Expedition = {
  id: string;
  title: string;
  party: { id: string; name: string }[];
  carried: RefugioReserveBreakdown;
  status: "away" | "returned";
  consumed?: RefugioReserveBreakdown;
  found?: RefugioReserveBreakdown;
  wounds?: string;
};
export function reconcileCargo(
  stock: RefugioReserveBreakdown,
  carried: RefugioReserveBreakdown,
  report?: { consumed: RefugioReserveBreakdown; found: RefugioReserveBreakdown },
) {
  const next = { ...stock };
  for (const { key, label } of REFUGIO_RESERVE_TYPE_META) {
    const used = report?.consumed[key] ?? 0,
      found = report?.found[key] ?? 0,
      load = carried[key];
    if (![load, used, found].every((n) => Number.isSafeInteger(n) && n >= 0 && n <= 999) || used > load)
      throw Error(`Quantidade inválida de ${label}.`);
    next[key] += report ? load - used + found : -load;
    if (next[key] < 0 || next[key] > 999) throw Error(`Confira o estoque de ${label} no Refúgio.`);
  }
  return next;
}
