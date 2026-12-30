import { afterEach, expect, it, vi } from "vitest";
import { createFogQueue, campaignFogQueue } from "./fogQueue";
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

it("reencontra a gravação em voo ao remontar a mesma campanha, sem misturar contas", async () => {
  let finish!: () => void;
  const slow = new Promise<void>(resolve => { finish = resolve; });
  const save = vi.fn().mockReturnValueOnce(slow).mockResolvedValue(undefined);
  const first = campaignFogQueue("uid", "A", save);
  first.schedule("main", DEFAULT_MAP_FOG, true);
  expect(campaignFogQueue("uid", "B", save).pending("main")).toBeUndefined();
  expect(campaignFogQueue("other", "A", save).pending("main")).toBeUndefined();
  const back = campaignFogQueue("uid", "A", save);
  expect(back.pending("main")).toBe(DEFAULT_MAP_FOG);
  const next = { ...DEFAULT_MAP_FOG, enabled: true };
  back.schedule("main", next, true);
  expect(save).toHaveBeenCalledTimes(1);
  finish();
  await vi.waitFor(() => expect(save).toHaveBeenLastCalledWith("main", next));
  expect(back.pending("main")).toBeUndefined();
  expect(campaignFogQueue("uid", "A", save)).not.toBe(first);
});
