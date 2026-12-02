import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  where,
  writeBatch,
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
  isStoryteller: boolean,
  onData: (items: StoredHomebrewItem[]) => void,
  onError?: (msg: string) => void
): Unsubscribe {
  const db = requireFirebaseDb();
  const ref = collection(db, "campaigns", campaignId, "homebrewItems");
  const q = isStoryteller
    ? query(ref, orderBy("updatedAt", "desc"))
    : query(ref, where("isVisibleToPlayers", "==", true), orderBy("updatedAt", "desc"));

  return onSnapshot(
    q,
    (snap) => {
      const items: StoredHomebrewItem[] = [];
      for (const d of snap.docs) {
        const data = d.data();
        const parsed = CompendiumItemSchema.safeParse({
          ...data,
          id: d.id,
          origem: "homebrew",
        });
        if (parsed.success) {
          items.push({
            ...parsed.data,
            campaignId: String(data.campaignId ?? campaignId),
            createdBy: String(data.createdBy ?? ""),
            createdAt: String(data.createdAt ?? ""),
            updatedAt: String(data.updatedAt ?? ""),
          });
        }
      }
      onData(items);
    },
    (err) => {
      onError?.(formatFirebaseError(err));
    }
  );
}

export async function saveHomebrewItem(
  campaignId: string,
  userId: string,
  item: CompendiumItem,
  existingCreatedBy?: string,
  existingCreatedAt?: string
): Promise<StoredHomebrewItem> {
  const db = requireFirebaseDb();
  const validated = CompendiumItemSchema.parse({
    ...item,
    origem: "homebrew",
  });
  const now = new Date().toISOString();
  const payload: StoredHomebrewItem = {
    ...validated,
    isVisibleToPlayers: validated.isVisibleToPlayers ?? true,
    origem: "homebrew",
    campaignId,
    createdBy: existingCreatedBy || userId,
    createdAt: existingCreatedAt || now,
    updatedAt: now,
  };

  await setDoc(doc(db, "campaigns", campaignId, "homebrewItems", validated.id), payload);
  return payload;
}

export async function deleteHomebrewItem(campaignId: string, itemId: string): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "homebrewItems", itemId));
}

export async function importHomebrewItemsBatch(
  campaignId: string,
  userId: string,
  items: CompendiumItem[]
): Promise<number> {
  const db = requireFirebaseDb();
  const batch = writeBatch(db);
  const now = new Date().toISOString();
  let count = 0;

  for (const raw of items) {
    const validated = CompendiumItemSchema.parse({
      ...raw,
      origem: "homebrew",
    });
    const payload: StoredHomebrewItem = {
      ...validated,
      isVisibleToPlayers: validated.isVisibleToPlayers ?? true,
      origem: "homebrew",
      campaignId,
      createdBy: userId,
      createdAt: now,
      updatedAt: now,
    };
    batch.set(doc(db, "campaigns", campaignId, "homebrewItems", validated.id), payload);
    count += 1;
  }

  await batch.commit();
  return count;
}
