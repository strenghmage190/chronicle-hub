import { collection, doc, getDocFromServer, runTransaction, serverTimestamp } from "firebase/firestore";
import type { TimelineEvent } from "@/lib/v5/types";
import type { Clue } from "@/components/devkit/ordemClues";
import { requireFirebaseDb } from "./config";
import { getSecretDocKey } from "./characters";
import { recordChange } from "./timeline";

export const investigationPrefix = "Investigação · ";
const tags = { foto: "[Polaroid]", recorte: "[Recorte]", fita: "[Cassete]" };

export function timelineClue(event: TimelineEvent, index: number): Clue {
  const raw = event.evidenceObject ?? "";
  const kind = (Object.keys(tags) as Clue["kind"][]).find(k => raw === tags[k] || raw.startsWith(tags[k] + " "));
  return {
    id: index + 1, event, title: event.title, scene: event.era.slice(investigationPrefix.length),
    kind: kind ?? "recorte", object: kind ? raw.slice(tags[kind].length).trim() : raw,
    text: event.summary, secret: "", revealed: event.isVisible,
    npcs: event.linkedNpcIds ?? [], places: event.linkedLocationIds ?? [],
  };
}

function noteRef(cid: string, id: string) {
  return doc(requireFirebaseDb(), "campaigns", cid, "secrets", getSecretDocKey("timeline", id));
}

export async function loadClue(cid: string, clue: Clue) {
  if (!clue.event) return clue;
  const note = await getDocFromServer(noteRef(cid, clue.event.id));
  return { ...clue, secret: String(note.data()?.content ?? "") };
}

export async function commitClue(cid: string, uid: string, original: Clue, draft: Clue, toggle: boolean) {
  const db = requireFirebaseDb();
  const events = collection(db, "campaigns", cid, "timelineEvents");
  const event = original.event;
  const ref = event ? doc(events, event.id) : doc(events);
  const note = noteRef(cid, ref.id);
  const object = draft.object?.trim() ?? "";
  const evidenceObject = event && original.kind === draft.kind && original.object === object ?
    event.evidenceObject ?? "" : (tags[draft.kind] + " " + object).trim();
  const fields = {
    title: draft.title.trim(), summary: draft.text.trim(), evidenceObject,
    era: investigationPrefix + (draft.scene.trim() || "Sem cena"),
    linkedNpcIds: draft.npcs ?? [], linkedLocationIds: draft.places ?? [],
  };
  if (!fields.title || evidenceObject.length > 160) throw Error("Confira o título e o tamanho da evidência.");
  const conflict = "A pista mudou. Feche e abra novamente para conferir.";
  await runTransaction(db, async tx => {
    if (event) {
      const current = (await tx.get(ref)).data();
      if (!current || current.recipientUid || event.campaignId !== cid || current.eventType !== "mystery" ||
        !current.era.startsWith(investigationPrefix) || current.isVisible !== original.revealed ||
        Object.keys(fields).some(k => JSON.stringify(current[k]) !== JSON.stringify(event[k as keyof TimelineEvent]))) {
        throw Error(conflict);
      }
    }
    if (!toggle && draft.secret !== original.secret) {
      if (event && ((await tx.get(note)).data()?.content ?? "") !== original.secret) throw Error(conflict);
      tx.set(note, { entityType: "timeline", entityId: ref.id, content: draft.secret,
        updatedBy: uid, updatedAt: serverTimestamp() });
    }
    const stamp = { updatedAt: serverTimestamp() };
    if (!event) {
      tx.set(ref, { ...fields, ...stamp, campaignId: cid, createdAt: serverTimestamp(), eventType: "mystery",
        orderIndex: 0, inGameDate: "", linkedFactionIds: [], isVisible: false });
    } else if (toggle) {
      tx.update(ref, { ...stamp, isVisible: !original.revealed });
    } else {
      const changed = Object.entries(fields).some(([k,v]) => JSON.stringify(v) !== JSON.stringify(event[k as keyof TimelineEvent] ?? ""));
      if (changed) tx.update(ref, { ...fields, ...stamp, isVisible: false });
      else return;
    }
    recordChange(tx, cid, ref.id, !event ? "Criação" : !toggle ? "Edição" : original.revealed ? "Ocultado" : "Revelado", fields.title);
  });
  return ref.id;
}
