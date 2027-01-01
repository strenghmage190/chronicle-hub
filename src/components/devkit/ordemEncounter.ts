import type { Effect } from "./ordemEffects";
import type { Vigilia } from "./ordemVigilia";
import type { ThreatProfile } from "./ordemThreat";
import { pool, resolve, type Edition } from "./ordemRoll";

export type Fighter = {
  portrait?: string;
  customPortrait?: string;
  effects?: Effect[];
  profile?: ThreatProfile;
  vigilia?: Vigilia;
  id: string; kind: "Agente" | "Ameaça" | "NPC"; agent?: number; name: string;
  hp: number; max: number; defense: number; init: number; agility: number; bonus: number;
  element: string; notes: string; enigma: boolean; presence: string;
};

export type Encounter = {
  receipts?: string[];
  templates?: Fighter[];
  finalPhase?: boolean;
  rows: Fighter[]; reserve: Fighter[]; active: string; round: number; phase: number;
  used: string[]; past: string[][];
};

export const phases = ["Geral", "À distância", "Corpo a corpo"];
const cast = {
  arquivo: ["O Sinaleiro", "Dora · zeladora", "Energia", "Silenciar o alto-falante da estação."],
  vigilia: ["Sombra do vau", "Ivo · barqueiro", "Medo", "Seguir o reflexo até a margem."],
  legado: ["O Copista", "Nair · arquivista", "Conhecimento", "Encontrar a folha original."],
};

export function fighter(id: string, kind: Fighter["kind"], beta = false): Fighter {
  return { id, kind, name: "", hp: 20, max: 20, defense: beta ? 0 : 12, init: 10, agility: 2, bonus: 0,
    element: "Medo", notes: "", enigma: false, presence: "" };
}

export function encounter(edition: Edition, empty = false): Encounter {
  const [threat, npc, element, notes] = cast[edition];
  const rows = empty ? [] : [18, 13, 9].map((init, agent) => ({
    ...fighter("agent-" + agent, "Agente"), agent, init,
  }));
  return {
    rows, reserve: [
      { ...fighter("enemy", "Ameaça"), name: threat, hp: 42, max: 42, defense: edition === "vigilia" ? 2 : 16, init: 15, bonus: 5,
        element, notes, presence: edition === "vigilia" ? "A sombra repete a última ação." : "Vontade DT 15 · 1d6 mental" },
      { ...fighter("contact", "NPC", edition === "vigilia"), name: npc, init: 7, notes: "Conhece uma saída alternativa." },
    ],
    active: edition === "vigilia" ? "" : rows[0]?.id ?? "", phase: edition === "vigilia" ? 0 : -1,
    round: 1, used: [], past: [],
  };
}

export function arrange(state: Encounter, row: Fighter): Encounter {
  const rows = state.rows.some(r => r.id === row.id)
    ? state.rows.map(r => r.id === row.id ? row : r) : [...state.rows, row];
  if (state.phase < 0 && state.rows.find(r => r.id === row.id)?.init !== row.init) rows.sort((a,b) => b.init - a.init);
  return { ...state, rows, reserve: state.reserve.filter(r => r.id !== row.id),
    active: state.phase < 0 ? state.active || row.id : "" };
}

export function remove(state: Encounter, id: string, edited?: Fighter): Encounter {
  const i = state.rows.findIndex(r => r.id === id);
  if (i < 0) return state;
  const rows = state.rows.filter(r => r.id !== id);
  const next = state.active === id && rows.length ? advance(state, 1) : state;
  return { ...next, rows, active: rows.length ? next.active : "", reserve: [...state.reserve, edited ?? state.rows[i]] };
}

export function toggleUsed(state: Encounter, id: string): Encounter {
  return { ...state, used: state.used.includes(id) ? state.used.filter(item => item !== id) : [...state.used, id] };
}

export function restart(state: Encounter): Encounter {
  return { ...state, round: 1, used: [], past: [], active: state.phase < 0 ? state.rows[0]?.id ?? "" : "",
    phase: state.phase < 0 ? -1 : 0 };
}

export function advance(state: Encounter, delta: 1 | -1): Encounter {
  if (!state.rows.length) return state;
  const beta = state.phase >= 0;
  const size = beta ? phases.length + Number(!!state.finalPhase) : state.rows.length;
  const next = (beta ? state.phase : state.rows.findIndex(r => r.id === state.active)) + delta;
  if (next < 0 && state.round === 1) return state;
  const step = (next + size) % size;
  const result = { ...state, phase: beta ? step : -1, active: beta ? "" : state.rows[step].id };
  if (next === size) return { ...result, round: state.round + 1, past: [...state.past, state.used], used: [] };
  if (next < 0) return { ...result, round: state.round - 1, past: state.past.slice(0,-1), used: state.past.at(-1) ?? [] };
  return result;
}

export type InitiativeRoll = { rolls: number[]; keptIndex: number | null; total: number; bonus: number };

export function rollOrder(state: Encounter, edition: Edition, random = Math.random) {
  const receiptsById = new Map<string, { initial: InitiativeRoll; tie?: InitiativeRoll }>();
  if (edition === "vigilia") return { ...state, receiptsById };
  function roll(r: Fighter) {
    const dice = pool(edition, r.agility, r.bonus);
    const rolls = dice.faces.map(() => Math.floor(random() * 20) + 1);
    const { total, keptIndex } = resolve(dice, rolls, 1);
    return { rolls, keptIndex, total, bonus: dice.bonus };
  }
  const enemy = state.rows.filter(r => r.kind === "Ameaça").sort((a,b) => a.bonus - b.bonus || a.agility - b.agility)[0];
  const shared = enemy && roll(enemy);
  const rows = state.rows.map(r => {
    const initial = r.kind === "Ameaça" && shared ? shared : roll(r);
    receiptsById.set(r.id, { initial });
    return { ...r, init: initial.total };
  });
  let groupTie: InitiativeRoll | undefined;
  for (const row of rows) {
    const receipt = receiptsById.get(row.id)!;
    if (rows.some(other => other.init === row.init && receiptsById.get(other.id)!.initial !== receipt.initial)) {
      receipt.tie = row.kind === "Ameaça" ? (groupTie ??= roll(enemy)) : roll(row);
    }
  }
  const tie = (r: Fighter) => receiptsById.get(r.id)?.tie?.total ?? 0;
  rows.sort((a,b) => b.init - a.init || tie(b) - tie(a));
  return { ...restart({ ...state, rows }), receiptsById };
}

export const setHealth = (hp: number, max: number, delta: number) => Math.max(0, Math.min(max, hp + delta));
