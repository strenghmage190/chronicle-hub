import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type { SessionEntry } from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";

export async function createSessionEntry(
  campaignId: string,
  input: Omit<SessionEntry, "id" | "campaignId" | "createdAt" | "updatedAt">
): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(collection(db, "campaigns", campaignId, "sessions"), {
    campaignId,
    sessionNumber: Math.max(1, Math.min(9999, Math.trunc(input.sessionNumber))),
    era: (input.era ?? "").trim().slice(0, 100),
    title: input.title.trim().slice(0, 160),
    realDate: input.realDate.trim().slice(0, 32),
    inGameDate: input.inGameDate.trim().slice(0, 120),
    summary: input.summary.trim().slice(0, 20000),
    activeQuests: input.activeQuests.slice(0, 50),
    linkedNpcIds: (input.linkedNpcIds ?? []).slice(0, 30),
    linkedLocationIds: (input.linkedLocationIds ?? []).slice(0, 30),
    isPublished: input.isPublished,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateSessionEntry(
  campaignId: string,
  sessionId: string,
  patch: Partial<
    Pick<
      SessionEntry,
      | "sessionNumber"
      | "era"
      | "title"
      | "realDate"
      | "inGameDate"
      | "summary"
      | "activeQuests"
      | "linkedNpcIds"
      | "linkedLocationIds"
      | "isPublished"
    >
  >
): Promise<void> {
  const db = requireFirebaseDb();
  await updateDoc(doc(db, "campaigns", campaignId, "sessions", sessionId), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteSessionEntry(
  campaignId: string,
  sessionId: string
): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "sessions", sessionId));
}

export function subscribeCampaignSessions(
  campaignId: string,
  isStoryteller: boolean,
  onData: (sessions: SessionEntry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<SessionEntry[]>(
    `sessions:${campaignId}:${isStoryteller ? "gm" : "player"}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "sessions");
      const q = isStoryteller ? col : query(col, where("isPublished", "==", true));

      return onSnapshot(
        q,
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<SessionEntry, "id">) }))
            .sort((a, b) => b.sessionNumber - a.sessionNumber);
          emitData(list);
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}
