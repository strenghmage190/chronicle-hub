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
  CampaignMapBounds,
  CampaignMapConfig,
  CampaignMapFog,
  CampaignMapFogStroke,
  CampaignMapPartyToken,
  CampaignMapPin,
  CampaignMapPoint,
  CampaignMapZone,
  MapPinCategory,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";

export const DEFAULT_MAP_CONFIG: CampaignMapConfig = {
  mode: "geo",
  imageUrl: null,
  imageWidth: 1600,
  imageHeight: 1000,
  centerLat: -23.5505,
  centerLng: -46.6333,
  zoom: 13,
  tileStyle: "dark",
  labelsVisibility: "all",
  showRoads: true,
  bounds: null,
};

export const DEFAULT_MAP_FOG: CampaignMapFog = {
  enabled: false,
  partyToken: null,
  strokes: [],
};

const VALID_TILE_STYLES = new Set<CampaignMapConfig["tileStyle"]>([
  "dark",
  "satellite",
  "topo",
  "voyager",
  "osm",
]);

function sanitizeTileStyle(style: unknown): CampaignMapConfig["tileStyle"] {
  if (typeof style === "string" && VALID_TILE_STYLES.has(style as CampaignMapConfig["tileStyle"])) {
    return style as CampaignMapConfig["tileStyle"];
  }
  return "dark";
}

function sanitizeBounds(bounds: CampaignMapBounds | null | undefined): CampaignMapBounds | null {
  if (!bounds) return null;
  const { south, west, north, east } = bounds;
  if (
    !Number.isFinite(south) ||
    !Number.isFinite(west) ||
    !Number.isFinite(north) ||
    !Number.isFinite(east) ||
    south >= north ||
    west >= east
  ) {
    return null;
  }
  return { south, west, north, east };
}

function sanitizePoints(points: CampaignMapPoint[] | undefined): CampaignMapPoint[] {
  if (!Array.isArray(points)) return [];
  return points
    .filter((p) => Number.isFinite(p?.lat) && Number.isFinite(p?.lng))
    .slice(0, 100)
    .map((p) => ({ lat: p.lat, lng: p.lng }));
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export async function saveMapConfig(
  campaignId: string,
  config: Partial<CampaignMapConfig>
): Promise<void> {
  const db = requireFirebaseDb();
  const merged = { ...DEFAULT_MAP_CONFIG, ...config };
  await setDoc(doc(db, "campaigns", campaignId, "mapConfig", "main"), {
    mode: merged.mode === "image" ? "image" : "geo",
    imageUrl: merged.imageUrl?.trim() ? merged.imageUrl.trim().slice(0, 1500) : null,
    imageWidth: clampInt(merged.imageWidth, 100, 20000),
    imageHeight: clampInt(merged.imageHeight, 100, 20000),
    centerLat: Number.isFinite(merged.centerLat) ? merged.centerLat : DEFAULT_MAP_CONFIG.centerLat,
    centerLng: Number.isFinite(merged.centerLng) ? merged.centerLng : DEFAULT_MAP_CONFIG.centerLng,
    zoom: clampInt(merged.zoom, 0, 20),
    tileStyle: sanitizeTileStyle(merged.tileStyle),
    labelsVisibility:
      merged.labelsVisibility === "off" || merged.labelsVisibility === "gm_only"
        ? merged.labelsVisibility
        : "all",
    showRoads: merged.showRoads !== false,
    bounds: sanitizeBounds(config.bounds !== undefined ? config.bounds : merged.bounds),
    updatedAt: serverTimestamp(),
  });
}

export function subscribeMapConfig(
  campaignId: string,
  onData: (config: CampaignMapConfig) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(DEFAULT_MAP_CONFIG);
    return () => {};
  }

  return subscribeCached<CampaignMapConfig>(
    `mapConfig:${campaignId}`,
    (emitData, emitError) =>
      onSnapshot(
        doc(db, "campaigns", campaignId, "mapConfig", "main"),
        (snap) => {
          if (!snap.exists()) {
            emitData(DEFAULT_MAP_CONFIG);
            return;
          }
          emitData({ ...DEFAULT_MAP_CONFIG, ...(snap.data() as Partial<CampaignMapConfig>) });
        },
        (err) => emitError(err)
      ),
    onData,
    onError
  );
}

