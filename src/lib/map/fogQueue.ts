import type { CampaignMapFog } from "@/lib/v5/types";

// A slow acknowledgement must never replace a newer brush stroke.
export function createFogQueue(
  save: (id: string, fog: CampaignMapFog) => Promise<void>,
  failed: (id: string, error: unknown) => void,
) {
  const drafts = new Map<string, CampaignMapFog>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const writing = new Set<string>();

  function flush(id: string) {
    clearTimeout(timers.get(id));
    timers.delete(id);
    const draft = drafts.get(id);
    if (!draft || writing.has(id)) return;
    writing.add(id);
    void save(id, draft).then(() => {
      if (drafts.get(id) === draft) drafts.delete(id);
    }, error => {
      if (drafts.get(id) === draft) failed(id, error);
    }).finally(() => {
      writing.delete(id);
      if (drafts.get(id) !== draft && drafts.has(id) && !timers.has(id)) flush(id);
    });
  }

  return {
    pending: (id: string) => drafts.get(id),
    flush,
    schedule(id: string, fog: CampaignMapFog, immediate = false) {
      drafts.set(id, fog);
      clearTimeout(timers.get(id));
      if (immediate) flush(id);
      else timers.set(id, setTimeout(() => flush(id), 350));
    },
  };
}
