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

export async function createSessionEntry(
  campaignId: string,
  input: Omit<SessionEntry, "id" | "campaignId" | "createdAt" | "updatedAt">
): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(collection(db, "campaigns", campaignId, "sessions"), {
    campaignId,
    sessionNumber: Math.max(1, Math.min(9999, Math.trunc(input.sessionNumber))),
    title: input.title.trim().slice(0, 160),
    realDate: input.realDate.trim().slice(0, 32),
    inGameDate: input.inGameDate.trim().slice(0, 120),
    summary: input.summary.trim().slice(0, 20000),
    activeQuests: input.activeQuests.slice(0, 50),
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
      | "title"
      | "realDate"
      | "inGameDate"
      | "summary"
      | "activeQuests"
      | "isPublished"
    >
  >
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized: Record<string, unknown> = {};
  if (patch.sessionNumber !== undefined) {
    const rawNum = Number.isFinite(patch.sessionNumber) ? Math.trunc(patch.sessionNumber) : 1;
    sanitized.sessionNumber = Math.max(1, Math.min(9999, rawNum));
  }
  if (patch.title !== undefined) {
    const cleanTitle = patch.title.trim().slice(0, 160);
    if (!cleanTitle) throw new Error("Informe o título da sessão.");
    sanitized.title = cleanTitle;
  }
  if (patch.realDate !== undefined) {
    sanitized.realDate = patch.realDate.trim().slice(0, 32);
  }
  if (patch.inGameDate !== undefined) {
    sanitized.inGameDate = patch.inGameDate.trim().slice(0, 120);
  }
  if (patch.summary !== undefined) {
    sanitized.summary = patch.summary.trim().slice(0, 20000);
  }
  if (patch.activeQuests !== undefined) {
    sanitized.activeQuests = patch.activeQuests.slice(0, 50);
  }
  if (patch.isPublished !== undefined) {
    sanitized.isPublished = patch.isPublished;
  }
  await updateDoc(doc(db, "campaigns", campaignId, "sessions", sessionId), {
    ...sanitized,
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

  const col = collection(db, "campaigns", campaignId, "sessions");
  const q = isStoryteller ? col : query(col, where("isPublished", "==", true));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<SessionEntry, "id">) }))
        .sort((a, b) => b.sessionNumber - a.sessionNumber);
      onData(list);
    },
    (err) => onError?.(err)
  );
}
