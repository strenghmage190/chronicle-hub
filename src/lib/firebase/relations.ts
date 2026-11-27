import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type {
  RelationEdgeRecord,
  RelationEdgeType,
  RelationNodeEntityType,
  RelationNodeRecord,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";

export function makeRelationNodeId(
  entityType: RelationNodeEntityType,
  entityId: string
): string {
  return `${entityType}_${entityId}`;
}

export async function upsertRelationNode(
  campaignId: string,
  input: {
    entityType: RelationNodeEntityType;
    entityId: string;
    x: number;
    y: number;
    isVisible: boolean;
  }
): Promise<string> {
  const db = requireFirebaseDb();
  const nodeId = makeRelationNodeId(input.entityType, input.entityId);
  await setDoc(doc(db, "campaigns", campaignId, "relationNodes", nodeId), {
    campaignId,
    entityType: input.entityType,
    entityId: input.entityId,
    x: Math.round(input.x),
    y: Math.round(input.y),
    isVisible: input.isVisible,
    updatedAt: serverTimestamp(),
  });
  return nodeId;
}

export async function deleteRelationNode(
  campaignId: string,
  nodeId: string
): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "relationNodes", nodeId));
}

export function subscribeRelationNodes(
  campaignId: string,
  isStoryteller: boolean,
  onData: (nodes: RelationNodeRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<RelationNodeRecord[]>(
    `relationNodes:${campaignId}:${isStoryteller ? "gm" : "player"}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "relationNodes");
      const q = isStoryteller ? col : query(col, where("isVisible", "==", true));

      return onSnapshot(
        q,
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<RelationNodeRecord, "id">),
          }));
          emitData(list);
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}

export async function createRelationEdge(
  campaignId: string,
  input: {
    sourceNodeId: string;
    targetNodeId: string;
    relationType: RelationEdgeType;
    label: string;
    notes: string;
    isVisible: boolean;
  }
): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(collection(db, "campaigns", campaignId, "relations"), {
    campaignId,
    sourceNodeId: input.sourceNodeId,
    targetNodeId: input.targetNodeId,
    relationType: input.relationType,
    label: input.label.trim().slice(0, 80),
    notes: input.notes.trim().slice(0, 1000),
    isVisible: input.isVisible,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateRelationEdge(
  campaignId: string,
  edgeId: string,
  patch: Partial<
    Pick<RelationEdgeRecord, "relationType" | "label" | "notes" | "isVisible">
  >
): Promise<void> {
  const db = requireFirebaseDb();
  await updateDoc(doc(db, "campaigns", campaignId, "relations", edgeId), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteRelationEdge(
  campaignId: string,
  edgeId: string
): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "relations", edgeId));
}

export function subscribeRelations(
  campaignId: string,
  isStoryteller: boolean,
  onData: (edges: RelationEdgeRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<RelationEdgeRecord[]>(
    `relations:${campaignId}:${isStoryteller ? "gm" : "player"}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "relations");
      const q = isStoryteller ? col : query(col, where("isVisible", "==", true));

      return onSnapshot(
        q,
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<RelationEdgeRecord, "id">),
          }));
          emitData(list);
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}
