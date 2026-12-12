import { expect, it, vi } from "vitest";
import { liveChanges } from "./liveChanges";
import { adjust, initialEtmos, type Etmos } from "@/lib/systems/etmos";

function fixture() {
  let db = initialEtmos(),
    view = db;
  let release!: () => void;
  const first = new Promise<void>((r) => {
    release = r;
  });
  const fail = vi.fn();
  const write = vi.fn(async (change: (v: Etmos) => Etmos) => {
    await first;
    const current = db;
    db = change(db);
    queue.receive(db);
    return { current, next: db };
  });
  const queue = liveChanges(
    write,
    (sheet) => {
      view = sheet;
    },
    fail,
  );
  queue.receive(db);
  return {
    queue,
    fail,
    write,
    release,
    view: () => view,
    db: () => db,
    remote: (patch: Partial<Etmos>) => queue.receive((db = { ...db, ...patch })),
  };
}
it("antecipa cliques sem esperar a rede e agrupa a fila preservando os limites", async () => {
  const f = fixture();
  for (const n of [1, -1, -1, 1]) f.queue.add((v) => adjust(v, "stress", n), "stress");
  expect(f.view().stress).toBe(1);
  expect(f.db().stress).toBe(0);
  f.remote({ notes: "Outro jogador", stress: 4 });
  expect(f.view()).toMatchObject({ stress: 1, notes: "Outro jogador" });
  f.release();
  await f.queue.flush();
  expect(f.view()).toMatchObject({ stress: 4, notes: "Outro jogador" });
  expect(f.db()).toEqual(f.view());
  expect(f.write).toHaveBeenCalledTimes(2);
});
it("reverte apenas a ação recusada e preserva os cliques posteriores", async () => {
  const f = fixture();
  f.write.mockRejectedValueOnce(Error("offline"));
  f.queue.add((v) => adjust(v, "effort", 3));
  f.queue.add((v) => adjust(v, "effort", 1));
  expect(f.view().effort).toBe(4);
  f.release();
  await f.queue.flush();
  expect(f.view().effort).toBe(1);
  expect(f.fail).toHaveBeenCalledOnce();
});
it("descarta a fila ao perder acesso e ignora respostas antigas", async () => {
  const f = fixture();
  f.queue.add((v) => adjust(v, "stress", 1));
  f.queue.add((v) => adjust(v, "stress", 1));
  f.queue.discard();
  f.release();
  await f.queue.flush();
  expect(f.write).toHaveBeenCalledOnce();
});
