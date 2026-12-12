import { collection, getCountFromServer } from "firebase/firestore";
import { getFirebaseDb } from "./config";
import { cachedCharacterCount } from "./characterCountCache";

export function getCampaignCharacterCount(campaignId: string) {
  return cachedCharacterCount(campaignId, async () => {
    const db = getFirebaseDb();
    if (!db) return null;
    const snapshot = await getCountFromServer(collection(db, "campaigns", campaignId, "characters"));
    return snapshot.data().count;
  });
}
