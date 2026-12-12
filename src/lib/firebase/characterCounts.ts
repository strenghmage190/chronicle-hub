import { collection, getCountFromServer } from "firebase/firestore";
import { getFirebaseDb } from "./config";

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

export async function getCampaignCharacterCount(campaignId: string): Promise<number | null> {
  const cached = counts.get(campaignId);
  if (cached && Date.now() - cached.at < ttl) return cached.count;
  const running = pending.get(campaignId);
  if (running) return running;
  const db = getFirebaseDb();
  if (!db) return null;
  const request = getCountFromServer(collection(db, "campaigns", campaignId, "characters"))
    .then(snapshot => {
      // A session change or a newer live list supersedes the pending aggregate.
      if (pending.get(campaignId) !== request) return null;
      const latest = counts.get(campaignId);
      if (latest && latest !== cached) return latest.count;
      const count = snapshot.data().count;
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
