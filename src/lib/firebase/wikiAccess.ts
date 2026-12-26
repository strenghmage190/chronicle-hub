import { doc, type Transaction, type Firestore } from "firebase/firestore";
import type { Kind } from "@/components/wiki/studio/worldData";

// Each reader receives only their own projection, without the other recipients.
export function projectWikiAccess<T extends { recipients?: string[] }>(
  tx: Transaction,
  db: Firestore,
  campaign: string,
  kind: Kind,
  id: string,
  type: "images" | "fields",
  before: T[],
  next: T[],
) {
  for (const uid of new Set(
    [...before, ...next].flatMap((item) => item.recipients ?? []),
  )) {
    const ref = doc(
      db,
      "campaigns",
      campaign,
      "wikiAccess",
      kind,
      "records",
      id,
      type,
      uid,
    );
    const items = next
      .filter((item) => item.recipients?.includes(uid))
      .map(({ recipients, ...item }) => item);
    if (items.length) tx.set(ref, { items });
    else tx.delete(ref);
  }
}
