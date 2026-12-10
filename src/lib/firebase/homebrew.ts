import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  writeBatch,
  type DocumentReference,
  type Unsubscribe,
} from "firebase/firestore";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { CompendiumItemSchema, type CompendiumItem } from "@/lib/compendium/schema";

export interface StoredHomebrewItem extends CompendiumItem {
  campaignId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export function subscribeHomebrewItems(
  campaignId: string,
  onData: (items: StoredHomebrewItem[]) => void,
  onError?: (msg: string) => void,
  includePrivate = false
): Unsubscribe {
  const db = requireFirebaseDb();
  const sources = includePrivate ? ["homebrewItems", "privateHomebrewItems"] : ["homebrewItems"];
  const bySource = new Map<string, StoredHomebrewItem[]>();
  const listeners = sources.map(source => {
    const ref = collection(db, "campaigns", campaignId, source);
    return onSnapshot(query(ref, orderBy("updatedAt", "desc")), snap => {
      const items: StoredHomebrewItem[] = [];
      for (const d of snap.docs) {
        const data = d.data();
        const parsed = CompendiumItemSchema.safeParse({
          ...data, id: d.id, origem: "homebrew", isVisibleToPlayers: source === "homebrewItems",
        });
        if (parsed.success) items.push({
          ...parsed.data, campaignId, createdBy: String(data.createdBy ?? ""),
          createdAt: String(data.createdAt ?? ""), updatedAt: String(data.updatedAt ?? ""),
        });
      }
      bySource.set(source, items);
      onData(Array.from(bySource.values()).flat().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    }, err => {
      bySource.delete(source);
      onData(Array.from(bySource.values()).flat());
      onError?.(formatFirebaseError(err));
    });
  });
  return () => listeners.forEach(unsubscribe => unsubscribe());
}

export async function saveHomebrewItem(
  campaignId: string,
  userId: string,
  item: CompendiumItem,
  existing?: StoredHomebrewItem
): Promise<StoredHomebrewItem> {
  const batch = writeBatch(requireFirebaseDb());
  const payload = queueHomebrewWrite(batch, campaignId, userId, item, existing);
  await batch.commit();
  return payload;
}

export function queueHomebrewWrite(
  batch: { set(ref: DocumentReference, data: CompendiumItem): unknown; update(ref: DocumentReference, data: Record<string, unknown>): unknown; delete(ref: DocumentReference): unknown }, campaignId: string, userId: string, item: CompendiumItem, existing?: StoredHomebrewItem
): StoredHomebrewItem {
  const db = requireFirebaseDb();
  const validated = CompendiumItemSchema.parse({ ...item, origem: "homebrew" });
  const now = new Date().toISOString();
  const payload = {
    ...validated, campaignId, createdBy: existing?.createdBy ?? userId,
    createdAt: existing?.createdAt ?? now, updatedAt: now,
  };
  const visible = validated.isVisibleToPlayers !== false;
  const target = doc(db, "campaigns", campaignId, collectionName(visible), validated.id);
  const wasVisible = existing?.isVisibleToPlayers !== false;
  if (existing && wasVisible === visible) {
    batch.update(target, payload);
  } else {
    batch.set(target, payload);
    if (existing) batch.delete(doc(db, "campaigns", campaignId, collectionName(wasVisible), validated.id));
  }
  return payload;
}

function collectionName(visible: boolean) {
  return visible ? "homebrewItems" : "privateHomebrewItems";
}

export async function deleteHomebrewItem(campaignId: string, itemId: string, visible = true): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, collectionName(visible), itemId));
}

export async function importHomebrewItemsBatch(
  campaignId: string,
  userId: string,
  items: CompendiumItem[],
  existingItems: StoredHomebrewItem[] = []
): Promise<number> {
  const validated = items.map(item => CompendiumItemSchema.parse(item));
  const existingById = new Map(existingItems.map(item => [item.id, item]));
  // Each new document checks its counterpart in the other visibility collection.
  // Leave room in the Firestore rules access budget for campaign membership checks.
  const batchSize = 10;
  let saved = 0;
  while (saved < validated.length) {
    const batch = writeBatch(requireFirebaseDb());
    const chunk = validated.slice(saved, saved + batchSize);
    for (const item of chunk) {
      const payload = queueHomebrewWrite(batch, campaignId, userId, item, existingById.get(item.id));
      existingById.set(item.id, payload);
    }
    try {
      await batch.commit();
    } catch (err) {
      if (!saved) throw err;
      throw new Error(`${saved} itens importados antes da falha: ${formatFirebaseError(err)}`);
    }
    saved += chunk.length;
  }
  return saved;
}
