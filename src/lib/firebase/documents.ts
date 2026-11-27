import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type { DiscoveredDocument } from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";

export interface CreateDocumentPayload {
  title: string;
  description: string;
  imageUrl: string | null;
  tags: string[];
  source: "hub" | "ecdise";
  sourceCardId?: string | null;
  submittedBy: string;
  submittedByName: string;
  isVisible?: boolean;
}

export async function createCampaignDocument(
  campaignId: string,
  payload: CreateDocumentPayload
): Promise<string> {
  const db = requireFirebaseDb();
  const docRef = await addDoc(collection(db, "campaigns", campaignId, "documents"), {
    campaignId,
    title: payload.title.trim().slice(0, 160),
    description: payload.description.trim().slice(0, 10000),
    imageUrl: payload.imageUrl?.trim() ? payload.imageUrl.trim().slice(0, 1500) : null,
    tags: payload.tags.slice(0, 20),
    source: payload.source,
    sourceCardId: payload.sourceCardId ?? null,
    submittedBy: payload.submittedBy,
    submittedByName: payload.submittedByName.trim().slice(0, 80) || "Jogador",
    isVisible: payload.isVisible ?? true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateCampaignDocument(
  campaignId: string,
  documentId: string,
  partial: Partial<
    Pick<DiscoveredDocument, "title" | "description" | "imageUrl" | "tags" | "isVisible">
  >
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized: Record<string, unknown> = {};
  if (partial.title !== undefined) {
    const cleanTitle = partial.title.trim().slice(0, 160);
    if (!cleanTitle) throw new Error("Informe o título do documento.");
    sanitized.title = cleanTitle;
  }
  if (partial.description !== undefined) {
    sanitized.description = partial.description.trim().slice(0, 10000);
  }
  if (partial.imageUrl !== undefined) {
    sanitized.imageUrl = partial.imageUrl?.trim()
      ? partial.imageUrl.trim().slice(0, 1500)
      : null;
  }
  if (partial.tags !== undefined) {
    sanitized.tags = partial.tags.slice(0, 20);
  }
  if (partial.isVisible !== undefined) {
    sanitized.isVisible = partial.isVisible;
  }
  await updateDoc(doc(db, "campaigns", campaignId, "documents", documentId), {
    ...sanitized,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCampaignDocument(
  campaignId: string,
  documentId: string
): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "documents", documentId));
}

/**
 * Subscribes to campaign documents while respecting Firestore security rules:
 * - Storyteller reads the entire collection.
 * - Players subscribe to `isVisible == true` + their own `submittedBy == uid` and merge client-side.
 */
export function subscribeCampaignDocuments(
  campaignId: string,
  isStoryteller: boolean,
  uid: string,
  onData: (documents: DiscoveredDocument[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  const key = `documents:${campaignId}:${isStoryteller ? "gm" : `player:${uid}`}`;

  return subscribeCached<DiscoveredDocument[]>(
    key,
    (emitData, emitError) => {
      const docsCol = collection(db, "campaigns", campaignId, "documents");

      if (isStoryteller) {
        return onSnapshot(
          docsCol,
          (snap) => {
            const list = snap.docs
              .map((d) => ({
                id: d.id,
                ...(d.data() as Omit<DiscoveredDocument, "id">),
              }))
              .sort((a, b) => a.title.localeCompare(b.title));
            emitData(list);
          },
          (err) => emitError(err)
        );
      }

      const visibleMap = new Map<string, DiscoveredDocument>();
      const ownMap = new Map<string, DiscoveredDocument>();

      const emitMerged = () => {
        const merged = new Map<string, DiscoveredDocument>();
        for (const [id, item] of visibleMap.entries()) merged.set(id, item);
        for (const [id, item] of ownMap.entries()) merged.set(id, item);
        emitData(Array.from(merged.values()).sort((a, b) => a.title.localeCompare(b.title)));
      };

      const unsubVisible = onSnapshot(
        query(docsCol, where("isVisible", "==", true)),
        (snap) => {
          visibleMap.clear();
          for (const d of snap.docs) {
            visibleMap.set(d.id, {
              id: d.id,
              ...(d.data() as Omit<DiscoveredDocument, "id">),
            });
          }
          emitMerged();
        },
        (err) => emitError(err)
      );

      const unsubOwn = onSnapshot(
        query(docsCol, where("submittedBy", "==", uid)),
        (snap) => {
          ownMap.clear();
          for (const d of snap.docs) {
            ownMap.set(d.id, {
              id: d.id,
              ...(d.data() as Omit<DiscoveredDocument, "id">),
            });
          }
          emitMerged();
        },
        (err) => emitError(err)
      );

      return () => {
        unsubVisible();
        unsubOwn();
      };
    },
    onData,
    onError
  );
}
