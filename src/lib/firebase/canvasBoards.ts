import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type {
  CanvasBoardEdge,
  CanvasBoardItem,
  CanvasBoardRecord,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";

function sanitizeBoardImageUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, 1500);
  if (!trimmed) return null;
  if (trimmed.startsWith("/images/") || trimmed.startsWith("https://")) return trimmed;
  return null;
}

export function sanitizeBoardItems(items: CanvasBoardItem[]): CanvasBoardItem[] {
  return items.slice(0, 80).map((item, idx) => ({
    id: String(item.id || `item-${idx + 1}`).trim().slice(0, 64) || `item-${idx + 1}`,
    kind: item.kind === "image" || item.kind === "wiki" ? item.kind : "note",
    title: String(item.title ?? "").trim().slice(0, 140),
    content: String(item.content ?? "").trim().slice(0, 2000),
    imageUrl: sanitizeBoardImageUrl(item.imageUrl),
    entityHref:
      typeof item.entityHref === "string" && item.entityHref.startsWith("/c/")
        ? item.entityHref.slice(0, 300)
        : null,
    color: typeof item.color === "string" && item.color.trim() ? item.color.trim().slice(0, 32) : null,
    x: Number.isFinite(item.x) ? Math.round(item.x) : 80,
    y: Number.isFinite(item.y) ? Math.round(item.y) : 80,
    width: Number.isFinite(item.width) ? Math.max(160, Math.min(440, Math.round(item.width))) : 230,
  }));
}

export function sanitizeBoardEdges(edges: CanvasBoardEdge[]): CanvasBoardEdge[] {
  return edges.slice(0, 120).map((edge, idx) => ({
    id: String(edge.id || `edge-${idx + 1}`).trim().slice(0, 64) || `edge-${idx + 1}`,
    fromId: String(edge.fromId || "").trim().slice(0, 64),
    toId: String(edge.toId || "").trim().slice(0, 64),
    label: String(edge.label ?? "").trim().slice(0, 80),
  })).filter((e) => e.fromId && e.toId && e.fromId !== e.toId);
}

export async function createCanvasBoard(
  campaignId: string,
  input: {
    title: string;
    isVisible: boolean;
    createdBy: string;
    items?: CanvasBoardItem[];
    edges?: CanvasBoardEdge[];
  }
): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(collection(db, "campaigns", campaignId, "canvasBoards"), {
    campaignId,
    title: (input.title.trim() || "Quadro da Campanha").slice(0, 120),
    isVisible: Boolean(input.isVisible),
    items: sanitizeBoardItems(input.items ?? []),
    edges: sanitizeBoardEdges(input.edges ?? []),
    createdBy: input.createdBy.trim().slice(0, 128),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateCanvasBoard(
  campaignId: string,
  boardId: string,
  patch: Partial<Pick<CanvasBoardRecord, "title" | "isVisible" | "items" | "edges">>
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized: Record<string, unknown> = {};
  if (patch.title !== undefined) {
    sanitized.title = (patch.title.trim() || "Quadro da Campanha").slice(0, 120);
  }
  if (patch.isVisible !== undefined) sanitized.isVisible = Boolean(patch.isVisible);
  if (patch.items !== undefined) sanitized.items = sanitizeBoardItems(patch.items);
  if (patch.edges !== undefined) sanitized.edges = sanitizeBoardEdges(patch.edges);
  sanitized.updatedAt = serverTimestamp();

  await updateDoc(doc(db, "campaigns", campaignId, "canvasBoards", boardId), sanitized);
}

export async function deleteCanvasBoard(campaignId: string, boardId: string): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "canvasBoards", boardId));
}

export function subscribeCanvasBoards(
  campaignId: string,
  isStoryteller: boolean,
  onData: (boards: CanvasBoardRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<CanvasBoardRecord[]>(
    `canvasBoards:${campaignId}:${isStoryteller ? "gm" : "player"}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "canvasBoards");
      const q = query(
        col,
        ...(isStoryteller ? [] : [where("isVisible", "==", true)]),
        orderBy("updatedAt", "desc")
      );
      return onSnapshot(
        q,
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CanvasBoardRecord, "id">),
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
