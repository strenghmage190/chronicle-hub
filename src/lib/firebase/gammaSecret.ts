import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { requireFirebaseDb } from "./config";

function sin(cid: string, id: string) {
  return doc(requireFirebaseDb(), "campaigns", cid, "characters", id, "gammaSecrets", "sin");
}
export function watchSin(cid: string, id: string, receive: (text: string | null) => void) {
  return onSnapshot(
    sin(cid, id),
    { includeMetadataChanges: true },
    (snapshot) => {
      if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites)
        receive(snapshot.data()?.text ?? "");
    },
    () => receive(null),
  );
}
export function saveSin(cid: string, id: string, text: string) {
  return setDoc(sin(cid, id), { text });
}
