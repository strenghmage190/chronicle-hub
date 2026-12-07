import { rollV5RouseCheck } from "@/lib/dice/engine";
import { runTransaction } from "firebase/firestore";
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

function cleanRollValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.filter(item => item !== undefined).map(cleanRollValue);
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).filter(([,v]) => v !== undefined)
      .map(([k,v]) => [k, cleanRollValue(v)]));
  }
  return value;
}

export function publicRollData(campaignId: string, input: PublicRoll) {
  const details = cleanRollValue(input.details) as Record<string, unknown>;
  if (Object.keys(details).length > 20) throw new Error("A rolagem excede o limite de 20 campos de detalhes.");
  return {
    campaignId,
    rollerUid: input.rollerUid,
    rollerName: input.rollerName.trim().slice(0, 80) || "Mesa",
    system: input.system,
    rollType: input.rollType.slice(0, 40),
    label: input.label.trim().slice(0, 160),
    summary: input.summary.trim().slice(0, 300),
    details,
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
  input: PublicRoll
): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(collection(db, "campaigns", campaignId, "secretDiceLogs"),
    publicRollData(campaignId, {...input, rollerName:input.rollerName.trim() || "Mestre"}));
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

export async function forceRouseCheck(campaignId:string,characterId:string,uid:string) {
  const db=requireFirebaseDb();
  const sheet=doc(db,"campaigns",campaignId,"characters",characterId);
  const log=doc(collection(db,"campaigns",campaignId,"diceLogs"));
  const result=rollV5RouseCheck();
  await runTransaction(db,async tx=>{
    const snapshot=await tx.get(sheet);
    if(!snapshot.exists()) throw Error("Ficha indisponível.");
    const current=snapshot.data();
    if(!result.passed) tx.update(sheet,{hunger:Math.min(5,(current.hunger ?? 0)+1),updatedAt:serverTimestamp()});
    tx.set(log,publicRollData(campaignId,{rollerUid:uid,rollerName:current.name,system:"vtm_v5",rollType:"v5_rouse",label:"Despertar o Sangue · Narrador",summary:result.summary,details:{die:result.die,passed:result.passed,characterId},outcome:result.passed?"success":"failure"}));
  });
}
