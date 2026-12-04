import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";
import { createNpc } from "./wiki";
import { DEFAULT_INITIATIVE_STATE } from "./live";
import {
  sanitizeBeyondersEnemy,
  beyondersEnemyToNpcStatblock,
  type Enemy,
} from "../systems/beyondersEnemy";
import type { CampaignInitiativeState, InitiativeEntry } from "@/lib/v5/types";

const creatures = (campaign: string) =>
  collection(requireFirebaseDb(), "campaigns", campaign, "beyondersCreatures");
export function subscribeBeyondersCreatures(
  campaignId: string,
  onData: (value: Enemy[]) => void,
  onError: (e: Error) => void,
) {
  return subscribeCached<Enemy[]>(
    "beyondersCreatures/" + campaignId,
    (emit, error) =>
      onSnapshot(
        creatures(campaignId),
        (snap) =>
          emit(
            snap.docs
              .map((d) => sanitizeBeyondersEnemy({ ...d.data(), id: d.id }))
              .sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
          ),
        error,
      ),
    onData,
    onError,
    0,
  );
}
export async function createBeyondersCreature(
  campaignId: string,
  enemy: Enemy,
) {
  const ref = doc(creatures(campaignId));
  await setDoc(ref, {
    ...sanitizeBeyondersEnemy(enemy),
    id: ref.id,
    campaignId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}
export function updateBeyondersCreature(
  campaignId: string,
  creatureId: string,
  enemy: Enemy,
  original?: Enemy,
) {
  const ref = doc(creatures(campaignId), creatureId);
  return runTransaction(requireFirebaseDb(), async (tx) => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists()) throw new Error("A criatura foi excluída.");
    const current = sanitizeBeyondersEnemy(snapshot.data());
    if (original && JSON.stringify(current) !== JSON.stringify(original)) {
      throw new Error(
        "A ficha mudou durante a edição. Reabra a criatura para ver a versão atual.",
      );
    }
    tx.update(ref, {
      ...sanitizeBeyondersEnemy(enemy),
      id: creatureId,
      campaignId,
      updatedAt: serverTimestamp(),
    });
  });
}
export function deleteBeyondersCreature(
  campaignId: string,
  creatureId: string,
) {
  return deleteDoc(doc(creatures(campaignId), creatureId));
}
export function promoteCreatureToWikiNpc(
  campaignId: string,
  creature: Enemy,
  sendToInitiative = false,
) {
  const e = sanitizeBeyondersEnemy(creature);
  return createNpc(
    campaignId,
    {
      name: e.name,
      avatarUrl: e.imageUrl || null,
      publicBio: e.description,
      status: "alive",
      relationship: "hostile",
      visibilityState: "hidden",
      affiliation: "",
      roleTitle: "",
      locationId: null,
      factionId: null,
    },
    beyondersEnemyToNpcStatblock(e),
    sendToInitiative,
  );
}
export async function sendBeyondersCreatureToInitiative(
  campaignId: string,
  creature: Enemy,
  quantity = 1,
) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10)
    throw new Error("Escolha entre 1 e 10 participantes.");
  const db = requireFirebaseDb(),
    ref = doc(db, "campaigns", campaignId, "liveState", "initiative");
  const entries: InitiativeEntry[] = Array.from(
    { length: quantity },
    (_, i) => ({
      id: doc(creatures(campaignId)).id,
      kind: "npc",
      name: creature.name.slice(0, 94) + (quantity > 1 ? " #" + (i + 1) : ""),
      initiative: creature.initiative,
      conditions: [],
      notes: "",
    }),
  );
  await runTransaction(db, async (tx) => {
    const state =
      ((await tx.get(ref)).data() as CampaignInitiativeState | undefined) ??
      DEFAULT_INITIATIVE_STATE;
    if (state.entries.length + quantity > 60)
      throw new Error("A iniciativa comporta até 60 participantes.");
    tx.set(ref, {
      ...state,
      active: true,
      entries: [...state.entries, ...entries],
      updatedAt: serverTimestamp(),
    });
  });
}
