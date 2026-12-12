import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  type Timestamp,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type { SessionEntry, SessionMoment } from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";

export const SESSION_MOMENT_TEXT_LIMIT = 360;
export const SESSION_MOMENT_PAGE_SIZE = 40;

export async function createSessionMoment(
  campaignId: string,
  sessionId: string,
  input: Pick<SessionMoment, "text" | "authorUid" | "authorName">,
): Promise<void> {
  const text = input.text.trim().slice(0, SESSION_MOMENT_TEXT_LIMIT);
  if (!text) throw new Error("Escreva um momento antes de publicar.");
  const db = requireFirebaseDb();
  await addDoc(collection(db, "campaigns", campaignId, "sessions", sessionId, "moments"), {
    text,
    authorUid: input.authorUid,
    authorName: input.authorName,
    createdAt: serverTimestamp(),
  });
}

export function subscribeSessionMoments(
  campaignId: string,
  sessionId: string,
  pageSize: number,
  onData: (moments: SessionMoment[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const db = requireFirebaseDb();
  const moments = collection(db, "campaigns", campaignId, "sessions", sessionId, "moments");
  return onSnapshot(query(moments, orderBy("createdAt", "desc"), limit(pageSize)),
    (snapshot) => onData(snapshot.docs.map((entry) => ({ ...entry.data(), id: entry.id }) as SessionMoment)),
    onError,
  );
}

async function checkSchedule(c:string,id:string){
  try { await (await import("./wikiStudio")).publishDueWiki(c,id); } catch(err){ console.warn("Publicação da Wiki pendente",err) }
}

type SessionDraftInput = Omit<SessionEntry, "id" | "campaignId" | "createdAt" | "updatedAt">;

export interface ExpeditionDiaryDraft {
  id: string;
  title: string;
  summary: string;
  createdAt: Timestamp | null;
}

function newSessionData(campaignId: string, input: SessionDraftInput) {
  return {
    campaignId,
    sessionNumber: Math.max(1, Math.min(9999, Math.trunc(input.sessionNumber))),
    era: (input.era ?? "").trim().slice(0, 100),
    title: input.title.trim().slice(0, 160),
    realDate: input.realDate.trim().slice(0, 32),
    ...(input.calendarYear != null && {
      calendarYear: input.calendarYear, calendarMonth: input.calendarMonth ?? null, calendarDay: input.calendarDay ?? null,
    }),
    inGameDate: input.inGameDate.trim().slice(0, 120),
    summary: input.summary.trim().slice(0, 20000),
    activeQuests: input.activeQuests.slice(0, 50),
    linkedNpcIds: (input.linkedNpcIds ?? []).slice(0, 30),
    linkedLocationIds: (input.linkedLocationIds ?? []).slice(0, 30),
    isPublished: input.isPublished,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export async function createSessionEntry(campaignId: string, input: SessionDraftInput): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(collection(db, "campaigns", campaignId, "sessions"), newSessionData(campaignId, input));
  if (input.isPublished) await checkSchedule(campaignId, ref.id);
  return ref.id;
}

export function subscribeExpeditionDrafts(campaignId: string, onData: (drafts: ExpeditionDiaryDraft[]) => void, onError: (error: Error) => void) {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }
  return onSnapshot(collection(db, "campaigns", campaignId, "expeditionDrafts"), (snapshot) => {
    onData(snapshot.docs.map((draft) => ({ ...draft.data(), id: draft.id }) as ExpeditionDiaryDraft)
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)));
  }, onError);
}

export async function saveExpeditionDraftAsSession(campaignId: string, draftId: string, input: SessionDraftInput) {
  const db = requireFirebaseDb();
  const draft = doc(db, "campaigns", campaignId, "expeditionDrafts", draftId);
  const session = doc(collection(db, "campaigns", campaignId, "sessions"));
  await runTransaction(db, async (tx) => {
    const saved = await tx.get(draft);
    if (!saved.exists()) throw new Error("O rascunho já foi tratado em outra janela.");
    tx.set(session, newSessionData(campaignId, input));
    tx.delete(draft);
  });
  if (input.isPublished) await checkSchedule(campaignId, session.id);
  return session.id;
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
      | "inGameDate" | "calendarYear" | "calendarMonth" | "calendarDay"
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
  if(patch.isPublished || patch.sessionNumber) await checkSchedule(campaignId,sessionId);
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
