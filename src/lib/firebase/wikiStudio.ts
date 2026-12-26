import {
  addDoc,
  collection,
  doc,
  deleteDoc,
  deleteField,
  getDocFromServer,
  getDocsFromServer,
  orderBy,
  limit,
  startAfter,
  type QueryDocumentSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  type DocumentData,
} from "firebase/firestore";
import type { Article, Kind } from "@/components/wiki/studio/worldData";
import type { EntityGalleryImage } from "@/lib/v5/types";
import {
  wikiStyle,
  normalizeWikiFields,
  type WikiField,
} from "@/lib/wiki/wikiStyle";
import { requireFirebaseDb } from "./config";
import { cleanFaction, cleanLocation, cleanNpc } from "./wiki";
import { watchGrants, projectWikiAccess } from "./wikiAccess";

const groups = { npc: "npcs", location: "locations", faction: "factions" };
function ref(campaign: string, group: string, id: string) {
  if ([campaign, id].some((s) => !s || s.includes("/")))
    throw Error("Registro inválido.");
  return doc(requireFirebaseDb(), "campaigns", campaign, group, id);
}
const record = (campaign: string, kind: Kind, id: string) =>
  ref(campaign, groups[kind], id);
const draftIndex = (c: string, k: Kind, id: string, uid: string) =>
  doc(ref(c, "wikiDraftIndex", uid), "items", k + "_" + id);
export async function listWikiDrafts(c: string, uid: string) {
  const rows = await getDocsFromServer(
    collection(ref(c, "wikiDraftIndex", uid), "items"),
  );
  return rows.docs.map((d) => ({
    kind: d.get("kind") as Kind,
    id: String(d.get("id")),
  }));
}
const draft = (campaign: string, kind: Kind, id: string, uid: string) =>
  doc(record(campaign, kind, id), "wikiDrafts", uid);
