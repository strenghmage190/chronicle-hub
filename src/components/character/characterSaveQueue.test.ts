import { expect, it, vi } from "vitest";
import { createCharacterSaveQueue } from "./characterSaveQueue";
import { createDefaultCharacterPayload } from "@/lib/v5/rules";

it("retém alterações após falha e prioriza a edição mais recente na nova tentativa", async () => {
  let reject!: (error: Error) => void;
  const write = vi.fn().mockImplementationOnce(() => new Promise((_, fail) => { reject = fail; }))
    .mockResolvedValue(undefined);
  const queue = createCharacterSaveQueue(write);
  queue.add({ name: "Antes", systemDataPatch: { a: 1 } });
  const first = queue.flush();
  queue.add({ name: "Depois", systemDataPatch: { b: 2 } });
  await queue.flush();
  expect(write).toHaveBeenCalledTimes(1);
  reject(new Error("offline"));
  await first;
  expect(queue.getState()).toBe("error");
  const sheet = createDefaultCharacterPayload({ campaignId: "c", userId: "u", name: "Ficha", playerName: "Jogador" });
  expect(queue.overlay({ ...sheet, id: "f", systemData: { c: 3 } })).toMatchObject({
    name: "Depois", systemData: { a: 1, b: 2, c: 3 },
  });
  await queue.flush();
  expect(write).toHaveBeenLastCalledWith({ name: "Depois", systemDataPatch: { a: 1, b: 2 } });
  expect(queue.getState()).toBe("saved");
});

it("conclui as gravações em ordem antes de indicar que a ficha foi salva", async () => {
  let finish!: () => void;
  const write = vi.fn().mockImplementationOnce(() => new Promise<void>(resolve => { finish = resolve; }))
    .mockResolvedValue(undefined);
  const queue = createCharacterSaveQueue(write);
  queue.add({ hunger: 1 });
  const draining = queue.flush();
  queue.add({ hunger: 2 });
  await queue.flush();
  expect(write).toHaveBeenCalledTimes(1);
  expect(queue.getState()).toBe("saving");
  finish();
  await draining;
  expect(write.mock.calls).toEqual([[{ hunger: 1 }], [{ hunger: 2 }]]);
  expect(queue.getState()).toBe("saved");
});
