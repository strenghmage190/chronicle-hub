import {packEtmos} from "../systems/etmos";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import {
  applySymbiosisCommit,
  resolveManifestation,
  type ManifestationAction,
  type SymbolBudget,
  type SymbiosisPick,
} from "../systems/assimilacaoManifestation";
import { acquireBloodNode, type BloodNode } from "@/lib/v5/bloodTree";
import type { ShieldResource, ShieldAgent } from "@/lib/systems/beyondersShield";
import { beyonderProfile, initialBeyondersSheet } from "@/lib/systems/beyonders";
import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  increment,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import {
  applyAssimilacaoMutationPressure,
  applyAssimilacaoResourceDelta,
  createDefaultAssimilacaoData,
  normalizeAssimilacaoData,
  normalizeAssimilacaoFavoriteRolls,
  resolveAssimilationTestOutcome,
  sameAssimilacaoRoll,
  type AssimilacaoFavoriteRoll,
  type AssimilacaoResourceField,
  type AssimilacaoMutationItem,
} from "@/lib/systems/assimilacao";
import { mergeSheetRows } from "@/lib/systems/sheetPatch";
import {
  applyGenericResourceDelta,
  createDefaultGenericData,
  normalizeGenericData,
  type GenericResourceBar,
} from "@/lib/systems/generic";
import {
  applyOrdemResourceDelta,
  createDefaultOrdemData,
  normalizeOrdemData,
  type OrdemResourceField,
} from "@/lib/systems/ordem";
import type { CampaignSystem } from "@/lib/systems/types";
import {
  applyV20HealthDelta,
  applyV20ResourceDelta,
  createDefaultV20Data,
  cycleV20HealthBox,
  normalizeV20Data,
  type V20HealthDamage,
  type V20ResourceField,
} from "@/lib/systems/v20";
import { applyCharacterTrackerField, createDefaultCharacterPayload } from "@/lib/v5/rules";
import type {
  CharacterData,
  SecretEntityType,
  StorytellerSecret,
  TrackerField,
} from "@/lib/v5/types";
import { getFirebaseAuth, getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCampaign, subscribeCampaignMembership } from "./campaigns";
import { visibleCharacters } from "./visibleCharacters";
import { subscribeCached } from "./liveStore";

import { rememberCharacterCount } from "./characterCountCache";

