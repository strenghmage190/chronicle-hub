import { advanceInitiativeCharacter, turnCharacter, turnLeaders } from "./ordemCommands";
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
  const leaders = await turnLeaders(cid, turnCharacter(scene));
  await runTransaction(db, async tx => {
    const before = (await tx.get(live)).data() as Scene | undefined;
    const current = before?.updatedAt;
    const stored = (await tx.get(archive)).get("content") ?? "";
    if (stored !== previous || (current instanceof Timestamp ?
      !(scene.updatedAt instanceof Timestamp && current.isEqual(scene.updatedAt)) : current !== scene.updatedAt)) {
      throw Error("O combate mudou. Confira a iniciativa antes de tentar novamente.");
    }
    await advanceInitiativeCharacter(tx, cid, before, scene, leaders);
    tx.set(live, { ...initiativeData(scene), updatedAt: serverTimestamp() });
    tx.set(archive, { entityType: "campaign", entityId: "ordem-combat",
      content, updatedBy: uid, updatedAt: serverTimestamp() });
  });
}
