import { REFUGIO_RESERVE_TYPE_META, type RefugioReserveBreakdown } from "./groupSheet";

export const MAX_EXPEDITION_STOPS = 20;
export const emptyCargo = (): RefugioReserveBreakdown => ({
  water: 0,
  plants: 0,
  animals: 0,
  wood: 0,
  minerals: 0,
  biomass: 0,
});

export type ExpeditionReport = {
  consumed: RefugioReserveBreakdown;
  found: RefugioReserveBreakdown;
  wounds: string;
};

export type ExpeditionStop = ExpeditionReport & {
  id: string;
  title: string;
};

export type Expedition = {
  id: string;
  title: string;
  party: { id: string; name: string }[];
  carried: RefugioReserveBreakdown;
  status: "away" | "returned";
  stops?: ExpeditionStop[];
} & Partial<ExpeditionReport>;

export function reconcileCargo(
  stock: RefugioReserveBreakdown,
  carried: RefugioReserveBreakdown,
  report?: Pick<ExpeditionReport, "consumed" | "found">,
) {
  const next = { ...stock };
  for (const { key, label } of REFUGIO_RESERVE_TYPE_META) {
    const used = report?.consumed[key] ?? 0;
    const found = report?.found[key] ?? 0;
    const load = carried[key];
    if (![load, used, found].every((n) => Number.isSafeInteger(n) && n >= 0 && n <= 999) || used > load + found) {
      throw Error(`Quantidade inválida de ${label}.`);
    }
    next[key] += report ? load - used + found : -load;
    if (next[key] < 0 || next[key] > 999) throw Error(`Confira o estoque de ${label} no Refúgio.`);
  }
  return next;
}

export function tallyExpedition(trip: Expedition, final?: ExpeditionReport) {
  const consumed = emptyCargo();
  const found = emptyCargo();
  const remaining = { ...trip.carried };
  const reports = [...(trip.stops ?? []), ...(final ? [final] : [])];
  for (const report of reports) {
    for (const { key, label } of REFUGIO_RESERVE_TYPE_META) {
      const used = report.consumed[key];
      const gain = report.found[key];
      if (![used, gain].every((amount) => Number.isSafeInteger(amount) && amount >= 0 && amount <= 999) ||
        used > remaining[key] + gain || consumed[key] + used > 999 || found[key] + gain > 999) {
        throw Error(`Confira os gastos e achados de ${label} nesta expedição.`);
      }
      consumed[key] += used;
      found[key] += gain;
      remaining[key] += gain - used;
      if (remaining[key] > 999) throw Error(`A carga de ${label} excede 999.`);
    }
  }
  return { consumed, found, remaining };
}

export function describeCargo(cargo: RefugioReserveBreakdown) {
  return REFUGIO_RESERVE_TYPE_META.filter(({ key }) => cargo[key] > 0)
    .map(({ key, label }) => `${label} ${cargo[key]}`).join(", ");
}

export function expeditionSummary(trip: Expedition, final: ExpeditionReport, total: ReturnType<typeof tallyExpedition>) {
  const describeReport = (report: ExpeditionReport) => [
    `Gastos: ${describeCargo(report.consumed) || "nenhum"}.`,
    `Achados: ${describeCargo(report.found) || "nenhum"}.`,
    report.wounds && `Ferimentos e ocorrências: ${report.wounds}`,
  ].filter(Boolean).join(" ");
  return [
    `Destino: ${trip.title}\nEquipe: ${trip.party.map(({ name }) => name).join(", ")}\nCarga na saída: ${describeCargo(trip.carried) || "vazia"}.`,
    ...(trip.stops ?? []).map((stop, index) => `Parada ${index + 1} · ${stop.title}\n${describeReport(stop)}`),
    final.wounds || describeCargo(final.consumed) || describeCargo(final.found) ? `Último trecho\n${describeReport(final)}` : "",
    `Retorno ao Refúgio\nTotal gasto: ${describeCargo(total.consumed) || "nenhum"}. Total encontrado: ${describeCargo(total.found) || "nenhum"}.\nDevolvido ao estoque: ${describeCargo(total.remaining) || "nenhum recurso"}.`,
  ].filter(Boolean).join("\n\n");
}
