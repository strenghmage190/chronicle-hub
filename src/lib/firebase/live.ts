import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import type {
  CampaignInitiativeState,
  CampaignSpotlight,
  SpotlightKind,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";

export async function publishSpotlight(
  campaignId: string,
  input: {
    kind: SpotlightKind;
    title: string;
    subtitle?: string;
    imageUrl?: string | null;
    body?: string;
    triggeredBy: string;
  }
): Promise<void> {
  const db = requireFirebaseDb();
  await setDoc(doc(db, "campaigns", campaignId, "liveState", "spotlight"), {
    kind: input.kind,
    title: input.title.trim().slice(0, 160),
    subtitle: (input.subtitle ?? "").trim().slice(0, 200),
    imageUrl: input.imageUrl?.trim() ? input.imageUrl.trim().slice(0, 1500) : null,
    body: (input.body ?? "").trim().slice(0, 5000),
    active: true,
    triggeredBy: input.triggeredBy.slice(0, 128),
    updatedAt: serverTimestamp(),
  });
}

export async function clearSpotlight(
  campaignId: string,
  triggeredBy: string
): Promise<void> {
  const db = requireFirebaseDb();
  await setDoc(doc(db, "campaigns", campaignId, "liveState", "spotlight"), {
    kind: "custom",
    title: "",
    subtitle: "",
    imageUrl: null,
    body: "",
    active: false,
    triggeredBy: triggeredBy.slice(0, 128),
    updatedAt: serverTimestamp(),
  });
}

export function subscribeSpotlight(
  campaignId: string,
  onData: (spotlight: CampaignSpotlight | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }

  return onSnapshot(
    doc(db, "campaigns", campaignId, "liveState", "spotlight"),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data() as CampaignSpotlight);
    },
    (err) => onError?.(err)
  );
}

export const DEFAULT_INITIATIVE_STATE: CampaignInitiativeState = {
  active: false,
  sceneName: "Cena em Andamento",
  round: 1,
  turnIndex: 0,
  entries: [],
};

export async function saveInitiativeState(
  campaignId: string,
  state: Omit<CampaignInitiativeState, "updatedAt">
): Promise<void> {
  const db = requireFirebaseDb();
  const safeEntries = state.entries.slice(0, 60).map((e) => ({
    id: e.id.slice(0, 64),
    name: e.name.trim().slice(0, 100) || "Combatente",
    initiative: Number.isFinite(e.initiative) ? Math.trunc(e.initiative) : 0,
    kind: e.kind,
    conditions: Array.isArray(e.conditions) ? e.conditions.slice(0, 12) : [],
    notes: (e.notes ?? "").trim().slice(0, 200),
  }));

  await setDoc(doc(db, "campaigns", campaignId, "liveState", "initiative"), {
    active: Boolean(state.active),
    sceneName: (state.sceneName ?? "").trim().slice(0, 160) || "Cena",
    round: Math.max(1, Math.min(999, Math.trunc(state.round || 1))),
    turnIndex: Math.max(0, Math.min(100, Math.trunc(state.turnIndex || 0))),
    entries: safeEntries,
    updatedAt: serverTimestamp(),
  });
}

export function subscribeInitiativeState(
  campaignId: string,
  onData: (state: CampaignInitiativeState) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(DEFAULT_INITIATIVE_STATE);
    return () => {};
  }

  return onSnapshot(
    doc(db, "campaigns", campaignId, "liveState", "initiative"),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_INITIATIVE_STATE);
        return;
      }
      onData(snap.data() as CampaignInitiativeState);
    },
    (err) => onError?.(err)
  );
}
