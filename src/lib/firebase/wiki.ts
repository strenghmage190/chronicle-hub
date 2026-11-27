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
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
  NpcDetail,
  NpcLifeStatus,
  NpcPublic,
  NpcRelationship,
  NpcVisibilityState,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";

export interface CreateNpcInput {
  name: string;
  avatarUrl: string | null;
  visibilityState: NpcVisibilityState;
  status: NpcLifeStatus;
  relationship: NpcRelationship;
  roleTitle: string;
  affiliation: string;
  factionId: string | null;
  locationId: string | null;
  publicBio: string;
}

export async function createNpc(
  campaignId: string,
  input: CreateNpcInput
): Promise<string> {
  const db = requireFirebaseDb();
  const npcRef = doc(collection(db, "campaigns", campaignId, "npcs"));
  const detailRef = doc(db, "campaigns", campaignId, "npcDetails", npcRef.id);

  const batch = writeBatch(db);
  batch.set(npcRef, {
    campaignId,
    name: input.name.trim().slice(0, 120),
    avatarUrl: input.avatarUrl?.trim() ? input.avatarUrl.trim().slice(0, 1500) : null,
    visibilityState: input.visibilityState,
    status: input.status,
    relationship: input.relationship,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(detailRef, {
    campaignId,
    npcId: npcRef.id,
    roleTitle: input.roleTitle.trim().slice(0, 120),
    affiliation: input.affiliation.trim().slice(0, 120),
    factionId: input.factionId || null,
    locationId: input.locationId || null,
    publicBio: input.publicBio.trim().slice(0, 10000),
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
  return npcRef.id;
}

export async function updateNpc(
  campaignId: string,
  npcId: string,
  publicPatch: Partial<
    Pick<NpcPublic, "name" | "avatarUrl" | "visibilityState" | "status" | "relationship">
  >,
  detailPatch?: Partial<
    Pick<NpcDetail, "roleTitle" | "affiliation" | "factionId" | "locationId" | "publicBio">
  >
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitizedPublic: Record<string, unknown> = {};
  if (publicPatch.name !== undefined) {
    const cleanName = publicPatch.name.trim().slice(0, 120);
    if (!cleanName) throw new Error("Informe o nome do NPC.");
    sanitizedPublic.name = cleanName;
  }
  if (publicPatch.avatarUrl !== undefined) {
    sanitizedPublic.avatarUrl = publicPatch.avatarUrl?.trim()
      ? publicPatch.avatarUrl.trim().slice(0, 1500)
      : null;
  }
  if (publicPatch.visibilityState !== undefined) {
    sanitizedPublic.visibilityState = publicPatch.visibilityState;
  }
  if (publicPatch.status !== undefined) {
    sanitizedPublic.status = publicPatch.status;
  }
  if (publicPatch.relationship !== undefined) {
    sanitizedPublic.relationship = publicPatch.relationship;
  }

  const batch = writeBatch(db);
  batch.update(doc(db, "campaigns", campaignId, "npcs", npcId), {
    ...sanitizedPublic,
    updatedAt: serverTimestamp(),
  });
  if (detailPatch) {
    const sanitizedDetail: Record<string, unknown> = {};
    if (detailPatch.roleTitle !== undefined) {
      sanitizedDetail.roleTitle = detailPatch.roleTitle.trim().slice(0, 120);
    }
    if (detailPatch.affiliation !== undefined) {
      sanitizedDetail.affiliation = detailPatch.affiliation.trim().slice(0, 120);
    }
    if (detailPatch.factionId !== undefined) {
      sanitizedDetail.factionId = detailPatch.factionId?.trim().slice(0, 128) || null;
    }
    if (detailPatch.locationId !== undefined) {
      sanitizedDetail.locationId = detailPatch.locationId?.trim().slice(0, 128) || null;
    }
    if (detailPatch.publicBio !== undefined) {
      sanitizedDetail.publicBio = detailPatch.publicBio.trim().slice(0, 10000);
    }
    batch.update(doc(db, "campaigns", campaignId, "npcDetails", npcId), {
      ...sanitizedDetail,
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();
}

export async function setNpcVisibility(
  campaignId: string,
  npcId: string,
  visibilityState: NpcVisibilityState
): Promise<void> {
  const db = requireFirebaseDb();
  await updateDoc(doc(db, "campaigns", campaignId, "npcs", npcId), {
    visibilityState,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteNpc(campaignId: string, npcId: string): Promise<void> {
  const db = requireFirebaseDb();
  const batch = writeBatch(db);
  batch.delete(doc(db, "campaigns", campaignId, "npcs", npcId));
  batch.delete(doc(db, "campaigns", campaignId, "npcDetails", npcId));
  await batch.commit();
}

export function subscribeCampaignNpcs(
  campaignId: string,
  isStoryteller: boolean,
  onData: (npcs: NpcComposite[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  const key = `npcs:${campaignId}:${isStoryteller ? "gm" : "player"}`;

  return subscribeCached<NpcComposite[]>(
    key,
    (emitData, emitError) => {
      const npcsCol = collection(db, "campaigns", campaignId, "npcs");
      const detailsCol = collection(db, "campaigns", campaignId, "npcDetails");
      let disposed = false;
      let scheduled = false;

      if (isStoryteller) {
        const publicMap = new Map<string, NpcPublic>();
        const detailMap = new Map<string, NpcDetail>();

        const scheduleEmit = () => {
          if (scheduled || disposed) return;
          scheduled = true;
          queueMicrotask(() => {
            scheduled = false;
            if (disposed) return;
            const merged: NpcComposite[] = Array.from(publicMap.values())
              .map((npc) => ({
                ...npc,
                details: detailMap.get(npc.id) ?? null,
              }))
              .sort((a, b) => a.name.localeCompare(b.name));
            emitData(merged);
          });
        };

        const unsubNpcs = onSnapshot(
          npcsCol,
          (snap) => {
            publicMap.clear();
            for (const d of snap.docs) {
              publicMap.set(d.id, { id: d.id, ...(d.data() as Omit<NpcPublic, "id">) });
            }
            scheduleEmit();
          },
          (err) => emitError(err)
        );

        const unsubDetails = onSnapshot(
          detailsCol,
          (snap) => {
            detailMap.clear();
            for (const d of snap.docs) {
              detailMap.set(d.id, d.data() as NpcDetail);
            }
            scheduleEmit();
          },
          (err) => emitError(err)
        );

        return () => {
          disposed = true;
          unsubNpcs();
          unsubDetails();
        };
      }

      // Player: query only partial/revealed NPCs, then attach per-doc detail listeners ONLY for revealed NPCs
      const publicMap = new Map<string, NpcPublic>();
      const detailMap = new Map<string, NpcDetail>();
      const detailUnsubs = new Map<string, Unsubscribe>();

      const scheduleEmit = () => {
        if (scheduled || disposed) return;
        scheduled = true;
        queueMicrotask(() => {
          scheduled = false;
          if (disposed) return;
          const merged: NpcComposite[] = Array.from(publicMap.values())
            .map((npc) => ({
              ...npc,
              details: npc.visibilityState === "revealed" ? (detailMap.get(npc.id) ?? null) : null,
            }))
            .sort((a, b) => a.name.localeCompare(b.name));
          emitData(merged);
        });
      };

      const unsubPublic = onSnapshot(
        query(npcsCol, where("visibilityState", "in", ["partial", "revealed"])),
        (snap) => {
          publicMap.clear();
          const revealedIds = new Set<string>();

          for (const d of snap.docs) {
            const npc = { id: d.id, ...(d.data() as Omit<NpcPublic, "id">) };
            publicMap.set(d.id, npc);
            if (npc.visibilityState === "revealed") {
              revealedIds.add(d.id);
            }
          }

          for (const [id, unsub] of detailUnsubs.entries()) {
            if (!revealedIds.has(id)) {
              unsub();
              detailUnsubs.delete(id);
              detailMap.delete(id);
            }
          }

          for (const id of revealedIds) {
            if (!detailUnsubs.has(id)) {
              const u = onSnapshot(
                doc(db, "campaigns", campaignId, "npcDetails", id),
                (detSnap) => {
                  if (detSnap.exists()) {
                    detailMap.set(id, detSnap.data() as NpcDetail);
                  } else {
                    detailMap.delete(id);
                  }
                  scheduleEmit();
                },
                () => {
                  detailMap.delete(id);
                  scheduleEmit();
                }
              );
              detailUnsubs.set(id, u);
            }
          }

          scheduleEmit();
        },
        (err) => emitError(err)
      );

      return () => {
        disposed = true;
        unsubPublic();
        for (const unsub of detailUnsubs.values()) unsub();
        detailUnsubs.clear();
      };
    },
    onData,
    onError
  );
}

// --- FACTIONS ---

export async function createFaction(
  campaignId: string,
  input: Omit<CampaignFaction, "id" | "campaignId" | "createdAt" | "updatedAt">
): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(collection(db, "campaigns", campaignId, "factions"), {
    campaignId,
    name: input.name.trim().slice(0, 120),
    crestUrl: input.crestUrl?.trim() ? input.crestUrl.trim().slice(0, 1500) : null,
    philosophy: input.philosophy.trim().slice(0, 5000),
    leaderName: input.leaderName.trim().slice(0, 120),
    territories: input.territories.trim().slice(0, 1000),
    isVisible: input.isVisible,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateFaction(
  campaignId: string,
  factionId: string,
  patch: Partial<
    Pick<
      CampaignFaction,
      "name" | "crestUrl" | "philosophy" | "leaderName" | "territories" | "isVisible"
    >
  >
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized: Record<string, unknown> = {};
  if (patch.name !== undefined) {
    const cleanName = patch.name.trim().slice(0, 120);
    if (!cleanName) throw new Error("Informe o nome da organização.");
    sanitized.name = cleanName;
  }
  if (patch.crestUrl !== undefined) {
    sanitized.crestUrl = patch.crestUrl?.trim()
      ? patch.crestUrl.trim().slice(0, 1500)
      : null;
  }
  if (patch.philosophy !== undefined) {
    sanitized.philosophy = patch.philosophy.trim().slice(0, 5000);
  }
  if (patch.leaderName !== undefined) {
    sanitized.leaderName = patch.leaderName.trim().slice(0, 120);
  }
  if (patch.territories !== undefined) {
    sanitized.territories = patch.territories.trim().slice(0, 1000);
  }
  if (patch.isVisible !== undefined) {
    sanitized.isVisible = patch.isVisible;
  }
  await updateDoc(doc(db, "campaigns", campaignId, "factions", factionId), {
    ...sanitized,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteFaction(campaignId: string, factionId: string): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "factions", factionId));
}

export function subscribeCampaignFactions(
  campaignId: string,
  isStoryteller: boolean,
  onData: (factions: CampaignFaction[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<CampaignFaction[]>(
    `factions:${campaignId}:${isStoryteller ? "gm" : "player"}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "factions");
      const q = isStoryteller ? col : query(col, where("isVisible", "==", true));

      return onSnapshot(
        q,
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<CampaignFaction, "id">) }))
            .sort((a, b) => a.name.localeCompare(b.name));
          emitData(list);
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}

// --- LOCATIONS ---

export async function createLocation(
  campaignId: string,
  input: Omit<CampaignLocation, "id" | "campaignId" | "createdAt" | "updatedAt">
): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(collection(db, "campaigns", campaignId, "locations"), {
    campaignId,
    name: input.name.trim().slice(0, 120),
    district: input.district.trim().slice(0, 120),
    imageUrl: input.imageUrl?.trim() ? input.imageUrl.trim().slice(0, 1500) : null,
    factionId: input.factionId || null,
    controllerNpcId: input.controllerNpcId || null,
    rules: input.rules.trim().slice(0, 3000),
    description: input.description.trim().slice(0, 10000),
    isVisible: input.isVisible,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateLocation(
  campaignId: string,
  locationId: string,
  patch: Partial<
    Pick<
      CampaignLocation,
      | "name"
      | "district"
      | "imageUrl"
      | "factionId"
      | "controllerNpcId"
      | "rules"
      | "description"
      | "isVisible"
    >
  >
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized: Record<string, unknown> = {};
  if (patch.name !== undefined) {
    const cleanName = patch.name.trim().slice(0, 120);
    if (!cleanName) throw new Error("Informe o nome do local.");
    sanitized.name = cleanName;
  }
  if (patch.district !== undefined) {
    sanitized.district = patch.district.trim().slice(0, 120);
  }
  if (patch.imageUrl !== undefined) {
    sanitized.imageUrl = patch.imageUrl?.trim()
      ? patch.imageUrl.trim().slice(0, 1500)
      : null;
  }
  if (patch.factionId !== undefined) {
    sanitized.factionId = patch.factionId?.trim().slice(0, 128) || null;
  }
  if (patch.controllerNpcId !== undefined) {
    sanitized.controllerNpcId = patch.controllerNpcId?.trim().slice(0, 128) || null;
  }
  if (patch.rules !== undefined) {
    sanitized.rules = patch.rules.trim().slice(0, 3000);
  }
  if (patch.description !== undefined) {
    sanitized.description = patch.description.trim().slice(0, 10000);
  }
  if (patch.isVisible !== undefined) {
    sanitized.isVisible = patch.isVisible;
  }
  await updateDoc(doc(db, "campaigns", campaignId, "locations", locationId), {
    ...sanitized,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteLocation(campaignId: string, locationId: string): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "locations", locationId));
}

export function subscribeCampaignLocations(
  campaignId: string,
  isStoryteller: boolean,
  onData: (locations: CampaignLocation[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<CampaignLocation[]>(
    `locations:${campaignId}:${isStoryteller ? "gm" : "player"}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "locations");
      const q = isStoryteller ? col : query(col, where("isVisible", "==", true));

      return onSnapshot(
        q,
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<CampaignLocation, "id">) }))
            .sort((a, b) => a.name.localeCompare(b.name));
          emitData(list);
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}
