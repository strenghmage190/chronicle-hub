import { doc, onSnapshot, runTransaction } from "firebase/firestore";
import { z } from "zod";
import type { Kind } from "@/components/wiki/studio/worldData";
import { requireFirebaseDb } from "./config";
import { projectWikiAccess, watchGrants } from "./wikiAccess";
import { stable } from "./wikiStudio";

const segment = z
  .string()
  .min(1)
  .max(128)
  .regex(/^[^/]+$/);
const block = z.strictObject({
  id: segment,
  title: z.string().trim().min(1).max(100),
  text: z.string().trim().min(1).max(4000),
  recipients: z.union([z.literal("all"), z.array(segment).max(100)]),
});
export type SecretBlock = z.infer<typeof block>;
export type Discovery = Omit<SecretBlock, "recipients">;
export const maxSecretBlocks = 30;

function vault(c: string, kind: Kind, id: string) {
  return doc(
    requireFirebaseDb(),
    "campaigns",
    segment.parse(c),
    "wikiSecrets",
    kind + "_" + segment.parse(id),
  );
}

export function watchSecretBlocks(
  c: string,
  kind: Kind,
  id: string,
  receive: (items: SecretBlock[]) => void,
  fail: () => void,
) {
  // Keep the last confirmed list while the transaction is pending.
  return onSnapshot(
    vault(c, kind, id),
    { includeMetadataChanges: true },
    (snap) => {
      if (!snap.metadata.fromCache && !snap.metadata.hasPendingWrites)
        receive(snap.data()?.items ?? []);
    },
    fail,
  );
}

export function watchDiscoveries(
  c: string,
  kind: Kind,
  id: string,
  uid: string,
  receive: (items: Discovery[]) => void,
  fail: () => void,
) {
  const root = doc(
    requireFirebaseDb(),
    "campaigns",
    segment.parse(c),
    "wikiAccess",
    kind,
    "records",
    segment.parse(id),
  );
  let common: Discovery[] = [],
    personal: Discovery[] = [];
  const emit = () =>
    receive([
      ...new Map([...common, ...personal].map((b) => [b.id, b])).values(),
    ]);
  const everyone = watchGrants<Discovery>(
    doc(root, "discoveries", "table"),
    (rows) => {
      common = rows;
      emit();
    },
    fail,
  );
  const mine = watchGrants<Discovery>(
    doc(root, "secrets", segment.parse(uid)),
    (rows) => {
      personal = rows;
      emit();
    },
    fail,
  );
  return () => {
    everyone();
    mine();
  };
}

// Only send the fields meant for readers. Never project the vault note or the audience.
function projection(items: SecretBlock[], everyone: boolean) {
  return items.flatMap(({ id, title, text, recipients }) => {
    if ((recipients === "all") !== everyone) return [];
    return [
      {
        id,
        title,
        text,
        recipients: recipients === "all" ? ["table"] : recipients,
      },
    ];
  });
}

export async function saveSecretBlocks(
  c: string,
  kind: Kind,
  id: string,
  base: SecretBlock[],
  next: SecretBlock[],
) {
  const ref = vault(c, kind, id);
  const items = z.array(block).max(maxSecretBlocks).parse(next);
  if (new Set(items.map((b) => b.id)).size !== items.length)
    throw Error("Bloco duplicado.");
  await runTransaction(ref.firestore, async (tx) => {
    const before = (await tx.get(ref)).data()?.items ?? [];
    if (stable(before) !== stable(base))
      throw Error("Alterado em outra janela. Reabra o bloco antes de salvar.");
    const publishing = items.filter(
      (b) =>
        b.recipients.length && !base.some((old) => stable(old) === stable(b)),
    );
    if (publishing.length) {
      const campaign = doc(ref.firestore, "campaigns", c);
      const article = (await tx.get(doc(campaign, kind + "s", id))).data();
      if (
        !article ||
        !(kind === "npc"
          ? article.visibilityState === "revealed"
          : article.isVisible === true)
      )
        throw Error("Revele o verbete antes de compartilhar um segredo.");
      const selected = publishing.flatMap((b) =>
        b.recipients === "all" ? [] : b.recipients,
      );
      if (selected.length) {
        const members = (await tx.get(campaign)).data()?.memberIds ?? [];
        if (selected.some((uid) => !members.includes(uid)))
          throw Error("Revise os jogadores selecionados.");
      }
    }
    for (const type of ["secrets", "discoveries"] as const) {
      const old = projection(base, type === "discoveries"),
        rows = projection(items, type === "discoveries");
      if (stable(old) !== stable(rows))
        projectWikiAccess(tx, ref.firestore, c, kind, id, type, old, rows);
    }
    tx.set(ref, { items });
  });
}
