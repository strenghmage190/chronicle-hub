import { initializeAppCheck, getToken, CustomProvider, ReCaptchaEnterpriseProvider, type AppCheck } from "firebase/app-check";
import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  memoryLocalCache,
  type Firestore,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let appCheck: AppCheck | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured) return null;
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  const key = process.env.NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY;
  if (typeof window !== "undefined" && key && !appCheck) {
    const local = process.env.NODE_ENV === "development" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
    const provider = local ? new CustomProvider({
      async getToken() {
        const response = await fetch("/api/local-app-check", {
          method: "POST",
          headers: { "X-Local-App-Check": "1" },
        });
        if (!response.ok) throw new Error("Falha ao verificar o App Check local.");
        return response.json();
      },
    }) : new ReCaptchaEnterpriseProvider(key);
    appCheck = initializeAppCheck(app, { provider, isTokenAutoRefreshEnabled: true });
  }
  return app;
}

export async function appCheckHeaders(): Promise<Record<string, string>> {
  getFirebaseApp();
  if (!appCheck) return {};
  try {
    const { token } = await getToken(appCheck);
    return { "X-Firebase-AppCheck": token };
  } catch {
    // Firestore applies the project's enforcement mode to the quota write.
    return {};
  }
}

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  if (!app) return null;
  return getAuth(app);
}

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

export function requireFirebaseAuth(): Auth {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error(
      "Firebase não configurado. Preencha as variáveis NEXT_PUBLIC_FIREBASE_* no arquivo .env.local."
    );
  }
  return auth;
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
