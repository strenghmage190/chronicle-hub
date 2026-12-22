import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { sanitizeInkStrokes } from "@/lib/diary/inkStrokeSimplify";
import type { JournalAnnotationRecord, JournalInkStroke } from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";

function safePageDocId(pageKey: string): string {
  const clean = pageKey.trim().replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 96);
  return clean || "page";
}

export function subscribeJournalAnnotations(
  campaignId: string,
  onData: (byPage: Record<string, JournalInkStroke[]>) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData({});
    return () => {};
  }

  return subscribeCached<Record<string, JournalInkStroke[]>>(
    `journalAnnotations:${campaignId}`,
    (emitData, emitError) =>
      onSnapshot(
        collection(db, "campaigns", campaignId, "journalAnnotations"),
        (snapshot) => {
          const map: Record<string, JournalInkStroke[]> = {};
          for (const d of snapshot.docs) {
            const raw = d.data() as Partial<JournalAnnotationRecord>;
            const key = typeof raw.pageKey === "string" && raw.pageKey ? raw.pageKey : d.id;
            map[key] = sanitizeInkStrokes(Array.isArray(raw.strokes) ? raw.strokes : []);
          }
          emitData(map);
        },
        (err) => emitError(err)
      ),
    onData,
    onError
  );
}

export async function saveJournalPageAnnotations(
  campaignId: string,
  pageKey: string,
  strokes: JournalInkStroke[],
  uid: string
): Promise<void> {
  const db = requireFirebaseDb();
  const safeKey = safePageDocId(pageKey);
  await setDoc(doc(db, "campaigns", campaignId, "journalAnnotations", safeKey), {
    campaignId,
    pageKey: safeKey,
    strokes: sanitizeInkStrokes(strokes),
    updatedBy: uid.trim().slice(0, 128),
    updatedAt: serverTimestamp(),
  });
}

export async function clearJournalPageAnnotations(
  campaignId: string,
  pageKey: string
): Promise<void> {
  const db = requireFirebaseDb();
  const safeKey = safePageDocId(pageKey);
  await deleteDoc(doc(db, "campaigns", campaignId, "journalAnnotations", safeKey));
}
