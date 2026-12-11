import type { CharacterData } from "@/lib/v5/types";

type Patch = Partial<CharacterData> & { systemDataPatch?: Record<string, unknown> };
type SaveState = "idle" | "saving" | "saved" | "error";

function merge(older: Patch, newer: Patch): Patch {
  const result = { ...older, ...newer };
  if (older.systemDataPatch || newer.systemDataPatch) {
    result.systemDataPatch = { ...older.systemDataPatch, ...newer.systemDataPatch };
  }
  return result;
}

export function createCharacterSaveQueue(write: (patch: Patch) => Promise<void>) {
  let pending: Patch = {};
  let sending: Patch | undefined;
  let state: SaveState = "idle";
  const listeners = new Set<() => void>();
  function setState(next: SaveState) {
    state = next;
    listeners.forEach(notify => notify());
  }

  async function flush() {
    if (sending || !Object.keys(pending).length) return;
    while (Object.keys(pending).length) {
      sending = pending;
      pending = {};
      setState("saving");
      try {
        await write(sending);
      } catch {
        pending = merge(sending, pending);
        sending = undefined;
        setState("error");
        return;
      }
      sending = undefined;
    }
    setState("saved");
  }

  return {
    flush,
    getState: () => state,
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => { listeners.delete(notify); };
    },
    add(patch: Patch) {
      pending = merge(pending, patch);
      setState("saving");
    },
    overlay(incoming: CharacterData): CharacterData {
      const { systemDataPatch, ...fields } = merge(sending ?? {}, pending);
      return {
        ...incoming, ...fields,
        ...(systemDataPatch && { systemData: { ...incoming.systemData, ...systemDataPatch } }),
      };
    },
  };
}
