import type { CharacterData } from "@/lib/v5/types";

import { applySheetFields } from "@/lib/systems/sheetPatch";
import type { updateCharacter } from "@/lib/firebase/characters";
export type Patch = Parameters<typeof updateCharacter>[2];
type SaveState = "idle" | "saving" | "saved" | "error";

function merge(older: Patch, newer: Patch): Patch {
  const result = { ...older, ...newer };
  if (older.systemDataPatch || newer.systemDataPatch) {
    result.systemDataPatch = { ...older.systemDataPatch, ...newer.systemDataPatch };
  }
  if (older.resourceEdits && newer.resourceEdits)
    result.resourceEdits = [...older.resourceEdits, ...newer.resourceEdits];
  if (older.mutationEdits && newer.mutationEdits)
    result.mutationEdits = { before: older.mutationEdits.before, after: newer.mutationEdits.after };
  return result;
}

export function createCharacterSaveQueue(write: (patch: Patch) => Promise<void>) {
  const queue = createPatchQueue(write, merge);
  return {
    ...queue,
    overlay(incoming: CharacterData): CharacterData {
      const { systemDataPatch, resourceEdits, mutationEdits, ...fields } = queue.getPatch();
      return {
        ...incoming,
        ...fields,
        ...(systemDataPatch && { systemData: applySheetFields(incoming.systemData ?? {}, systemDataPatch) }),
      };
    },
  };
}

export function createPatchQueue<T extends object>(
  write: (patch: T) => Promise<void>,
  merge: (older: T, newer: T) => T,
) {
  let pending: T | undefined;
  let sending: T | undefined;
  let sendingGeneration = 0;
  let generation = 0;
  let state: SaveState = "idle";
  const listeners = new Set<() => void>();
  let revision = 0;
  function setState(next: SaveState) {
    revision++;
    state = next;
    listeners.forEach((notify) => notify());
  }

  async function flush() {
    if (sending || !pending) return;
    while (pending) {
      const version = generation;
      sendingGeneration = version;
      sending = pending;
      pending = undefined;
      setState("saving");
      try {
        await write(sending);
      } catch {
        if (generation !== version) {
          sending = undefined;
          continue;
        }
        pending = pending ? merge(sending, pending) : sending;
        sending = undefined;
        setState("error");
        return;
      }
      sending = undefined;
    }
    if (state === "saving") setState("saved");
  }

  return {
    flush,
    settled() {
      return new Promise<void>((resolve, reject) => {
        function check() {
          if (state === "saving") return;
          listeners.delete(check);
          if (state === "error") reject(new Error("Não foi possível salvar a ficha."));
          else resolve();
        }
        listeners.add(check);
        check();
      });
    },
    discard() {
      generation++;
      pending = undefined;
      setState("idle");
    },
    getState: () => state,
    getVersion: () => revision,
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
      };
    },
    add(patch: T) {
      pending = pending ? merge(pending, patch) : patch;
      setState("saving");
    },
    getPatch(): Partial<T> {
      const active = sendingGeneration === generation ? sending : undefined;
      return active && pending ? merge(active, pending) : (pending ?? active ?? {});
    },
  };
}
