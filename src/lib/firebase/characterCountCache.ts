const counts = new Map<string, { count: number; at: number }>();
const pending = new Map<string, Promise<number | null>>();
const ttl = 60_000;

export function clearCharacterCounts() {
  pending.clear();
  counts.clear();
}

export function countKey(campaignId: string, uid: string, master: boolean) {
  return JSON.stringify([campaignId, uid, master]);
}

export function rememberCharacterCount(key: string, count: number) {
  counts.set(key, { count, at: Date.now() });
}

export async function cachedCharacterCount(key: string, load: () => Promise<number | null>): Promise<number | null> {
  const cached = counts.get(key);
  if (cached && Date.now() - cached.at < ttl) return cached.count;
  const running = pending.get(key);
  if (running) return running;
  const request = load()
    .then(count => {
      if (count === null) return null;
      // A session change or a newer live list supersedes the pending aggregate.
      if (pending.get(key) !== request) return null;
      const latest = counts.get(key);
      if (latest && latest !== cached) return latest.count;
      rememberCharacterCount(key, count);
      return count;
    })
    .catch(() => null)
    .finally(() => {
      if (pending.get(key) === request) pending.delete(key);
    });
  pending.set(key, request);
  return request;
}
