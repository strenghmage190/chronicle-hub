import { expect, it, vi } from "vitest";
import { initiativeQueue } from "./initiativeQueue";
const initial = { sceneName: "A", turnIndex: 0, round: 1, entries: [], active: true, updatedAt: 1 };
it("mantém cliques rápidos, ignora eco e grava a última rodada com a revisão confirmada", async () => {
  let unlock!: () => void;
  const write = vi.fn(async () => {});
  write.mockImplementationOnce(
    () =>
      new Promise<void>((r) => {
        unlock = r;
      }),
  );
  const read = vi.fn(async () => ({ ...initial, round: 6, updatedAt: 3 }));
  const q = initiativeQueue(write, read, (a, b) => a.round === b.round, vi.fn());
  q.receive(initial);
  for (let round = 2; round <= 6; round++) q.save({ ...initial, round });
  const echo = { ...initial, round: 2, updatedAt: 2 };
  q.receive(echo);
  expect(q.snapshot().scene?.round).toBe(6);
  unlock();
  await vi.waitFor(() => expect(q.snapshot().saving).toBe(false));
  expect(write).toHaveBeenCalledTimes(2);
  expect(write).toHaveBeenLastCalledWith({ ...initial, round: 6 }, echo);
  expect(read).toHaveBeenCalledTimes(1);
});
it("não sobrescreve edição concorrente nem transfere a prévia entre campanhas", async () => {
  const fail = vi.fn(),
    other = { ...initial, sceneName: "B", updatedAt: 4 };
  const write = vi.fn(async () => {});
  const fresh = async () => other;
  const q = initiativeQueue(write, fresh, (a, b) => a.sceneName === b.sceneName, fail);
  q.receive(initial);
  q.save({ ...initial, round: 2 });
  q.save({ ...initial, round: 3 });
  q.receive(other);
  await vi.waitFor(() => expect(fail).toHaveBeenCalledOnce());
  expect(q.snapshot().scene).toEqual(other);
  expect(write).toHaveBeenCalledOnce();
});
it("restaura o último estado confirmado após recusa", async () => {
  const fail = vi.fn();
  const q = initiativeQueue(
    async () => {
      throw Error();
    },
    async () => initial,
    () => true,
    fail,
  );
  q.receive(initial);
  q.save({ ...initial, round: 4 });
  await vi.waitFor(() => expect(fail).toHaveBeenCalledOnce());
  expect(q.snapshot().scene).toBe(initial);
});
