import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import type { User } from "firebase/auth";
import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocsFromServer,
  getDocFromServer,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import type { CompendiumItem } from "@/lib/compendium/schema";
import type { CampaignExportPayload } from "@/lib/export/chronicle";
import { getSystemMeta, normalizeCampaignTheme } from "@/lib/systems/catalog";
import type { CampaignSystem, CampaignTheme } from "@/lib/systems/types";
import { CAMPAIGN_INVITE_PATTERN, generateInviteCode } from "@/lib/v5/rules";
import type {
  Campaign,
  CampaignFaction,
  CampaignLocation,
  CampaignMapConfig,
  CampaignMapLabel,
  CampaignMapPin,
  CampaignMapRoute,
  CampaignMapZone,
  CampaignMember,
  CampaignRole,
  CharacterData,
  DiscoveredDocument,
  FamilyTreeRecord,
  NpcPublic,
  SessionEntry,
  TimelineEvent,
} from "@/lib/v5/types";
import type { SharedChronicle } from "@/lib/export/sharedChronicle";
import { getFirebaseAuth, getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function getDisplayNameFromUser(user: User): string {
  return (
    user.displayName?.trim() ||
    user.email?.split("@")[0]?.trim() ||
    "Membro da Mesa"
  ).slice(0, 80);
}

export interface CreateCampaignOptions {
  name: string;
  description?: string;
  system?: CampaignSystem;
  theme?: CampaignTheme;
  wallpaperUrl?: string | null;
  wallpaperOpacity?: number;
  wallpaperBlur?: number;
  ecdiseCaseUrl?: string | null;
}

export async function createCampaign(
  user: User,
  nameOrOptions: string | CreateCampaignOptions,
  legacyDescription = ""
): Promise<{ id: string; inviteCode: string }> {
  const db = requireFirebaseDb();
  const options: CreateCampaignOptions =
    typeof nameOrOptions === "string"
      ? { name: nameOrOptions, description: legacyDescription }
      : nameOrOptions;

  const cleanName = options.name.trim();
  if (!cleanName) {
    throw new Error("Informe o nome da campanha.");
  }

  if (cleanName.length > 120) throw new Error("Use até 120 caracteres no nome da campanha.");
  if ((options.description ?? "").trim().length > 2000) throw new Error("Use até 2000 caracteres na descrição da campanha.");

  const sysMeta = getSystemMeta(options.system ?? "vtm_v5");

  const inviteCode = generateInviteCode(sysMeta.invitePrefix);
  const campaigns = collection(db, "campaigns");
  const campaignRef = doc(campaigns, "c2_" + doc(campaigns).id);
  const memberRef = doc(db, "campaigns", campaignRef.id, "members", user.uid);
  const inviteRef = doc(db, "inviteCodes", inviteCode);

  const batch = writeBatch(db);
  batch.set(doc(db, "campaignIds", campaignRef.id), { reservedAt: serverTimestamp() });
  batch.set(doc(db, "users", user.uid, "limits", "campaigns"), { ids: arrayUnion(campaignRef.id), lastId: campaignRef.id }, { merge: true });
  batch.set(campaignRef, {
    name: cleanName,
    description: (options.description ?? "").trim(),
    inviteCode,
    storytellerId: user.uid,
    memberIds: [user.uid],
    chronicleTenets: [],
    system: options.system ?? "vtm_v5",
    theme: normalizeCampaignTheme(options.theme ?? "obsidian"),
    wallpaperUrl: options.wallpaperUrl?.trim() || null,
    wallpaperOpacity: clampInt(options.wallpaperOpacity ?? 35, 0, 100),
    wallpaperBlur: clampInt(options.wallpaperBlur ?? 6, 0, 24),
    ecdiseCaseUrl: options.ecdiseCaseUrl?.trim() || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(memberRef, {
    uid: user.uid,
    displayName: getDisplayNameFromUser(user),
    role: "storyteller",
    joinedAt: serverTimestamp(),
  });

  batch.set(inviteRef, {
    campaignId: campaignRef.id,
    campaignName: cleanName,
    storytellerId: user.uid,
    createdAt: serverTimestamp(),
  });

  await batch.commit();
  return { id: campaignRef.id, inviteCode };
}

export async function joinCampaignByCode(
  user: User,
  rawCode: string
): Promise<{ id: string; name: string }> {
  const db = requireFirebaseDb();
  const normalizedCode = rawCode.trim().toUpperCase();
  if (!CAMPAIGN_INVITE_PATTERN.test(normalizedCode)) {
    throw new Error("Código de convite não encontrado. Peça um código atualizado ao titular da mesa.");
  }

  const attemptRef = doc(db, "inviteAttempts", user.uid);
  await runTransaction(db, async tx => {
    const previous = (await tx.get(attemptRef)).data();
    const restart = !previous || previous.startedAt.toMillis() + 60_000 <= Date.now();
    if (!restart && previous.count >= 20) {
      throw new Error("Muitas tentativas de convite. Aguarde um minuto.");
    }
    tx.set(attemptRef, {
      code: normalizedCode,
      count: restart ? 1 : previous.count + 1,
      startedAt: restart ? serverTimestamp() : previous.startedAt,
    });
  });

  const inviteSnap = await getDoc(doc(db, "inviteCodes", normalizedCode));
  if (!inviteSnap.exists()) {
    throw new Error("Código de convite não encontrado.");
  }

  const inviteData = inviteSnap.data() as {
    campaignId: string;
    campaignName: string;
  };
  const campaignId = inviteData.campaignId;

  // Check if user is already a member before writing
  try {
    const existingCampaign = await getDoc(doc(db, "campaigns", campaignId));
    if (existingCampaign.exists()) {
      const data = existingCampaign.data() as { memberIds?: string[] };
      if (data.memberIds?.includes(user.uid)) {
        return { id: campaignId, name: inviteData.campaignName };
      }
    }
  } catch {
    // Non-members cannot read campaigns/{id}, so permission-denied is expected before joining.
  }

  const batch = writeBatch(db);
  batch.set(doc(db, "campaigns", campaignId, "members", user.uid), {
    uid: user.uid,
    displayName: getDisplayNameFromUser(user),
    role: "player",
    inviteCodeUsed: normalizedCode,
    joinedAt: serverTimestamp(),
  });

  batch.update(doc(db, "campaigns", campaignId), {
    memberIds: arrayUnion(user.uid),
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
  return { id: campaignId, name: inviteData.campaignName };
}

export function subscribeUserCampaigns(
  uid: string,
  onData: (campaigns: Campaign[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<Campaign[]>(
    `userCampaigns:${uid}`,
    (emitData, emitError) => {
      const q = query(
        collection(db, "campaigns"),
        where("memberIds", "array-contains", uid)
      );

      return onSnapshot(
        q,
        (snapshot) => {
          const items: Campaign[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Campaign, "id">),
          }));
          emitData(items);
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}

export function subscribeCampaign(
  campaignId: string,
  onData: (campaign: Campaign | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }

  return subscribeCached<Campaign | null>(
    `campaign:${campaignId}`,
    (emitData, emitError) =>
      onSnapshot(
        doc(db, "campaigns", campaignId),
        (snap) => {
          if (!snap.exists()) {
            emitData(null);
            return;
          }
          emitData({
            id: snap.id,
            ...(snap.data() as Omit<Campaign, "id">),
          });
        },
        (err) => emitError(err)
      ),
    onData,
    onError
  );
}

export function subscribeCampaignMembership(
  campaignId: string,
  uid: string,
  onData: (member: CampaignMember | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }

  return subscribeCached<CampaignMember | null>(
    `member:${campaignId}:${uid}`,
    (emitData, emitError) =>
      onSnapshot(
        doc(db, "campaigns", campaignId, "members", uid),
        (snap) => {
          if (!snap.exists()) {
            emitData(null);
            return;
          }
          emitData(snap.data() as CampaignMember);
        },
        (err) => emitError(err)
      ),
    onData,
    onError
  );
}

export function subscribeCampaignMembers(
  campaignId: string,
  onData: (members: CampaignMember[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<CampaignMember[]>(
    `members:${campaignId}`,
    (emitData, emitError) =>
      onSnapshot(
        collection(db, "campaigns", campaignId, "members"),
        (snap) => {
          const members = snap.docs.map((d) => d.data() as CampaignMember);
          emitData(members);
        },
        (err) => emitError(err)
      ),
    onData,
    onError
  );
}

export async function updateCampaignSettings(
  campaignId: string,
  patch: Partial<
    Pick<
      Campaign,
      | "name"
      | "description"
      | "chronicleTenets"
      | "system"
      | "theme"
      | "wallpaperUrl"
      | "wikiBannerUrl"
      | "wallpaperOpacity"
      | "wallpaperBlur"
      | "ecdiseCaseUrl"
      | "allowPlayerHomebrew"
      | "playerCartographyMode"
      | "etmosLineages"
      | "etmosPrepared"
      | "etmosFocus"
      | "etmosSource"
      | "etmosScarcity"
      | "etmosFamiliar"
      | "etmosStudy"
      | "etmosProezas"
      | "genericPresets"
      | "worldCalendar"
      | "journalCover"
      | "publicShareSlug"
    >
  >
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized: Record<string, unknown> = {};
  if (patch.name !== undefined) {
    const cleanName = patch.name.trim().slice(0, 120);
    if (cleanName) sanitized.name = cleanName;
  }
  if (patch.description !== undefined) {
    sanitized.description = patch.description.trim().slice(0, 2000);
  }
  if (patch.chronicleTenets !== undefined) {
    sanitized.chronicleTenets = patch.chronicleTenets
      .map((t) => String(t ?? "").trim().slice(0, 200))
      .filter(Boolean)
      .slice(0, 20);
  }
  if (patch.system !== undefined) {
    sanitized.system = patch.system;
  }
  if (patch.theme !== undefined) {
    sanitized.theme = normalizeCampaignTheme(patch.theme);
  }
  if (patch.wallpaperOpacity !== undefined) {
    sanitized.wallpaperOpacity = clampInt(patch.wallpaperOpacity, 0, 100);
  }
  if (patch.wallpaperBlur !== undefined) {
    sanitized.wallpaperBlur = clampInt(patch.wallpaperBlur, 0, 24);
  }
  if (patch.wikiBannerUrl !== undefined) {
    const url = sanitizeImageUrl(patch.wikiBannerUrl);
    if (patch.wikiBannerUrl !== null && !url) throw new Error("Banner inválido.");
    sanitized.wikiBannerUrl = url;
  }
  if (patch.wallpaperUrl !== undefined) {
    sanitized.wallpaperUrl = patch.wallpaperUrl?.trim()
      ? patch.wallpaperUrl.trim().slice(0, 1500)
      : null;
  }
  if (patch.ecdiseCaseUrl !== undefined) {
    sanitized.ecdiseCaseUrl = patch.ecdiseCaseUrl?.trim()
      ? patch.ecdiseCaseUrl.trim().slice(0, 1000)
      : null;
  }
  if (patch.allowPlayerHomebrew !== undefined) {
    sanitized.allowPlayerHomebrew = Boolean(patch.allowPlayerHomebrew);
  }
  if (patch.playerCartographyMode !== undefined) {
    sanitized.playerCartographyMode = Boolean(patch.playerCartographyMode);
  }
  if (typeof patch.etmosLineages === "string") sanitized.etmosLineages = patch.etmosLineages.slice(0, 1200).trim();
  if (typeof patch.etmosPrepared === "boolean") sanitized.etmosPrepared = patch.etmosPrepared;
  if (typeof patch.etmosFocus === "boolean") sanitized.etmosFocus = patch.etmosFocus;
  if (typeof patch.etmosSource === "boolean") sanitized.etmosSource = patch.etmosSource;
  if (typeof patch.etmosScarcity === "boolean") sanitized.etmosScarcity = patch.etmosScarcity;
  if (typeof patch.etmosFamiliar === "boolean") sanitized.etmosFamiliar = patch.etmosFamiliar;
  if (typeof patch.etmosStudy === "boolean") sanitized.etmosStudy = patch.etmosStudy;
  if (typeof patch.etmosProezas === "boolean") sanitized.etmosProezas = patch.etmosProezas;
  if (patch.genericPresets !== undefined) {
    sanitized.genericPresets = patch.genericPresets.slice(0, 10).map((preset) => ({
      id: String(preset.id || "").trim().slice(0, 64) || `preset-${Date.now().toString(36)}`,
      name: String(preset.name || "").trim().slice(0, 80) || "Molde sem nome",
      description: String(preset.description || "").trim().slice(0, 300),
      systemData:
        preset.systemData && typeof preset.systemData === "object" && !Array.isArray(preset.systemData)
          ? preset.systemData
          : {},
    }));
  }
  if (patch.worldCalendar !== undefined) {
    if (patch.worldCalendar === null) {
      sanitized.worldCalendar = null;
    } else {
      const wc = patch.worldCalendar;
      sanitized.worldCalendar = {
        name: String(wc.name || "Calendário do Mundo").trim().slice(0, 100) || "Calendário do Mundo",
        currentYear: clampInt(wc.currentYear ?? 1, -100000, 100000),
        currentMonth: clampInt(wc.currentMonth ?? 0, 0, 50),
        currentDay: clampInt(wc.currentDay ?? 1, 1, 100),
        weekDays: (wc.weekDays ?? ["Dia 1"]).slice(0, 14).map((d) => String(d).trim().slice(0, 16) || "Dia"),
        months: (wc.months ?? [{ name: "Mês 1", days: 30 }]).slice(0, 24).map((m, i) => ({
          name: String(m.name || `Mês ${i + 1}`).trim().slice(0, 40) || `Mês ${i + 1}`,
          days: clampInt(m.days ?? 30, 1, 100),
        })),
        eras: (wc.eras ?? []).slice(0, 20).map((e, i) => ({
          id: String(e.id || `era-${i + 1}`).trim().slice(0, 40) || `era-${i + 1}`,
          name: String(e.name || `Era ${i + 1}`).trim().slice(0, 60) || `Era ${i + 1}`,
          startYear: clampInt(e.startYear ?? 0, -100000, 100000),
          ...(typeof e.color === "string" && e.color.trim() ? { color: e.color.trim().slice(0, 32) } : {}),
        })),
        moonCycleDays:
          wc.moonCycleDays === null || wc.moonCycleDays === undefined
            ? null
            : clampInt(wc.moonCycleDays, 1, 365),
        moonName: typeof wc.moonName === "string" ? wc.moonName.trim().slice(0, 60) : "",
      };
    }
  }
  if (patch.journalCover !== undefined) {
    if (patch.journalCover === null) {
      sanitized.journalCover = null;
    } else {
      const jc = patch.journalCover;
      const validMaterials = ["leather", "linen", "manila", "parchment", "zine"] as const;
      const validClasps = ["none", "brass", "wax", "tape"] as const;
      sanitized.journalCover = {
        material: validMaterials.includes(jc.material) ? jc.material : "leather",
        clasp: validClasps.includes(jc.clasp) ? jc.clasp : "brass",
        color: String(jc.color ?? "#180d12").trim().slice(0, 32) || "#180d12",
        trimColor: String(jc.trimColor ?? "#9e1b32").trim().slice(0, 32) || "#9e1b32",
        title: String(jc.title ?? "").trim().slice(0, 120),
        subtitle: String(jc.subtitle ?? "").trim().slice(0, 180),
      };
    }
  }
  if (patch.publicShareSlug !== undefined) {
    if (patch.publicShareSlug === null || patch.publicShareSlug === "") {
      sanitized.publicShareSlug = null;
    } else {
      const slug = patch.publicShareSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/^-+|-+$/g, "").slice(0, 64);
      sanitized.publicShareSlug = /^[a-z0-9-]{4,64}$/.test(slug) ? slug : null;
    }
  }
  await updateDoc(doc(db, "campaigns", campaignId), {
    ...sanitized,
    updatedAt: serverTimestamp(),
  });
}

export async function regenerateCampaignInviteCode(campaign: Campaign): Promise<string> {
  return rotateCampaignInvite(campaign.id);
}

async function rotateCampaignInvite(campaignId: string, removedUid?: string): Promise<string> {
  const db = requireFirebaseDb();
  const campaignRef = doc(db, "campaigns", campaignId);
  return runTransaction(db, async tx => {
    const snapshot = await tx.get(campaignRef);
    if (!snapshot.exists()) throw new Error("Campanha não encontrada.");
    const campaign = snapshot.data() as Campaign;
    const nextCode = generateInviteCode(getSystemMeta(campaign.system ?? "vtm_v5").invitePrefix);
    tx.set(doc(db, "inviteCodes", nextCode), {
      campaignId,
      campaignName: campaign.name,
      storytellerId: campaign.storytellerId,
      createdAt: serverTimestamp(),
    });
    tx.delete(doc(db, "inviteCodes", campaign.inviteCode));
    if (removedUid) tx.delete(doc(campaignRef, "members", removedUid));
    tx.update(campaignRef, {
      inviteCode: nextCode,
      ...(removedUid ? { memberIds: arrayRemove(removedUid) } : {}),
      updatedAt: serverTimestamp(),
    });
    return nextCode;
  });
}

export async function saveBeyondersPermissions(
  campaignId: string,
  uid: string,
  permissions: NonNullable<CampaignMember["beyondersPermissions"]>
) {
  await updateDoc(doc(requireFirebaseDb(), "campaigns", campaignId, "members", uid), {
    beyondersPermissions: permissions,
  });
}

export async function updateCampaignMemberRole(
  campaignId: string,
  memberUid: string,
  role: CampaignRole
): Promise<void> {
  const db = requireFirebaseDb();
  await updateDoc(doc(db, "campaigns", campaignId, "members", memberUid), {
    role,
  });
}

export async function removeCampaignMember(
  campaignId: string,
  memberUid: string
): Promise<void> {
  await rotateCampaignInvite(campaignId, memberUid);
}

export async function exportCampaignSnapshot(
  campaign: Pick<Campaign, "id">, includeOwnerArchive = false
): Promise<{ json: CampaignExportPayload | SharedChronicle; markdown: string }> {
  const db = requireFirebaseDb();
  const cId = campaign.id;
  const uid = getFirebaseAuth()?.currentUser?.uid;
  if (!uid) throw new Error("Entre novamente para exportar.");
  async function currentCampaign() {
    const snap = await getDocFromServer(doc(db, "campaigns", cId));
    if (!snap.exists() || getFirebaseAuth()?.currentUser?.uid !== uid ||
        (includeOwnerArchive && snap.get("storytellerId") !== uid)) {
      throw new Error("Acesso à exportação indisponível.");
    }
    return { ...snap.data(), id: cId } as Campaign;
  }

  const [current, { buildChronicleMarkdown }, { sharedChronicle }] = await Promise.all([
    currentCampaign(), import("@/lib/export/chronicle"), import("@/lib/export/sharedChronicle"),
  ]);
  if (!includeOwnerArchive) {
    async function read(name: string, ...filters: ReturnType<typeof where>[]) {
      const snapshot = await getDocsFromServer(query(collection(db, "campaigns", cId, name), ...filters));
      return snapshot.docs.map(row => ({ ...row.data(), id: row.id }));
    }
    const visible = where("isVisible", "==", true);
    const [characters, npcs, factions, locations, sessions, timelineEvents, documents,
      mapPins, familyTrees, homebrewItems] = await Promise.all([
      read("characters", where("isPrivate", "==", false)), read("npcs", where("visibilityState", "==", "revealed")),
      read("factions", visible), read("locations", visible),
      read("sessions", where("isPublished", "==", true)), read("timelineEvents", visible),
      read("documents", visible),
      read("mapPins", visible, where("isSecret", "==", false),
        where("mapId", "==", current.playerCartographyMode ? "player_map" : "main"),
        where("visibilityMode", "==", "always_visible")),
      read("familyTrees", visible), read("homebrewItems", where("isVisibleToPlayers", "==", true)),
    ]);
    const json = sharedChronicle(await currentCampaign(), {
      characters, npcs, factions, locations, sessions, timelineEvents, documents,
      mapPins, familyTrees, homebrewItems,
    });
    return { json, markdown: buildChronicleMarkdown(json) };
  }

  const [
    charsSnap,
    npcsSnap,
    facsSnap,
    locsSnap,
    sessSnap,
    evSnap,
    docsSnap,
    pinsSnap,
    zonesSnap,
    treesSnap,
    mapConfigsSnap,
    mapTerritoriesSnap,
    mapRoutesSnap,
    mapLabelsSnap,
    homebrewSnap,
  ] = await Promise.all([
    getDocsFromServer(collection(db, "campaigns", cId, "characters")),
    getDocsFromServer(collection(db, "campaigns", cId, "npcs")),
    getDocsFromServer(collection(db, "campaigns", cId, "factions")),
    getDocsFromServer(collection(db, "campaigns", cId, "locations")),
    getDocsFromServer(collection(db, "campaigns", cId, "sessions")),
    getDocsFromServer(collection(db, "campaigns", cId, "timelineEvents")),
    getDocsFromServer(collection(db, "campaigns", cId, "documents")),
    getDocsFromServer(collection(db, "campaigns", cId, "mapPins")),
    getDocsFromServer(collection(db, "campaigns", cId, "mapZones")),
    getDocsFromServer(collection(db, "campaigns", cId, "familyTrees")),
    getDocsFromServer(collection(db, "campaigns", cId, "mapConfig")),
    getDocsFromServer(collection(db, "campaigns", cId, "mapTerritories")),
    getDocsFromServer(collection(db, "campaigns", cId, "mapRoutes")),
    getDocsFromServer(collection(db, "campaigns", cId, "mapLabels")),
    getDocsFromServer(collection(db, "campaigns", cId, "homebrewItems")),
  ]);

  const publicCampaign: Omit<Campaign, "inviteCode"> & { inviteCode?: string } = {...current};
  delete publicCampaign.inviteCode;
  const json: CampaignExportPayload = {
    exportedAt: new Date().toISOString(),
    campaign: publicCampaign,
    characters: charsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CharacterData, "id">) })),
    npcs: npcsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NpcPublic, "id">) })),
    factions: facsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CampaignFaction, "id">) })),
    locations: locsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CampaignLocation, "id">) })),
    sessions: sessSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SessionEntry, "id">) })),
    timelineEvents: evSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TimelineEvent, "id">) })),
    documents: docsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DiscoveredDocument, "id">) })),
    mapPins: pinsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CampaignMapPin, "id">) })),
    mapZones: zonesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CampaignMapZone, "id">) })),
    familyTrees: treesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FamilyTreeRecord, "id">) })),
    mapConfigs: mapConfigsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as CampaignMapConfig),
    })),
    mapTerritories: mapTerritoriesSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CampaignMapZone, "id">),
    })),
    mapRoutes: mapRoutesSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CampaignMapRoute, "id">),
    })),
    mapLabels: mapLabelsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CampaignMapLabel, "id">),
    })),
    homebrewItems: homebrewSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CompendiumItem, "id">),
    })),
  };

  const privateCollections = ["secrets","secretDiceLogs","diceLogs","npcDetails","npcStatblocks","relations","relationNodes","familyTreeSecrets","privateHomebrewItems","groupSheets","mapFog","liveState","encounterTemplates"];
  const archive: Record<string, unknown> = {};
  for (const name of privateCollections) {
    const rows = await getDocsFromServer(collection(db, "campaigns", cId, name));
    archive[name] = rows.docs.map(d => ({...d.data(), id:d.id}));
    if (name === "groupSheets") {
      for (const sheet of rows.docs) {
        const trips = await getDocsFromServer(collection(sheet.ref, "expeditions"));
        archive[`groupSheets/${sheet.id}/expeditions`] = trips.docs.map(d => ({...d.data(), id:d.id}));
      }
    }
  }
  for (const sheet of charsSnap.docs.filter(d => d.get("system") === "beyonders")) {
    const privateSheet = await getDocFromServer(doc(sheet.ref, "beyonders", "sheet"));
    if (privateSheet.exists()) archive[`characters/${sheet.id}/beyonders/sheet`] = privateSheet.data();
  }
  if (current.system === "beyonders") {
    for (const name of ["actingMarks","combatSessions","pendingChallenges","beyondersCreatures"]) {
      const rows = await getDocsFromServer(collection(db, "campaigns", cId, name));
      archive[name] = rows.docs.map(d => ({...d.data(), id:d.id}));
    }
  }
  const latest = await currentCampaign();
  json.storytellerArchive = archive;
  // The private archive is JSON only. Markdown always follows the shared policy.
  return {
    json,
    markdown: buildChronicleMarkdown(sharedChronicle(latest, {
      ...json, familyTrees: json.familyTrees ?? [], homebrewItems: json.homebrewItems ?? [],
    })),
  };
}
