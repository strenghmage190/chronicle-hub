import {
  getFirestore,
  initializeFirestore,
  memoryLocalCache,
  type Firestore,
} from "firebase/firestore";

import { getFirebaseApp } from "./clientApp";
export { appCheckHeaders, getFirebaseApp, getFirebaseAuth, isFirebaseConfigured, requireFirebaseAuth } from "./clientApp";

let cachedDb: Firestore | null = null;

export function getFirebaseDb(): Firestore | null {
  if (cachedDb) return cachedDb;
  const app = getFirebaseApp();
  if (!app) return null;

  if (typeof window !== "undefined") {
    try {
      cachedDb = initializeFirestore(app, {
        localCache: memoryLocalCache(),
        experimentalAutoDetectLongPolling: true,
      });
      return cachedDb;
    } catch {
      // Fallback if Firestore was already initialized (e.g. HMR)
    }
  }

  cachedDb = getFirestore(app);
  return cachedDb;
}

export function requireFirebaseDb(): Firestore {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error(
      "Firestore não configurado. Preencha as variáveis NEXT_PUBLIC_FIREBASE_* no arquivo .env.local."
    );
  }
  return db;
}
