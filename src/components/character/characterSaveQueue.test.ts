import { expect, it, vi } from "vitest";
import { createCharacterSaveQueue } from "./characterSaveQueue";
import type { CharacterData } from "@/lib/v5/types";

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
  expect(queue.overlay({ systemData: { c: 3 } } as CharacterData)).toEqual({
    name: "Depois", systemData: { a: 1, b: 2, c: 3 },
  });
  await queue.flush();
  expect(write).toHaveBeenLastCalledWith({ name: "Depois", systemDataPatch: { a: 1, b: 2 } });
  expect(queue.getState()).toBe("saved");
});