export async function createCharacter(params: {
  isPrivate?: boolean;
  campaignId: string;
  userId: string;
  name: string;
  playerName: string;
  clan?: string;
  concept?: string;
  generation?: number;
  system?: CampaignSystem;
  initialSystemData?: Record<string, unknown>;
  initialCharacter?: Partial<
    Omit<CharacterData, "id" | "campaignId" | "userId" | "createdAt" | "updatedAt">
  >;
}): Promise<string> {
  const db = requireFirebaseDb();
  const system = params.system ?? "vtm_v5";
  const neutralClan =
    system === "vtm_v5" || system === "vtm_v20"
      ? params.clan?.trim() || "Brujah"
      : params.clan?.trim() || "—";

  const basePayload = createDefaultCharacterPayload({
    ...params,
    clan: neutralClan,
  });

  const mergedInit = params.initialCharacter ?? {};
  const payload = {
    ...basePayload,
    ...mergedInit,
    name: (mergedInit.name ?? basePayload.name).trim().slice(0, 120) || basePayload.name,
    playerName: (mergedInit.playerName ?? basePayload.playerName).trim().slice(0, 120),
    clan: (mergedInit.clan ?? basePayload.clan).trim().slice(0, 80) || basePayload.clan,
    concept: (mergedInit.concept ?? basePayload.concept).trim().slice(0, 200),
    sire: (mergedInit.sire ?? basePayload.sire).trim().slice(0, 120),
    predatorType: system === "vtm_v5" ? (mergedInit.predatorType ?? "").trim().slice(0, 80) : "",
    ambition: (mergedInit.ambition ?? basePayload.ambition).trim().slice(0, 300),
    desire: (mergedInit.desire ?? basePayload.desire).trim().slice(0, 300),
  };

  const rawGen = typeof params.generation === "number" ? params.generation : payload.generation;
  payload.generation = clampInt(rawGen, 4, 16);
  payload.bloodPotency = clampInt(payload.bloodPotency, 0, 10);
  payload.humanity = clampInt(payload.humanity, 0, 10);
  payload.stains = clampInt(payload.stains, 0, Math.max(0, 10 - payload.humanity));
  payload.hunger = clampInt(payload.hunger, 0, 5);

  const derivedHealth = clampInt((payload.attributes?.stamina ?? 2) + 3, 1, 20);
  const derivedWillpower = clampInt(
    (payload.attributes?.composure ?? 2) + (payload.attributes?.resolve ?? 2),
    1,
    15
  );
  payload.healthMax =
    typeof mergedInit.healthMax === "number"
      ? clampInt(mergedInit.healthMax, 1, 20)
      : derivedHealth;
  payload.willpowerMax =
    typeof mergedInit.willpowerMax === "number"
      ? clampInt(mergedInit.willpowerMax, 1, 15)
      : derivedWillpower;
  payload.healthSuperficial = clampInt(payload.healthSuperficial, 0, payload.healthMax);
  payload.healthAggravated = clampInt(
    payload.healthAggravated,
    0,
    Math.max(0, payload.healthMax - payload.healthSuperficial)
  );
  payload.willpowerSuperficial = clampInt(
    payload.willpowerSuperficial,
    0,
    payload.willpowerMax
  );
  payload.willpowerAggravated = clampInt(
    payload.willpowerAggravated,
    0,
    Math.max(0, payload.willpowerMax - payload.willpowerSuperficial)
  );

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
  } else if (system === "assimilacao") {
    systemData = {
      ...createDefaultAssimilacaoData(),
      ...(params.initialSystemData ?? {}),
    };
  } else if (system === "etmos") {
    systemData = packEtmos(params.initialSystemData ?? {});
  } else if (system === "generic") {
    systemData = {
      ...createDefaultGenericData(),
      ...(params.initialSystemData ?? {}),
    };
  }

  const collectionRef = collection(db, "campaigns", params.campaignId, "characters");
  const character = {
    ...payload,
    isPrivate: params.isPrivate ?? false,
    system,
    ...(systemData ? { systemData } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const ref = doc(collectionRef);
  const batch = writeBatch(db);
  batch.set(doc(db, "campaigns", params.campaignId, "limits", "characters"),
    { ids: arrayUnion(ref.id), lastId: ref.id }, { merge: true });
  if (system === "beyonders") {
    const profile = beyonderProfile(params.initialSystemData);
    batch.set(ref, { ...character, systemData: { pathway: profile.pathway }, avatarUrl: profile.avatarUrl ?? character.avatarUrl ?? null });
    batch.set(doc(ref, "beyonders", "sheet"), initialBeyondersSheet(character.name, character.playerName, params.initialSystemData));
  } else {
    batch.set(ref, character);
  }
  await batch.commit();
  return ref.id;
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

export async function updateCharacter(
  campaignId: string,
  characterId: string,
  partial: Partial<Omit<CharacterData, "id" | "campaignId" | "createdAt">> & {
    systemDataPatch?: Record<string, unknown>;
    resourceEdits?: Array<{ before: GenericResourceBar[]; after: GenericResourceBar[] } | { resourceId: string; delta: number }>;
    mutationEdits?: { before: AssimilacaoMutationItem[]; after: AssimilacaoMutationItem[] };
  }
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
  if (partial.systemDataPatch !== undefined) {
    for (const [key, value] of Object.entries(partial.systemDataPatch)) {
      if (key && value !== undefined) {
        sanitized[`systemData.${key}`] = value;
      }
    }
  }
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
  if (partial.humanityImpaired !== undefined) {
    sanitized.humanityImpaired = Boolean(partial.humanityImpaired);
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

  const ref = doc(db, "campaigns", campaignId, "characters", characterId);
  const changes = { ...sanitized, updatedAt: serverTimestamp() };
  const { resourceEdits, mutationEdits } = partial;
  if (resourceEdits || mutationEdits) {
    await runTransaction(db, async tx => {
      const snap = await tx.get(ref);
      if (!snap.exists()) throw new Error("Ficha não encontrada.");
      const system = snap.data().systemData;
      const rows: Record<string, unknown> = {};
      if (resourceEdits) {
        let data = normalizeGenericData(system);
        for (const edit of resourceEdits) {
          data = "delta" in edit
            ? applyGenericResourceDelta(data, edit.resourceId, edit.delta)
            : { ...data, resources: mergeSheetRows(edit.before, edit.after, data.resources) };
        }
        rows["systemData.resources"] = data.resources;
      }
      if (mutationEdits) rows["systemData.mutations"] = mergeSheetRows(
        mutationEdits.before, mutationEdits.after, normalizeAssimilacaoData(system).mutations
      );
      tx.update(ref, { ...changes, ...rows });
    });
  } else {
    await updateDoc(ref, changes);
  }
}

export async function deleteCharacter(
  campaignId: string,
  characterId: string
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, "characters", characterId);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (snapshot.data()?.system === "beyonders") {
      transaction.delete(doc(ref, "beyonders", "sheet"));
    }
    transaction.set(doc(db, "campaigns", campaignId, "limits", "characters"),
      { ids: arrayRemove(characterId), lastId: characterId }, { merge: true });
    transaction.delete(ref);
  });
}

