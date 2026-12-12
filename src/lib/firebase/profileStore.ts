import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { requireFirebaseDb } from "./config";

// Sign-in and password recovery only need Firebase Auth.
export function profileStore() {
  return { db: requireFirebaseDb(), doc, serverTimestamp, setDoc };
}
