import {
  doc,
  collection,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  setDoc,
  runTransaction,
  Timestamp,
  getDocFromServer,
} from "firebase/firestore";
import { requireFirebaseDb } from "./config";
import type { Kind } from "@/components/wiki/studio/worldData";

export const categories = {
  event: "Acontecimento",
  encounter: "Encontro",
  evolution: "Evolução",
  location: "Deslocamento",
  item: "Inventário",
  equipment: "Equipamento",
  goal: "Objetivo",
  secret: "Segredo",
  motive: "Motivação",
  relation: "Relação",
};
export type Note = {
  id: string;
  category: keyof typeof categories;
  text: string;
  session: number;
  date: string;
  target?: string;
  score?: number;
  trust?: number;
  hostility?: number;
  parent?: string;
  players?: string[];
};
export type Book = { revision: number; entries: Note[] };
function book(c: string, id: string) {
  return doc(requireFirebaseDb(), "campaigns", c, "wikiBooks", id);
}
export async function loadBook(c: string, id: string): Promise<Book> {
  return (
    ((await getDocFromServer(book(c, id))).data() as Book) ?? {
      revision: 0,
      entries: [],
    }
  );
}
export async function updateBook(
  c: string,
  id: string,
  uid: string,
  revision: number,
  entries: Note[],
) {
  const target = book(c, id);
  await runTransaction(target.firestore, async (tx) => {
    const existing = (await tx.get(target)).data();
    if ((existing?.revision ?? 0) !== revision)
      throw Error(
        "O caderno mudou em outra janela. Recarregue antes de salvar.",
      );
    tx.set(target, {
      revision: revision + 1,
      entries: JSON.parse(JSON.stringify(entries)),
      updatedBy: uid,
    });
  });
}
export function joinWiki(
  c: string,
  kind: Kind,
  id: string,
  uid: string,
  name: string,
  receive: (names: string[]) => void,
  fail: () => void,
) {
  const sessions = collection(
    requireFirebaseDb(),
    "campaigns",
    c,
    "wikiEditors",
    kind + "_" + id,
    "sessions",
  );
  const self = doc(sessions);
  let active = true;
  const ping = () => {
    if (navigator.onLine && !document.hidden)
      void setDoc(self, {
        uid,
        name: (name || "Mestre").slice(0, 120),
        seen: serverTimestamp(),
      }).catch(() => {
        if (active) fail();
      });
  };
  const timer = setInterval(ping, 60000);
  document.addEventListener("visibilitychange", ping);
  window.addEventListener("online", ping);
  ping();
  let editors: { name: string; seen: number }[] = [];
  const refresh = () =>
    receive([
      ...new Set(
        editors
          .filter((item) => Date.now() - item.seen < 145000)
          .map((item) => item.name),
      ),
    ]);
  const clock = setInterval(refresh, 15000);
  const stop = onSnapshot(
    query(
      sessions,
      where("seen", ">", Timestamp.fromMillis(Date.now() - 145000)),
    ),
    (snap) => {
      editors = snap.docs
        .filter((d) => d.id !== self.id)
        .map((d) => ({
          name: d.data().name,
          seen: d.data().seen?.toMillis() ?? 0,
        }));
      refresh();
    },
    fail,
  );
  return () => {
    active = false;
    stop();
    clearInterval(timer);
    clearInterval(clock);
    document.removeEventListener("visibilitychange", ping);
    window.removeEventListener("online", ping);
    void deleteDoc(self).catch(() => {});
  };
}

// Never clear a newer projection in the same recipient's inbox.
export async function currentWhisper(c: string, uid: string) {
  const snap = await getDocFromServer(
    doc(requireFirebaseDb(), "campaigns", c, "whispers", uid),
  );
  const row = snap.data();
  return row?.active
    ? { title: String(row.title), stamp: row.updatedAt as Timestamp }
    : null;
}
export async function revokeWhisper(
  c: string,
  uid: string,
  stamp: Timestamp,
  actor: string,
) {
  const target = doc(requireFirebaseDb(), "campaigns", c, "whispers", uid);
  await runTransaction(target.firestore, async (tx) => {
    const current = (await tx.get(target)).data();
    if (!current?.active || !current.updatedAt?.isEqual(stamp))
      throw Error("A projeção mudou. Selecione o destinatário novamente.");
    tx.set(target, {
      kind: "custom",
      title: "",
      subtitle: "",
      imageUrl: null,
      body: "",
      active: false,
      triggeredBy: actor,
      updatedAt: serverTimestamp(),
    });
  });
}
