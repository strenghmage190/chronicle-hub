import { collection, doc, onSnapshot, query, runTransaction, serverTimestamp, where, type Firestore, type Transaction } from "firebase/firestore";
import { requireFirebaseDb } from "./config";
import { safeUuid } from "../utils";
import { checkChoice, eligible, participant, resolveGroup, type Choice, type GroupEntry, type Refuge } from "../systems/ordemGroupRest";
import type { CharacterData } from "../v5/types";

function key(id:string) {
  if(!/^[a-zA-Z0-9_-]{1,180}$/.test(id)) throw Error("Identificador inválido.");
  return id;
}
const current=(db:Firestore,cid:string)=>doc(db,"campaigns",key(cid),"ordemRest","current");
const sheet=(db:Firestore,cid:string,id:string)=>doc(db,"campaigns",key(cid),"characters",key(id));
const response=(db:Firestore,cid:string,id:string)=>doc(current(db,cid),"choices",key(id));

async function agent(tx:Transaction,db:Firestore,cid:string,id:string) {
  const actor={...(await tx.get(sheet(db,cid,id))).data(),id} as CharacterData;
  if(!eligible(actor)) throw Error("A equipe mudou. Cancele e selecione as fichas públicas de Ordem 1 novamente.");
  return actor;
}
async function active(tx:Transaction,db:Firestore,cid:string,round:string) {
  const scene=(await tx.get(current(db,cid))).data() as Refuge|undefined;
  if(!scene || scene.round!==round || scene.phase!=="open") throw Error("Este interlúdio já terminou ou mudou.");
  return scene;
}
export function openRefuge(cid:string,ids:string[],condition:Refuge["condition"],byRank:boolean) {
  const db=requireFirebaseDb(),ref=current(db,cid),round=safeUuid();
  return runTransaction(db,async tx=>{
    if((await tx.get(ref)).get("phase")==="open") throw Error("Já existe um interlúdio aberto.");
    if(!ids.length || new Set(ids).size!==ids.length) throw Error("Selecione os participantes.");
    const actors=await Promise.all(ids.map(id=>agent(tx,db,cid,id)));
    const scene:Refuge={round,phase:"open",ids,names:actors.map(a=>a.name),condition,byRank};
    tx.set(ref,scene);
    return scene;
  });
}
export function sendChoice(cid:string,round:string,id:string,choice:Choice) {
  const db=requireFirebaseDb();
  return runTransaction(db,async tx=>{
    const scene=await active(tx,db,cid,round);
    const actor=await agent(tx,db,cid,id);
    checkChoice(scene,id,choice,participant(actor));
    tx.set(response(db,cid,id),{round,owner:actor.userId,choice});
  });
}
export function finishRefuge(cid:string,round:string,cancel=false) {
  const db=requireFirebaseDb(),ref=current(db,cid);
  // A mesma transação pode ser repetida pelo Firestore. Preserve as faces por tentativa.
  const rolls:number[]=[];
  return runTransaction(db,async tx=>{
    const scene=await active(tx,db,cid,round);
    if(cancel){tx.update(ref,{phase:"cancelled"});return}
    const team=await Promise.all(scene.ids.map(async id=>{
      const actor=await agent(tx,db,cid,id);
      const entry=(await tx.get(response(db,cid,id))).data() as GroupEntry|undefined;
      if(!entry || entry.round!==round || entry.owner!==actor.userId) throw Error("Faltam as ações de "+actor.name+".");
      return {actor,choice:entry.choice};
    }));
    let index=0;
    const saved=resolveGroup(scene,team.map(p=>p.actor),team.map(p=>p.choice),
      sides=>1+Math.floor((rolls[index++]??=Math.random())*sides));
    for(const {id,receipt,fields} of saved){
      const values=Object.fromEntries(Object.entries(fields).map(([path,value])=>["systemData."+path,value]));
      tx.update(sheet(db,cid,id),{...values,updatedAt:serverTimestamp()});
      tx.update(response(db,cid,id),{receipt});
    }
    tx.update(ref,{phase:"closed"});
  });
}

export function watchRefuge(cid:string,next:(scene:Refuge|null)=>void,fail:(error:Error)=>void) {
  return onSnapshot(current(requireFirebaseDb(),cid),{includeMetadataChanges:true},snap=>{
    if(!snap.metadata.fromCache && !snap.metadata.hasPendingWrites) next(snap.exists()?snap.data() as Refuge:null);
  },fail);
}
export function watchChoices(cid:string,round:string,id:string|null,next:(entries:Record<string,GroupEntry>)=>void,fail:(error:Error)=>void){
  const db=requireFirebaseDb();
  if(id) return onSnapshot(response(db,cid,id),{includeMetadataChanges:true},snap=>{
    if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
    const entry=snap.data() as GroupEntry|undefined;
    next(entry?.round===round?{[id]:entry}:{});
  },fail);
  return onSnapshot(query(collection(current(db,cid),"choices"),where("round","==",round)),{includeMetadataChanges:true},snap=>{
    if(!snap.metadata.fromCache && !snap.metadata.hasPendingWrites)
      next(Object.fromEntries(snap.docs.map(row=>[row.id,row.data() as GroupEntry])));
  },fail);
}