export function subscribeCampaignCharacters(
  campaignId: string,
  onData: (characters: CharacterData[]) => void,
  onError?: (err: Error) => void,
  includeMemorials = false,
): Unsubscribe {
  const db = getFirebaseDb();
  const uid = getFirebaseAuth()?.currentUser?.uid;
  if (!db || !uid) {
    onData([]);
    return () => {};
  }

  return subscribeCached<CharacterData[]>(
    JSON.stringify(["characters", campaignId, uid]),
    (emit, fail) => {
      let stop: Unsubscribe | undefined;
      let master: boolean | undefined;
      let primary: boolean | undefined;
      let delegated: boolean | undefined;
      let generation = 0;
      const error = (err: Error) => {
        emit([]);
        fail(err);
      };
      function refresh() {
        if (!db || !uid || primary === undefined || delegated === undefined || master === (primary || delegated)) return;
        master = primary || delegated;
        const current = ++generation;
        if (stop) { stop(); emit([]); }
        stop = onSnapshot(visibleCharacters(db, campaignId, uid, master),
          { includeMetadataChanges: true },
          snap => {
            if (generation !== current || snap.metadata.fromCache) return;
            const items = snap.docs.map(row => ({
              ...row.data(), id: row.id, avatarUrl: sanitizeImageUrl(row.get("avatarUrl")),
            } as CharacterData)).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
            rememberCharacterCount(campaignId, items.length);
            emit(items);
          },
          err => { if (generation === current) error(err); });
      }
      const campaign = subscribeCampaign(campaignId, row => {
        primary = row?.storytellerId === uid;
        refresh();
      }, error);
      const membership = subscribeCampaignMembership(campaignId, uid, row => {
        delegated = row?.role === "storyteller";
        refresh();
      }, error);
      return () => { generation++; stop?.(); campaign(); membership(); };
    },
    includeMemorials ? onData : items => onData(items.filter(c => !c.assimilationMemorialAt)),
    onError, 0
  );
}

