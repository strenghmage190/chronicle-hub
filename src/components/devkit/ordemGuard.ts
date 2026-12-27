import type { Edition } from "./ordemRoll";

export function defenses(edition: Edition, value: (key: string) => number, modifier: number) {
  const legacy = edition === "legado";
  const str = value("for"), vig = value("vig");
  const defense = 10 + Math.max(value("agi"), legacy ? str : 0) + modifier;
  return {
    defense, dodge: defense + value("Reflexos"), block: value("Fortitude"),
    movement: legacy ? 6 + 1.5 * str : 9,
    limit: legacy ? Math.min(6, Math.max(3, vig)) : 3,
    rd: legacy && vig > 3 ? 2 * vig : 0,
  };
}

export function initialDanger(critical: boolean) {
  return { dying: critical, mad: critical, turns: 0, mentalTurns: 0, aid: 0, calm: 0 };
}

type Vital = {
  pv: number; pd: number; san: number; determination: boolean;
  danger: ReturnType<typeof initialDanger>;
};

export function danger(stats: Vital, patch: Partial<Vital>) {
  const next = { ...stats, ...patch };
  const state = { ...next.danger };
  if (stats.pv > 0 && next.pv === 0) state.dying = true;
  if (!next.determination && stats.san > 0 && next.san === 0) state.mad = true;
  const mind = next.determination ? "pd" : "san";
  if (next[mind] > stats[mind]) state.mad = false;
  return state;
}