export function stable(value: unknown): string {
  return JSON.stringify(value, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.entries(v).sort(([a], [b]) => a.localeCompare(b)),
        )
      : v,
  );
}
const clean = <T>(data: T): T => JSON.parse(JSON.stringify(data));
type Patch = Partial<Article>;
type Version = {
  time: string;
  patch: Patch;
  author?: string;
  uid?: string;
  changes?: Patch;
};
type Draft = Version & { base: Patch };
async function read<T>(target: ReturnType<typeof ref>) {
  return ((await getDocFromServer(target)).data() as T | undefined) ?? null;
}
export function loadWikiDraft(c: string, k: Kind, id: string, uid: string) {
  return read<Draft>(draft(c, k, id, uid));
}
export async function saveWikiDraft(
  c: string,
  k: Kind,
  id: string,
  uid: string,
  patch: Patch | null,
  base: Patch = {},
  expected?: Patch | null,
) {
  const target = draft(c, k, id, uid);
  await runTransaction(target.firestore, async (tx) => {
    const current = (await tx.get(target)).data()?.patch ?? null;
    if (expected !== undefined && stable(current) !== stable(expected))
      throw Error(
        "Rascunho alterado em outro dispositivo. Reabra para comparar.",
      );
    if (patch)
      tx.set(draftIndex(c, k, id, uid), {
        kind: k,
        id,
        updatedAt: serverTimestamp(),
      });
    else tx.delete(draftIndex(c, k, id, uid));
    if (!patch) tx.delete(target);
    else tx.set(target, clean({ time: new Date().toISOString(), patch, base }));
  });
}
export async function loadWikiSetting<T>(campaign: string, key: string) {
  const data = await read<{ value: T }>(ref(campaign, "wikiSettings", key));
  return data?.value ?? null;
}
export function saveWikiSetting<T>(
  campaign: string,
  key: string,
  value: T,
  base?: T,
) {
  const target = ref(campaign, "wikiSettings", key);
  return runTransaction(target.firestore, async (tx) => {
    if (
      base !== undefined &&
      stable((await tx.get(target)).data()?.value ?? []) !== stable(base)
    )
      throw Error("Dados alterados em outra janela. Reabra antes de salvar.");
    tx.set(target, clean({ value }));
  });
}
export async function wikiPage(
  c: string,
  k: Kind,
  id: string,
  group: "wikiVersions" | "wikiReveals",
  cursor?: QueryDocumentSnapshot,
) {
  const snap = await getDocsFromServer(
    query(
      collection(record(c, k, id), group),
      orderBy("createdAt", "desc"),
      ...(cursor ? [startAfter(cursor)] : []),
      limit(21),
    ),
  );
  const rows = snap.docs.slice(0, 20);
  return {
    rows: rows.map((row) => row.data()),
    cursor: snap.size > 20 ? rows.at(-1) : undefined,
  };
}
async function history(c: string, k: Kind, id: string, group: string) {
  const snap = await getDocsFromServer(
    query(
      collection(record(c, k, id), group),
      orderBy("createdAt", "desc"),
      limit(20),
    ),
  );
  return snap.docs.map((d) => d.data());
}
export async function loadWikiVersions(
  c: string,
  k: Kind,
  id: string,
): Promise<Version[]> {
  return (await history(c, k, id, "wikiVersions")) as Version[];
}
export async function loadReveals(c: string, k: Kind, id: string) {
  return (await history(c, k, id, "wikiReveals")).map(
    (row) => new Date(row.time).toLocaleString("pt-BR") + " · " + row.summary,
  );
}
function entry(summary: string) {
  return {
    summary,
    time: new Date().toISOString(),
    createdAt: serverTimestamp(),
  };
}
export async function recordReveal(
  c: string,
  k: Kind,
  id: string,
  uid: string,
  summary: string,
) {
  await addDoc(collection(record(c, k, id), "wikiReveals"), {
    ...entry(summary),
    uid,
  });
}
export async function saveWikiArticle(
  c: string,
  k: Kind,
  source: Article,
  patch: Patch,
  uid: string,
  clearDraft: boolean | Patch = false,
  author?: string,
) {
  const main = record(c, k, source.id);
  const { sanitizedPublic, sanitizedDetail } =
    k === "npc"
      ? cleanNpc(patch, patch)
      : {
          sanitizedPublic:
            k === "location" ? cleanLocation(patch) : cleanFaction(patch),
          sanitizedDetail: {},
        };
  const data = { ...sanitizedPublic, ...sanitizedDetail };
  const details = ref(c, "npcDetails", source.id);
  const own = draft(c, k, source.id, uid);
  await runTransaction(main.firestore, async (tx) => {
    const pub = (await tx.get(main)).data();
    if (!pub || pub.archived) throw Error("Registro removido ou arquivado.");
    const current: DocumentData = {
      ...pub,
      ...(k === "npc" ? (await tx.get(details)).data() : {}),
    };
    const previous: DocumentData = {};
    const conflict = () => {
      throw Error("Registro alterado em outra janela. Reabra antes de salvar.");
    };
    for (const key of Object.keys(data)) {
      const original = source[key as keyof Article];
      if (stable(current[key] ?? null) !== stable(original ?? null)) conflict();
      previous[key] =
        current[key] ??
        (key === "wikiStyle"
          ? wikiStyle({})
          : Array.isArray(data[key])
            ? []
            : typeof data[key] === "string"
              ? ""
              : null);
    }
    if (patch.gallery) {
      const hidden: EntityGalleryImage[] =
        (await tx.get(ref(c, "wikiGalleries", k + "_" + source.id))).data()
          ?.images ?? [];
      if (
        hidden.some((img) =>
          patch.gallery?.some((i) => i.id === img.id || i.url === img.url),
        )
      )
        conflict();
    }
    if (
      clearDraft &&
      stable((await tx.get(own)).data()?.patch) ===
        stable(clearDraft === true ? patch : clearDraft)
    ) {
      tx.delete(own);
      tx.delete(draftIndex(c, k, source.id, uid));
    }
    if (patch.visibilityState !== undefined || patch.isVisible !== undefined)
      tx.delete(ref(c, "wikiSchedule", k + "_" + source.id));
    const stamp = { updatedAt: serverTimestamp() };
    tx.update(main, { ...sanitizedPublic, ...stamp });
    if (Object.keys(sanitizedDetail).length)
      tx.update(details, { ...sanitizedDetail, ...stamp });
    tx.set(doc(collection(main, "wikiVersions")), {
      ...entry("Edição"),
      uid,
      patch: previous,
      author: author || uid,
      changes: data,
    });
    if (
      patch.isVisible ||
      patch.visibilityState === "revealed" ||
      patch.visibilityState === "partial"
    )
      tx.set(doc(collection(main, "wikiReveals")), {
        ...entry(
          patch.visibilityState === "partial"
            ? "Revelação parcial"
            : "Registro público",
        ),
        uid,
      });
  });
}
export async function setWikiArchived(
  c: string,
  k: Kind,
  id: string,
  state: "archive" | "trash" | null,
) {
  const target = record(c, k, id);
  await runTransaction(target.firestore, async (tx) => {
    const row = (await tx.get(target)).data();
    if (!row || (!state && !row.archived))
      throw Error("O registro mudou. Atualize a lista.");
    tx.update(target, {
      archived: state ?? deleteField(),
      ...(k === "npc" ? { visibilityState: "hidden" } : { isVisible: false }),
      updatedAt: serverTimestamp(),
    });
    tx.delete(ref(c, "wikiSchedule", k + "_" + id));
  });
}

