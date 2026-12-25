import { getFunctions, httpsCallable } from "firebase/functions";
import { waitForPendingWrites } from "firebase/firestore";
import { getFirebaseApp, getFirebaseAuth, requireFirebaseDb } from "./config";
import { settleHistoryEditors } from "./pendingHistoryWrites";

export type Entry = {
  id: string; at: number; until: number; kind: string; label: string;
  author: string | null; action: "delete" | "edit" | "create" | "checkpoint" | "point";
};
export type Page = { rows: Entry[]; cursor: string | null };
export type Comparison = { version: string; until: number; fields: { label: string; before: string; after: string }[] };
export type Selection = { id: string; version: string; fields: number[] };

export async function historyRequest<T>(campaignId: string, uid: string, params: Record<string, unknown>) {
  const app = getFirebaseApp();
  if (!app || getFirebaseAuth()?.currentUser?.uid !== uid) throw new Error("Sessão encerrada.");
  if (params.op !== "list") {
    await settleHistoryEditors(campaignId);
    await waitForPendingWrites(requireFirebaseDb());
    if (getFirebaseAuth()?.currentUser?.uid !== uid) throw new Error("Sessão encerrada.");
  }
  const call = httpsCallable<unknown,T>(getFunctions(app), "campaignHistory", { timeout:180000 });
  return (await call({ campaignId, ...params })).data;
}
