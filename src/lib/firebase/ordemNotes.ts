import { collection, doc, documentId, onSnapshot, query, runTransaction, serverTimestamp, where } from "firebase/firestore";
import type { MasterNote } from "@/components/devkit/ordemShield";
import { requireFirebaseDb } from "./config";

const prefix = "ordem-note-";

export function watchMasterPages(cid: string, receive: (rows: MasterNote[]) => void, error: (e: Error) => void) {
  const secrets = collection(requireFirebaseDb(), "campaigns", cid, "secrets");
  const pages = query(secrets, where(documentId(), ">=", prefix), where(documentId(), "<", prefix + "\uf8ff"));
  return onSnapshot(pages, snapshot => {
    try {
      const docs = [...snapshot.docs].sort((a,b) => (b.get("updatedAt")?.toMillis() ?? 0) - (a.get("updatedAt")?.toMillis() ?? 0));
      receive(docs.map(d => {
        const { title, text, pinned } = JSON.parse(d.get("content"));
        if (typeof title !== "string" || typeof text !== "string" || typeof pinned !== "boolean") throw Error();
        return { id: d.id.slice(prefix.length), title, text, pinned };
      }));
    } catch { error(Error("Não foi possível ler o caderno.")); }
  }, error);
}

export async function writeMasterPage(cid: string, uid: string, before: MasterNote | null, next: MasterNote | null) {
  const id = before?.id ?? next?.id;
  if (!id || (next && next.id !== id)) throw Error("Página inválida.");
  const db = requireFirebaseDb();
  const ref = doc(db,"campaigns",cid,"secrets",prefix + id);
  const encode = (p: MasterNote) => JSON.stringify({ title:p.title, text:p.text, pinned:p.pinned });
  const content = next && encode(next);
  if (content && content.length > 20000) throw Error("Texto muito longo. Divida a anotação em duas páginas.");
  await runTransaction(db, async tx => {
    const current = await tx.get(ref);
    if (before ? current.get("content") !== encode(before) : current.exists()) {
      throw Error("A nota mudou. Copie seu texto e reabra a página antes de editar.");
    }
    if (!next) tx.delete(ref);
    else tx.set(ref, { entityType:"campaign", entityId:prefix + id, content, updatedBy:uid, updatedAt:serverTimestamp() });
  });
}
