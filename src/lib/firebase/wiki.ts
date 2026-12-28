import { galleryMetadata } from "../wiki/galleryMetadata";
import { projectWikiAccess } from "./wikiAccess";
import { wikiStyle, type WikiStyle } from "../wiki/wikiStyle";
import {
  addDoc,
  arrayRemove,
  collection,
  deleteField,
  doc,
  getDoc,
  getDocFromServer,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
  type DocumentReference,
  type DocumentData,
  type Transaction,
} from "firebase/firestore";
import type {
  CampaignFaction,
  CampaignInitiativeState,
  CharacterData,
  CampaignLocation,
  EntityGalleryImage,
  LocationType,
  NpcComposite,
  NpcEnemyStatblock,
  NpcDetail,
  NpcLifeStatus,
  NpcPublic,
  NpcRelationship,
  NpcVisibilityState,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { appendEnemies, enemyEntry, statblockRef } from "./npcStatblocks";
import { normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import { enemyPreset } from "@/lib/wiki/enemies";
import { readWikiLayout, layoutSchema, type WikiTarget, type WikiLayout } from "@/lib/wiki/homeLayout";
import { subscribeCached } from "./liveStore";

function sanitizeTags(tags?: string[]): string[] {
  if (!Array.isArray(tags)) return [];
  return Array.from(
    new Set(tags.map((t) => String(t).trim().slice(0, 40)).filter(Boolean))
  ).slice(0, 15);
}

function sanitizeSystemProfile(profile?: Record<string, string>): Record<string, string> {
  if (!profile || typeof profile !== "object") return {};
  const result: Record<string, string> = {};
  for (const [rawKey, rawValue] of Object.entries(profile)) {
    if (Object.keys(result).length >= 12) break;
    const key = String(rawKey).trim().slice(0, 120);
    const value = String(rawValue ?? "").trim().slice(0, 120);
    if (key && value) {
      result[key] = value;
    }
  }
  return result;
}

function sanitizeIdList(ids?: string[]): string[] {
  if (!Array.isArray(ids)) return [];
  return Array.from(
    new Set(ids.map((id) => String(id).trim().slice(0, 128)).filter(Boolean))
  ).slice(0, 30);
}

function sanitizeGallery(gallery?: EntityGalleryImage[], restricted = false): EntityGalleryImage[] {
  if (!Array.isArray(gallery)) return [];
  return gallery
    .filter((item) => item && typeof item.url === "string" && item.url.trim().length > 0)
    .slice(0, 12)
    .map((item, idx) => ({
      ...galleryMetadata(item),
      ...(item.favorite===true?{favorite:true}:{}),
      ...(restricted && item.privateCaption?.trim()?{privateCaption:item.privateCaption.trim().slice(0,500)}:{}),
      ...(item.album?.trim() ? {album:item.album.trim().slice(0,60)} : {}),
      ...(restricted && item.expiresAt ? {expiresAt:new Date(item.expiresAt).toISOString()} : {}),
      ...(restricted && item.recipients?.length ? {recipients:sanitizeIdList(item.recipients)} : {}),
      id: String(item.id || `img_${idx}`).trim().slice(0, 64),
      url: item.url.trim().slice(0, 1500),
      caption: String(item.caption || "").trim().slice(0, 200),
    }));
}

type GalleryKind = "npc" | "location" | "faction";
function privateGalleryRef(campaign: string, kind: GalleryKind, id: string) {
  if (!campaign || !id || campaign.includes("/") || id.includes("/"))
    throw new Error("Registro inválido.");
  return doc(
    requireFirebaseDb(),
    "campaigns",
    campaign,
    "wikiGalleries",
    kind + "_" + id,
  );
}
export async function loadPrivateGallery(
  campaign: string,
  kind: GalleryKind,
  id: string,
) {
  const snap = await getDocFromServer(privateGalleryRef(campaign, kind, id));
  return sanitizeGallery(snap.data()?.images,true);
}
export async function savePrivateGallery(
  campaign: string,
  kind: GalleryKind,
  id: string,
  previous: EntityGalleryImage[],
  next: EntityGalleryImage[],
) {
  const ref = privateGalleryRef(campaign, kind, id);
  await runTransaction(ref.firestore, async (tx) => {
    const latest = sanitizeGallery((await tx.get(ref)).data()?.images,true);
    if (JSON.stringify(sanitizeGallery(previous,true)) !== JSON.stringify(latest))
      throw new Error(
        "Galeria alterada em outra janela. Reabra e tente novamente.",
      );
    const images = sanitizeGallery(next,true);
    projectWikiAccess(tx,ref.firestore,campaign,kind,id,"images",latest,images);
    tx.set(ref, { images });
  });
}
export async function moveWikiImage(
  campaign: string,
  kind: GalleryKind,
  id: string,
  image: EntityGalleryImage,
  restrict: boolean,
) {
  const vault = privateGalleryRef(campaign, kind, id);
  const group = {
    npc: "npcDetails",
    location: "locations",
    faction: "factions",
  }[kind];
  const article = doc(vault.firestore, "campaigns", campaign, group, id);
  return runTransaction(vault.firestore, async (tx) => {
    const visible = sanitizeGallery((await tx.get(article)).data()?.gallery);
    const hidden = sanitizeGallery((await tx.get(vault)).data()?.images,true);
    const before = [...hidden];
    const [from, to] = restrict ? [visible, hidden] : [hidden, visible];
    const index = from.findIndex(
      (i) =>
        i.id === image.id && i.url === image.url && i.caption === image.caption,
    );
    if (index < 0 || to.some((i) => i.id === image.id))
      throw new Error("A imagem foi alterada. Reabra a galeria.");
    if (to.length >= 12)
      throw new Error("A galeria de destino já tem 12 imagens.");
    to.push(...from.splice(index, 1));
    projectWikiAccess(tx,vault.firestore,campaign,kind,id,"images",before,hidden);
    tx.update(article, { gallery: sanitizeGallery(visible), updatedAt: serverTimestamp() });
    tx.set(vault, { images: hidden });
    return hidden;
  });
}

function wikiLayoutRef(campaignId: string, target?: WikiTarget) {
  if (!campaignId || campaignId.includes("/")) throw new Error("Campanha inválida.");
  if (target) {
    if (!target.id || target.id.includes("/")) throw new Error("Verbete inválido.");
    return doc(requireFirebaseDb(), "campaigns", campaignId, target.type + "s", target.id, "wikiSettings", "layout");
  }
  return doc(requireFirebaseDb(), "campaigns", campaignId, "wikiSettings", "home");
}

export function subscribeWikiLayout(
  campaignId: string, uid: string, gm: boolean, receive: (layout: WikiLayout) => void, onError: (error: Error) => void, target?: WikiTarget,
) {
  const ref = wikiLayoutRef(campaignId, target);
  return subscribeCached<WikiLayout>(
    JSON.stringify(["wiki-layout", ref.path, uid, gm]),
    (emit, fail) => onSnapshot(ref, snapshot => emit(readWikiLayout(snapshot.data(), !!target)), fail),
    receive, onError,
  );
}

export async function saveWikiLayout(campaignId: string, layout: WikiLayout, initial: WikiLayout, target?: WikiTarget) {
  const db = requireFirebaseDb();
  const ref = wikiLayoutRef(campaignId, target);
  const wikiLayoutSchema = layoutSchema(!!target);
  const next = wikiLayoutSchema.parse(layout);
  await runTransaction(db, async tx => {
    const current = readWikiLayout((await tx.get(ref)).data(), !!target);
    if (JSON.stringify(current) !== JSON.stringify(wikiLayoutSchema.parse(initial))) {
      throw new Error("O layout mudou em outra janela. Reabra o editor para ver a nova versão.");
    }
    tx.set(ref, next);
  });
}

type WikiHighlight = { type: "npc" | "faction" | "location"; id: string };

// Keep the order on the protected entries, never a list of hidden IDs on the campaign.
export async function saveWikiHighlights(
  campaignId: string, previous: WikiHighlight[], next: WikiHighlight[],
) {
  const collections = { npc: "npcs", faction: "factions", location: "locations" };
  const key = (item: WikiHighlight) => item.type + ":" + item.id;
  const order = new Map(next.map((item, i) => [key(item), i + 1]));
  if (next.length > 6 || order.size !== next.length) throw new Error("Seleção de destaques inválida.");
  const db = requireFirebaseDb();
  const batch = writeBatch(db);
  const entries = new Map([...previous, ...next].map(item => [key(item), item]));
  for (const [id, item] of entries) {
    if (!item.id || item.id.includes("/") || !campaignId || campaignId.includes("/")) {
      throw new Error("Verbete inválido.");
    }
    batch.update(doc(db, "campaigns", campaignId, collections[item.type], item.id), {
      wikiRank: order.get(id) ?? deleteField(),
    });
  }
  await batch.commit();
}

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
  coverUrl?: string | null;
  quote?: string;
  appearance?: string;
  personality?: string;
  motivations?: string;
  quickStats?: string;
  systemProfile?: Record<string, string>;
  secondaryFactionIds?: string[];
  frequentLocationIds?: string[];
  tags?: string[];
  wikiStyle?: WikiStyle;
  gallery?: EntityGalleryImage[];
}

function prepareNpcWrite(
  npcRef: DocumentReference,
  campaignId: string,
  input: CreateNpcInput,
  enemy?: NpcEnemyStatblock,
) {
  const detailRef = doc(npcRef.firestore, "campaigns", campaignId, "npcDetails", npcRef.id);
  const identity = {
    campaignId,
    name: input.name.trim().slice(0, 120),
    avatarUrl: input.avatarUrl?.trim() ? input.avatarUrl.trim().slice(0, 1500) : null,
    visibilityState: input.visibilityState,
    status: input.status,
    relationship: input.relationship,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const detailPayload: Record<string, unknown> = {
    campaignId,
    npcId: npcRef.id,
    roleTitle: input.roleTitle.trim().slice(0, 120),
    affiliation: input.affiliation.trim().slice(0, 120),
    factionId: input.factionId || null,
    locationId: input.locationId || null,
    publicBio: input.publicBio.trim().slice(0, 25000),
    updatedAt: serverTimestamp(),
  };
  if (input.coverUrl !== undefined) {
    detailPayload.coverUrl = input.coverUrl?.trim() ? input.coverUrl.trim().slice(0, 1500) : null;
  }
  if (input.quote !== undefined) detailPayload.quote = input.quote.trim().slice(0, 400);
  if (input.appearance !== undefined) detailPayload.appearance = input.appearance.trim().slice(0, 5000);
  if (input.personality !== undefined) detailPayload.personality = input.personality.trim().slice(0, 5000);
  if (input.motivations !== undefined) detailPayload.motivations = input.motivations.trim().slice(0, 5000);
  if (input.systemProfile !== undefined) {
    detailPayload.systemProfile = sanitizeSystemProfile(input.systemProfile);
  }

  if (input.secondaryFactionIds !== undefined) {
    detailPayload.secondaryFactionIds = sanitizeIdList(input.secondaryFactionIds);
  }
  if (input.frequentLocationIds !== undefined) {
    detailPayload.frequentLocationIds = sanitizeIdList(input.frequentLocationIds);
  }
  if (input.tags !== undefined) detailPayload.tags = sanitizeTags(input.tags);
  if (input.wikiStyle !== undefined) detailPayload.wikiStyle = wikiStyle(input.wikiStyle);
  if (input.gallery !== undefined) detailPayload.gallery = sanitizeGallery(input.gallery);

  return (writer: { set(ref: DocumentReference, data: DocumentData): unknown }) => {
    writer.set(npcRef, identity);
    writer.set(detailRef, detailPayload);
    if (enemy) writer.set(statblockRef(campaignId, npcRef.id), enemy);
  };
}

export async function createNpc(
  campaignId: string,
  input: CreateNpcInput,
  enemy?: NpcEnemyStatblock,
  initiative = false,
  secret?: { content: string; uid: string },
): Promise<string> {
  const db = requireFirebaseDb();
  const npcRef = doc(collection(db, "campaigns", campaignId, "npcs"));
  const writePublicAndStats = prepareNpcWrite(npcRef, campaignId, input, enemy);
  function writeNpc(writer: Parameters<typeof writePublicAndStats>[0]) {
    writePublicAndStats(writer);
    if (secret?.content.trim()) {
      writer.set(doc(db, "campaigns", campaignId, "secrets", "npc_" + npcRef.id), {
        entityType: "npc", entityId: npcRef.id, content: secret.content.trim(),
        updatedBy: secret.uid, updatedAt: serverTimestamp(),
      });
    }
  }
  if (initiative) {
    await runTransaction(db, async tx => {
      await appendEnemies(tx, campaignId, [
        enemyEntry(npcRef.id, input.visibilityState === "hidden" ? "Ameaça desconhecida" : input.name),
      ], { preserveBanner: enemy?.system === "ordem_paranormal" });
      writeNpc(tx);
    });
  } else {
    const batch = writeBatch(db);
    writeNpc(batch);
    await batch.commit();
  }
  return npcRef.id;
}

function archiveInitiativeEntry(tx: Transaction, ref: DocumentReference, state: CampaignInitiativeState, characterId: string) {
  const removed = new Set(state.entries.filter((entry) => entry.characterId === characterId).map((entry) => entry.id));
  if (!removed.size) return;
  const entries = state.entries.filter((entry) => !removed.has(entry.id)).map((entry) =>
    entry.deadlines?.some((deadline) => removed.has(deadline.anchor))
      ? { ...entry, deadlines: entry.deadlines.map((deadline) => removed.has(deadline.anchor) ? { ...deadline, due: true } : deadline) }
      : entry,
  );
  const current = state.entries[state.turnIndex]?.id;
  const turnIndex = entries.findIndex((entry) => entry.id === current);
  const removedBefore = state.entries.slice(0, state.turnIndex).filter((entry) => removed.has(entry.id)).length;
  tx.update(ref, {
    entries,
    active: state.active && entries.length > 0,
    turnIndex: turnIndex < 0 ? Math.min(state.turnIndex - removedBefore, Math.max(0, entries.length - 1)) : turnIndex,
    updatedAt: serverTimestamp(),
  });
}

export async function transformLostInfected(campaignId: string, characterId: string): Promise<string> {
  const db = requireFirebaseDb();
  const campaign = doc(db, "campaigns", campaignId);
  const characterRef = doc(campaign, "characters", characterId);
  const initiativeRef = doc(campaign, "liveState", "initiative");
  const slotsRef = doc(campaign, "limits", "characters");
  const npcRef = doc(campaign, "npcs", `memorial-${characterId}`);

  return runTransaction(db, async (tx) => {
    const snapshot = await tx.get(characterRef);
    if (!snapshot.exists()) throw new Error("Ficha indisponível.");
    const character = snapshot.data() as CharacterData;
    if (character.assimilationMemorialAt) {
      if (!(await tx.get(npcRef)).exists()) throw new Error("A ficha está no Memorial. A ameaça vinculada foi removida.");
      return npcRef.id;
    }
    const [campaignSnapshot, initiative, slots, npc] = await Promise.all([
      tx.get(campaign), tx.get(initiativeRef), tx.get(slotsRef), tx.get(npcRef),
    ]);
    const system = campaignSnapshot.data()?.system;
    const data = normalizeAssimilacaoData(character.systemData);
    if (system !== "assimilacao" || (character.system ?? system) !== "assimilacao" || !data.lostToAssimilation) {
      throw new Error("Apenas personagens perdidos para a Assimilação podem ser transformados.");
    }
    if (npc.exists()) throw new Error("Já existe um NPC vinculado a esta ficha.");

    const history = [
      character.concept,
      data.eventoMarcante && `Evento Marcante\n${data.eventoMarcante}`,
      data.notes,
      character.personalNotes,
    ].map((part) => part?.trim()).filter(Boolean);
    prepareNpcWrite(npcRef, campaignId, {
      name: character.name,
      avatarUrl: character.avatarUrl,
      visibilityState: "hidden",
      status: "alive",
      relationship: "hostile",
      roleTitle: "Infectado",
      affiliation: data.refugio,
      factionId: null,
      locationId: null,
      publicBio: [...new Set(history)].join("\n\n"),
    }, {
      ...enemyPreset("assimilacao", "standard", "Infectado instável"),
      archetype: "Perdido para a Assimilação",
      disciplinesOrPowers: data.mutations.map((mutation) => mutation.name),
      assimilationRatings: { ...data.instincts, ...data.practices, ...data.knowledges },
      assimilationMutations: data.mutations,
    })(tx);

    const scene = initiative.data() as CampaignInitiativeState | undefined;
    if (scene) archiveInitiativeEntry(tx, initiativeRef, scene, characterId);
    if (slots.data()?.ids?.includes(characterId)) {
      tx.update(slotsRef, { ids: arrayRemove(characterId), lastId: characterId });
    }
    tx.update(characterRef, {
      assimilationMemorialAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return npcRef.id;
  }).catch(async (error: unknown) => {
    if (typeof error !== "object" || error === null || !("code" in error) || error.code !== "permission-denied") {
      throw error;
    }
    // Rules can reject a stale transaction after another tab commits, before the SDK retries.
    const committed = await getDocFromServer(characterRef);
    if (!committed.get("assimilationMemorialAt")) throw error;
    const [identity, stats] = await Promise.all([
      getDocFromServer(npcRef),
      getDocFromServer(statblockRef(campaignId, npcRef.id)),
    ]);
    if (!identity.exists() || !stats.exists()) throw error;
    return npcRef.id;
  });
}

export function cleanNpc(
  publicPatch: Partial<
    Pick<NpcPublic, "name" | "avatarUrl" | "visibilityState" | "status" | "relationship">
  >,
  detailPatch?: Partial<
    Pick<
      NpcDetail,
      | "roleTitle"
      | "affiliation"
      | "factionId"
      | "locationId"
      | "publicBio"
      | "coverUrl"
      | "quote"
      | "appearance"
      | "personality"
      | "motivations"
      | "systemProfile"
      | "quickStats"
      | "secondaryFactionIds"
      | "frequentLocationIds"
      | "tags"
      | "wikiStyle"
      | "gallery"
    >
  >
) {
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

  const sanitizedDetail: Record<string, unknown> = {};
  if (detailPatch) {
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
      sanitizedDetail.publicBio = detailPatch.publicBio.trim().slice(0, 25000);
    }
    if (detailPatch.coverUrl !== undefined) {
      sanitizedDetail.coverUrl = detailPatch.coverUrl?.trim()
        ? detailPatch.coverUrl.trim().slice(0, 1500)
        : null;
    }
    if (detailPatch.quote !== undefined) {
      sanitizedDetail.quote = detailPatch.quote.trim().slice(0, 400);
    }
    if (detailPatch.appearance !== undefined) {
      sanitizedDetail.appearance = detailPatch.appearance.trim().slice(0, 5000);
    }
    if (detailPatch.personality !== undefined) {
      sanitizedDetail.personality = detailPatch.personality.trim().slice(0, 5000);
    }
    if (detailPatch.motivations !== undefined) {
      sanitizedDetail.motivations = detailPatch.motivations.trim().slice(0, 5000);
    }
    if (detailPatch.systemProfile !== undefined) {
      sanitizedDetail.systemProfile = sanitizeSystemProfile(detailPatch.systemProfile);
    }

    if (detailPatch.secondaryFactionIds !== undefined) {
      sanitizedDetail.secondaryFactionIds = sanitizeIdList(detailPatch.secondaryFactionIds);
    }
    if (detailPatch.frequentLocationIds !== undefined) {
      sanitizedDetail.frequentLocationIds = sanitizeIdList(detailPatch.frequentLocationIds);
    }
    if (detailPatch.tags !== undefined) {
      sanitizedDetail.tags = sanitizeTags(detailPatch.tags);
    }
    if (detailPatch.wikiStyle !== undefined) sanitizedDetail.wikiStyle = wikiStyle(detailPatch.wikiStyle);
    if (detailPatch.gallery !== undefined) {
      sanitizedDetail.gallery = sanitizeGallery(detailPatch.gallery);
    }
  }
  return {sanitizedPublic, sanitizedDetail};
}

export async function updateNpc(
  campaignId: string,
  npcId: string,
  publicPatch: Partial<
    Pick<NpcPublic, "name" | "avatarUrl" | "visibilityState" | "status" | "relationship">
  >,
  detailPatch?: Partial<
    Pick<
      NpcDetail,
      | "roleTitle"
      | "affiliation"
      | "factionId"
      | "locationId"
      | "publicBio"
      | "coverUrl"
      | "quote"
      | "appearance"
      | "personality"
      | "motivations"
      | "systemProfile"
      | "quickStats"
      | "secondaryFactionIds"
      | "frequentLocationIds"
      | "tags"
      | "wikiStyle"
      | "gallery"
    >
  >
): Promise<void> {
  const db = requireFirebaseDb();
  const {sanitizedPublic, sanitizedDetail} = cleanNpc(publicPatch, detailPatch);
  const batch = writeBatch(db);
  batch.update(doc(db, "campaigns", campaignId, "npcs", npcId), {
    ...sanitizedPublic,
    updatedAt: serverTimestamp(),
  });
  if (detailPatch) {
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
  batch.delete(wikiLayoutRef(campaignId, { type: "npc", id: npcId }));
  batch.delete(statblockRef(campaignId,npcId));
  batch.delete(privateGalleryRef(campaignId,"npc",npcId));
  await batch.commit();
}

// Name-only selectors never need the separate NPC dossiers.
export function subscribeNpcDirectory(
  campaignId: string,
  isStoryteller: boolean,
  onData: (rows: NpcPublic[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }
  return subscribeCached<NpcPublic[]>(
    `npcDirectory:${campaignId}:${isStoryteller ? "gm" : "player"}`,
    (emit, fail) => {
      const ref = collection(db, "campaigns", campaignId, "npcs");
      const source = isStoryteller ? ref : query(ref, where("visibilityState", "in", ["partial", "revealed"]));
      return onSnapshot(source, snap => {
        const rows = snap.docs.map(row => ({ ...row.data(), id: row.id } as NpcPublic));
        emit(rows.sort((a, b) => a.name.localeCompare(b.name)));
      }, fail);
    },
    onData,
    onError,
  );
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
              detailUnsubs.set(id, () => {});
              void getDoc(doc(db, "campaigns", campaignId, "npcDetails", id))
                .then((detSnap) => {
                  if (disposed || publicMap.get(id)?.visibilityState !== "revealed") return;
                  if (detSnap.exists()) {
                    detailMap.set(id, detSnap.data() as NpcDetail);
                  } else {
                    detailMap.delete(id);
                  }
                  scheduleEmit();
                })
                .catch(() => {
                  if (disposed) return;
                  detailUnsubs.delete(id);
                  detailMap.delete(id);
                  scheduleEmit();
                });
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
  const payload: Record<string, unknown> = {
    campaignId,
    name: input.name.trim().slice(0, 120),
    crestUrl: input.crestUrl?.trim() ? input.crestUrl.trim().slice(0, 1500) : null,
    philosophy: input.philosophy.trim().slice(0, 25000),
    leaderName: input.leaderName.trim().slice(0, 120),
    territories: input.territories.trim().slice(0, 1000),
    isVisible: input.isVisible,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (input.coverUrl !== undefined) {
    payload.coverUrl = input.coverUrl?.trim() ? input.coverUrl.trim().slice(0, 1500) : null;
  }
  if (input.motto !== undefined) payload.motto = input.motto.trim().slice(0, 300);
  if (input.leaderNpcId !== undefined) payload.leaderNpcId = input.leaderNpcId || null;
  if (input.headquartersLocationId !== undefined) {
    payload.headquartersLocationId = input.headquartersLocationId || null;
  }
  if (input.territoryLocationIds !== undefined) {
    payload.territoryLocationIds = sanitizeIdList(input.territoryLocationIds);
  }
  if (input.alliedFactionIds !== undefined) {
    payload.alliedFactionIds = sanitizeIdList(input.alliedFactionIds);
  }
  if (input.rivalFactionIds !== undefined) {
    payload.rivalFactionIds = sanitizeIdList(input.rivalFactionIds);
  }
  if (input.tags !== undefined) payload.tags = sanitizeTags(input.tags);
  if (input.wikiStyle !== undefined) payload.wikiStyle = wikiStyle(input.wikiStyle);
  if (input.gallery !== undefined) payload.gallery = sanitizeGallery(input.gallery);

  const ref = await addDoc(collection(db, "campaigns", campaignId, "factions"), payload);
  return ref.id;
}

export function cleanFaction(
  patch: Partial<
    Pick<
      CampaignFaction,
      | "name"
      | "crestUrl"
      | "philosophy"
      | "leaderName"
      | "territories"
      | "isVisible"
      | "coverUrl"
      | "motto"
      | "leaderNpcId"
      | "headquartersLocationId"
      | "territoryLocationIds"
      | "alliedFactionIds"
      | "rivalFactionIds"
      | "tags"
      | "wikiStyle"
      | "gallery"
    >
  >
) {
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
    sanitized.philosophy = patch.philosophy.trim().slice(0, 25000);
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
  if (patch.coverUrl !== undefined) {
    sanitized.coverUrl = patch.coverUrl?.trim() ? patch.coverUrl.trim().slice(0, 1500) : null;
  }
  if (patch.motto !== undefined) {
    sanitized.motto = patch.motto.trim().slice(0, 300);
  }
  if (patch.leaderNpcId !== undefined) {
    sanitized.leaderNpcId = patch.leaderNpcId?.trim().slice(0, 128) || null;
  }
  if (patch.headquartersLocationId !== undefined) {
    sanitized.headquartersLocationId = patch.headquartersLocationId?.trim().slice(0, 128) || null;
  }
  if (patch.territoryLocationIds !== undefined) {
    sanitized.territoryLocationIds = sanitizeIdList(patch.territoryLocationIds);
  }
  if (patch.alliedFactionIds !== undefined) {
    sanitized.alliedFactionIds = sanitizeIdList(patch.alliedFactionIds);
  }
  if (patch.rivalFactionIds !== undefined) {
    sanitized.rivalFactionIds = sanitizeIdList(patch.rivalFactionIds);
  }
  if (patch.tags !== undefined) {
    sanitized.tags = sanitizeTags(patch.tags);
  }
  if (patch.wikiStyle !== undefined) sanitized.wikiStyle = wikiStyle(patch.wikiStyle);
  if (patch.gallery !== undefined) {
    sanitized.gallery = sanitizeGallery(patch.gallery);
  }
  return sanitized;
}

export async function updateFaction(
  campaignId: string,
  factionId: string,
  patch: Partial<
    Pick<
      CampaignFaction,
      | "name"
      | "crestUrl"
      | "philosophy"
      | "leaderName"
      | "territories"
      | "isVisible"
      | "coverUrl"
      | "motto"
      | "leaderNpcId"
      | "headquartersLocationId"
      | "territoryLocationIds"
      | "alliedFactionIds"
      | "rivalFactionIds"
      | "tags"
      | "wikiStyle"
      | "gallery"
    >
  >
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized = cleanFaction(patch);
  await updateDoc(doc(db, "campaigns", campaignId, "factions", factionId), {
    ...sanitized,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteFaction(campaignId: string, factionId: string): Promise<void> {
  const db = requireFirebaseDb();
  const batch = writeBatch(db);
  batch.delete(doc(db, "campaigns", campaignId, "factions", factionId));
  batch.delete(privateGalleryRef(campaignId,"faction",factionId));
  batch.delete(wikiLayoutRef(campaignId, { type: "faction", id: factionId }));
  await batch.commit();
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
  const payload: Record<string, unknown> = {
    campaignId,
    name: input.name.trim().slice(0, 120),
    district: input.district.trim().slice(0, 120),
    imageUrl: input.imageUrl?.trim() ? input.imageUrl.trim().slice(0, 1500) : null,
    factionId: input.factionId || null,
    controllerNpcId: input.controllerNpcId || null,
    rules: input.rules.trim().slice(0, 3000),
    description: input.description.trim().slice(0, 25000),
    isVisible: input.isVisible,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (input.coverUrl !== undefined) payload.coverUrl = input.coverUrl?.trim().slice(0, 1500) || null;
  if (input.parentLocationId !== undefined) {
    payload.parentLocationId = input.parentLocationId || null;
  }
  if (input.locationType !== undefined) {
    payload.locationType = input.locationType as LocationType;
  }
  if (input.atmosphere !== undefined) {
    payload.atmosphere = input.atmosphere.trim().slice(0, 5000);
  }
  if (input.hooks !== undefined) {
    payload.hooks = input.hooks.trim().slice(0, 5000);
  }
  if (input.linkedSubMapId !== undefined) {
    payload.linkedSubMapId = input.linkedSubMapId || null;
  }
  if (input.tags !== undefined) payload.tags = sanitizeTags(input.tags);
  if (input.wikiStyle !== undefined) payload.wikiStyle = wikiStyle(input.wikiStyle);
  if (input.gallery !== undefined) payload.gallery = sanitizeGallery(input.gallery);

  const ref = await addDoc(collection(db, "campaigns", campaignId, "locations"), payload);
  return ref.id;
}

export function cleanLocation(
  patch: Partial<
    Pick<
      CampaignLocation,
      | "name"
      | "district"
      | "imageUrl"
      | "coverUrl"
      | "factionId"
      | "controllerNpcId"
      | "rules"
      | "description"
      | "isVisible"
      | "parentLocationId"
      | "locationType"
      | "atmosphere"
      | "hooks"
      | "linkedSubMapId"
      | "tags"
      | "wikiStyle"
      | "gallery"
    >
  >
) {
  const sanitized: Record<string, unknown> = {};
  if (patch.name !== undefined) {
    const cleanName = patch.name.trim().slice(0, 120);
    if (!cleanName) throw new Error("Informe o nome do local.");
    sanitized.name = cleanName;
  }
  if (patch.coverUrl !== undefined) sanitized.coverUrl = patch.coverUrl?.trim().slice(0, 1500) || null;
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
    sanitized.description = patch.description.trim().slice(0, 25000);
  }
  if (patch.isVisible !== undefined) {
    sanitized.isVisible = patch.isVisible;
  }
  if (patch.parentLocationId !== undefined) {
    sanitized.parentLocationId = patch.parentLocationId?.trim().slice(0, 128) || null;
  }
  if (patch.locationType !== undefined) {
    sanitized.locationType = patch.locationType;
  }
  if (patch.atmosphere !== undefined) {
    sanitized.atmosphere = patch.atmosphere.trim().slice(0, 5000);
  }
  if (patch.hooks !== undefined) {
    sanitized.hooks = patch.hooks.trim().slice(0, 5000);
  }
  if (patch.linkedSubMapId !== undefined) {
    sanitized.linkedSubMapId = patch.linkedSubMapId?.trim().slice(0, 128) || null;
  }
  if (patch.tags !== undefined) {
    sanitized.tags = sanitizeTags(patch.tags);
  }
  if (patch.wikiStyle !== undefined) sanitized.wikiStyle = wikiStyle(patch.wikiStyle);
  if (patch.gallery !== undefined) {
    sanitized.gallery = sanitizeGallery(patch.gallery);
  }
  return sanitized;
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
      | "coverUrl"
      | "factionId"
      | "controllerNpcId"
      | "rules"
      | "description"
      | "isVisible"
      | "parentLocationId"
      | "locationType"
      | "atmosphere"
      | "hooks"
      | "linkedSubMapId"
      | "tags"
      | "wikiStyle"
      | "gallery"
    >
  >
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized = cleanLocation(patch);
  await updateDoc(doc(db, "campaigns", campaignId, "locations", locationId), {
    ...sanitized,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteLocation(campaignId: string, locationId: string): Promise<void> {
  const db = requireFirebaseDb();
  const batch = writeBatch(db);
  batch.delete(doc(db, "campaigns", campaignId, "locations", locationId));
  batch.delete(privateGalleryRef(campaignId,"location",locationId));
  batch.delete(wikiLayoutRef(campaignId, { type: "location", id: locationId }));
  await batch.commit();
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
