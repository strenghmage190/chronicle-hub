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
  FamilyTreeMember,
  FamilyTreeMode,
  FamilyTreeRecord,
  FamilyTreeScope,
  FamilyTreeSecretRecord,
  FamilyTreeUnion,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";

export function sanitizeFamilyTreeMember(m: FamilyTreeMember): FamilyTreeMember {
  const clean: FamilyTreeMember = {
    id: String(m.id || "").trim().slice(0, 64),
    linkedType: m.linkedType ?? "custom",
    linkedId: m.linkedId ? String(m.linkedId).trim().slice(0, 128) : null,
    name: String(m.name || "Sem nome").trim().slice(0, 120) || "Sem nome",
    roleLabel: String(m.roleLabel || "").trim().slice(0, 80),
    avatarUrl: m.avatarUrl?.trim() ? m.avatarUrl.trim().slice(0, 1500) : null,
    status: m.status ?? "unknown",
    notes: String(m.notes || "").trim().slice(0, 1000),
    parentMemberId: m.parentMemberId ? String(m.parentMemberId).trim().slice(0, 64) : null,
    parentUnionId: m.parentUnionId ? String(m.parentUnionId).trim().slice(0, 64) : null,
  };
  if (typeof m.generation === "number" && Number.isFinite(m.generation)) {
    clean.generation = Math.max(1, Math.min(20, Math.round(m.generation)));
  } else {
    clean.generation = null;
  }
  if (m.relationTag && m.relationTag.trim()) {
    clean.relationTag = m.relationTag.trim().slice(0, 48);
  }
  return clean;
}

export function sanitizeFamilyTreeUnion(u: FamilyTreeUnion): FamilyTreeUnion {
  const clean: FamilyTreeUnion = {
    id: String(u.id || "").trim().slice(0, 64),
    partnerIds: Array.from(
      new Set((u.partnerIds ?? []).map((id) => String(id).trim().slice(0, 64)).filter(Boolean))
    ).slice(0, 2),
    status: u.status ?? "married",
  };
  if (u.label && u.label.trim()) {
    clean.label = u.label.trim().slice(0, 64);
  }
  return clean;
}

function sortTrees(list: FamilyTreeRecord[]): FamilyTreeRecord[] {
  return [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export function subscribeFamilyTrees(
  campaignId: string,
  isStoryteller: boolean,
  currentUid: string,
  onData: (trees: FamilyTreeRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  const key = `familyTrees:${campaignId}:${isStoryteller ? "gm" : currentUid || "anon"}`;

  return subscribeCached<FamilyTreeRecord[]>(
    key,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "familyTrees");

      if (isStoryteller) {
        return onSnapshot(
          col,
          (snap) => {
            const list = snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<FamilyTreeRecord, "id">),
            }));
            emitData(sortTrees(list));
          },
          (err) => emitError(err)
        );
      }

      const publicMap = new Map<string, FamilyTreeRecord>();
      const ownMap = new Map<string, FamilyTreeRecord>();

      const emitMerged = () => {
        const merged = new Map<string, FamilyTreeRecord>();
        for (const [id, tree] of publicMap) merged.set(id, tree);
        for (const [id, tree] of ownMap) merged.set(id, tree);
        emitData(sortTrees(Array.from(merged.values())));
      };

      const unsubPublic = onSnapshot(
        query(col, where("isVisible", "==", true)),
        (snap) => {
          publicMap.clear();
          for (const d of snap.docs) {
            publicMap.set(d.id, {
              id: d.id,
              ...(d.data() as Omit<FamilyTreeRecord, "id">),
            });
          }
          emitMerged();
        },
        (err) => emitError(err)
      );

      let unsubOwn: Unsubscribe = () => {};
      if (currentUid) {
        unsubOwn = onSnapshot(
          query(col, where("createdBy", "==", currentUid)),
          (snap) => {
            ownMap.clear();
            for (const d of snap.docs) {
              ownMap.set(d.id, {
                id: d.id,
                ...(d.data() as Omit<FamilyTreeRecord, "id">),
              });
            }
            emitMerged();
          },
          (err) => emitError(err)
        );
      }

      return () => {
        unsubPublic();
        unsubOwn();
      };
    },
    onData,
    onError
  );
}

