import { afterEach, expect, it, vi } from "vitest";
import { settleCampaignEditors } from "./pendingCampaignWrites";
import { SessionResources } from "./sessionResources";

afterEach(() => vi.useRealTimers());

it("agrupa a rajada e preserva cliques posteriores quando a primeira transação falha", async () => {
  vi.useFakeTimers();
  const base = { hp: 10 };
  const fail = vi.fn();
  let rejectFirst!: (error: Error) => void;
  const commit = vi.fn()
    .mockImplementationOnce(() => new Promise((_, reject) => { rejectFirst = reject; }))
    .mockResolvedValueOnce({ hp: 8 });
  const queue = new SessionResources<typeof base>(commit);
  const click = () => queue.add("agent", base, char => ({ hp: char.hp - 1 }), fail);
  for (let i = 0; i < 5; i++) {
    click();
    expect(queue.view("agent", base).hp).toBe(9 - i);
    await vi.advanceTimersByTimeAsync(100);
  }
  expect(commit).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(250);
  expect(commit).toHaveBeenCalledTimes(1);
  click();
  queue.observe("agent", { hp: 9 });
  expect(queue.view("agent", base).hp).toBe(4);
  rejectFirst(Error("offline"));
  await vi.advanceTimersByTimeAsync(0);
  expect(fail).toHaveBeenCalledTimes(1);
  expect(queue.view("agent", base).hp).toBe(8);
  await vi.advanceTimersByTimeAsync(250);
  expect(commit).toHaveBeenCalledTimes(2);
  expect(queue.view("agent", { hp: 8 }).hp).toBe(8);
});

it("aguarda a fila da campanha certa inclusive durante uma segunda rajada", async () => {
  vi.useFakeTimers();
  const path = "campaigns/A/characters/1";
  let finish!: () => void;
  const commit = vi.fn()
    .mockImplementationOnce(() => new Promise(resolve => { finish = () => resolve({ hp: 1 }); }))
    .mockResolvedValueOnce({ hp: 0 });
  const queue = new SessionResources<{hp: number}>(commit);
  const click = () => queue.add(path, { hp: 2 }, row => ({ hp: row.hp - 1 }), vi.fn());
  click();
  await settleCampaignEditors("B");
  expect(commit).not.toHaveBeenCalled();
  const done = vi.fn();
  const saving = settleCampaignEditors("A").then(done);
  expect(commit).toHaveBeenCalledTimes(1);
  click();
  finish();
  await vi.advanceTimersByTimeAsync(0);
  expect(done).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(250);
  await saving;
  expect(commit).toHaveBeenCalledTimes(2);
  expect(done).toHaveBeenCalledOnce();
});

it("interrompe a comparação se a transação do recurso falhar e libera a próxima consulta", async () => {
  const queue = new SessionResources<{hp: number}>(async () => { throw Error("offline"); });
  queue.add("campaigns/C/characters/2", {hp: 1}, () => ({hp: 0}), vi.fn());
  await expect(settleCampaignEditors("C")).rejects.toThrow("offline");
  await expect(settleCampaignEditors("C")).resolves.toBeUndefined();
});
