import { afterEach, expect, it, vi } from "vitest";
import { startLocalTv } from "./local";

const active = vi.hoisted(() => new Map<string, (snap: unknown) => void>());
vi.mock("@/lib/firebase/config", () => ({ requireFirebaseDb: () => "db" }));
vi.mock("firebase/firestore", () => {
  const path = (...parts: string[]) => parts.join("/");
  return {
    doc: path,
    collection: path,
    query: (name: string) => name,
    limit: vi.fn(),
    orderBy: vi.fn(),
    onSnapshot(name: string, _: unknown, listener: (snap: unknown) => void) {
      active.set(name, listener);
      return () => active.delete(name);
    },
  };
});
afterEach(() => {
  vi.unstubAllGlobals();
  active.clear();
});

it("exige servidor em A → B → A, descarta callbacks anteriores e limpa o canal quando muda o papel", () => {
  const send = vi.fn();
  vi.stubGlobal(
    "BroadcastChannel",
    class {
      postMessage = send;
      close = vi.fn();
    },
  );
  vi.stubGlobal("window", {
    setInterval: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
  vi.stubGlobal("navigator", { onLine: true });
  const snap = (data: unknown, fromCache = false) => ({
    data: () => data,
    metadata: { fromCache, hasPendingWrites: false },
    docs: [],
  });
  let previous: ((snap: unknown) => void) | undefined;
  for (const campaign of ["A", "B", "A"]) {
    const stop = startLocalTv(campaign, "co", "canal");
    const base = "db/campaigns/" + campaign;
    const scene = active.get(base + "/liveState/spotlight")!;
    expect(active.size).toBe(6);
    expect([...active.keys()].join()).not.toMatch(/whispers|secretDiceLogs/);
    for (const [key, fn] of active)
      fn(snap(key === base ? { memberIds: ["co"] } : { role: "storyteller" }));
    scene(snap({ active: true, title: campaign }, true));
    expect(send).toHaveBeenLastCalledWith({ frame: null });
    scene(snap({ active: true, title: campaign }));
    previous?.(snap({ active: true, title: "atrasada" }));
    expect(send.mock.lastCall?.[0].frame.scene.title).toBe(campaign);
    active.get(base + "/members/co")!(snap({ role: "player" }));
    expect(send).toHaveBeenLastCalledWith({ frame: null });
    previous = scene;
    stop();
    expect(active.size).toBe(0);
    expect(send).toHaveBeenLastCalledWith({ ended: true });
  }
});