export function subscribeCharacter(
  campaignId: string,
  characterId: string,
  onData: (character: CharacterData | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  const uid = getFirebaseAuth()?.currentUser?.uid;
  if (!db || !uid) {
    onData(null);
    return () => {};
  }
  return subscribeCached<CharacterData | null>(
    JSON.stringify(["character", campaignId, characterId, uid]),
    (emit, fail) => onSnapshot(
      doc(db, "campaigns", campaignId, "characters", characterId),
      { includeMetadataChanges: true },
      snap => {
        if (snap.metadata.fromCache) return;
        emit(snap.exists() ? {
          ...snap.data(), id: snap.id, avatarUrl: sanitizeImageUrl(snap.get("avatarUrl")),
        } as CharacterData : null);
      },
      err => { emit(null); fail(err); }
    ),
    onData, onError, 0
  );
}

export function setCharacterPrivacy(campaignId: string, characterId: string, isPrivate: boolean) {
  return updateDoc(doc(requireFirebaseDb(), "campaigns", campaignId, "characters", characterId),
    { isPrivate, updatedAt: serverTimestamp() });
}

export async function updateAssimilacaoFields(
  campaignId: string, characterId: string, fields: Record<string, unknown>
) {
  const ref = doc(requireFirebaseDb(), "campaigns", campaignId, "characters", characterId);
  await updateDoc(ref, { ...fields, updatedAt: serverTimestamp() });
}

export async function spendAssimilacaoRollPoints(
  campaignId: string, characterId: string, determination: number, assimilation: number
) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, "characters", characterId);
  await runTransaction(db, async tx => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists()) throw new Error("Ficha não encontrada.");
    const sheet = normalizeAssimilacaoData(snapshot.data().systemData);
    if (sheet.determinationPoints < determination || sheet.assimilationPoints < assimilation) {
      throw new Error("Pontos insuficientes na ficha para esta rolagem.");
    }
    tx.update(ref, {
      "systemData.determinationPoints": sheet.determinationPoints - determination,
      "systemData.assimilationPoints": sheet.assimilationPoints - assimilation,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function commitSymbiosisRitual(
  campaignId: string,
  characterId: string,
  initialBudget: SymbolBudget,
  picks: SymbiosisPick[],
  options?: { saveRemainingForRest?: boolean; useClarity?: boolean }
) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, "characters", characterId);
  return runTransaction(db, async (tx) => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists()) throw new Error("Ficha não encontrada.");
    const sheet = normalizeAssimilacaoData(snapshot.data().systemData);
    const next = applySymbiosisCommit(sheet, initialBudget, picks, options);
    tx.update(ref, {
      "systemData.mutations": next.mutations,
      "systemData.purposes": next.purposes,
      "systemData.pendingAssimilationDraws": next.pendingAssimilationDraws,
      "systemData.mutationBudget": next.mutationBudget,
      "systemData.mutationHand": next.mutationHand,
      "systemData.passedMutationCards": next.passedMutationCards,
      "systemData.lostToAssimilation": next.lostToAssimilation,
      updatedAt: serverTimestamp(),
    });
    return next;
  });
}

export async function manifestAssimilation(campaignId: string, characterId: string, action: ManifestationAction) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, "characters", characterId);
  await runTransaction(db, async tx => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists()) throw new Error("Ficha não encontrada.");
    const before = normalizeAssimilacaoData(snapshot.data().systemData);
    const next = resolveManifestation(before, action);
    const fields: Record<string, unknown> = {};
    for (const key of ["mutationHand", "passedMutationCards", "mutationBudget", "mutations", "pendingAssimilationDraws"] as const) {
      if (before[key] !== next[key]) fields[`systemData.${key}`] = next[key];
    }
    if (Object.keys(fields).length) tx.update(ref, { ...fields, updatedAt: serverTimestamp() });
  });
}