type Schedule = { kind: Kind; id: string; session: number };
export async function loadWikiSchedule(c: string) {
  return (
    await getDocsFromServer(
      collection(requireFirebaseDb(), "campaigns", c, "wikiSchedule"),
    )
  ).docs.map((d) => d.data() as Schedule);
}
export async function scheduleWiki(
  c: string,
  kind: Kind,
  id: string,
  session: number | null,
) {
  const target = ref(c, "wikiSchedule", kind + "_" + id);
  if (session === null) return deleteDoc(target);
  await setDoc(target, { kind, id, session });
  await publishDueWiki(c);
}
export async function publishDueWiki(c: string, sessionId?: string) {
  const db = requireFirebaseDb();
  const schedules = await loadWikiSchedule(c);
  if (!schedules.length) return;
  const sessions = sessionId
    ? [await getDocFromServer(ref(c, "sessions", sessionId))]
    : (
        await getDocsFromServer(
          query(
            collection(db, "campaigns", c, "sessions"),
            where("isPublished", "==", true),
          ),
        )
      ).docs;
  for (const { kind, id, session } of schedules) {
    const due = sessions.find(
      (row) => row.data()?.isPublished && row.data()?.sessionNumber >= session,
    );
    if (!due) continue;
    const target = record(c, kind, id);
    const plan = ref(c, "wikiSchedule", kind + "_" + id);
    await runTransaction(db, async (tx) => {
      const latest = (await tx.get(plan)).data();
      const diary = (await tx.get(due.ref)).data();
      const article = (await tx.get(target)).data();
      if (
        latest?.session !== session ||
        latest.kind !== kind ||
        latest.id !== id ||
        !diary?.isPublished ||
        diary.sessionNumber < session
      )
        return;
      if (article && !article.archived) {
        tx.update(target, {
          ...(kind === "npc"
            ? { visibilityState: "revealed" }
            : { isVisible: true }),
          updatedAt: serverTimestamp(),
        });
        tx.set(
          doc(collection(target, "wikiReveals")),
          entry("Publicação na sessão " + diary.sessionNumber),
        );
      }
      tx.delete(plan);
    });
  }
}

function access(
  c: string,
  k: Kind,
  id: string,
  type: "images" | "fields",
  uid: string,
) {
  return doc(
    requireFirebaseDb(),
    "campaigns",
    c,
    "wikiAccess",
    k,
    "records",
    id,
    type,
    uid,
  );
}
export function subscribePrivateImages(
  c: string,
  k: Kind,
  id: string,
  uid: string,
  receive: (items: EntityGalleryImage[]) => void,
  fail: () => void,
) {
  return watchGrants(access(c, k, id, "images", uid), receive, fail);
}
export function subscribePrivateFields(
  c: string,
  k: Kind,
  id: string,
  uid: string,
  receive: (items: WikiField[]) => void,
  fail: () => void,
) {
  return watchGrants(access(c, k, id, "fields", uid), receive, fail);
}
export async function loadPrivateFields(
  c: string,
  k: Kind,
  id: string,
  readerUid?: string,
) {
  return normalizeWikiFields(
    (
      await getDocFromServer(
        readerUid
          ? access(c, k, id, "fields", readerUid)
          : ref(c, "wikiFields", k + "_" + id),
      )
    ).data()?.items,
    true,
  );
}
export async function savePrivateFields(
  c: string,
  k: Kind,
  id: string,
  next: WikiField[],
  base: WikiField[],
) {
  const target = ref(c, "wikiFields", k + "_" + id);
  await runTransaction(target.firestore, async (tx) => {
    const before = normalizeWikiFields(
      (await tx.get(target)).data()?.items,
      true,
    );
    if (stable(before) !== stable(base))
      throw Error("Campos alterados em outra janela. Reabra antes de salvar.");
    const items = clean(normalizeWikiFields(next, true));
    projectWikiAccess(tx, target.firestore, c, k, id, "fields", before, items);
    tx.set(target, { items });
  });
}