export function subscribeFamilyTreeSecrets(
  campaignId: string,
  isStoryteller: boolean,
  onData: (secrets: Record<string, FamilyTreeSecretRecord>) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db || !isStoryteller) {
    onData({});
    return () => {};
  }

  return subscribeCached<Record<string, FamilyTreeSecretRecord>>(
    `familyTreeSecrets:${campaignId}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "familyTreeSecrets");
      return onSnapshot(
        col,
        (snap) => {
          const map: Record<string, FamilyTreeSecretRecord> = {};
          for (const d of snap.docs) {
            map[d.id] = {
              id: d.id,
              ...(d.data() as Omit<FamilyTreeSecretRecord, "id">),
            };
          }
          emitData(map);
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}

export interface CreateFamilyTreeInput {
  name: string;
  description?: string;
  mode: FamilyTreeMode;
  scope: FamilyTreeScope;
  ownerCharacterId?: string | null;
  createdBy: string;
  isVisible?: boolean;
  members?: FamilyTreeMember[];
  unions?: FamilyTreeUnion[];
}

export async function createFamilyTree(
  campaignId: string,
  input: CreateFamilyTreeInput
): Promise<string> {
  const db = requireFirebaseDb();
  const cleanName = input.name.trim().slice(0, 120);
  if (!cleanName) throw new Error("Informe o nome da árvore.");

  const defaultVisible = input.scope === "character" ? false : true;

  const ref = await addDoc(collection(db, "campaigns", campaignId, "familyTrees"), {
    campaignId,
    name: cleanName,
    description: (input.description ?? "").trim().slice(0, 1000),
    mode: input.mode,
    scope: input.scope,
    ownerCharacterId: input.ownerCharacterId ?? null,
    createdBy: input.createdBy,
    isVisible: input.isVisible ?? defaultVisible,
    members: (input.members ?? []).slice(0, 80).map(sanitizeFamilyTreeMember),
    unions: (input.unions ?? []).slice(0, 50).map(sanitizeFamilyTreeUnion),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateFamilyTree(
  campaignId: string,
  treeId: string,
  patch: Partial<
    Pick<
      FamilyTreeRecord,
      "name" | "description" | "mode" | "isVisible" | "members" | "unions"
    >
  >
): Promise<void> {
  const db = requireFirebaseDb();
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (patch.name !== undefined) {
    const cleanName = patch.name.trim().slice(0, 120);
    if (!cleanName) throw new Error("Informe o nome da árvore.");
    payload.name = cleanName;
  }
  if (patch.description !== undefined) {
    payload.description = patch.description.trim().slice(0, 1000);
  }
  if (patch.mode !== undefined) {
    payload.mode = patch.mode;
  }
  if (patch.isVisible !== undefined) {
    payload.isVisible = Boolean(patch.isVisible);
  }
  if (patch.members !== undefined) {
    payload.members = patch.members.slice(0, 80).map(sanitizeFamilyTreeMember);
  }
  if (patch.unions !== undefined) {
    payload.unions = patch.unions.slice(0, 50).map(sanitizeFamilyTreeUnion);
  }

  await updateDoc(doc(db, "campaigns", campaignId, "familyTrees", treeId), payload);
}

export async function deleteFamilyTree(
  campaignId: string,
  treeId: string,
  isStoryteller: boolean
): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "familyTrees", treeId));
  if (isStoryteller) {
    try {
      await deleteDoc(doc(db, "campaigns", campaignId, "familyTreeSecrets", treeId));
    } catch {
      // Ignore if secret doc does not exist
    }
  }
}

export async function saveFamilyTreeSecret(
  campaignId: string,
  treeId: string,
  input: {
    members: FamilyTreeMember[];
    unions: FamilyTreeUnion[];
    updatedBy: string;
  }
): Promise<void> {
  const db = requireFirebaseDb();
  await setDoc(doc(db, "campaigns", campaignId, "familyTreeSecrets", treeId), {
    campaignId,
    treeId,
    members: input.members.slice(0, 80).map(sanitizeFamilyTreeMember),
    unions: input.unions.slice(0, 50).map(sanitizeFamilyTreeUnion),
    updatedBy: input.updatedBy,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteFamilyTreeSecret(
  campaignId: string,
  treeId: string
): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "familyTreeSecrets", treeId));
}
