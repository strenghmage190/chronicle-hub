import { afterEach, expect, it, vi } from "vitest";
import { createFogQueue } from "./fogQueue";
import { DEFAULT_MAP_FOG } from "@/lib/firebase/map";

afterEach(() => { vi.useRealTimers(); });

it("preserva A → B → A durante uma gravação lenta e envia o último traço ao sair", async () => {
  vi.useFakeTimers();
  let finish!: () => void;
  const slow = new Promise<void>(resolve => { finish = resolve; });
  const save = vi.fn().mockReturnValueOnce(slow).mockResolvedValue(undefined);
  const queue = createFogQueue(save, vi.fn());
  const updated = { ...DEFAULT_MAP_FOG, enabled: true };
  queue.schedule("A", DEFAULT_MAP_FOG);
  queue.flush("A");
  queue.schedule("B", DEFAULT_MAP_FOG);
  queue.schedule("A", updated);
  await vi.advanceTimersByTimeAsync(351);
  expect(save.mock.calls).toEqual([["A",DEFAULT_MAP_FOG],["B",DEFAULT_MAP_FOG]]);
  expect(queue.pending("A")).toBe(updated);
  finish();
  await vi.advanceTimersByTimeAsync(0);
  expect(save.mock.calls.at(-1)).toEqual(["A",updated]);
  expect(queue.pending("A")).toBeUndefined();
});

it("mantém o traço recusado disponível para tentar novamente", async () => {
  const failed = vi.fn();
  const save = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue(undefined);
  const queue = createFogQueue(save, failed);
  queue.schedule("A", DEFAULT_MAP_FOG, true);
  await vi.waitFor(() => expect(failed).toHaveBeenCalledOnce());
  expect(queue.pending("A")).toBe(DEFAULT_MAP_FOG);
  queue.flush("A");
  await vi.waitFor(() => expect(queue.pending("A")).toBeUndefined());
  expect(save).toHaveBeenCalledTimes(2);
});