export async function createMapPin(
  campaignId: string,
  input: {
    label: string;
    subtitle?: string;
    description?: string;
    lat: number;
    lng: number;
    category?: MapPinCategory;
    color?: string;
    locationId?: string | null;
    factionId?: string | null;
    npcId?: string | null;
    isVisible?: boolean;
    isSecret?: boolean;
    visibilityMode?: "hidden" | "fog_dependent" | "always_visible";
    createdBy?: string | null;
    createdByName?: string;
    inGameDate?: string;
  }
): Promise<string> {
  const db = requireFirebaseDb();
  const visibilityMode =
    input.visibilityMode ??
    (input.isSecret ? "hidden" : input.isVisible === false ? "hidden" : "fog_dependent");
  const isSecret = visibilityMode === "hidden";
  const isVisible = !isSecret;
  const ref = await addDoc(collection(db, "campaigns", campaignId, "mapPins"), {
    campaignId,
    label: input.label.trim().slice(0, 120) || "Marcador",
    subtitle: (input.subtitle ?? "").trim().slice(0, 160),
    description: (input.description ?? "").trim().slice(0, 4000),
    lat: Number.isFinite(input.lat) ? input.lat : 0,
    lng: Number.isFinite(input.lng) ? input.lng : 0,
    category: input.category ?? "custom",
    color: (input.color ?? "#d4a359").trim().slice(0, 32),
    locationId: input.locationId || null,
    factionId: input.factionId || null,
    npcId: input.npcId || null,
    isVisible,
    isSecret,
    visibilityMode,
    createdBy: input.createdBy || null,
    createdByName: (input.createdByName ?? "").trim().slice(0, 80),
    inGameDate: (input.inGameDate ?? "").trim().slice(0, 80),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateMapPin(
  campaignId: string,
  pinId: string,
  patch: Partial<Omit<CampaignMapPin, "id" | "campaignId" | "createdAt">>
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized: Record<string, unknown> = {};
  if (patch.label !== undefined) {
    const clean = patch.label.trim().slice(0, 120);
    if (clean) sanitized.label = clean;
  }
  if (patch.subtitle !== undefined) sanitized.subtitle = patch.subtitle.trim().slice(0, 160);
  if (patch.description !== undefined) sanitized.description = patch.description.trim().slice(0, 4000);
  if (patch.lat !== undefined && Number.isFinite(patch.lat)) sanitized.lat = patch.lat;
  if (patch.lng !== undefined && Number.isFinite(patch.lng)) sanitized.lng = patch.lng;
  if (patch.category !== undefined) sanitized.category = patch.category;
  if (patch.color !== undefined) sanitized.color = patch.color.trim().slice(0, 32) || "#d4a359";
  if (patch.locationId !== undefined) sanitized.locationId = patch.locationId || null;
  if (patch.factionId !== undefined) sanitized.factionId = patch.factionId || null;
  if (patch.npcId !== undefined) sanitized.npcId = patch.npcId || null;
  if (patch.inGameDate !== undefined) sanitized.inGameDate = patch.inGameDate.trim().slice(0, 80);
  if (patch.visibilityMode !== undefined) {
    sanitized.visibilityMode = patch.visibilityMode;
    const secret = patch.visibilityMode === "hidden";
    sanitized.isSecret = secret;
    sanitized.isVisible = !secret;
  } else if (patch.isSecret !== undefined) {
    const secret = Boolean(patch.isSecret);
    sanitized.isSecret = secret;
    sanitized.isVisible = !secret;
    sanitized.visibilityMode = secret ? "hidden" : "fog_dependent";
  } else if (patch.isVisible !== undefined) {
    const visible = Boolean(patch.isVisible);
    sanitized.isVisible = visible;
    sanitized.isSecret = !visible;
    sanitized.visibilityMode = visible ? "fog_dependent" : "hidden";
  }

  await updateDoc(doc(db, "campaigns", campaignId, "mapPins", pinId), {
    ...sanitized,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteMapPin(campaignId: string, pinId: string): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "mapPins", pinId));
}

export function subscribeMapPins(
  campaignId: string,
  isStoryteller: boolean,
  onData: (pins: CampaignMapPin[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<CampaignMapPin[]>(
    `mapPins:${campaignId}:${isStoryteller ? "gm" : "player"}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "mapPins");
      const q = isStoryteller ? query(col) : query(col, where("isVisible", "==", true));

      return onSnapshot(
        q,
        (snap) => {
          const items = snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<CampaignMapPin, "id">),
            }))
            .sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
          emitData(items);
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}

export async function createMapZone(
  campaignId: string,
  input: {
    name: string;
    factionId?: string | null;
    color?: string;
    lat: number;
    lng: number;
    radius: number;
    shape?: "circle" | "polygon";
    points?: CampaignMapPoint[];
    notes?: string;
    isVisible?: boolean;
  }
): Promise<string> {
  const db = requireFirebaseDb();
  const points = sanitizePoints(input.points);
  const shape = input.shape === "polygon" && points.length >= 3 ? "polygon" : "circle";
  const ref = await addDoc(collection(db, "campaigns", campaignId, "mapTerritories"), {
    campaignId,
    name: input.name.trim().slice(0, 120) || "Território",
    factionId: input.factionId || null,
    color: (input.color ?? "#9f1239").trim().slice(0, 32),
    lat: Number.isFinite(input.lat) ? input.lat : 0,
    lng: Number.isFinite(input.lng) ? input.lng : 0,
    radius: Math.max(10, Math.min(10000000, Number(input.radius) || 500)),
    shape,
    points: shape === "polygon" ? points : [],
    notes: (input.notes ?? "").trim().slice(0, 2000),
    isVisible: Boolean(input.isVisible ?? true),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateMapZone(
  campaignId: string,
  zoneId: string,
  patch: Partial<Omit<CampaignMapZone, "id" | "campaignId" | "createdAt">>
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized: Record<string, unknown> = {};
  if (patch.name !== undefined) {
    const clean = patch.name.trim().slice(0, 120);
    if (clean) sanitized.name = clean;
  }
  if (patch.factionId !== undefined) sanitized.factionId = patch.factionId || null;
  if (patch.color !== undefined) sanitized.color = patch.color.trim().slice(0, 32) || "#9f1239";
  if (patch.lat !== undefined && Number.isFinite(patch.lat)) sanitized.lat = patch.lat;
  if (patch.lng !== undefined && Number.isFinite(patch.lng)) sanitized.lng = patch.lng;
  if (patch.radius !== undefined && Number.isFinite(patch.radius)) {
    sanitized.radius = Math.max(10, Math.min(10000000, Number(patch.radius)));
  }
  if (patch.points !== undefined) {
    sanitized.points = sanitizePoints(patch.points);
  }
  if (patch.shape !== undefined) {
    sanitized.shape = patch.shape === "polygon" ? "polygon" : "circle";
  }
  if (patch.notes !== undefined) sanitized.notes = patch.notes.trim().slice(0, 2000);
  if (patch.isVisible !== undefined) sanitized.isVisible = Boolean(patch.isVisible);

  await updateDoc(doc(db, "campaigns", campaignId, "mapTerritories", zoneId), {
    ...sanitized,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteMapZone(campaignId: string, zoneId: string): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "mapTerritories", zoneId));
}

export function subscribeMapZones(
  campaignId: string,
  isStoryteller: boolean,
  onData: (zones: CampaignMapZone[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<CampaignMapZone[]>(
    `mapTerritories:${campaignId}:${isStoryteller ? "gm" : "player"}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "mapTerritories");
      const q = isStoryteller ? query(col) : query(col, where("isVisible", "==", true));

      return onSnapshot(
        q,
        (snap) => {
          const items = snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<CampaignMapZone, "id">),
            }))
            .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
          emitData(items);
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}

function sanitizeFogStrokes(strokes: CampaignMapFogStroke[] | undefined): CampaignMapFogStroke[] {
  if (!Array.isArray(strokes)) return [];
  return strokes
    .filter(
      (s) =>
        s &&
        typeof s.id === "string" &&
        Number.isFinite(s.lat) &&
        Number.isFinite(s.lng) &&
        Number.isFinite(s.radius) &&
        s.radius > 0 &&
        (s.mode === "reveal" || s.mode === "hide")
    )
    .slice(-800)
    .map((s) => ({
      id: s.id.slice(0, 64),
      lat: s.lat,
      lng: s.lng,
      radius: Math.max(10, Math.min(500000, s.radius)),
      mode: s.mode,
    }));
}

function sanitizePartyToken(token: CampaignMapPartyToken | null | undefined): CampaignMapPartyToken | null {
  if (!token) return null;
  if (!Number.isFinite(token.lat) || !Number.isFinite(token.lng)) return null;
  return {
    enabled: Boolean(token.enabled),
    lat: token.lat,
    lng: token.lng,
    radius: Math.max(20, Math.min(200000, Number(token.radius) || 500)),
  };
}

export async function saveMapFog(
  campaignId: string,
  fog: Partial<CampaignMapFog>
): Promise<void> {
  const db = requireFirebaseDb();
  const merged = { ...DEFAULT_MAP_FOG, ...fog };
  await setDoc(doc(db, "campaigns", campaignId, "mapFog", "main"), {
    enabled: Boolean(merged.enabled),
    partyToken: sanitizePartyToken(merged.partyToken),
    strokes: sanitizeFogStrokes(merged.strokes),
    updatedAt: serverTimestamp(),
  });
}

export function subscribeMapFog(
  campaignId: string,
  onData: (fog: CampaignMapFog) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(DEFAULT_MAP_FOG);
    return () => {};
  }

  return subscribeCached<CampaignMapFog>(
    `mapFog:${campaignId}`,
    (emitData, emitError) =>
      onSnapshot(
        doc(db, "campaigns", campaignId, "mapFog", "main"),
        (snap) => {
          if (!snap.exists()) {
            emitData(DEFAULT_MAP_FOG);
            return;
          }
          const data = snap.data() as Partial<CampaignMapFog>;
          emitData({
            enabled: Boolean(data.enabled),
            partyToken: sanitizePartyToken(data.partyToken),
            strokes: sanitizeFogStrokes(data.strokes),
            updatedAt: data.updatedAt,
          });
        },
        (err) => emitError(err)
      ),
    onData,
    onError
  );
}

/**
 * Computes approximate distance in meters (geo mode) or pixels (image mode)
 * and checks whether a coordinate is currently revealed by Fog of War.
 */
export function isPointRevealedByFog(
  lat: number,
  lng: number,
  fog: CampaignMapFog,
  isImageMode: boolean
): boolean {
  if (!fog.enabled) return true;
  let revealed = false;
  const cosLat = Math.cos((lat * Math.PI) / 180);
  for (const stroke of fog.strokes) {
    const dist = isImageMode
      ? Math.hypot(lat - stroke.lat, lng - stroke.lng)
      : Math.hypot((lat - stroke.lat) * 111320, (lng - stroke.lng) * 111320 * cosLat);
    if (dist <= stroke.radius) {
      revealed = stroke.mode === "reveal";
    }
  }
  return revealed;
}
