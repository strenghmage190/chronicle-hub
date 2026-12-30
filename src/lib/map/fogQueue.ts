import type { CampaignMapFog } from "@/lib/v5/types";

type Save = (id: string, fog: CampaignMapFog) => Promise<void>;
type Failure = (id: string, error: unknown) => void;
const pendingQueues = new Map<string, ReturnType<typeof createFogQueue>>();

// Retain only queues with outstanding work, including across route changes.
export function campaignFogQueue(uid: string, campaign: string, save: Save) {
  const key = JSON.stringify([uid, campaign]);
  return pendingQueues.get(key) ?? createFogQueue(save, undefined, key);
}

// A slow acknowledgement must never replace a newer brush stroke.
export function createFogQueue(
  save: Save,
  failed?: Failure,
  key?: string,
) {
  const drafts = new Map<string, CampaignMapFog>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const writing = new Set<string>();
  const listeners = new Set<Failure>();
  const errors = new Map<string, unknown>();

  function flush(id: string) {
    clearTimeout(timers.get(id));
    timers.delete(id);
    const draft = drafts.get(id);
    if (!draft || writing.has(id)) return;
    writing.add(id);
    errors.delete(id);
    void save(id, draft).then(() => {
      if (drafts.get(id) === draft) drafts.delete(id);
    }, error => {
      if (drafts.get(id) !== draft) return;
      errors.set(id, error);
      failed?.(id, error);
      for (const listener of listeners) listener(id, error);
    }).finally(() => {
      writing.delete(id);
      if (key && !drafts.size && pendingQueues.get(key) === queue) pendingQueues.delete(key);
      if (drafts.get(id) !== draft && drafts.has(id) && !timers.has(id)) flush(id);
    });
  }

  const queue = {
    onError(listener: Failure) {
      listeners.add(listener);
      for (const [id, error] of errors) listener(id, error);
      return () => { listeners.delete(listener); };
    },
    pending: (id: string) => drafts.get(id),
    flush,
    schedule(id: string, fog: CampaignMapFog, immediate = false) {
      if (key) pendingQueues.set(key, queue);
      drafts.set(id, fog);
      clearTimeout(timers.get(id));
      if (immediate) flush(id);
      else timers.set(id, setTimeout(() => flush(id), 350));
    },
  };
  return queue;
}
