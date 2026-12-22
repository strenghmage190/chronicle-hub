import { normalizeV20Data } from "@/lib/systems/v20";
import { rollV5RouseCheck } from "@/lib/dice/engine";
import { runTransaction } from "firebase/firestore";
import {
  writeBatch,
  type DocumentData,
  type DocumentReference,
  collection,
  deleteDoc,
  getDocFromServer,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Unsubscribe,
} from "firebase/firestore";
import type { CampaignSystem } from "@/lib/systems/types";
import { applyCharacterTrackerField, resolveV5Remorse } from "@/lib/v5/rules";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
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

export function markRoll(batch: { set(ref: DocumentReference, data: DocumentData): unknown }, uid: string, first: DocumentReference, second?: DocumentReference) {
  const campaign = first.parent.parent!;
  batch.set(doc(campaign, "rollLimits", uid), {
    rolls: second ? [first.id, second.id] : [first.id],
    at: serverTimestamp(),
  });
}

async function appendRoll(campaignId: string, input: PublicRoll, secret: boolean) {
  const db = requireFirebaseDb();
  const ref = doc(collection(db, "campaigns", campaignId, secret ? "secretDiceLogs" : "diceLogs"));
  const batch = writeBatch(db);
  markRoll(batch, input.rollerUid, ref);
  batch.set(ref, publicRollData(campaignId, input));
  await batch.commit();
  return ref.id;
}

export function logDiceRoll(campaignId: string, input: PublicRoll) {
  return appendRoll(campaignId, input, false);
}

export async function logV20WillpowerRoll(campaignId: string, characterId: string, secret: boolean, input: PublicRoll) {
  const db = requireFirebaseDb();
  const character = doc(db, "campaigns", campaignId, "characters", characterId);
  const roll = doc(collection(db, "campaigns", campaignId, secret ? "secretDiceLogs" : "diceLogs"));
  await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(character);
    if (!snapshot.exists()) throw new Error("Ficha não encontrada.");
    const data = snapshot.data() as CharacterData;
    const system = data.system ?? (await transaction.get(doc(db, "campaigns", campaignId))).data()?.system;
    if (system !== "vtm_v20") throw new Error("O teste exige uma ficha V20.");
    const v20 = normalizeV20Data(data.systemData, data.generation);
    if (v20.willpowerTemp < 1) throw new Error("Força de Vontade insuficiente.");
    transaction.update(character, {
      "systemData.willpowerTemp": v20.willpowerTemp - 1,
      updatedAt: serverTimestamp(),
    });
    markRoll(transaction, input.rollerUid, roll);
    transaction.set(roll, publicRollData(campaignId, input));
  });
  return roll.id;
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
  return appendRoll(campaignId, input, true);
}

export function subscribeSecretDiceLogs(
  campaignId: string,
  onData: (logs: DiceLogEntry[]) => void,
  onError?: (err: Error) => void,
  serverOnly = false,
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
    { includeMetadataChanges: serverOnly },
    (snap) => {
      if (serverOnly && (snap.metadata.fromCache || snap.metadata.hasPendingWrites)) return;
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
    markRoll(tx, uid, log);
    tx.set(log,publicRollData(campaignId,{rollerUid:uid,rollerName:current.name,system:"vtm_v5",rollType:"v5_rouse",label:"Despertar o Sangue · Narrador",summary:result.summary,details:{die:result.die,passed:result.passed,characterId},outcome:result.passed?"success":"failure"}));
  });
}

export async function confirmV5Judgment(campaignId:string,secret:boolean,input:PublicRoll,sheetId?:string,effect?:"hunger"|"stains"|"remorsePass"|"remorseFail", rollId?:string){
  const db=requireFirebaseDb();
  const logs=collection(db,"campaigns",campaignId,secret?"secretDiceLogs":"diceLogs");
  const log=rollId?doc(logs,rollId):doc(logs);
  await runTransaction(db,async tx=>{
    if(rollId && (await tx.get(log)).exists())return;
    if(effect && sheetId){
      const ref=doc(db,"campaigns",campaignId,"characters",sheetId);
      const snap=await tx.get(ref);
      if(!snap.exists())throw Error("Ficha indisponível.");
      const data = snap.data() as CharacterData;
      if ((data.system ?? "vtm_v5") !== "vtm_v5") throw new Error("Esta ação exige uma ficha V5.");
      const updates = effect === "hunger" || effect === "stains"
        ? applyCharacterTrackerField(data, effect, 1)
        : resolveV5Remorse(data, effect === "remorsePass");
      if (Object.keys(updates).length) tx.update(ref, { ...updates, updatedAt: serverTimestamp() });
    }
    markRoll(tx, input.rollerUid, log);
    tx.set(log,publicRollData(campaignId,input));
  }).catch(async error => {
    if (rollId && error?.code === "permission-denied") {
      const committed = await getDocFromServer(log);
      if (committed.exists() && committed.get("rollerUid") === input.rollerUid) return;
    }
    throw error;
  });
}

export const nightThreats=[
 {name:"Câmera de vigilância / celular gravando",cost:1},
 {name:"Rouse Check forçado",cost:2,target:"rouse"},
 {name:"Patrulha policial",cost:2},
 {name:"Despertar compulsão de clã",cost:3,target:"compulsion"},
 {name:"Harpia do Elísio",cost:4},
 {name:"Provocação de frenesi",cost:5,target:"frenzy"},
 {name:"Incursão da Segunda Inquisição",cost:8}
] as const;
export async function triggerNightThreat(campaignId:string,uid:string,index:number,targetId:string){
 const threat=nightThreats[index];
 if(!threat)throw Error("Ameaça desconhecida.");
 const db=requireFirebaseDb();
 const tension=doc(db,"campaigns",campaignId,"liveState","masquerade");
 const log=doc(collection(db,"campaigns",campaignId,"diceLogs"));
 const targeted="target" in threat;
 if(targeted&&!targetId)throw Error("Escolha a ficha afetada.");
 const sheet=targeted?doc(db,"campaigns",campaignId,"characters",targetId):null;
 const rouse=targeted&&threat.target==="rouse"?rollV5RouseCheck():null;
 await runTransaction(db,async tx=>{
  const points=(await tx.get(tension)).data()?.points??0;
  if(points<threat.cost)throw Error("Tensão insuficiente.");
  const data=sheet?(await tx.get(sheet)).data():undefined;
  if(sheet&&!data)throw Error("A ficha saiu da crônica.");
  if(rouse&&!rouse.passed&&sheet)tx.update(sheet,{hunger:Math.min(5,(data?.hunger??0)+1),updatedAt:serverTimestamp()});
  const title=threat.name+(data?" · "+data.name:"");
  markRoll(tx, uid, log);
  tx.set(tension,{points:points-threat.cost,last:title.slice(0,80),updatedAt:serverTimestamp()});
  tx.set(log,publicRollData(campaignId,{rollerUid:uid,rollerName:"Narrador",system:"vtm_v5",rollType:rouse?"v5_rouse":"v5_threat",label:title,summary:rouse?.summary??(targeted&&threat.target==="compulsion"?"Compulsão de "+data?.clan:title),details:{cost:threat.cost,...(sheet&&{characterId:targetId}),...(rouse&&{die:rouse.die,passed:rouse.passed})},outcome:rouse?(rouse.passed?"success":"failure"):"event"}));
 });
}
