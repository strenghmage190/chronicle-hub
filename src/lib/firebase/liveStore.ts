import type { Unsubscribe } from "firebase/firestore";

const DEFAULT_TTL_MS = 120_000;

interface CachedEntry<T> {
  hasValue: boolean;
  value: T | undefined;
  listeners: Set<(data: T) => void>;
  errorListeners: Set<(err: Error) => void>;
  unsub: Unsubscribe | null;
  cleanupTimer: ReturnType<typeof setTimeout> | null;
}

const entries = new Map<string, CachedEntry<unknown>>();

/**
 * Shares a single upstream live subscription across components and keeps it
 * warm for `ttlMs` after the last consumer unsubscribes so route switches
 * replay the latest snapshot immediately without re-querying Firestore.
 */
export function subscribeCached<T>(
  key: string,
  start: (
    emit: (data: T) => void,
    emitError: (err: Error) => void
  ) => Unsubscribe,
  onData: (data: T) => void,
  onError?: (err: Error) => void,
  ttlMs = DEFAULT_TTL_MS
): Unsubscribe {
  let entry = entries.get(key) as CachedEntry<T> | undefined;

  if (entry) {
    if (entry.cleanupTimer !== null) {
      clearTimeout(entry.cleanupTimer);
      entry.cleanupTimer = null;
    }
    entry.listeners.add(onData);
    if (onError) entry.errorListeners.add(onError);
    if (entry.hasValue) {
      onData(entry.value as T);
    }
  } else {
    const newEntry: CachedEntry<T> = {
      hasValue: false,
      value: undefined,
      listeners: new Set([onData]),
      errorListeners: new Set(onError ? [onError] : []),
      unsub: null,
      cleanupTimer: null,
    };
    entries.set(key, newEntry as CachedEntry<unknown>);
    entry = newEntry;

    const emit = (data: T) => {
      if (entries.get(key) !== newEntry) return;
      newEntry.hasValue = true;
      newEntry.value = data;
      for (const listener of Array.from(newEntry.listeners)) {
        listener(data);
      }
    };

    const emitError = (err: Error) => {
      if (entries.get(key) !== newEntry) return;
      for (const errListener of Array.from(newEntry.errorListeners)) {
        errListener(err);
      }
      if (newEntry.cleanupTimer !== null) {
        clearTimeout(newEntry.cleanupTimer);
        newEntry.cleanupTimer = null;
      }
      newEntry.unsub?.();
      newEntry.unsub = null;
      entries.delete(key);
    };

    try {
      newEntry.unsub = start(emit, emitError);
    } catch (err) {
      entries.delete(key);
      throw err;
    }
  }

  let active = true;
  const targetEntry = entry;

  return () => {
    if (!active) return;
    active = false;

    targetEntry.listeners.delete(onData);
    if (onError) targetEntry.errorListeners.delete(onError);

    if (targetEntry.listeners.size === 0 && entries.get(key) === targetEntry) {
      if (ttlMs <= 0) {
        targetEntry.unsub?.();
        targetEntry.unsub = null;
        entries.delete(key);
        return;
      }

      if (targetEntry.cleanupTimer !== null) {
        clearTimeout(targetEntry.cleanupTimer);
      }
      targetEntry.cleanupTimer = setTimeout(() => {
        targetEntry.cleanupTimer = null;
        if (targetEntry.listeners.size === 0 && entries.get(key) === targetEntry) {
          targetEntry.unsub?.();
          targetEntry.unsub = null;
          entries.delete(key);
        }
      }, ttlMs);
    }
  };
}

/** Returns the latest cached snapshot for `key` if one is currently warm. */
export function getCachedSnapshot<T>(key: string): T | undefined {
  const entry = entries.get(key) as CachedEntry<T> | undefined;
  return entry?.hasValue ? (entry.value as T) : undefined;
}

/** Immediately terminates all active and idle cached subscriptions. */
export function clearLiveStore(): void {
  for (const entry of entries.values()) {
    if (entry.cleanupTimer !== null) {
      clearTimeout(entry.cleanupTimer);
      entry.cleanupTimer = null;
    }
    entry.unsub?.();
    entry.unsub = null;
    entry.listeners.clear();
    entry.errorListeners.clear();
  }
  entries.clear();
}

export function getLiveStoreSize(): number {
  return entries.size;
}
