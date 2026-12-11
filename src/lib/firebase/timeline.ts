import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type { TimelineEvent, TimelineEventType } from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";

export async function createTimelineEvent(
  campaignId: string,
  input: {
    evidenceObject?:string;
    era: string;
    orderIndex: number;
    inGameDate: string;
    title: string;
    eventType: TimelineEventType;
    summary: string;
    linkedNpcIds: string[];
    linkedLocationIds: string[];
    linkedFactionIds: string[];
    isVisible: boolean;
  }
): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(collection(db, "campaigns", campaignId, "timelineEvents"), {
    campaignId,
    ...(input.evidenceObject && {evidenceObject:input.evidenceObject.trim().slice(0,160)}),
    era: (input.era.trim() || "Era Atual").slice(0, 100),
    orderIndex: Math.max(0, Math.min(100000, Math.trunc(input.orderIndex))),
    inGameDate: input.inGameDate.trim().slice(0, 120),
    title: input.title.trim().slice(0, 160),
    eventType: input.eventType,
    summary: input.summary.trim().slice(0, 10000),
    linkedNpcIds: input.linkedNpcIds.slice(0, 30),
    linkedLocationIds: input.linkedLocationIds.slice(0, 30),
    linkedFactionIds: input.linkedFactionIds.slice(0, 30),
    isVisible: input.isVisible,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateTimelineEvent(
  campaignId: string,
  eventId: string,
  patch: Partial<
    Pick<
      TimelineEvent,
      | "evidenceObject"
      | "era"
      | "orderIndex"
      | "inGameDate"
      | "title"
      | "eventType"
      | "summary"
      | "linkedNpcIds"
      | "linkedLocationIds"
      | "linkedFactionIds"
      | "isVisible"
    >
  >
): Promise<void> {
  const db = requireFirebaseDb();
  await updateDoc(doc(db, "campaigns", campaignId, "timelineEvents", eventId), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTimelineEvent(
  campaignId: string,
  eventId: string
): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "timelineEvents", eventId));
}

export function subscribeTimelineEvents(
  campaignId: string,
  isStoryteller: boolean,
  onData: (events: TimelineEvent[]) => void,
  onError?: (err: Error) => void,
  pageSize = 40
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<TimelineEvent[]>(
    `timeline:${campaignId}:${isStoryteller ? "gm" : "player"}:${pageSize}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "timelineEvents");
      const q = query(col, ...(isStoryteller ? [] : [where("isVisible", "==", true)]), orderBy("orderIndex", "desc"), limit(pageSize));

      return onSnapshot(
        q,
        (snap) => {
          const list = snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<TimelineEvent, "id">),
            }))
            .sort((a, b) => a.orderIndex - b.orderIndex);
          emitData(list);
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}