export function assimilationTestPatch(
  sheet: ReturnType<typeof normalizeAssimilacaoData>,
  roll: { sucesso: number; adaptacao: number; pressao: number },
  useClarity = false,
) {
  const outcome = resolveAssimilationTestOutcome(sheet, roll);
  const updateFields: Record<string, unknown> = {
    "systemData.pendingAssimilationDraws": outcome.nextData.pendingAssimilationDraws,
    "systemData.lostToAssimilation": outcome.lostToAssimilation,
    updatedAt: serverTimestamp(),
  };
  if (useClarity) {
    let marked = false;
    const nextPurposes = sheet.purposes.map((p) => {
      if (!marked && p.state === "ativo") {
        marked = true;
        return { ...p, state: "clareza" as const };
      }
      return p;
    });
    if (!marked) throw new Error("Nenhum propósito ativo disponível para Clareza.");
    updateFields["systemData.purposes"] = nextPurposes;
  }
  const { addedDraws, projectedPressures, lostToAssimilation } = outcome;
  return { updateFields, result: { addedDraws, projectedPressures, lostToAssimilation } };
}

export async function recordAssimilationTestResult(
  campaignId: string,
  characterId: string,
  roll: { sucesso: number; adaptacao: number; pressao: number },
  options?: { useClarity?: boolean }
) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, "characters", characterId);
  return runTransaction(db, async (tx) => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists()) throw new Error("Ficha não encontrada.");
    const sheet = normalizeAssimilacaoData(snapshot.data().systemData);
    const { updateFields, result } = assimilationTestPatch(sheet, roll, options?.useClarity);
    tx.update(ref, updateFields);
    return result;
  });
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
    if ((current.system ?? "vtm_v5") !== "vtm_v5") throw new Error("Esta ação exige uma ficha V5.");
    const updates = applyCharacterTrackerField(current, field, delta);
    if (!Object.keys(updates).length) return;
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
  delta: number,
  requireFullCost = false
): Promise<void> {
  const db = requireFirebaseDb();
  const charRef = doc(db, "campaigns", campaignId, "characters", characterId);

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(charRef);
    if (!snap.exists()) throw new Error("Ficha não encontrada.");
    const current = snap.data() as CharacterData;
    if (current.system && current.system !== "ordem_paranormal") throw new Error("Esta ação exige uma ficha de Ordem Paranormal.");
    const ordemData = normalizeOrdemData(current.systemData);
    if (requireFullCost && field === "pe" && ordemData.peCurrent + delta < 0) {
      throw new Error("PE insuficientes para esse custo.");
    }
    const nextOrdem = applyOrdemResourceDelta(ordemData, field, delta);
    const updates = Object.fromEntries(
      (Object.keys(nextOrdem) as (keyof typeof nextOrdem)[])
        .filter((key) => nextOrdem[key] !== ordemData[key])
        .map((key) => [`systemData.${key}`, nextOrdem[key]]),
    );
    if (!Object.keys(updates).length) return;
    transaction.update(charRef, { ...updates, updatedAt: serverTimestamp() });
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

export async function adjustAssimilacaoInSession(
  campaignId: string,
  characterId: string,
  field: AssimilacaoResourceField,
  delta: number
): Promise<void> {
  const db = requireFirebaseDb();
  const charRef = doc(db, "campaigns", campaignId, "characters", characterId);

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(charRef);
    if (!snap.exists()) throw new Error("Ficha não encontrada.");
    const current = snap.data() as CharacterData;
    const assimData = normalizeAssimilacaoData(current.systemData);
    const nextAssim = applyAssimilacaoResourceDelta(assimData, field, delta);
    transaction.update(charRef, {
      systemData: nextAssim as unknown as Record<string, unknown>,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function adjustAssimilacaoPressureInSession(
  campaignId: string,
  characterId: string,
  mutationId: string,
  delta: number
): Promise<void> {
  const db = requireFirebaseDb();
  const charRef = doc(db, "campaigns", campaignId, "characters", characterId);

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(charRef);
    if (!snap.exists()) throw new Error("Ficha não encontrada.");
    const current = snap.data() as CharacterData;
    const assimData = normalizeAssimilacaoData(current.systemData);
    if (!assimData.mutations.some((mutation) => mutation.id === mutationId)) return;
    const nextAssim = applyAssimilacaoMutationPressure(assimData, mutationId, delta);
    transaction.update(charRef, {
      "systemData.mutations": nextAssim.mutations,
      "systemData.lostToAssimilation": nextAssim.lostToAssimilation,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function setAssimilacaoFavoriteRoll(
  campaignId: string,
  characterId: string,
  roll: AssimilacaoFavoriteRoll,
  enabled: boolean,
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, "characters", characterId);
  await runTransaction(db, async (tx) => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists()) throw new Error("Ficha não encontrada.");
    const character = snapshot.data() as CharacterData;
    if (character.system !== "assimilacao") throw new Error("Esta ação exige uma ficha de Assimilação.");
    const current = normalizeAssimilacaoFavoriteRolls(character.systemData?.favoriteRolls);
    const next = enabled
      ? normalizeAssimilacaoFavoriteRolls([...current, roll])
      : current.filter((saved) => !sameAssimilacaoRoll(saved, roll));
    if (next.length === current.length) return;
    tx.update(ref, { "systemData.favoriteRolls": next, updatedAt: serverTimestamp() });
  });
}

export async function adjustV20HealthDelta(
  campaignId: string,
  characterId: string,
  kind: Exclude<V20HealthDamage, "none">,
  delta: 1 | -1
): Promise<void> {
  const db = requireFirebaseDb();
  const charRef = doc(db, "campaigns", campaignId, "characters", characterId);

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(charRef);
    if (!snap.exists()) throw new Error("Ficha não encontrada.");
    const current = snap.data() as CharacterData;
    const v20Data = normalizeV20Data(current.systemData, current.generation);
    const nextV20 = applyV20HealthDelta(v20Data, kind, delta);
    transaction.update(charRef, {
      systemData: nextV20 as unknown as Record<string, unknown>,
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

/** Read all sheets before writing so mixed PA/PH awards succeed together. */
export async function adjustBeyondersResources(campaignId: string, ids: string[], field: ShieldResource, delta: number) {
  if (!Number.isSafeInteger(delta)) throw Error("Quantidade inválida.");
  const db = requireFirebaseDb();
  const {shieldResourcePatch} = await import("@/lib/systems/beyondersShield");
  const refs = [...new Set(ids)].map(id => doc(db, "campaigns", campaignId, "characters", id, "beyonders", "sheet"));
  return runTransaction(db, async tx => {
    const snaps = await Promise.all(refs.map(ref => tx.get(ref)));
    for (const snap of snaps) {
      const agent = snap.get("agent") as ShieldAgent | undefined;
      if (!agent?.character) throw Error("Ficha de Beyonders indisponível.");
      tx.update(snap.ref, shieldResourcePatch(agent, field, delta));
    }
    return snaps.length;
  });
}

export async function purchaseBloodNode(campaignId:string, characterId:string, node:BloodNode) {
  const db=requireFirebaseDb();
  const ref=doc(db,"campaigns",campaignId,"characters",characterId);
  await runTransaction(db,async tx=>{
    const snapshot=await tx.get(ref);
    if (!snapshot.exists()) throw Error("Ficha indisponível.");
    tx.update(ref,{...acquireBloodNode(snapshot.data() as CharacterData,node),updatedAt:serverTimestamp()});
  });
}

export async function spendRerollWillpower(campaignId:string,characterId:string) {
  const db=requireFirebaseDb();
  const ref=doc(db,"campaigns",campaignId,"characters",characterId);
  await runTransaction(db,async tx=>{
    const snap=await tx.get(ref);
    if(!snap.exists()) throw Error("Ficha indisponível.");
    const character=snap.data() as CharacterData;
    if(character.willpowerMax-character.willpowerSuperficial-character.willpowerAggravated<1) throw Error("Força de Vontade esgotada.");
    tx.update(ref,{willpowerSuperficial:character.willpowerSuperficial+1,updatedAt:serverTimestamp()});
  });
}
