import { expect, it, vi } from "vitest";
import { createCharacterSaveQueue } from "./characterSaveQueue";
import { createDefaultCharacterPayload } from "@/lib/v5/rules";

it("retém alterações após falha e prioriza a edição mais recente na nova tentativa", async () => {
  let reject!: (error: Error) => void;
  const write = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise((_, fail) => {
          reject = fail;
        }),
    )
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
  const sheet = createDefaultCharacterPayload({
    campaignId: "c",
    userId: "u",
    name: "Ficha",
    playerName: "Jogador",
  });
  expect(queue.overlay({ ...sheet, id: "f", systemData: { c: 3 } })).toMatchObject({
    name: "Depois",
    systemData: { a: 1, b: 2, c: 3 },
  });
  await queue.flush();
  expect(write).toHaveBeenLastCalledWith({ name: "Depois", systemDataPatch: { a: 1, b: 2 } });
  expect(queue.getState()).toBe("saved");
});

it("conclui as gravações em ordem antes de indicar que a ficha foi salva", async () => {
  let finish!: () => void;
  const write = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    )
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

it("mantém os campos aninhados enquanto chegam snapshots entre duas edições", async () => {
  const write = vi.fn().mockResolvedValue(undefined);
  const queue = createCharacterSaveQueue(write);
  queue.add({ systemDataPatch: { "scene.rank": 0 }, resourceEdits: [{ resourceId: "a", delta: 3 }] });
  queue.add({
    systemDataPatch: { "scene.recovered": false },
    resourceEdits: [{ resourceId: "a", delta: -1 }],
  });
  const sheet = createDefaultCharacterPayload({
    campaignId: "c",
    userId: "u",
    name: "Ficha",
    playerName: "Jogador",
  });
  const view = queue.overlay({
    ...sheet,
    id: "f",
    systemData: { scene: { rank: 3, recovered: true, remote: "preservado" } },
  });
  expect(view.systemData).toEqual({ scene: { rank: 0, recovered: false, remote: "preservado" } });
  expect(view).not.toHaveProperty("resourceEdits");
  await queue.flush();
  expect(write.mock.calls[0][0].resourceEdits).toEqual([
    { resourceId: "a", delta: 3 },
    { resourceId: "a", delta: -1 },
  ]);
});
it("não reenvia edições após o memorial ou revogação de acesso", async () => {
  const write = vi.fn().mockRejectedValue(Error("recusado"));
  const queue = createCharacterSaveQueue(write);
  queue.add({ name: "Antes" });
  const pending = queue.flush();
  queue.add({ name: "Depois" });
  queue.discard();
  await pending;
  await queue.flush();
  expect(write).toHaveBeenCalledOnce();
  expect(queue.getState()).toBe("idle");
});

it("aguarda a confirmação antes de recuperar e bloqueia rascunho com erro", async () => {
  const saved = vi.fn();
  let finish!: () => void;
  const queue = createCharacterSaveQueue(() => new Promise<void>(resolve => { finish = resolve; }));
  queue.add({ hunger: 0 });
  void queue.flush();
  const waiting = queue.settled().then(saved);
  expect(saved).not.toHaveBeenCalled();
  finish();
  await waiting;
  expect(saved).toHaveBeenCalledOnce();
  const broken = createCharacterSaveQueue(async () => { throw new Error(); });
  broken.add({ hunger: 0 });
  await broken.flush();
  await expect(broken.settled()).rejects.toThrow("salvar");
});
