import { expect, it, vi } from "vitest";
import { enemyPreset } from "./enemies";
import { npcChanges, previewNpcChanges } from "./npcEdits";
import { NpcSaveQueue } from "./npcSaveQueue";

it("mantém a ordem por NPC, inclusive ao trocar de alvo e falhar uma gravação", async () => {
  const queue = new NpcSaveQueue();
  const writes: string[] = [];
  const onError = vi.fn();
  let reject!: (error: Error) => void;
  const first = new Promise<void>((_, fail) => { reject = fail; });
  const base = enemyPreset("assimilacao");
  const a = { ...base, assimilationRatings: { medicina: 2 } };
  const b = { ...a, assimilationRatings: { medicina: 2, reacao: 0 } };
  const changes = npcChanges(a, b);
  const preview = () => queue.pending("A").reduce((v, job) => job.preview(v)!, base);
  queue.enqueue("A", { preview: () => a, onError, write: () => { writes.push("A1"); return first; } });
  queue.enqueue("B", { preview: () => base, onError, write: async () => { writes.push("B"); } });
  queue.enqueue("A", {
    preview: v => v && previewNpcChanges(v, changes), onError,
    write: async () => { writes.push("A2"); expect(preview().assimilationRatings).toEqual({ reacao: 0 }); },
  });
  expect(preview().assimilationRatings).toEqual(b.assimilationRatings);
  expect(writes).toEqual(["A1", "B"]);
  reject(new Error("conflito"));
  await vi.waitFor(() => expect(queue.pending("A")).toBe(queue.empty));
  expect(onError).toHaveBeenCalledTimes(1);
  expect(writes).toEqual(["A1", "B", "A2"]);
  expect(queue.pending("B")).toBe(queue.empty);
});

it("preserva alterações remotas e distingue zero de remoção", () => {
  const base = { ...enemyPreset("assimilacao"), assimilationRatings: { armas: 4, potencia: 3 } };
  const draft = { ...base, assimilationRatings: { potencia: 0 } };
  const current = { ...base, assimilationRatings: { potencia: 3, armas: 4, medicina: 1 } };
  expect(previewNpcChanges(current, npcChanges(base, draft, current)).assimilationRatings)
    .toEqual({ potencia: 0, medicina: 1 });
  expect(() => npcChanges(base, draft, { ...current, assimilationRatings: { armas: 2 } }))
    .toThrow("Este campo mudou");
});

it("aguarda o NPC correto antes de recuperar", async () => {
  const queue = new NpcSaveQueue();
  let finish!: () => void;
  queue.enqueue("A",{preview:v => v,write:() => new Promise(resolve => { finish = resolve; }),onError:vi.fn()});
  const done = vi.fn();
  const waiting = queue.settled("A").then(done);
  await queue.settled("B");
  expect(done).not.toHaveBeenCalled();
  finish();
  await waiting;
  expect(done).toHaveBeenCalledOnce();
});
