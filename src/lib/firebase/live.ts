import {
  doc,
  onSnapshot,
  getDocFromServer,
  runTransaction,
  Timestamp,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import type {
  CampaignInitiativeState,
  CampaignMapCameraSync,
  CampaignMapPing,
  CampaignSpotlight,
  SpotlightKind,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";

export async function publishSpotlight(
  campaignId: string,
  input: {
    kind: SpotlightKind;
    tarot?: CampaignSpotlight["tarot"];
    title: string;
    subtitle?: string;
    imageUrl?: string | null;
    body?: string;
    triggeredBy: string;
    targetUid?: string | null;
    targetName?: string | null;
  }
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = input.targetUid ? doc(db, "campaigns", campaignId, "whispers", input.targetUid) : doc(db, "campaigns", campaignId, "liveState", "spotlight");
  await setDoc(ref, {
    kind: input.kind,
    ...(input.tarot && { tarot: input.tarot }),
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
  onError?: (err: Error) => void,
  targetUid?: string
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }

  return onSnapshot(
    targetUid ? doc(db, "campaigns", campaignId, "whispers", targetUid) : doc(db, "campaigns", campaignId, "liveState", "spotlight"),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData({ ...snap.data(), ...(targetUid && {targetUid}) } as CampaignSpotlight);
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
  state: Omit<CampaignInitiativeState, "updatedAt">,
  expected?: CampaignInitiativeState,
): Promise<void> {
  const db = requireFirebaseDb();
  const safeEntries = state.entries.slice(0, 60).map((e) => ({
    id: e.id.slice(0, 64),
    name: e.name.trim().slice(0, 100) || "Combatente",
    initiative: Number.isFinite(e.initiative) ? Math.trunc(e.initiative) : 0,
    kind: e.kind,
    ...(e.characterId ? { characterId: e.characterId.slice(0, 128) } : {}),
    ...(e.npcId ? { npcId: e.npcId.slice(0, 128) } : {}),
    conditions: Array.isArray(e.conditions) ? e.conditions.slice(0, 12) : [],
    ...(e.sceneResources && {sceneResources:e.sceneResources}),
    ...(e.deadlines?.length && {deadlines:e.deadlines.filter(d=>e.conditions.includes(d.label)).slice(0,12)}),
    notes: (e.notes ?? "").trim().slice(0, 200),
  }));

  const ref = doc(db, "campaigns", campaignId, "liveState", "initiative");
  const payload = {
    active: Boolean(state.active),
    sceneName: (state.sceneName ?? "").trim().slice(0, 160) || "Cena",
    round: Math.max(1, Math.min(999, Math.trunc(state.round || 1))),
    turnIndex: Math.max(0, Math.min(100, Math.trunc(state.turnIndex || 0))),
    entries: safeEntries,
    updatedAt: serverTimestamp(),
  };
  if (!expected) return setDoc(ref,payload);
  await runTransaction(db,async tx=>{
    const snap=await tx.get(ref);
    const current=snap.data()?.updatedAt;
    const previous=expected.updatedAt;
    if (current instanceof Timestamp ? !(previous instanceof Timestamp && current.isEqual(previous)) : current!==previous) {
      throw new Error("A iniciativa foi atualizada. Confira a ordem e tente novamente.");
    }
    tx.set(ref,payload);
  });
}

export async function readInitiativeState(campaignId:string):Promise<CampaignInitiativeState> {
  const snap=await getDocFromServer(doc(requireFirebaseDb(),"campaigns",campaignId,"liveState","initiative"));
  return (snap.data() as CampaignInitiativeState | undefined) ?? DEFAULT_INITIATIVE_STATE;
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

function normalizeLiveMapId(value: unknown): string {
  if (typeof value !== "string") return "main";
  const trimmed = value.trim().slice(0, 80);
  if (/^(main|sub_[a-zA-Z0-9_-]+)$/.test(trimmed)) return trimmed;
  return "main";
}

export async function publishMapPing(
  campaignId: string,
  input: Omit<CampaignMapPing, "updatedAt">
): Promise<void> {
  const db = requireFirebaseDb();
  const safeId = (input.id || `ping_${Date.now()}`).trim().slice(0, 64) || "ping";
  await setDoc(doc(db, "campaigns", campaignId, "liveState", "mapPing"), {
    id: safeId,
    mapId: normalizeLiveMapId(input.mapId),
    lat: Number.isFinite(input.lat) ? input.lat : 0,
    lng: Number.isFinite(input.lng) ? input.lng : 0,
    userId: input.userId.slice(0, 128),
    userName: (input.userName ?? "").trim().slice(0, 80) || "Jogador",
    color: (input.color ?? "").trim().slice(0, 32) || "#f59e0b",
    createdAtMs: Number.isFinite(input.createdAtMs) ? Math.trunc(input.createdAtMs) : Date.now(),
    updatedAt: serverTimestamp(),
  });
}

export function subscribeMapPing(
  campaignId: string,
  onData: (ping: CampaignMapPing | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }

  return onSnapshot(
    doc(db, "campaigns", campaignId, "liveState", "mapPing"),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data() as CampaignMapPing);
    },
    (err) => onError?.(err)
  );
}

export async function publishMapCamera(
  campaignId: string,
  input: Omit<CampaignMapCameraSync, "updatedAt">
): Promise<void> {
  const db = requireFirebaseDb();
  await setDoc(doc(db, "campaigns", campaignId, "liveState", "mapCamera"), {
    mapId: normalizeLiveMapId(input.mapId),
    lat: Number.isFinite(input.lat) ? input.lat : 0,
    lng: Number.isFinite(input.lng) ? input.lng : 0,
    zoom: Number.isFinite(input.zoom) ? Math.max(0, Math.min(20, input.zoom)) : 12,
    seq: Number.isFinite(input.seq) ? Math.max(1, Math.trunc(input.seq)) : Math.max(1, Date.now()),
    triggeredBy: input.triggeredBy.slice(0, 128),
    triggeredByName: (input.triggeredByName ?? "").trim().slice(0, 80),
    updatedAt: serverTimestamp(),
  });
}

export function subscribeMapCamera(
  campaignId: string,
  onData: (camera: CampaignMapCameraSync | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }

  return onSnapshot(
    doc(db, "campaigns", campaignId, "liveState", "mapCamera"),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data() as CampaignMapCameraSync);
    },
    (err) => onError?.(err)
  );
}
