import {
  collection,
  doc,
  getDocsFromServer,
  query,
  runTransaction,
  where,
} from "firebase/firestore";
import { requireFirebaseDb } from "./config";
import { stable, loadWikiSetting } from "./wikiStudio";
import type { Kind } from "@/components/wiki/studio/worldData";
import type { WikiField } from "@/lib/wiki/wikiStyle";
import type { EntityGalleryImage } from "@/lib/v5/types";

type Entry = { id: string; links: string[]; revision?: number };
const root = (c: string) => doc(requireFirebaseDb(), "campaigns", c);
export async function loadDesk<T extends Entry = Entry>(
  campaign: string,
  key?: string,
  type?: "clock" | "secret",
) {
  const cards = collection(root(campaign), "wikiCards");
  const [old, snapshot] = await Promise.all([
    loadWikiSetting<T[]>(campaign, "desk"),
    getDocsFromServer(
      key ? query(cards, where("links", "array-contains", key)) : type ? query(cards, where("type", "==", type)) : cards,
    ),
  ]);
  const rows = new Map(
    (old ?? [])
      .filter((r) => r.id && r.links && (!key || r.links.includes(key)))
      .map((r) => [r.id, r]),
  );
  for (const d of snapshot.docs) rows.set(d.id, d.data() as T);
  return [...rows.values()].filter(row => !type || ("type" in row && row.type === type));
}
// Only requested by the GM density. Never retain the vault text in the catalog.
export async function wikiSecretKeys(campaign: string) {
  const secrets = collection(root(campaign), "secrets");
  const [snapshot, blocks] = await Promise.all([
    getDocsFromServer(query(secrets, where("entityType", "in", ["npc","location","faction"]))),
    getDocsFromServer(collection(root(campaign), "wikiSecrets")),
  ]);
  return snapshot.docs.flatMap(doc => {
    const { entityType, entityId, content } = doc.data();
    return typeof content === "string" && content.trim() ? [entityType + ":" + entityId] : [];
  }).concat(blocks.docs.flatMap(d => d.data().items.map(() => d.id.replace("_", ":"))));
}

// Each update touches only the cards the GM changed. Move a legacy entry on its first edit.
export async function writeCards<T extends Entry>(
  c: string,
  before: T[],
  next: T[],
) {
  const campaign = root(c),
    legacy = doc(campaign, "wikiSettings", "desk");
  const changes = next.map((row) => ({
    row,
    prev: before.find((x) => x.id === row.id),
    ref: doc(campaign, "wikiCards", row.id),
  }));
  await runTransaction(campaign.firestore, async (tx) => {
    const prior = changes.some((x) => x.prev && !x.prev.revision)
      ? ((await tx.get(legacy)).data()?.value as T[] | undefined)
      : undefined;
    const snapshots = await Promise.all(changes.map(({ ref }) => tx.get(ref)));
    for (const [i, { row, prev, ref }] of changes.entries()) {
      const current =
        snapshots[i].data() ?? prior?.find((x) => x.id === row.id);
      if (
        !!current !== !!prev ||
        current?.revision !== prev?.revision ||
        (!prev?.revision && stable(current) !== stable(prev))
      )
        throw Error(
          "Anotação alterada em outra janela. Atualize a Mesa antes de salvar.",
        );
      tx.set(ref, JSON.parse(JSON.stringify(row)));
    }
    if (prior)
      tx.set(legacy, {
        value: prior.filter((x) => !changes.some(({ row }) => row.id === x.id)),
      });
  });
}
export type AccessRecord = { kind: Kind; id: string } & (
  | { type: "fields"; items: WikiField[] }
  | { type: "images"; items: EntityGalleryImage[] }
);
export async function accessRecords(c: string): Promise<AccessRecord[]> {
  return (
    await Promise.all(
      ["wikiFields", "wikiGalleries"].map(async (path) => {
        const snap = await getDocsFromServer(collection(root(c), path));
        return snap.docs.flatMap<AccessRecord>((d) => {
          const parts = /^(npc|faction|location)_(.+)$/.exec(d.id);
          if (!parts) return [];
          const target = { kind: parts[1] as Kind, id: parts[2] };
          const items = d.get(path === "wikiFields" ? "items" : "images");
          if (!Array.isArray(items) || !items.some((r) => r.recipients?.length))
            return [];
          return path === "wikiFields"
            ? [{ ...target, type: "fields", items }]
            : [{ ...target, type: "images", items }];
        });
      }),
    )
  ).flat();
}
