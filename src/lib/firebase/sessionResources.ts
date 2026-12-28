import type { BeyondersCombatSession } from "@/lib/systems/beyondersArena";
import { doc, getDocFromServer, runTransaction, serverTimestamp, type DocumentData } from "firebase/firestore";
import { registerCampaignEditor } from "./pendingCampaignWrites";
import { requireFirebaseDb } from "./config";
import type { CharacterData } from "@/lib/v5/types";
import type { ShieldAgent } from "@/lib/systems/beyondersShield";

type Edit<T> = (current: T) => Partial<T>;
type Pending<T> = {
  snapshot: T;
  view: T;
  edits: Edit<T>[];
  timer?: ReturnType<typeof setTimeout>;
  saving: boolean;
  unregister?: () => void;
  error?: unknown;
  waiters: Array<() => void>;
  fail: (error: unknown) => void;
};

// Replay the burst in order: a clamp, damage conversion or coupled pool can
// make +5 followed by -1 different from +4. Only the final patch is written.
export class SessionResources<T extends object> {
  private pending = new Map<string, Pending<T>>();
  private listeners = new Set<() => void>();
  private version = 0;

  constructor(private commit: (path: string, edits: Edit<T>[]) => Promise<T>) {}

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  revision = () => this.version;
  private notify() {
    this.version++;
    this.listeners.forEach(listener => listener());
  }

  view(path: string, snapshot: T) {
    return this.pending.get(path)?.view ?? snapshot;
  }
  observe(path: string, snapshot: T) {
    const batch = this.pending.get(path);
    if (!batch) return;
    batch.snapshot = snapshot;
    if (!batch.saving) batch.view = applyEdits(snapshot, batch.edits);
  }

  add(path: string, snapshot: T, edit: Edit<T>, fail: Pending<T>["fail"]) {
    const batch: Pending<T> = this.pending.get(path) ?? { snapshot, view: snapshot, edits: [], saving: false, fail, waiters: [] };
    batch.edits.push(edit);
    batch.view = { ...batch.view, ...edit(batch.view) };
    this.pending.set(path, batch);
    // Keep the barrier alive after the pocket or dashboard unmounts.
    const campaign = path.split("/")[1];
    if (campaign && !batch.unregister) {
      batch.unregister = registerCampaignEditor(campaign, () => new Promise<void>((resolve, reject) => {
        batch.waiters.push(() => batch.error ? reject(batch.error) : resolve());
        this.flush(path);
      }));
    }
    clearTimeout(batch.timer);
    batch.timer = setTimeout(() => this.flush(path), 250);
    this.notify();
  }

  flush(path: string) {
    const batch = this.pending.get(path);
    if (!batch) return;
    clearTimeout(batch.timer);
    batch.timer = undefined;
    if (batch.saving) return;
    batch.saving = true;
    const edits = batch.edits.splice(0);
    void this.commit(path, edits).then(
      saved => { batch.snapshot = saved; },
      error => {
        batch.error = error ?? new Error("Falha ao salvar os recursos.");
        batch.fail(error);
      },
    ).finally(() => {
      batch.saving = false;
      if (!batch.edits.length) {
        this.pending.delete(path);
        batch.unregister?.();
        batch.waiters.forEach(finish => finish());
      } else {
        batch.view = applyEdits(batch.snapshot, batch.edits);
        if (!batch.timer) this.flush(path);
      }
      this.notify();
    });
  }
}

function applyEdits<T extends object>(current: T, edits: Edit<T>[]) {
  return edits.reduce((value, edit) => ({ ...value, ...edit(value) }), current);
}

function firestoreResources<T extends object>(
  decode: (data: DocumentData, id: string) => T,
  encode: (before: T, after: T) => DocumentData,
) {
  return new SessionResources<T>(async (path, edits) => {
    const db = requireFirebaseDb();
    const ref = doc(db, path);
    const saved = await runTransaction(db, async tx => {
      const snapshot = await tx.get(ref);
      if (!snapshot.exists()) throw Error("Ficha indisponível.");
      const before = decode(snapshot.data(), ref.id);
      const after = applyEdits(before, edits);
      const patch = encode(before, after);
      if (Object.keys(patch).length) tx.update(ref, patch);
      return after;
    });
    // Synchronize the local Firestore cache/listeners before dropping the overlay.
    // A failed refresh cannot undo a transaction already committed.
    const refreshed = await getDocFromServer(ref).catch(() => null);
    return refreshed?.exists() ? decode(refreshed.data(), ref.id) : saved;
  });
}

export const characterResources = firestoreResources<CharacterData>(
  (data, id) => ({ ...data, id }) as CharacterData,
  (before, after) => ({
    ...Object.fromEntries(Object.entries(after).filter(([key, value]) => before[key as keyof CharacterData] !== value)),
    updatedAt: serverTimestamp(),
  }),
);

export const beyonderResources = firestoreResources<ShieldAgent>(
  data => data.agent,
  (before, after) => Object.fromEntries(Object.entries(after.character)
    .filter(([key, value]) => value !== before.character[key])
    .map(([key, value]) => [`agent.character.${key}`, value])),
);

export const arenaResources = firestoreResources<BeyondersCombatSession>(
  data => data as BeyondersCombatSession,
  (before, after) => {
    if (before.status !== "active") throw Error("A sessão não está ativa.");
    return { combatants: after.combatants, updatedAt: serverTimestamp() };
  },
);
