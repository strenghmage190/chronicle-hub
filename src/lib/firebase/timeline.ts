import {
  writeBatch, getDocs, type DocumentReference,
  arrayUnion,
  collection,

  doc,
  onSnapshot,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type { CampaignMember, TimelineEvent, TimelineEventType } from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";

function sanitizeOptionalImageUrl(url: string | null | undefined): string | null | undefined {
  if (url === undefined) return undefined;
  if (url === null) return null;
  const trimmed = url.trim().slice(0, 1500);
  if (!trimmed) return null;
  if (trimmed.startsWith("/images/") || trimmed.startsWith("https://")) return trimmed;
  return null;
}

function sanitizeOptionalInt(value: number | null | undefined, min: number, max: number): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || !Number.isFinite(value)) return null;
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

export async function createTimelineEvent(
  campaignId: string,
  input: {
    branch?:string; chapter?:string; causeId?:string; recipientUid?:string;
    significance?:TimelineEvent["significance"]; hour?:number;
    markerIcon?: TimelineEvent["markerIcon"];
    markerColor?: string;
    markerBackground?: TimelineEvent["markerBackground"];
    repeat?: TimelineEvent["repeat"];
    tags?: string;
    bannerId?: string;
    durationDays?: number;
    evidenceObject?:string;
    era: string;
    orderIndex: number;
    endOrderIndex?: number | null;
    eraColor?: string | null;
    coverUrl?: string | null;
    calendarYear?: number | null;
    calendarMonth?: number | null;
    calendarDay?: number | null;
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
  const orderIndex = Math.max(0, Math.min(100000, Math.trunc(input.orderIndex)));
  const cleanEnd = sanitizeOptionalInt(input.endOrderIndex, orderIndex, 100000);
  const cleanCover = sanitizeOptionalImageUrl(input.coverUrl);
  const cleanEraColor =
    input.eraColor === undefined ? undefined : input.eraColor?.trim().slice(0, 32) || null;
  const cleanCalYear = sanitizeOptionalInt(input.calendarYear, -100000, 100000);
  const cleanCalMonth = sanitizeOptionalInt(input.calendarMonth, 0, 50);
  const cleanCalDay = sanitizeOptionalInt(input.calendarDay, 1, 100);

  const ref = doc(collection(db, "campaigns", campaignId, "timelineEvents"));
  const batch = writeBatch(db);
  batch.set(ref, {
    campaignId,
    ...eventExtras(input),
    ...(input.evidenceObject && {evidenceObject:input.evidenceObject.trim().slice(0,160)}),
    era: (input.era.trim() || "Era Atual").slice(0, 100),
    orderIndex,
    ...(cleanEnd !== undefined && { endOrderIndex: cleanEnd }),
    ...(cleanEraColor !== undefined && { eraColor: cleanEraColor }),
    ...(cleanCover !== undefined && { coverUrl: cleanCover }),
    ...(cleanCalYear !== undefined && { calendarYear: cleanCalYear }),
    ...(cleanCalMonth !== undefined && { calendarMonth: cleanCalMonth }),
    ...(cleanCalDay !== undefined && { calendarDay: cleanCalDay }),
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
  recordChange(batch, campaignId, ref.id, "Criação", input.title);
  await batch.commit();
  return ref.id;
}

export async function updateTimelineEvent(
  campaignId: string,
  eventId: string,
  patch: Partial<
    Pick<
      TimelineEvent,
      | "branch" | "chapter" | "causeId" | "recipientUid" | "significance" | "hour"
      | "markerColor" | "markerIcon" | "markerBackground"
      | "repeat"
      | "tags"
      | "bannerId"
      | "durationDays"
      | "evidenceObject"
      | "era"
      | "orderIndex"
      | "endOrderIndex"
      | "eraColor"
      | "coverUrl"
      | "calendarYear"
      | "calendarMonth"
      | "calendarDay"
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
  const sanitized: Record<string, unknown> = {};
  if (patch.evidenceObject !== undefined) {
    sanitized.evidenceObject = patch.evidenceObject.trim().slice(0, 160);
  }
  if (patch.era !== undefined) {
    sanitized.era = (patch.era.trim() || "Era Atual").slice(0, 100);
  }
  if (patch.orderIndex !== undefined) {
    sanitized.orderIndex = Math.max(0, Math.min(100000, Math.trunc(patch.orderIndex)));
  }
  if (patch.endOrderIndex !== undefined) {
    const baseOrder = typeof sanitized.orderIndex === "number" ? sanitized.orderIndex : 0;
    sanitized.endOrderIndex = sanitizeOptionalInt(patch.endOrderIndex, baseOrder, 100000);
  }
  if (patch.eraColor !== undefined) {
    sanitized.eraColor = patch.eraColor?.trim().slice(0, 32) || null;
  }
  if (patch.coverUrl !== undefined) {
    sanitized.coverUrl = sanitizeOptionalImageUrl(patch.coverUrl);
  }
  if (patch.calendarYear !== undefined) {
    sanitized.calendarYear = sanitizeOptionalInt(patch.calendarYear, -100000, 100000);
  }
  if (patch.calendarMonth !== undefined) {
    sanitized.calendarMonth = sanitizeOptionalInt(patch.calendarMonth, 0, 50);
  }
  if (patch.calendarDay !== undefined) {
    sanitized.calendarDay = sanitizeOptionalInt(patch.calendarDay, 1, 100);
  }
  if (patch.inGameDate !== undefined) sanitized.inGameDate = patch.inGameDate.trim().slice(0, 120);
  if (patch.title !== undefined) sanitized.title = patch.title.trim().slice(0, 160);
  if (patch.eventType !== undefined) sanitized.eventType = patch.eventType;
  if (patch.summary !== undefined) sanitized.summary = patch.summary.trim().slice(0, 10000);
  if (patch.linkedNpcIds !== undefined) sanitized.linkedNpcIds = patch.linkedNpcIds.slice(0, 30);
  if (patch.linkedLocationIds !== undefined) sanitized.linkedLocationIds = patch.linkedLocationIds.slice(0, 30);
  if (patch.linkedFactionIds !== undefined) sanitized.linkedFactionIds = patch.linkedFactionIds.slice(0, 30);
  if (patch.isVisible !== undefined) sanitized.isVisible = patch.isVisible;

  const batch = writeBatch(db);
  batch.update(doc(db, "campaigns", campaignId, "timelineEvents", eventId), {
    ...sanitized,
    ...eventExtras(patch),
    updatedAt: serverTimestamp(),
  });
  recordChange(batch, campaignId, eventId, patch.isVisible == null || patch.title != null ? "Edição" : patch.isVisible ? "Revelado" : "Ocultado", patch.title);
  await batch.commit();
}

export async function deleteTimelineEvent(
  campaignId: string,
  eventId: string
): Promise<void> {
  const db = requireFirebaseDb();
  const batch = writeBatch(db);
  batch.delete(doc(db, "campaigns", campaignId, "timelineEvents", eventId));
  batch.delete(doc(db,"campaigns",campaignId,"timelineEffects",eventId));
  recordChange(batch, campaignId, eventId, "Exclusão");
  await batch.commit();
}

export function subscribeTimelineEvents(
  campaignId: string,
  isStoryteller: boolean,
  onData: (events: TimelineEvent[]) => void,
  onError?: (err: Error) => void,
  pageSize = 40,
  viewerUid?: string
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  if (!isStoryteller && viewerUid) {
    let shared:TimelineEvent[]=[];
    let personal:TimelineEvent[]=[];
    const emit=()=>onData([...new Map([...shared,...personal].map(e=>[e.id,e])).values()].sort((a,b)=>a.orderIndex-b.orderIndex));
    const stopShared=subscribeTimelineEvents(campaignId,false,rows=>{shared=rows;emit()},err=>{shared=[];emit();onError?.(err)},pageSize);
    const ref=collection(db,"campaigns",campaignId,"timelineEvents");
    const stopPrivate=onSnapshot(query(ref,where("recipientUid","==",viewerUid),limit(pageSize)),snap=>{
      personal=snap.docs.map(d=>({...d.data(),id:d.id} as TimelineEvent));emit();
    },err=>{personal=[];emit();onError?.(err)});
    return ()=>{stopShared();stopPrivate()};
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

function eventExtras(input: Partial<TimelineEvent>) {
  return {
    ...(input.branch!==undefined && {branch:input.branch.trim().slice(0,60)}),
    ...(input.chapter!==undefined && {chapter:input.chapter.trim().slice(0,60)}),
    ...(input.causeId!==undefined && {causeId:input.causeId}),
    ...(input.recipientUid!==undefined && {recipientUid:input.recipientUid}),
    ...(input.hour!==undefined && {hour:sanitizeOptionalInt(input.hour,0,99)??0}),
    ...(input.significance!==undefined && {significance:input.significance}),
    ...(input.markerColor !== undefined && {markerColor: /^#[0-9a-f]{6}$/i.test(input.markerColor) ? input.markerColor : ""}),
    ...(input.markerBackground !== undefined && {markerBackground:input.markerBackground}),
    ...(input.markerIcon !== undefined && {markerIcon:input.markerIcon}),
    ...(input.repeat !== undefined && { repeat: input.repeat }),
    ...(input.tags !== undefined && { tags: input.tags.trim().slice(0, 300) }),
    ...(input.bannerId !== undefined && { bannerId: input.bannerId.slice(0, 40) }),
    ...(input.durationDays !== undefined && { durationDays: sanitizeOptionalInt(input.durationDays, 0, 100000) ?? 0 }),
  };
}

export async function commentOnEvent(campaignId: string, eventId: string, message: string, member: Pick<CampaignMember,"uid"|"displayName">, reply: number | null = null) {
  if (!message.trim()) return;
  await updateDoc(doc(requireFirebaseDb(), "campaigns", campaignId, "timelineEvents", eventId), {
    comments: arrayUnion({ uid:member.uid, author:member.displayName, time:Date.now(), text:message.trim().slice(0,1000), reply }),
    updatedAt: serverTimestamp(),
  });
}

export type RulerPatch = Partial<Pick<TimelineEvent,
  "calendarYear" | "calendarMonth" | "calendarDay" | "durationDays" | "inGameDate" |
  "orderIndex" | "endOrderIndex" | "title" | "summary"
>>;

export async function applyRulerChange(campaignId: string, eventId: string, expected: RulerPatch, next: RulerPatch) {
  await applyRulerChanges(campaignId,[{id:eventId,before:expected,after:next}]);
}

export async function applyRulerChanges(campaignId:string,changes:{id:string;before:RulerPatch;after:RulerPatch}[]){
  const db=requireFirebaseDb();
  if(changes.length>100) throw Error("Selecione até 100 eventos.");
  await runTransaction(db, async tx => {
    const snapshots=await Promise.all(changes.map(change=>tx.get(doc(db,"campaigns",campaignId,"timelineEvents",change.id))));
    for(const [i,snapshot] of snapshots.entries()){
    const {id:eventId,before:expected,after:next}=changes[i];
    const ref=snapshot.ref;
    if (!snapshot.exists() || Object.entries(expected).some(([key, value]) =>
      (snapshot.get(key) ?? (key === "durationDays" ? 0 : null)) !== value)) {
      throw new Error("Marco alterado por outra pessoa.");
    }
    tx.update(ref, { ...next, updatedAt: serverTimestamp() });
    recordChange(tx, campaignId, eventId, next.title != null ? "Edição rápida" : next.durationDays != null ? "Duração" : next.calendarDay != null ? "Data" : "Ordem", next.title ?? snapshot.get("title"), expected, next);
    }
  });
}

export function recordChange(tx: { set(ref: DocumentReference, data: Record<string, unknown>): unknown }, campaignId:string, eventId:string, action:string, title = "", before: RulerPatch = {}, after: RulerPatch = {}) {
  const ref = doc(collection(requireFirebaseDb(), "campaigns", campaignId, "timelineHistory"));
  tx.set(ref, {eventId, action, title:title.slice(0,160), before, after, time:serverTimestamp()});
}

export async function readTimelineHistory(campaignId: string) {
  const history = collection(requireFirebaseDb(), "campaigns", campaignId, "timelineHistory");
  const snap = await getDocs(query(history, orderBy("time","desc"), limit(50)));
  return snap.docs.map(row => ({id: row.id, ...row.data()} as {
    id:string; eventId:string; action:string; title:string; time:{toDate:()=>Date}; before:RulerPatch; after:RulerPatch;
  }));
}
