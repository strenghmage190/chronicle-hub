import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearLiveStore, getLiveStoreSize, subscribeCached } from "./liveStore";

describe("liveStore", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    clearLiveStore();
  });

  afterEach(() => {
    clearLiveStore();
    vi.useRealTimers();
  });

  it("shares one upstream subscription and replays cached snapshot synchronously", () => {
    let emitData: ((val: string[]) => void) | null = null;
    const upstreamUnsub = vi.fn();
    const start = vi.fn((emit: (val: string[]) => void) => {
      emitData = emit;
      return upstreamUnsub;
    });

    const firstListener = vi.fn();
    const secondListener = vi.fn();

    const unsub1 = subscribeCached("npcs:c1:gm", start, firstListener);
    expect(start).toHaveBeenCalledTimes(1);

    emitData!(["Alice", "Bob"]);
    expect(firstListener).toHaveBeenCalledWith(["Alice", "Bob"]);

    // Second concurrent subscriber receives latest snapshot immediately without re-starting upstream
    const unsub2 = subscribeCached("npcs:c1:gm", start, secondListener);
    expect(start).toHaveBeenCalledTimes(1);
    expect(secondListener).toHaveBeenCalledWith(["Alice", "Bob"]);

    unsub1();
    unsub2();
    expect(upstreamUnsub).not.toHaveBeenCalled();
    expect(getLiveStoreSize()).toBe(1);
  });

  it("keeps subscription warm during TTL and cleans up after expiration", () => {
    let emitData: ((val: number) => void) | null = null;
    const upstreamUnsub = vi.fn();
    const start = vi.fn((emit: (val: number) => void) => {
      emitData = emit;
      return upstreamUnsub;
    });

    const listenerA = vi.fn();
    const unsubA = subscribeCached("factions:c1:gm", start, listenerA, undefined, 5000);
    emitData!(42);
    unsubA();

    // Re-subscribe before TTL expires: cancels teardown and replays synchronously
    vi.advanceTimersByTime(3000);
    const listenerB = vi.fn();
    const unsubB = subscribeCached("factions:c1:gm", start, listenerB, undefined, 5000);
    expect(start).toHaveBeenCalledTimes(1);
    expect(listenerB).toHaveBeenCalledWith(42);
    expect(upstreamUnsub).not.toHaveBeenCalled();

    // Unsubscribe again and let full TTL expire
    unsubB();
    vi.advanceTimersByTime(5000);
    expect(upstreamUnsub).toHaveBeenCalledTimes(1);
    expect(getLiveStoreSize()).toBe(0);
  });

  it("flushes everything on clearLiveStore and ignores duplicate unsubscribes", () => {
    const upstreamUnsub = vi.fn();
    const start = vi.fn((emit: (val: string) => void) => {
      emit("sync-initial");
      return upstreamUnsub;
    });

    const listener = vi.fn();
    const unsub = subscribeCached("docs:c1:gm", start, listener, undefined, 10_000);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith("sync-initial");

    // Calling unsubscribe twice must be safe
    unsub();
    unsub();
    expect(getLiveStoreSize()).toBe(1);

    clearLiveStore();
    expect(upstreamUnsub).toHaveBeenCalledTimes(1);
    expect(getLiveStoreSize()).toBe(0);
  });
});
