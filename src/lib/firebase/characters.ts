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
import {
  applyGenericResourceDelta,
  createDefaultGenericData,
  normalizeGenericData,
} from "@/lib/systems/generic";
import {
  applyOrdemResourceDelta,
  createDefaultOrdemData,
  normalizeOrdemData,
  type OrdemResourceField,
} from "@/lib/systems/ordem";
import type { CampaignSystem } from "@/lib/systems/types";
import {
  applyV20ResourceDelta,
  createDefaultV20Data,
  cycleV20HealthBox,
  normalizeV20Data,
  type V20ResourceField,
} from "@/lib/systems/v20";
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
  generation?: number;
  system?: CampaignSystem;
  initialSystemData?: Record<string, unknown>;
}): Promise<string> {
  const db = requireFirebaseDb();
  const system = params.system ?? "vtm_v5";
  const neutralClan =
    system === "vtm_v5" || system === "vtm_v20"
      ? params.clan?.trim() || "Brujah"
      : params.clan?.trim() || "—";

  const payload = createDefaultCharacterPayload({
    ...params,
    clan: neutralClan,
  });

  if (typeof params.generation === "number") {
    payload.generation = Math.max(4, Math.min(16, Math.trunc(params.generation)));
  }

  let systemData: Record<string, unknown> | undefined;
  if (system === "ordem_paranormal") {
    systemData = {
      ...createDefaultOrdemData(),
      ...(params.initialSystemData ?? {}),
    };
  } else if (system === "vtm_v20") {
    systemData = {
      ...createDefaultV20Data(payload.generation),
      ...(params.initialSystemData ?? {}),
    };
  } else if (system === "generic") {
    systemData = {
      ...createDefaultGenericData(),
      ...(params.initialSystemData ?? {}),
    };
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

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

export async function updateCharacter(
  campaignId: string,
  characterId: string,
  partial: Partial<Omit<CharacterData, "id" | "campaignId" | "createdAt">>
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized: Record<string, unknown> = {};

  if (partial.name !== undefined) {
    const trimmed = partial.name.trim().slice(0, 120);
    if (trimmed) sanitized.name = trimmed;
  }
  if (partial.clan !== undefined) {
    const trimmed = partial.clan.trim().slice(0, 80);
    if (trimmed) sanitized.clan = trimmed;
  }
  if (partial.playerName !== undefined) {
    sanitized.playerName = partial.playerName.trim().slice(0, 120);
  }
  if (partial.concept !== undefined) {
    sanitized.concept = partial.concept.trim().slice(0, 200);
  }
  if (partial.sire !== undefined) {
    sanitized.sire = partial.sire.trim().slice(0, 120);
  }
  if (partial.predatorType !== undefined) {
    sanitized.predatorType = partial.predatorType.trim().slice(0, 80);
  }
  if (partial.ambition !== undefined) {
    sanitized.ambition = partial.ambition.trim().slice(0, 300);
  }
  if (partial.desire !== undefined) {
    sanitized.desire = partial.desire.trim().slice(0, 300);
  }
  if (partial.personalNotes !== undefined) {
    sanitized.personalNotes = partial.personalNotes.slice(0, 20000);
  }
  if (partial.avatarUrl !== undefined) {
    sanitized.avatarUrl = partial.avatarUrl?.trim()
      ? partial.avatarUrl.trim().slice(0, 1000)
      : null;
  }
  if (partial.userId !== undefined) {
    const trimmedUid = partial.userId.trim().slice(0, 128);
    if (trimmedUid) sanitized.userId = trimmedUid;
  }
  if (partial.system !== undefined) sanitized.system = partial.system;
  if (partial.systemData !== undefined) sanitized.systemData = partial.systemData;
  if (partial.generation !== undefined) {
    sanitized.generation = clampInt(partial.generation, 4, 16);
  }
  if (partial.bloodPotency !== undefined) {
    sanitized.bloodPotency = clampInt(partial.bloodPotency, 0, 10);
  }
  if (partial.healthMax !== undefined) {
    sanitized.healthMax = clampInt(partial.healthMax, 1, 20);
  }
  if (partial.healthSuperficial !== undefined) {
    sanitized.healthSuperficial = clampInt(partial.healthSuperficial, 0, 20);
  }
  if (partial.healthAggravated !== undefined) {
    sanitized.healthAggravated = clampInt(partial.healthAggravated, 0, 20);
  }
  if (partial.willpowerMax !== undefined) {
    sanitized.willpowerMax = clampInt(partial.willpowerMax, 1, 15);
  }
  if (partial.willpowerSuperficial !== undefined) {
    sanitized.willpowerSuperficial = clampInt(partial.willpowerSuperficial, 0, 15);
  }
  if (partial.willpowerAggravated !== undefined) {
    sanitized.willpowerAggravated = clampInt(partial.willpowerAggravated, 0, 15);
  }
  if (partial.hunger !== undefined) {
    sanitized.hunger = clampInt(partial.hunger, 0, 5);
  }
  if (partial.humanity !== undefined) {
    sanitized.humanity = clampInt(partial.humanity, 0, 10);
  }
  if (partial.stains !== undefined) {
    sanitized.stains = clampInt(partial.stains, 0, 10);
  }
  if (partial.xpCurrent !== undefined) {
    sanitized.xpCurrent = Math.max(0, Math.trunc(partial.xpCurrent) || 0);
  }
  if (partial.xpTotal !== undefined) {
    sanitized.xpTotal = Math.max(0, Math.trunc(partial.xpTotal) || 0);
  }
  if (partial.attributes !== undefined) sanitized.attributes = partial.attributes;
  if (partial.skills !== undefined) sanitized.skills = partial.skills;
  if (partial.specialties !== undefined) {
    sanitized.specialties = partial.specialties.slice(0, 100);
  }
  if (partial.disciplines !== undefined) {
    sanitized.disciplines = partial.disciplines.slice(0, 50);
  }
  if (partial.advantages !== undefined) {
    sanitized.advantages = partial.advantages.slice(0, 100);
  }
  if (partial.inventory !== undefined) {
    sanitized.inventory = partial.inventory.slice(0, 200);
  }
  if (partial.touchstones !== undefined) {
    sanitized.touchstones = partial.touchstones.slice(0, 30);
  }

  if (Object.keys(sanitized).length === 0) {
    return;
  }

  await updateDoc(doc(db, "campaigns", campaignId, "characters", characterId), {
    ...sanitized,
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

export async function adjustV20Resource(
  campaignId: string,
  characterId: string,
  field: V20ResourceField,
  delta: number
): Promise<void> {
  const db = requireFirebaseDb();
  const charRef = doc(db, "campaigns", campaignId, "characters", characterId);

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(charRef);
    if (!snap.exists()) throw new Error("Ficha não encontrada.");
    const current = snap.data() as CharacterData;
    const v20Data = normalizeV20Data(current.systemData, current.generation);
    const nextV20 = applyV20ResourceDelta(v20Data, field, delta);
    transaction.update(charRef, {
      systemData: nextV20 as unknown as Record<string, unknown>,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function cycleV20Health(
  campaignId: string,
  characterId: string,
  boxIndex: number
): Promise<void> {
  const db = requireFirebaseDb();
  const charRef = doc(db, "campaigns", campaignId, "characters", characterId);

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(charRef);
    if (!snap.exists()) throw new Error("Ficha não encontrada.");
    const current = snap.data() as CharacterData;
    const v20Data = normalizeV20Data(current.systemData, current.generation);
    const nextBoxes = cycleV20HealthBox(v20Data.healthBoxes, boxIndex);
    transaction.update(charRef, {
      systemData: { ...v20Data, healthBoxes: nextBoxes } as unknown as Record<
        string,
        unknown
      >,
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
