const counts = new Map<string, { count: number; at: number }>();
const pending = new Map<string, Promise<number | null>>();
const ttl = 60_000;

export function clearCharacterCounts() {
  pending.clear();
  counts.clear();
}

export function rememberCharacterCount(campaignId: string, count: number) {
  counts.set(campaignId, { count, at: Date.now() });
}

export async function cachedCharacterCount(campaignId: string, load: () => Promise<number | null>): Promise<number | null> {
  const cached = counts.get(campaignId);
  if (cached && Date.now() - cached.at < ttl) return cached.count;
  const running = pending.get(campaignId);
  if (running) return running;
  const request = load()
    .then(count => {
      if (count === null) return null;
      // A session change or a newer live list supersedes the pending aggregate.
      if (pending.get(campaignId) !== request) return null;
      const latest = counts.get(campaignId);
      if (latest && latest !== cached) return latest.count;
      rememberCharacterCount(campaignId, count);
      return count;
    })
    .catch(() => null)
    .finally(() => {
      if (pending.get(campaignId) === request) pending.delete(campaignId);
    });
  pending.set(campaignId, request);
  return request;
}
