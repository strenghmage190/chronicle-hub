import { horrorRules } from "../systems/ordemHorror";
import type { CharacterData, DiceLogEntry } from "../v5/types";
import type { Encounter } from "@/components/devkit/ordemEncounter";
import { applyImpact, hitVictim, impactRequest, targetOf, type Impact } from "../systems/ordemImpact";
import { loadEncounter, splitEncounter } from "@/components/storyteller/ordemLiveEncounter";
import { advanceInitiativeCharacter, turnCharacter, turnLeaders, turnDice } from "./ordemCommands";
import { doc, onSnapshot, runTransaction, serverTimestamp, Timestamp } from "firebase/firestore";
import type { CampaignInitiativeState as Scene } from "../v5/types";
import { requireFirebaseDb } from "./config";
import { initiativeData } from "./live";

const journal = (cid: string) =>
  doc(requireFirebaseDb(), "campaigns", cid, "secrets", "ordem-combat");

export function watchCombat(cid: string, receive: (content: string) => void, error: () => void) {
  return onSnapshot(journal(cid), { includeMetadataChanges: true }, snap => {
    if (!snap.metadata.hasPendingWrites) receive(snap.get("content") ?? "");
  }, error);
}

export async function saveCombat(cid: string, uid: string, scene: Scene, previous: string, content: string) {
  if (content.length > 20000) throw Error("Registro privado cheio. Reduza as notas ou cópias de ameaças.");
  if (scene.entries.length > 60 || scene.round > 999) throw Error("Limite de 60 participantes e 999 rodadas.");
  const db = requireFirebaseDb();
  const live = doc(db, "campaigns", cid, "liveState", "initiative");
  const archive = journal(cid);
  const dice = turnDice();
  const leaders = await turnLeaders(cid, turnCharacter(scene));
  await runTransaction(db, async tx => {
    const before = (await tx.get(live)).data() as Scene | undefined;
    const current = before?.updatedAt;
    const stored = (await tx.get(archive)).get("content") ?? "";
    if (stored !== previous || (current instanceof Timestamp ?
      !(scene.updatedAt instanceof Timestamp && current.isEqual(scene.updatedAt)) : current !== scene.updatedAt)) {
      throw Error("O combate mudou. Confira a iniciativa antes de tentar novamente.");
    }
    await advanceInitiativeCharacter(tx, cid, before, scene, leaders,dice());
    tx.set(live, { ...initiativeData(scene), updatedAt: serverTimestamp() });
    tx.set(archive, { entityType: "campaign", entityId: "ordem-combat",
      content, updatedBy: uid, updatedAt: serverTimestamp() });
  });
}

// A proposta pública nunca concede acesso de escrita à ficha do alvo.
export async function applyCombatImpact(cid:string, uid:string, expected:Scene, previous:string, p:Impact, logId?:string) {
  const db = requireFirebaseDb();
  const live = doc(db,"campaigns",cid,"liveState","initiative");
  const archive = journal(cid);
  const secret = (entityId:string, content:string) => ({
    entityId, entityType:"campaign", content, updatedBy:uid, updatedAt:serverTimestamp(),
  });
  const dice=turnDice();
  return runTransaction(db,async tx=>{
    const scene=(await tx.get(live)).data() as Scene | undefined;
    const stored=(await tx.get(archive)).get("content") ?? "";
    const entry=scene?.entries.find(e=>targetOf(e)===p.target);
    if (!scene || !entry || stored!==previous || !(scene.updatedAt instanceof Timestamp) ||
        !(expected.updatedAt instanceof Timestamp) || !scene.updatedAt.isEqual(expected.updatedAt)) {
      throw Error("O combate mudou. Confira o alvo antes de aplicar.");
    }
    const saved:Encounter | null=stored ? JSON.parse(stored) : null;
    if (logId) {
      if (!scene.active || !/^[a-zA-Z0-9_-]{1,128}$/.test(logId)) throw Error("Proposta inválida.");
      const receipt=doc(db,"campaigns",cid,"secrets","ordem-aplicado-"+logId);
      if ((await tx.get(receipt)).exists()) throw Error("Resultado já aplicado.");
      const event=(await tx.get(doc(db,"campaigns",cid,"diceLogs",logId))).data() as DiceLogEntry | undefined;
      const request=event && impactRequest(event,scene.entries);
      if (!request || request.target!==p.target || p.amount!==request.amount || p.type==="Cura") throw Error("Revise a rolagem original.");
    }
    let message:string;
    let journalData=saved;
    if (entry.kind==="pc") {
      if (!entry.characterId || entry.characterId.includes("/")) throw Error("Agente sem ficha vinculada.");
      const ref=doc(db,"campaigns",cid,"characters",entry.characterId);
      const character=(await tx.get(ref)).data() as CharacterData | undefined;
      if (!character || character.campaignId!==cid) throw Error("Ficha indisponível.");
      const campaign=(await tx.get(doc(db,"campaigns",cid))).data();
      const result=applyImpact(character,p,horrorRules(campaign??{}),dice());
      tx.update(ref,{systemData:result.data,updatedAt:serverTimestamp()});
      message=result.before+" → "+result.next+" "+result.key.toUpperCase()+(result.report?" · "+result.report:"");
    } else {
      const state=loadEncounter(scene,"arquivo",saved,[],[]);
      const victim=state.rows.find(r=>r.id===entry.id)!;
      const changed=hitVictim(victim,p);
      state.rows=state.rows.map(r=>r===victim?changed:r);
      state.reserve=saved?.reserve ?? [];
      const split=splitEncounter(scene,state);
      journalData=split.privateState;
      if (entry.sceneResources?.some(s=>s.label==="PV")) {
        const entries=scene.entries.map((e,i)=>e===entry ? split.scene.entries[i] : e);
        tx.set(live,{...initiativeData({...scene,entries}),updatedAt:serverTimestamp()});
      }
      message=victim.hp+" → "+changed.hp+" PV";
    }
    if (logId || entry.kind!=="pc") {
      journalData ??= loadEncounter(scene,"arquivo",null,[],[]);
      if (logId) {
        journalData.receipts=[logId,...journalData.receipts??[]].slice(0,30);
        tx.set(doc(db,"campaigns",cid,"secrets","ordem-aplicado-"+logId),secret("ordem-aplicado-"+logId,logId));
      }
      const content=JSON.stringify(journalData);
      if (content.length>20000) throw Error("Registro privado cheio. Reduza as notas de combate.");
      tx.set(archive,secret("ordem-combat",content));
    }
    return [entry.name,message,p.condition].filter(Boolean).join(" · ");
  });
}
