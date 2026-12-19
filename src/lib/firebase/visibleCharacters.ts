import { collection, or, query, where, type Firestore } from "firebase/firestore";

export function visibleCharacters(db: Firestore, campaignId: string, uid: string, storyteller = false) {
  const ref = collection(db, "campaigns", campaignId, "characters");
  return storyteller ? ref : query(ref, or(where("userId", "==", uid), where("isPrivate", "==", false)));
}
