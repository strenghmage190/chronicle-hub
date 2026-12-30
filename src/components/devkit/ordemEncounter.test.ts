import { expect, it } from "vitest";
import { advance, encounter, arrange, remove, rollOrder, setHealth, toggleUsed } from "./ordemEncounter";

it("ordena iniciativas sem trocar o turno ativo e escolhe o próximo na remoção", () => {
  const start = encounter("arquivo");
  const sorted = arrange(start, { ...start.rows[2], init: 30 });
  expect(sorted.rows[0].init).toBe(30);
  expect(sorted.active).toBe(start.active);
  expect(remove(sorted, sorted.active).active).toBe(sorted.rows[2].id);
  expect(start.rows).toHaveLength(3);
});

it("renova reação na virada e preserva PV e reação ao recuar", () => {
  const start = encounter("legado");
  const used = toggleUsed(start, start.active);
  const last = advance(advance(used, 1), 1);
  const next = advance(last, 1);
  expect(next.round).toBe(2);
  expect(next.used).toEqual([]);
  expect(advance(next, -1)).toEqual(last);
  expect(advance(start, -1)).toEqual(start);
});

it("a Vigília usa três fases simultâneas com marcações por rodada", () => {
  const initial = encounter("vigilia");
  const first = toggleUsed(initial, initial.rows[0].id);
  const second = advance(first, 1);
  expect(second.phase).toBe(1);
  expect(second.used).toEqual(first.used);
  expect(advance(advance(second, 1), 1)).toMatchObject({ round: 2, phase: 0, used: [] });
});

it("inimigos compartilham a menor iniciativa e dados empatados têm desempate", () => {
  const start = encounter("arquivo", true);
  const a = start.reserve[0];
  const b = { ...a, id: "extra", bonus: 0 };
  const result = rollOrder({ ...start, rows: [a,b] }, "arquivo", () => 0);
  expect(result.rows.map(r => r.init)).toEqual([1,1]);
});

it("preserva zero, limita cura e aceita fila vazia", () => {
  expect(setHealth(8, 12, -10)).toBe(0);
  expect(setHealth(0, 12, 20)).toBe(12);
  const empty = encounter("arquivo", true);
  expect(advance(empty, 1)).toEqual(empty);
});

it("mantém a ordem manual ao aplicar dano e salva notas na reserva", () => {
  const start = encounter("arquivo");
  const rows = [...start.rows].reverse();
  const hit = arrange({ ...start, rows }, { ...rows[0], hp: 0 });
  expect(hit.rows[0].id).toBe(rows[0].id);
  const edited = { ...hit.rows[0], notes: "Ferido" };
  expect(remove(hit, edited.id, edited).reserve.at(-1)).toEqual(edited);
});

it("mostra dados e desempate do grupo sem repetir o sorteio nem gravar a prévia", () => {
  const state = encounter("arquivo", true);
  const [enemy, npc] = state.reserve;
  const values = [0, .1, .35, 0, .2, 0, .8, 0];
  const result = rollOrder({ ...state, rows: [enemy, { ...enemy, id: "b" }, npc] }, "arquivo", () => values.shift()!);
  expect(values).toEqual([]);
  expect(result.rows.map(r => r.id)).toEqual([npc.id, enemy.id, "b"]);
  expect(result.receiptsById.get(enemy.id)).toMatchObject({
    initial: { rolls: [1,3], keptIndex: 1, bonus: 5, total: 8 }, tie: { total: 10 },
  });
  expect(result.receiptsById.get("b")?.initial).toBe(result.receiptsById.get(enemy.id)?.initial);
  expect(result.rows[1]).toEqual({ ...enemy, init: 8 });
});
