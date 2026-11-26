import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { applyGenericResourceDelta, createDefaultGenericData, normalizeGenericData } from "@/lib/systems/generic";
import {
  applyOrdemResourceDelta,
  createDefaultOrdemData,
  normalizeOrdemData,
  type OrdemResourceField,
} from "@/lib/systems/ordem";
import type { CampaignSystem } from "@/lib/systems/types";
import { applyCharacterTrackerField, createDefaultCharacterPayload } from "@/lib/v5/rules";
import type {
  CharacterData,
  SecretEntityType,
  StorytellerSecret,
  TrackerField,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";

export async function createCharacter(params: {
  campaignId: string;
  userId: string;
  name: string;
  playerName: string;
  clan?: string;
  concept?: string;
  system?: CampaignSystem;
}): Promise<string> {
  const db = requireFirebaseDb();
  const system = params.system ?? "vtm_v5";
  const payload = createDefaultCharacterPayload(params);

  let systemData: Record<string, unknown> | undefined;
  if (system === "ordem_paranormal") {
    systemData = createDefaultOrdemData() as unknown as Record<string, unknown>;
  } else if (system === "generic") {
    systemData = createDefaultGenericData() as unknown as Record<string, unknown>;
  }

  const docRef = await addDoc(
    collection(db, "campaigns", params.campaignId, "characters"),
    {
      ...payload,
      system,
      ...(systemData ? { systemData } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
  );
  return docRef.id;
}

export async function updateCharacter(
  campaignId: string,
  characterId: string,
  partial: Partial<Omit<CharacterData, "id" | "campaignId" | "userId" | "createdAt">>
): Promise<void> {
  const db = requireFirebaseDb();
  await updateDoc(doc(db, "campaigns", campaignId, "characters", characterId), {
    ...partial,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCharacter(
  campaignId: string,
  characterId: string
): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "characters", characterId));
}

export function subscribeCampaignCharacters(
  campaignId: string,
  onData: (characters: CharacterData[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, "campaigns", campaignId, "characters"),
    orderBy("name", "asc")
  );

  return onSnapshot(
    q,
    (snap) => {
      const items: CharacterData[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CharacterData, "id">),
      }));
      onData(items);
    },
    (err) => onError?.(err)
  );
}

export function subscribeCharacter(
  campaignId: string,
  characterId: string,
  onData: (character: CharacterData | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }

  return onSnapshot(
    doc(db, "campaigns", campaignId, "characters", characterId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData({
        id: snap.id,
        ...(snap.data() as Omit<CharacterData, "id">),
      });
    },
    (err) => onError?.(err)
  );
}

export async function adjustCharacterTracker(
  campaignId: string,
  characterId: string,
  field: TrackerField,
  delta: number
): Promise<void> {
  const db = requireFirebaseDb();
  const charRef = doc(db, "campaigns", campaignId, "characters", characterId);

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(charRef);
    if (!snap.exists()) {
      throw new Error("Ficha não encontrada.");
    }
    const current = snap.data() as CharacterData;
    const updates = applyCharacterTrackerField(current, field, delta);
    transaction.update(charRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function grantBulkXp(
  campaignId: string,
  characterIds: string[],
  amount: number
): Promise<number> {
  const db = requireFirebaseDb();
  if (characterIds.length === 0 || amount <= 0) return 0;

  const batch = writeBatch(db);
  for (const characterId of characterIds) {
    const charRef = doc(db, "campaigns", campaignId, "characters", characterId);
    batch.update(charRef, {
      xpCurrent: increment(amount),
      xpTotal: increment(amount),
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();
  return characterIds.length;
}

export async function adjustOrdemResource(
  campaignId: string,
  characterId: string,
  field: OrdemResourceField,
  delta: number
): Promise<void> {
  const db = requireFirebaseDb();
  const charRef = doc(db, "campaigns", campaignId, "characters", characterId);

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(charRef);
    if (!snap.exists()) throw new Error("Ficha não encontrada.");
    const current = snap.data() as CharacterData;
    const ordemData = normalizeOrdemData(current.systemData);
    const nextOrdem = applyOrdemResourceDelta(ordemData, field, delta);
    transaction.update(charRef, {
      systemData: nextOrdem as unknown as Record<string, unknown>,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function adjustGenericResource(
  campaignId: string,
  characterId: string,
  resourceId: string,
  delta: number
): Promise<void> {
  const db = requireFirebaseDb();
  const charRef = doc(db, "campaigns", campaignId, "characters", characterId);

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(charRef);
    if (!snap.exists()) throw new Error("Ficha não encontrada.");
    const current = snap.data() as CharacterData;
    const genericData = normalizeGenericData(current.systemData);
    const nextGeneric = applyGenericResourceDelta(genericData, resourceId, delta);
    transaction.update(charRef, {
      systemData: nextGeneric as unknown as Record<string, unknown>,
      updatedAt: serverTimestamp(),
    });
  });
}

export function getSecretDocKey(entityType: SecretEntityType, entityId: string): string {
  return `${entityType}_${entityId}`;
}

export function subscribeStorytellerSecret(
  campaignId: string,
  entityType: SecretEntityType,
  entityId: string,
  onData: (secret: StorytellerSecret | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }

  const secretKey = getSecretDocKey(entityType, entityId);
  return onSnapshot(
    doc(db, "campaigns", campaignId, "secrets", secretKey),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData({
        id: snap.id,
        ...(snap.data() as Omit<StorytellerSecret, "id">),
      });
    },
    (err) => onError?.(err)
  );
}

export async function saveStorytellerSecret(params: {
  campaignId: string;
  entityType: SecretEntityType;
  entityId: string;
  content: string;
  updatedBy: string;
}): Promise<void> {
  const db = requireFirebaseDb();
  const secretKey = getSecretDocKey(params.entityType, params.entityId);
  await setDoc(doc(db, "campaigns", params.campaignId, "secrets", secretKey), {
    entityType: params.entityType,
    entityId: params.entityId,
    content: params.content,
    updatedBy: params.updatedBy,
    updatedAt: serverTimestamp(),
  });
}
