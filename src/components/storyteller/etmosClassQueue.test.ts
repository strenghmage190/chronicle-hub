import { expect, it, vi } from "vitest";
import { classQueue, classView } from "./etmosClassQueue";
import { adjust, initialEtmos, normalizeEtmos, type Etmos } from "@/lib/systems/etmos";
import { mark } from "@/lib/systems/etmosSchool";
import type { CharacterData } from "@/lib/v5/types";
const c = { id: "a", system: "etmos", systemData: { effort: 0, unknown: false } } as unknown as CharacterData;
it("apresenta a turma sem esperar e reaplica depois da falha apenas edições posteriores", async () => {
  const paint = vi.fn();
  let reject!: (error: Error) => void;
  const q = classQueue(
    async (ids, edit) =>
      ids.length === 2
        ? new Promise<Map<string, Etmos>>((_, r) => {
            reject = r;
          })
        : new Map([["a", edit(initialEtmos())]]),
    paint,
  );
  q.observe([c, { ...c, id: "b" }]);
  const first = q.add(["a", "b"], (d) => adjust(d, "effort", 1));
  const second = q.add(["a"], (d) => adjust(d, "effort", 1));
  const third = q.add(["a"], (d) => mark(d, "Mental", "Ponte"));
  const view = classView(c, paint.mock.lastCall?.[0].get("a"));
  expect(view.systemData?.unknown).toBe(false);
  expect(normalizeEtmos(view.systemData)).toMatchObject({ effort: 2, Mental: 1 });
  reject(Error("Sem acesso"));
  await expect(first).rejects.toThrow();
  expect((await second).get("a")?.effort).toBe(1);
  expect((await third).get("a")?.Mental).toBe(1);
  expect(paint.mock.lastCall?.[0].size).toBe(0);
});
it("agrupa sete cliques de Empenho sem somar deltas antes de aplicar o piso", async () => {
  let value = initialEtmos();
  value.effort = 0;
  const save = vi.fn(async (_ids: string[], edit: (d: Etmos) => Etmos) => {
    value = edit(value);
    return new Map([["a", value]]);
  });
  const q = classQueue(save, vi.fn());
  q.observe([c]);
  await Promise.all(
    [1, -1, -1, 1, 1, 1, 1].map((n) => q.add(["a"], (d) => adjust(d, "effort", n), "effort")),
  );
  expect(value.effort).toBe(4);
  expect(save).toHaveBeenCalledTimes(2);
});
