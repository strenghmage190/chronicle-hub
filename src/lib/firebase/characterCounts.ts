import { visibleCharacters } from "./visibleCharacters";
import { getCountFromServer } from "firebase/firestore";
import { getFirebaseDb } from "./config";
import { cachedCharacterCount, countKey } from "./characterCountCache";

export function getCampaignCharacterCount(campaignId: string, uid: string, master: boolean) {
  return cachedCharacterCount(countKey(campaignId, uid, master), async () => {
    const db = getFirebaseDb();
    if (!db) return null;
    const snapshot = await getCountFromServer(visibleCharacters(db, campaignId, uid, master));
    return snapshot.data().count;
  });
}
