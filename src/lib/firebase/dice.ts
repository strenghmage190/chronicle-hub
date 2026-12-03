import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Unsubscribe,
} from "firebase/firestore";
import type { CampaignSystem } from "@/lib/systems/types";
import type { DiceLogEntry } from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";

type PublicRoll = {
  rollerUid: string;
  rollerName: string;
  system: CampaignSystem;
  rollType: string;
  label: string;
  summary: string;
  details: Record<string, unknown>;
  outcome: string;
};

export function publicRollData(campaignId: string, input: PublicRoll) {
  return {
    campaignId,
    rollerUid: input.rollerUid,
    rollerName: input.rollerName.trim().slice(0, 80) || "Mesa",
    system: input.system,
    rollType: input.rollType.slice(0, 40),
    label: input.label.trim().slice(0, 160),
    summary: input.summary.trim().slice(0, 300),
    details: input.details,
    outcome: input.outcome.slice(0, 40),
    createdAt: serverTimestamp(),
  };
}

export async function logDiceRoll(campaignId: string, input: PublicRoll): Promise<string> {
  const ref = await addDoc(collection(requireFirebaseDb(), "campaigns", campaignId, "diceLogs"), publicRollData(campaignId, input));
  return ref.id;
}

export function subscribeDiceLogs(
  campaignId: string,
  onData: (logs: DiceLogEntry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, "campaigns", campaignId, "diceLogs"),
    orderBy("createdAt", "desc"),
    limit(30)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DiceLogEntry, "id">),
      }));
      onData(list);
    },
    (err) => onError?.(err)
  );
}

export async function deleteDiceLog(campaignId: string, rollId: string): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "diceLogs", rollId));
}

export async function logSecretDiceRoll(
  campaignId: string,
  input: {
    rollerUid: string;
    rollerName: string;
    system: CampaignSystem;
    rollType: string;
    label: string;
    summary: string;
    details: Record<string, unknown>;
    outcome: string;
  }
): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(collection(db, "campaigns", campaignId, "secretDiceLogs"), {
    campaignId,
    rollerUid: input.rollerUid,
    rollerName: input.rollerName.trim().slice(0, 80) || "Mestre",
    system: input.system,
    rollType: input.rollType.slice(0, 40),
    label: input.label.trim().slice(0, 160),
    summary: input.summary.trim().slice(0, 300),
    details: input.details,
    outcome: input.outcome.slice(0, 40),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export function subscribeSecretDiceLogs(
  campaignId: string,
  onData: (logs: DiceLogEntry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, "campaigns", campaignId, "secretDiceLogs"),
    orderBy("createdAt", "desc"),
    limit(30)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list: DiceLogEntry[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DiceLogEntry, "id">),
        isSecret: true,
      }));
      onData(list);
    },
    (err) => onError?.(err)
  );
}

export async function deleteSecretDiceLog(campaignId: string, rollId: string): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "secretDiceLogs", rollId));
}
