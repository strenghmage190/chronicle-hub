import { normalizeHexOverlay } from "@/lib/map/hexOverlay";
import type { MapHexOverlay } from "@/lib/v5/types";
import { isAllowedAudioUrl } from "@/lib/audio/ambientEngine";
import { refugeSheetId } from "@/lib/map/refugeMap";
import { clampTerrainFactor, normalizeTravelMode } from "@/lib/map/travelTime";
import { renderPlayerMap } from "./mapProjection";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  runTransaction,
  query,
  serverTimestamp,
  Timestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore";
import type {
  CampaignMapBounds,
  CampaignMapConfig,
  CampaignMapFog,
  CampaignMapFogStroke,
  CampaignMapHex,
  CampaignMapLabel,
  CampaignMapPartyToken,
  CampaignMapPin,
  CampaignMapPoint,
  CampaignMapRoute,
  CampaignMapSketch,
  CampaignMapZone,
  MapDisplayMode,
  MapCertainty,
  MapHexBiome,
  MapHexDanger,
  MapHexResourceKey,
  MapHexResourceStatus,
  MapHexResources,
  MapLabelFont,
  MapLabelSize,
  MapLayerId,
  MapPinCategory,
  MapPinVisibilityMode,
  MapResourceStatus,
  MapRouteStyle,
  MapTravelMode,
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

export const MAP_PIN_CATEGORIES: MapPinCategory[] = [
  "water",
  "animals",
  "resources",
  "shelter",
  "danger",
  "city",
  "faction",
  "location",
  "note",
];

export const MAP_LAYERS: { id: MapLayerId; label: string }[] = [
  { id: "general", label: "Geral" },
  { id: "political", label: "Política" },
  { id: "underground", label: "Subterrânea" },
  { id: "paranormal", label: "Paranormal" },
  { id: "player_notes", label: "Anotações dos Jogadores" },
];

const VALID_MAP_LAYERS = new Set<MapLayerId>(MAP_LAYERS.map((layer) => layer.id));

const LEGACY_CATEGORY_ALIASES: Partial<Record<MapPinCategory, MapPinCategory>> = {
  region: "city",
  hunt: "animals",
  haven: "shelter",
  custom: "note",
};

const VALID_CATEGORIES = new Set<MapPinCategory>([
  ...MAP_PIN_CATEGORIES,
  "region",
  "hunt",
  "haven",
  "custom",
  "elysium",
  "clue",
]);

const VALID_TILE_STYLES = new Set<CampaignMapConfig["tileStyle"]>([
  "dark",
  "satellite",
  "topo",
  "voyager",
  "osm",
]);

/**
 * Firestore rejects `undefined` field values. Every payload sent to addDoc /
 * setDoc / updateDoc goes through this guard so a bad value never fails
 * silently in the console.
 */
export function assertNoUndefinedPayload(
  payload: Record<string, unknown>,
  context: string
): void {
  const hasUndefined = (value: unknown, seen: WeakSet<object>): boolean => {
    if (value === undefined) return true;
    if (value === null || typeof value !== "object") return false;
    // Firestore sentinels (serverTimestamp, deleteField, ...) are not plain data.
    if ("_methodName" in (value as Record<string, unknown>)) return false;
    if (seen.has(value)) return false;
    seen.add(value);
    if (Array.isArray(value)) return value.some((item) => hasUndefined(item, seen));
    return Object.values(value).some((item) => hasUndefined(item, seen));
  };

  if (hasUndefined(payload, new WeakSet<object>())) {
    throw new Error(`Payload inválido ao salvar ${context}: campo undefined não é permitido.`);
  }
}

function cleanString(value: unknown, fallback = "", max = 2000): string {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, max);
}

function cleanNullableString(value: unknown, max = 128): string | null {
  if (typeof value !== "string") return null;
  const clean = value.trim().slice(0, max);
  return clean.length > 0 ? clean : null;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function sanitizeTileStyle(style: unknown): CampaignMapConfig["tileStyle"] {
  if (typeof style === "string" && VALID_TILE_STYLES.has(style as CampaignMapConfig["tileStyle"])) {
    return style as CampaignMapConfig["tileStyle"];
  }
  return "dark";
}

export function normalizeMapPinCategory(value: unknown): MapPinCategory {
  if (typeof value === "string" && VALID_CATEGORIES.has(value as MapPinCategory)) {
    const category = value as MapPinCategory;
    return LEGACY_CATEGORY_ALIASES[category] ?? category;
  }
  return "note";
}

export function normalizeMapVisibilityMode(value: unknown): MapPinVisibilityMode {
  return value === "hidden" || value === "always_visible" ? value : "fog_dependent";
}

export function normalizeMapLayer(value: unknown, fallback: MapLayerId = "general"): MapLayerId {
  if (typeof value === "string" && VALID_MAP_LAYERS.has(value as MapLayerId)) {
    return value as MapLayerId;
  }
  return fallback;
}

export function normalizeMapId(value: unknown): string {
  if (typeof value !== "string") return "main";
  const trimmed = value.trim().slice(0, 80);
  if (/^(main|player_map|sub_[a-zA-Z0-9_-]+)$/.test(trimmed) || refugeSheetId(trimmed)) return trimmed;
  return "main";
}

export function normalizeSubMapId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, 80);
  if (/^sub_[a-zA-Z0-9_-]+$/.test(trimmed)) return trimmed;
  return null;
}

export function normalizeRouteStyle(value: unknown): MapRouteStyle {
  return value === "dashed" ? "dashed" : "solid";
}

export function normalizeDisplayMode(value: unknown): MapDisplayMode {
  return value === "hover" ? "hover" : "always";
}

export function normalizeCertainty(value: unknown): MapCertainty {
  return value === "rumor" ? "rumor" : "confirmed";
}

export function normalizeResourceStatus(value: unknown): MapResourceStatus {
  if (value === "partial" || value === "depleted") return value;
  return "intact";
}

function sanitizeOptionalZoom(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return Math.max(0, Math.min(20, Math.round(value)));
}

function normalizeLabelSize(value: unknown): MapLabelSize {
  return value === "sm" || value === "lg" ? value : "md";
}

function normalizeLabelFont(value: unknown): MapLabelFont {
  return value === "serif" || value === "mono" ? value : "sans";
}

/**
 * Accepts both the canonical Firestore shape ({ lat, lng }) and the legacy
 * array shape ([lat, lng]) so old documents never break Leaflet rendering.
 */
export function normalizeMapPoint(value: unknown): CampaignMapPoint | null {
  if (Array.isArray(value) && value.length >= 2) {
    const lat = Number(value[0]);
    const lng = Number(value[1]);
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  }
  if (typeof value !== "object" || value === null) return null;
  const point = value as Record<string, unknown>;
  const lat = Number(point.lat);
  const lng = Number(point.lng);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

/** Always returns objects, never tuples — this is the persisted Firestore format. */
export function sanitizeMapPoints(points: unknown, maxPoints = 100): CampaignMapPoint[] {
  if (!Array.isArray(points)) return [];
  return points
    .map(normalizeMapPoint)
    .filter((point): point is CampaignMapPoint => point !== null)
    .slice(0, maxPoints)
    .map((point) => ({ lat: point.lat, lng: point.lng }));
}

function sanitizeBounds(bounds: CampaignMapBounds | null | undefined): CampaignMapBounds | null {
  if (!bounds) return null;
  const south = finiteNumber(bounds.south, NaN);
  const west = finiteNumber(bounds.west, NaN);
  const north = finiteNumber(bounds.north, NaN);
  const east = finiteNumber(bounds.east, NaN);
  if (!Number.isFinite(south) || !Number.isFinite(west) || !Number.isFinite(north) || !Number.isFinite(east)) {
    return null;
  }
  if (south >= north || west >= east) return null;
  return { south, west, north, east };
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function sanitizePixelsPerMeter(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return null;
  return Math.max(0.1, Math.min(5000, Math.round(value * 100) / 100));
}

function sanitizeHiddenLayers(value: unknown): MapLayerId[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<MapLayerId>();
  for (const item of value) {
    if (typeof item === "string" && VALID_MAP_LAYERS.has(item as MapLayerId)) {
      seen.add(item as MapLayerId);
    }
  }
  return Array.from(seen).slice(0, 5);
}

/**
 * Computes total polyline length in meters (geo Haversine or calibrated image pixels).
 */
export function computeRouteLengthMeters(
  points: CampaignMapPoint[],
  isImageMode: boolean,
  pixelsPerMeter?: number | null
): number {
  if (!Array.isArray(points) || points.length < 2) return 0;
  let total = 0;
  if (isImageMode) {
    const scale = sanitizePixelsPerMeter(pixelsPerMeter) ?? 10;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      total += Math.hypot(b.lat - a.lat, b.lng - a.lng) / scale;
    }
    return total;
  }
  const R = 6371000;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLng = ((b.lng - a.lng) * Math.PI) / 180;
    const lat1 = (a.lat * Math.PI) / 180;
    const lat2 = (b.lat * Math.PI) / 180;
    const sinLat = Math.sin(dLat / 2);
    const sinLng = Math.sin(dLng / 2);
    const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
    total += 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }
  return total;
}

interface MapPinCreateInput {
  mapId?: string;
  layer?: MapLayerId;
  subMapId?: string | null;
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
  visibilityMode?: MapPinVisibilityMode;
  certainty?: MapCertainty;
  resourceStatus?: MapResourceStatus;
  minZoom?: number | null;
  maxZoom?: number | null;
  displayMode?: MapDisplayMode;
  ambientAudioUrl?: string | null;
  ambientAudioLabel?: string | null;
  createdBy?: string | null;
  createdByName?: string;
  inGameDate?: string;
}

function sanitizeOptionalAudioUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, 1500);
  if (!trimmed || !isAllowedAudioUrl(trimmed)) return null;
  return trimmed;
}

export function buildMapPinCreateData(
  campaignId: string,
  input: MapPinCreateInput
): Record<string, unknown> {
  const visibilityMode =
    input.visibilityMode === "hidden" || input.visibilityMode === "always_visible"
      ? input.visibilityMode
      : input.visibilityMode === "fog_dependent"
        ? "fog_dependent"
        : input.isSecret || input.isVisible === false
          ? "hidden"
          : "fog_dependent";
  const isSecret = visibilityMode === "hidden";

  const data: Record<string, unknown> = {
    campaignId,
    mapId: normalizeMapId(input.mapId),
    layer: normalizeMapLayer(input.layer, "general"),
    subMapId: normalizeSubMapId(input.subMapId),
    label: cleanString(input.label, "Marcador", 120) || "Marcador",
    subtitle: cleanString(input.subtitle, "", 160),
    description: cleanString(input.description, "", 4000),
    lat: finiteNumber(input.lat, 0),
    lng: finiteNumber(input.lng, 0),
    category: normalizeMapPinCategory(input.category),
    color: cleanString(input.color, "#d4a359", 32) || "#d4a359",
    locationId: cleanNullableString(input.locationId),
    factionId: cleanNullableString(input.factionId),
    npcId: cleanNullableString(input.npcId),
    isVisible: !isSecret,
    isSecret,
    visibilityMode,
    certainty: normalizeCertainty(input.certainty),
    resourceStatus: normalizeResourceStatus(input.resourceStatus),
    minZoom: sanitizeOptionalZoom(input.minZoom),
    maxZoom: sanitizeOptionalZoom(input.maxZoom),
    displayMode: normalizeDisplayMode(input.displayMode),
    ambientAudioUrl: sanitizeOptionalAudioUrl(input.ambientAudioUrl),
    ambientAudioLabel: cleanNullableString(input.ambientAudioLabel, 80),
    createdBy: cleanNullableString(input.createdBy),
    createdByName: cleanString(input.createdByName, "", 80),
    inGameDate: cleanString(input.inGameDate, "", 80),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  assertNoUndefinedPayload(data, "pin do mapa");
  return data;
}

interface MapZoneCreateInput {
  mapId?: string;
  layer?: MapLayerId;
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
  certainty?: MapCertainty;
  minZoom?: number | null;
  maxZoom?: number | null;
  displayMode?: MapDisplayMode;
  ambientAudioUrl?: string | null;
  ambientAudioLabel?: string | null;
  createdBy?: string | null;
  createdByName?: string;
}

export function buildMapZoneCreateData(
  campaignId: string,
  input: MapZoneCreateInput
): Record<string, unknown> {
  const points = sanitizeMapPoints(input.points);
  const shape = input.shape === "polygon" && points.length >= 3 ? "polygon" : "circle";

  const data: Record<string, unknown> = {
    campaignId,
    mapId: normalizeMapId(input.mapId),
    layer: normalizeMapLayer(input.layer, "general"),
    name: cleanString(input.name, "Território", 120) || "Território",
    factionId: cleanNullableString(input.factionId),
    color: cleanString(input.color, "#9f1239", 32) || "#9f1239",
    lat: finiteNumber(input.lat, 0),
    lng: finiteNumber(input.lng, 0),
    radius: Math.max(10, Math.min(10000000, finiteNumber(input.radius, 500))),
    shape,
    // Canonical persisted format: [{ lat, lng }, ...] — never [lat, lng].
    points: shape === "polygon" ? points : [],
    notes: cleanString(input.notes, "", 2000),
    isVisible: input.isVisible !== false,
    certainty: normalizeCertainty(input.certainty),
    minZoom: sanitizeOptionalZoom(input.minZoom),
    maxZoom: sanitizeOptionalZoom(input.maxZoom),
    displayMode: normalizeDisplayMode(input.displayMode),
    ambientAudioUrl: sanitizeOptionalAudioUrl(input.ambientAudioUrl),
    ambientAudioLabel: cleanNullableString(input.ambientAudioLabel, 80),
    createdBy: cleanNullableString(input.createdBy),
    createdByName: cleanString(input.createdByName, "", 80),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  assertNoUndefinedPayload(data, "território");
  return data;
}

export function buildMapConfigData(config: Partial<CampaignMapConfig>): Record<string, unknown> {
  const merged = { ...DEFAULT_MAP_CONFIG, ...config };
  const data: Record<string, unknown> = {
    mode: merged.mode === "image" ? "image" : "geo",
    imageUrl: cleanNullableString(merged.imageUrl, 1500),
    imageWidth: clampInt(finiteNumber(merged.imageWidth, DEFAULT_MAP_CONFIG.imageWidth), 100, 20000),
    imageHeight: clampInt(finiteNumber(merged.imageHeight, DEFAULT_MAP_CONFIG.imageHeight), 100, 20000),
    centerLat: finiteNumber(merged.centerLat, DEFAULT_MAP_CONFIG.centerLat),
    centerLng: finiteNumber(merged.centerLng, DEFAULT_MAP_CONFIG.centerLng),
    zoom: clampInt(finiteNumber(merged.zoom, DEFAULT_MAP_CONFIG.zoom), 0, 20),
    tileStyle: sanitizeTileStyle(merged.tileStyle),
    labelsVisibility:
      merged.labelsVisibility === "off" || merged.labelsVisibility === "gm_only"
        ? merged.labelsVisibility
        : "all",
    showRoads: merged.showRoads !== false,
    bounds: sanitizeBounds(config.bounds !== undefined ? config.bounds : merged.bounds),
    pixelsPerMeter: sanitizePixelsPerMeter(merged.pixelsPerMeter),
    hexOverlay: normalizeHexOverlay(merged.hexOverlay, merged.mode),
    hiddenLayers: sanitizeHiddenLayers(merged.hiddenLayers),
    updatedAt: serverTimestamp(),
  };
  assertNoUndefinedPayload(data, "configuração do mapa");
  return data;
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
    radius: Math.max(20, Math.min(200000, finiteNumber(token.radius, 500))),
  };
}

export function buildMapFogData(fog: Partial<CampaignMapFog>): Record<string, unknown> {
  const normalized = normalizeMapFogData(fog);
  const data: Record<string, unknown> = {
    ...normalized,
    updatedAt: serverTimestamp(),
  };
  assertNoUndefinedPayload(data, "névoa de guerra");
  return data;
}

function normalizeMapFogData(fog: Partial<CampaignMapFog>): CampaignMapFog {
  const merged = { ...DEFAULT_MAP_FOG, ...fog };
  return {
    enabled: Boolean(merged.enabled),
    partyToken: sanitizePartyToken(merged.partyToken),
    strokes: sanitizeFogStrokes(merged.strokes),
    updatedAt: merged.updatedAt,
  };
}

export async function saveMapConfig(
  campaignId: string,
  config: Partial<CampaignMapConfig>,
  mapId = "main"
): Promise<void> {
  await publishMap(campaignId, mapId, config, undefined);
}

/** Changes only the overlay and keeps the public raster and fog intact. */
export async function saveMapHexOverlay(campaignId: string, mapId: string, overlay: MapHexOverlay) {
  const db = requireFirebaseDb();
  const id = normalizeMapId(mapId);
  const grid = normalizeHexOverlay(overlay, overlay.mode);
  if (id === "player_map" || !grid) {
    throw new Error("Grade inválida para este mapa.");
  }
  const source = doc(db, "campaigns", campaignId, "mapConfig", id);
  const shared = doc(db, "campaigns", campaignId, "playerMaps", id);
  await runTransaction(db, async tx => {
    const [master, players] = await Promise.all([tx.get(source), tx.get(shared)]);
    const current = master.data() ?? DEFAULT_MAP_CONFIG;
    const published = players.data();
    if (current.mode !== overlay.mode || (published && published.mode !== overlay.mode)) {
      throw new Error("O tipo de mapa mudou. Abra a configuração da grade novamente.");
    }
    if (grid.mode === "image" && (
      !sanitizePixelsPerMeter(current.pixelsPerMeter) || !published?.imageUrl ||
      current.pixelsPerMeter !== published.pixelsPerMeter ||
      current.imageWidth !== published.imageWidth || current.imageHeight !== published.imageHeight
    )) {
      throw new Error("Calibre e publique o mapa de imagem antes de configurar a grade.");
    }
    const patch = { hexOverlay: grid, updatedAt: serverTimestamp() };
    tx.set(source, master.exists() ? patch : { ...buildMapConfigData(DEFAULT_MAP_CONFIG), ...patch }, { merge: true });
    tx.set(shared, players.exists() ? patch : { ...buildMapConfigData(current), imageUrl: null, ...patch }, { merge: true });
  });
}

/**
 * Attaches (or clears) a found-map image on `playerMaps/player_map` so players
 * can draw over an in-game map fragment they discovered.
 */
export async function savePlayerMapAttachment(
  campaignId: string,
  imageUrl: string | null,
  imageWidth = 1600,
  imageHeight = 1000
): Promise<void> {
  const db = requireFirebaseDb();
  const payload = buildMapConfigData({
    mode: imageUrl ? "image" : "geo",
    imageUrl: imageUrl || null,
    imageWidth,
    imageHeight,
    centerLat: Math.round(imageHeight / 2),
    centerLng: Math.round(imageWidth / 2),
    zoom: 0,
  });
  await setDoc(doc(db, "campaigns", campaignId, "playerMaps", "player_map"), payload);
}

function normalizePinDocument(
  campaignId: string,
  id: string,
  data: DocumentData
): CampaignMapPin {
  const visibilityMode = normalizeMapVisibilityMode(data.visibilityMode);
  const isSecret =
    typeof data.isSecret === "boolean" ? data.isSecret : visibilityMode === "hidden";
  const isVisible =
    typeof data.isVisible === "boolean" ? data.isVisible : visibilityMode !== "hidden";

  return {
    id,
    campaignId: cleanString(data.campaignId, campaignId, 128) || campaignId,
    mapId: normalizeMapId(data.mapId),
    layer: normalizeMapLayer(data.layer, "general"),
    subMapId: normalizeSubMapId(data.subMapId),
    label: cleanString(data.label, "Marcador", 120) || "Marcador",
    subtitle: cleanString(data.subtitle, "", 160),
    description: cleanString(data.description, "", 4000),
    lat: finiteNumber(data.lat, 0),
    lng: finiteNumber(data.lng, 0),
    category: normalizeMapPinCategory(data.category),
    color: cleanString(data.color, "#d4a359", 32) || "#d4a359",
    locationId: cleanNullableString(data.locationId),
    factionId: cleanNullableString(data.factionId),
    npcId: cleanNullableString(data.npcId),
    isVisible,
    isSecret,
    visibilityMode,
    certainty: normalizeCertainty(data.certainty),
    resourceStatus: normalizeResourceStatus(data.resourceStatus),
    minZoom: sanitizeOptionalZoom(data.minZoom),
    maxZoom: sanitizeOptionalZoom(data.maxZoom),
    displayMode: normalizeDisplayMode(data.displayMode),
    ambientAudioUrl: sanitizeOptionalAudioUrl(data.ambientAudioUrl),
    ambientAudioLabel: cleanNullableString(data.ambientAudioLabel, 80),
    createdBy: cleanNullableString(data.createdBy),
    createdByName: cleanString(data.createdByName, "", 80),
    inGameDate: cleanString(data.inGameDate, "", 80),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

function normalizeZoneDocument(
  campaignId: string,
  id: string,
  data: DocumentData
): CampaignMapZone {
  const points = sanitizeMapPoints(data.points);
  return {
    id,
    campaignId: cleanString(data.campaignId, campaignId, 128) || campaignId,
    mapId: normalizeMapId(data.mapId),
    layer: normalizeMapLayer(data.layer, "general"),
    name: cleanString(data.name, "Território", 120) || "Território",
    factionId: cleanNullableString(data.factionId),
    color: cleanString(data.color, "#9f1239", 32) || "#9f1239",
    lat: finiteNumber(data.lat, 0),
    lng: finiteNumber(data.lng, 0),
    radius: Math.max(10, finiteNumber(data.radius, 500)),
    shape: data.shape === "polygon" && points.length >= 3 ? "polygon" : "circle",
    points,
    notes: cleanString(data.notes, "", 2000),
    isVisible: data.isVisible !== false,
    certainty: normalizeCertainty(data.certainty),
    minZoom: sanitizeOptionalZoom(data.minZoom),
    maxZoom: sanitizeOptionalZoom(data.maxZoom),
    displayMode: normalizeDisplayMode(data.displayMode),
    ambientAudioUrl: sanitizeOptionalAudioUrl(data.ambientAudioUrl),
    ambientAudioLabel: cleanNullableString(data.ambientAudioLabel, 80),
    createdBy: cleanNullableString(data.createdBy),
    createdByName: cleanString(data.createdByName, "", 80),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export async function createMapPin(campaignId: string, input: MapPinCreateInput): Promise<string> {
  const db = requireFirebaseDb();
  const data = buildMapPinCreateData(campaignId, input);
  const payload = refugeSheetId(normalizeMapId(input.mapId))
    ? {
        campaignId, mapId: data.mapId, label: data.label, color: data.color,
        lat: data.lat, lng: data.lng, isVisible: data.isVisible, isSecret: data.isSecret,
        createdBy: data.createdBy, createdByName: data.createdByName,
        createdAt: data.createdAt, updatedAt: data.updatedAt,
      }
    : data;
  const ref = await addDoc(collection(db, "campaigns", campaignId, "mapPins"), payload);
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
    const clean = cleanString(patch.label, "", 120);
    if (clean) sanitized.label = clean;
  }
  if (patch.subtitle !== undefined) sanitized.subtitle = cleanString(patch.subtitle, "", 160);
  if (patch.description !== undefined) sanitized.description = cleanString(patch.description, "", 4000);
  if (patch.lat !== undefined && Number.isFinite(patch.lat)) sanitized.lat = patch.lat;
  if (patch.lng !== undefined && Number.isFinite(patch.lng)) sanitized.lng = patch.lng;
  if (patch.category !== undefined) sanitized.category = normalizeMapPinCategory(patch.category);
  if (patch.color !== undefined) sanitized.color = cleanString(patch.color, "#d4a359", 32) || "#d4a359";
  if (patch.locationId !== undefined) sanitized.locationId = cleanNullableString(patch.locationId);
  if (patch.factionId !== undefined) sanitized.factionId = cleanNullableString(patch.factionId);
  if (patch.npcId !== undefined) sanitized.npcId = cleanNullableString(patch.npcId);
  if (patch.mapId !== undefined) sanitized.mapId = normalizeMapId(patch.mapId);
  if (patch.layer !== undefined) sanitized.layer = normalizeMapLayer(patch.layer, "general");
  if (patch.subMapId !== undefined) sanitized.subMapId = normalizeSubMapId(patch.subMapId);
  if (patch.minZoom !== undefined) sanitized.minZoom = sanitizeOptionalZoom(patch.minZoom);
  if (patch.maxZoom !== undefined) sanitized.maxZoom = sanitizeOptionalZoom(patch.maxZoom);
  if (patch.displayMode !== undefined) sanitized.displayMode = normalizeDisplayMode(patch.displayMode);
  if (patch.ambientAudioUrl !== undefined) {
    sanitized.ambientAudioUrl = sanitizeOptionalAudioUrl(patch.ambientAudioUrl);
  }
  if (patch.ambientAudioLabel !== undefined) {
    sanitized.ambientAudioLabel = cleanNullableString(patch.ambientAudioLabel, 80);
  }
  if (patch.inGameDate !== undefined) sanitized.inGameDate = cleanString(patch.inGameDate, "", 80);
  if (patch.certainty !== undefined) sanitized.certainty = normalizeCertainty(patch.certainty);
  if (patch.resourceStatus !== undefined) {
    sanitized.resourceStatus = normalizeResourceStatus(patch.resourceStatus);
  }
  if (patch.visibilityMode !== undefined) {
    sanitized.visibilityMode = normalizeMapVisibilityMode(patch.visibilityMode);
    const secret = sanitized.visibilityMode === "hidden";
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
  sanitized.updatedAt = serverTimestamp();

  assertNoUndefinedPayload(sanitized, "pin do mapa");
  await updateDoc(doc(db, "campaigns", campaignId, "mapPins", pinId), sanitized);
}

export async function deleteMapPin(campaignId: string, pinId: string): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "mapPins", pinId));
}

export function subscribeMapConfig(
  campaignId: string,
  onData: (config: CampaignMapConfig) => void,
  onError?: (err: Error) => void,
  mapId = "main",
  storyteller = false
): Unsubscribe {
  const safeMapId = normalizeMapId(mapId);
  const fallbackConfig: CampaignMapConfig =
    safeMapId === "main"
      ? DEFAULT_MAP_CONFIG
      : {
          ...DEFAULT_MAP_CONFIG,
          mode: "image",
          imageUrl: null,
          centerLat: 500,
          centerLng: 800,
          zoom: 0,
        };

  const db = getFirebaseDb();
  if (!db) {
    onData(fallbackConfig);
    return () => {};
  }

  return subscribeCached<CampaignMapConfig>(
    `mapConfig:${campaignId}:${safeMapId}:${storyteller}`,
    (emitData, emitError) =>
      onSnapshot(
        doc(db, "campaigns", campaignId, storyteller ? "mapConfig" : "playerMaps", safeMapId),
        (snap) => {
          if (!snap.exists()) {
            emitData(fallbackConfig);
            return;
          }
          const data = snap.data();
          emitData({
            mode: data.mode === "image" ? "image" : "geo",
            imageUrl: cleanNullableString(data.imageUrl, storyteller ? 1500 : 800000),
            imageWidth: clampInt(finiteNumber(data.imageWidth, DEFAULT_MAP_CONFIG.imageWidth), 100, 20000),
            imageHeight: clampInt(finiteNumber(data.imageHeight, DEFAULT_MAP_CONFIG.imageHeight), 100, 20000),
            centerLat: finiteNumber(data.centerLat, fallbackConfig.centerLat),
            centerLng: finiteNumber(data.centerLng, fallbackConfig.centerLng),
            zoom: clampInt(finiteNumber(data.zoom, fallbackConfig.zoom), 0, 20),
            tileStyle: sanitizeTileStyle(data.tileStyle),
            labelsVisibility:
              data.labelsVisibility === "off" || data.labelsVisibility === "gm_only"
                ? data.labelsVisibility
                : "all",
            showRoads: data.showRoads !== false,
            bounds: sanitizeBounds(data.bounds as CampaignMapBounds | null | undefined),
            pixelsPerMeter: sanitizePixelsPerMeter(data.pixelsPerMeter),
            hexOverlay: normalizeHexOverlay(data.hexOverlay, data.mode === "image" ? "image" : "geo"),
            hiddenLayers: sanitizeHiddenLayers(data.hiddenLayers),
            updatedAt: data.updatedAt,
          });
        },
        (err) => emitError(err)
      ),
    onData,
    onError
  );
}

export function subscribeMapPins(
  campaignId: string,
  isStoryteller: boolean,
  onData: (pins: CampaignMapPin[]) => void,
  onError?: (err: Error) => void,
  onlyMapId?: string
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  const scopedMapId = onlyMapId ? normalizeMapId(onlyMapId) : null;
  return subscribeCached<CampaignMapPin[]>(
    `mapPins:${campaignId}:${isStoryteller ? "gm" : "player"}:${scopedMapId ?? "all"}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "mapPins");
      const q = scopedMapId
        ? query(
            col,
            where("mapId", "==", scopedMapId),
            ...(!isStoryteller && refugeSheetId(scopedMapId)
              ? [where("isVisible", "==", true), where("isSecret", "==", false)]
              : [])
          )
        : isStoryteller
          ? query(col)
          : query(col, where("isVisible", "==", true));

      return onSnapshot(
        q,
        (snap) => {
          const items = snap.docs
            .map((d) => normalizePinDocument(campaignId, d.id, d.data()))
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

export async function createMapZone(campaignId: string, input: MapZoneCreateInput): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(
    collection(db, "campaigns", campaignId, "mapTerritories"),
    buildMapZoneCreateData(campaignId, input)
  );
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
    const clean = cleanString(patch.name, "", 120);
    if (clean) sanitized.name = clean;
  }
  if (patch.factionId !== undefined) sanitized.factionId = cleanNullableString(patch.factionId);
  if (patch.color !== undefined) sanitized.color = cleanString(patch.color, "#9f1239", 32) || "#9f1239";
  if (patch.lat !== undefined && Number.isFinite(patch.lat)) sanitized.lat = patch.lat;
  if (patch.lng !== undefined && Number.isFinite(patch.lng)) sanitized.lng = patch.lng;
  if (patch.radius !== undefined && Number.isFinite(patch.radius)) {
    sanitized.radius = Math.max(10, Math.min(10000000, patch.radius));
  }
  if (patch.points !== undefined) sanitized.points = sanitizeMapPoints(patch.points);
  if (patch.shape !== undefined) sanitized.shape = patch.shape === "polygon" ? "polygon" : "circle";
  if (patch.mapId !== undefined) sanitized.mapId = normalizeMapId(patch.mapId);
  if (patch.layer !== undefined) sanitized.layer = normalizeMapLayer(patch.layer, "general");
  if (patch.notes !== undefined) sanitized.notes = cleanString(patch.notes, "", 2000);
  if (patch.isVisible !== undefined) sanitized.isVisible = Boolean(patch.isVisible);
  if (patch.minZoom !== undefined) sanitized.minZoom = sanitizeOptionalZoom(patch.minZoom);
  if (patch.maxZoom !== undefined) sanitized.maxZoom = sanitizeOptionalZoom(patch.maxZoom);
  if (patch.displayMode !== undefined) sanitized.displayMode = normalizeDisplayMode(patch.displayMode);
  if (patch.ambientAudioUrl !== undefined) {
    sanitized.ambientAudioUrl = sanitizeOptionalAudioUrl(patch.ambientAudioUrl);
  }
  if (patch.ambientAudioLabel !== undefined) {
    sanitized.ambientAudioLabel = cleanNullableString(patch.ambientAudioLabel, 80);
  }
  if (patch.certainty !== undefined) sanitized.certainty = normalizeCertainty(patch.certainty);
  sanitized.updatedAt = serverTimestamp();

  assertNoUndefinedPayload(sanitized, "território");
  await updateDoc(doc(db, "campaigns", campaignId, "mapTerritories", zoneId), sanitized);
}

export async function deleteMapZone(campaignId: string, zoneId: string): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "mapTerritories", zoneId));
}

export function subscribeMapZones(
  campaignId: string,
  isStoryteller: boolean,
  onData: (zones: CampaignMapZone[]) => void,
  onError?: (err: Error) => void,
  onlyMapId?: string
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  const scopedMapId = onlyMapId ? normalizeMapId(onlyMapId) : null;
  return subscribeCached<CampaignMapZone[]>(
    `mapTerritories:${campaignId}:${isStoryteller ? "gm" : "player"}:${scopedMapId ?? "all"}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "mapTerritories");
      const q = scopedMapId
        ? query(col, where("mapId", "==", scopedMapId))
        : isStoryteller
          ? query(col)
          : query(col, where("isVisible", "==", true));

      return onSnapshot(
        q,
        (snap) => {
          const items = snap.docs
            .map((d) => normalizeZoneDocument(campaignId, d.id, d.data()))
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

export async function saveMapFog(
  campaignId: string,
  fog: Partial<CampaignMapFog>,
  mapId = "main"
): Promise<void> {
  const normalized = normalizeMapId(mapId);
  if (normalized === "player_map") {
    const db = requireFirebaseDb();
    const safeFog = normalizeMapFogData({
      enabled: false,
      strokes: [],
      partyToken: fog.partyToken ?? null,
    });
    await setDoc(doc(db, "campaigns", campaignId, "mapFog", "player_map"), buildMapFogData(safeFog));
    return;
  }
  await publishMap(campaignId, mapId, undefined, fog);
}

async function publishMap(campaignId: string, mapId: string, config?: Partial<CampaignMapConfig>, fog?: Partial<CampaignMapFog>) {
  const db = requireFirebaseDb();
  const map = normalizeMapId(mapId);
  const campaign = doc(db, "campaigns", campaignId);
  const source = doc(campaign, "mapConfig", map);
  const mask = doc(campaign, "mapFog", map);
  const shared = doc(campaign, "playerMaps", map);
  await runTransaction(db, async tx => {
    const [current, currentFog] = await Promise.all([tx.get(source), tx.get(mask)]);
    const previous = current.data() as CampaignMapConfig | undefined;
    const next = buildMapConfigData(config ?? previous ?? DEFAULT_MAP_CONFIG);
    if (config && previous && next.mode === previous.mode &&
        next.imageUrl === previous.imageUrl && next.imageWidth === previous.imageWidth &&
        next.imageHeight === previous.imageHeight) {
      next.hexOverlay = normalizeHexOverlay(previous.hexOverlay, previous.mode);
      if (config.pixelsPerMeter === undefined) {
        next.pixelsPerMeter = sanitizePixelsPerMeter(previous.pixelsPerMeter);
      }
    } else if (config && previous) {
      next.hexOverlay = null;
    }
    const nextFog = normalizeMapFogData(fog ?? currentFog.data() ?? DEFAULT_MAP_FOG);
    const raster = next.mode === "image" && typeof next.imageUrl === "string"
      ? await renderPlayerMap(next.imageUrl, Number(next.imageWidth), Number(next.imageHeight), nextFog) : null;
    if (config) tx.set(source, next);
    if (fog) tx.set(mask, buildMapFogData(nextFog));
    tx.set(shared, { ...next, imageUrl: raster });
  });
}

export function subscribeMapFog(
  campaignId: string,
  onData: (fog: CampaignMapFog) => void,
  onError?: (err: Error) => void,
  mapId = "main"
): Unsubscribe {
  const safeMapId = normalizeMapId(mapId);
  const db = getFirebaseDb();
  if (!db) {
    onData(DEFAULT_MAP_FOG);
    return () => {};
  }

  return subscribeCached<CampaignMapFog>(
    `mapFog:${campaignId}:${safeMapId}`,
    (emitData, emitError) =>
      onSnapshot(
        doc(db, "campaigns", campaignId, "mapFog", safeMapId),
        (snap) => {
          if (!snap.exists()) {
            emitData(DEFAULT_MAP_FOG);
            return;
          }
          const data = snap.data() as Partial<CampaignMapFog>;
          // Keep the same sanitized shape used when persisting the document,
          // but preserve the real stored timestamp (no server sentinel here).
          emitData(normalizeMapFogData(data));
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

interface MapRouteCreateInput {
  mapId?: string;
  layer?: MapLayerId;
  name: string;
  points: CampaignMapPoint[];
  color?: string;
  style?: MapRouteStyle;
  weight?: number;
  directional?: boolean;
  notes?: string;
  isVisible?: boolean;
  certainty?: MapCertainty;
  minZoom?: number | null;
  maxZoom?: number | null;
  displayMode?: MapDisplayMode;
  travelMode?: MapTravelMode | null;
  terrainFactor?: number | null;
  createdBy?: string | null;
  createdByName?: string;
}

export function buildMapRouteCreateData(
  campaignId: string,
  input: MapRouteCreateInput
): Record<string, unknown> {
  const points = sanitizeMapPoints(input.points, 200);
  if (points.length < 2) {
    throw new Error("Uma rota precisa de pelo menos 2 pontos.");
  }

  const data: Record<string, unknown> = {
    campaignId,
    mapId: normalizeMapId(input.mapId),
    layer: normalizeMapLayer(input.layer, "general"),
    name: cleanString(input.name, "Rota", 120) || "Rota",
    points,
    color: cleanString(input.color, "#f59e0b", 32) || "#f59e0b",
    style: normalizeRouteStyle(input.style),
    weight: Math.max(1, Math.min(12, finiteNumber(input.weight, 3))),
    directional: Boolean(input.directional),
    notes: cleanString(input.notes, "", 2000),
    isVisible: input.isVisible !== false,
    certainty: normalizeCertainty(input.certainty),
    minZoom: sanitizeOptionalZoom(input.minZoom),
    maxZoom: sanitizeOptionalZoom(input.maxZoom),
    displayMode: normalizeDisplayMode(input.displayMode),
    travelMode: input.travelMode ? normalizeTravelMode(input.travelMode) : null,
    terrainFactor:
      input.terrainFactor === undefined || input.terrainFactor === null
        ? null
        : clampTerrainFactor(input.terrainFactor),
    createdBy: cleanNullableString(input.createdBy),
    createdByName: cleanString(input.createdByName, "", 80),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  assertNoUndefinedPayload(data, "rota do mapa");
  return data;
}

function normalizeRouteDocument(
  campaignId: string,
  id: string,
  data: DocumentData
): CampaignMapRoute {
  return {
    id,
    campaignId: cleanString(data.campaignId, campaignId, 128) || campaignId,
    mapId: normalizeMapId(data.mapId),
    layer: normalizeMapLayer(data.layer, "general"),
    name: cleanString(data.name, "Rota", 120) || "Rota",
    points: sanitizeMapPoints(data.points, 200),
    color: cleanString(data.color, "#f59e0b", 32) || "#f59e0b",
    style: normalizeRouteStyle(data.style),
    weight: Math.max(1, Math.min(12, finiteNumber(data.weight, 3))),
    directional: Boolean(data.directional),
    notes: cleanString(data.notes, "", 2000),
    isVisible: data.isVisible !== false,
    certainty: normalizeCertainty(data.certainty),
    minZoom: sanitizeOptionalZoom(data.minZoom),
    maxZoom: sanitizeOptionalZoom(data.maxZoom),
    displayMode: normalizeDisplayMode(data.displayMode),
    travelMode: data.travelMode ? normalizeTravelMode(data.travelMode) : null,
    terrainFactor:
      typeof data.terrainFactor === "number" ? clampTerrainFactor(data.terrainFactor) : null,
    createdBy: cleanNullableString(data.createdBy),
    createdByName: cleanString(data.createdByName, "", 80),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export async function createMapRoute(
  campaignId: string,
  input: MapRouteCreateInput
): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(
    collection(db, "campaigns", campaignId, "mapRoutes"),
    buildMapRouteCreateData(campaignId, input)
  );
  return ref.id;
}

export async function updateMapRoute(
  campaignId: string,
  routeId: string,
  patch: Partial<Omit<CampaignMapRoute, "id" | "campaignId" | "createdAt">>
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized: Record<string, unknown> = {};
  if (patch.name !== undefined) {
    const clean = cleanString(patch.name, "", 120);
    if (clean) sanitized.name = clean;
  }
  if (patch.mapId !== undefined) sanitized.mapId = normalizeMapId(patch.mapId);
  if (patch.layer !== undefined) sanitized.layer = normalizeMapLayer(patch.layer, "general");
  if (patch.points !== undefined) {
    const pts = sanitizeMapPoints(patch.points, 200);
    if (pts.length >= 2) sanitized.points = pts;
  }
  if (patch.color !== undefined) sanitized.color = cleanString(patch.color, "#f59e0b", 32) || "#f59e0b";
  if (patch.style !== undefined) sanitized.style = normalizeRouteStyle(patch.style);
  if (patch.weight !== undefined && Number.isFinite(patch.weight)) {
    sanitized.weight = Math.max(1, Math.min(12, patch.weight));
  }
  if (patch.directional !== undefined) sanitized.directional = Boolean(patch.directional);
  if (patch.notes !== undefined) sanitized.notes = cleanString(patch.notes, "", 2000);
  if (patch.isVisible !== undefined) sanitized.isVisible = Boolean(patch.isVisible);
  if (patch.minZoom !== undefined) sanitized.minZoom = sanitizeOptionalZoom(patch.minZoom);
  if (patch.maxZoom !== undefined) sanitized.maxZoom = sanitizeOptionalZoom(patch.maxZoom);
  if (patch.displayMode !== undefined) sanitized.displayMode = normalizeDisplayMode(patch.displayMode);
  if (patch.travelMode !== undefined) {
    sanitized.travelMode = patch.travelMode ? normalizeTravelMode(patch.travelMode) : null;
  }
  if (patch.terrainFactor !== undefined) {
    sanitized.terrainFactor =
      patch.terrainFactor === null ? null : clampTerrainFactor(patch.terrainFactor);
  }
  if (patch.certainty !== undefined) sanitized.certainty = normalizeCertainty(patch.certainty);
  sanitized.updatedAt = serverTimestamp();

  assertNoUndefinedPayload(sanitized, "rota do mapa");
  await updateDoc(doc(db, "campaigns", campaignId, "mapRoutes", routeId), sanitized);
}

export async function deleteMapRoute(campaignId: string, routeId: string): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "mapRoutes", routeId));
}

export function subscribeMapRoutes(
  campaignId: string,
  isStoryteller: boolean,
  onData: (routes: CampaignMapRoute[]) => void,
  onError?: (err: Error) => void,
  onlyMapId?: string
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  const scopedMapId = onlyMapId ? normalizeMapId(onlyMapId) : null;
  return subscribeCached<CampaignMapRoute[]>(
    `mapRoutes:${campaignId}:${isStoryteller ? "gm" : "player"}:${scopedMapId ?? "all"}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, "mapRoutes");
      const q = scopedMapId
        ? query(
            col,
            where("mapId", "==", scopedMapId),
            ...(!isStoryteller && refugeSheetId(scopedMapId)
              ? [where("isVisible", "==", true)]
              : [])
          )
        : isStoryteller
          ? query(col)
          : query(col, where("isVisible", "==", true));

      return onSnapshot(
        q,
        (snap) => {
          const items = snap.docs
            .map((d) => normalizeRouteDocument(campaignId, d.id, d.data()))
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

interface MapLabelCreateInput {
  mapId?: string;
  layer?: MapLayerId;
  text: string;
  lat: number;
  lng: number;
  size?: MapLabelSize;
  font?: MapLabelFont;
  color?: string;
  outline?: boolean;
  minZoom?: number | null;
  maxZoom?: number | null;
  isVisible?: boolean;
  createdBy?: string | null;
  createdByName?: string;
}

export function buildMapLabelCreateData(
  campaignId: string,
  input: MapLabelCreateInput
): Record<string, unknown> {
  const data: Record<string, unknown> = {
    campaignId,
    mapId: normalizeMapId(input.mapId),
    layer: normalizeMapLayer(input.layer, "general"),
    text: cleanString(input.text, "Rótulo", 120) || "Rótulo",
    lat: finiteNumber(input.lat, 0),
    lng: finiteNumber(input.lng, 0),
    size: normalizeLabelSize(input.size),
    font: normalizeLabelFont(input.font),
    color: cleanString(input.color, "#eee9e2", 32) || "#eee9e2",
    outline: input.outline !== false,
    minZoom: sanitizeOptionalZoom(input.minZoom),
    maxZoom: sanitizeOptionalZoom(input.maxZoom),
    isVisible: input.isVisible !== false,
    createdBy: cleanNullableString(input.createdBy),
    createdByName: cleanString(input.createdByName, "", 80),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  assertNoUndefinedPayload(data, "rótulo do mapa");
  return data;
}

function normalizeLabelDocument(
  campaignId: string,
  id: string,
  data: DocumentData
): CampaignMapLabel {
  return {
    id,
    campaignId: cleanString(data.campaignId, campaignId, 128) || campaignId,
    mapId: normalizeMapId(data.mapId),
    layer: normalizeMapLayer(data.layer, "general"),
    text: cleanString(data.text, "Rótulo", 120) || "Rótulo",
    lat: finiteNumber(data.lat, 0),
    lng: finiteNumber(data.lng, 0),
    size: normalizeLabelSize(data.size),
    font: normalizeLabelFont(data.font),
    color: cleanString(data.color, "#eee9e2", 32) || "#eee9e2",
    outline: data.outline !== false,
    minZoom: sanitizeOptionalZoom(data.minZoom),
    maxZoom: sanitizeOptionalZoom(data.maxZoom),
    isVisible: data.isVisible !== false,
    createdBy: cleanNullableString(data.createdBy),
    createdByName: cleanString(data.createdByName, "", 80),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

// The draft shares the notebook's coordinate system, but uses private collections.
type MapDraftScope = "master";

function drawingCollection(kind: "mapLabels" | "mapSketches" | "mapHexes", scope?: MapDraftScope) {
  const privateCollections = {
    mapLabels: "masterMapLabels",
    mapSketches: "masterMapSketches",
    mapHexes: "masterMapHexes",
  };
  return scope === "master" ? privateCollections[kind] : kind;
}

export async function createMapLabel(
  campaignId: string,
  input: MapLabelCreateInput,
  scope?: MapDraftScope
): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(
    collection(db, "campaigns", campaignId, drawingCollection("mapLabels", scope)),
    buildMapLabelCreateData(campaignId, input)
  );
  return ref.id;
}

export async function updateMapLabel(
  campaignId: string,
  labelId: string,
  patch: Partial<Omit<CampaignMapLabel, "id" | "campaignId" | "createdAt">>,
  scope?: MapDraftScope
): Promise<void> {
  const db = requireFirebaseDb();
  const sanitized: Record<string, unknown> = {};
  if (patch.text !== undefined) {
    const clean = cleanString(patch.text, "", 120);
    if (clean) sanitized.text = clean;
  }
  if (patch.mapId !== undefined) sanitized.mapId = normalizeMapId(patch.mapId);
  if (patch.layer !== undefined) sanitized.layer = normalizeMapLayer(patch.layer, "general");
  if (patch.lat !== undefined && Number.isFinite(patch.lat)) sanitized.lat = patch.lat;
  if (patch.lng !== undefined && Number.isFinite(patch.lng)) sanitized.lng = patch.lng;
  if (patch.size !== undefined) sanitized.size = normalizeLabelSize(patch.size);
  if (patch.font !== undefined) sanitized.font = normalizeLabelFont(patch.font);
  if (patch.color !== undefined) sanitized.color = cleanString(patch.color, "#eee9e2", 32) || "#eee9e2";
  if (patch.outline !== undefined) sanitized.outline = Boolean(patch.outline);
  if (patch.minZoom !== undefined) sanitized.minZoom = sanitizeOptionalZoom(patch.minZoom);
  if (patch.maxZoom !== undefined) sanitized.maxZoom = sanitizeOptionalZoom(patch.maxZoom);
  if (patch.isVisible !== undefined) sanitized.isVisible = Boolean(patch.isVisible);
  sanitized.updatedAt = serverTimestamp();

  assertNoUndefinedPayload(sanitized, "rótulo do mapa");
  await updateDoc(doc(db, "campaigns", campaignId, drawingCollection("mapLabels", scope), labelId), sanitized);
}

export async function deleteMapLabel(campaignId: string, labelId: string, scope?: MapDraftScope): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, drawingCollection("mapLabels", scope), labelId));
}

export function subscribeMapLabels(
  campaignId: string,
  isStoryteller: boolean,
  onData: (labels: CampaignMapLabel[]) => void,
  onError?: (err: Error) => void,
  onlyMapId?: string,
  scope?: MapDraftScope
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  const scopedMapId = onlyMapId ? normalizeMapId(onlyMapId) : null;
  return subscribeCached<CampaignMapLabel[]>(
    `${drawingCollection("mapLabels", scope)}:${campaignId}:${isStoryteller ? "gm" : "player"}:${scopedMapId ?? "all"}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, drawingCollection("mapLabels", scope));
      const q = scopedMapId
        ? query(
            col,
            where("mapId", "==", scopedMapId),
            ...(!isStoryteller && refugeSheetId(scopedMapId)
              ? [where("isVisible", "==", true)]
              : [])
          )
        : isStoryteller
          ? query(col)
          : query(col, where("isVisible", "==", true));

      return onSnapshot(
        q,
        (snap) => {
          const items = snap.docs
            .map((d) => normalizeLabelDocument(campaignId, d.id, d.data()))
            .sort((a, b) => a.text.localeCompare(b.text, "pt-BR"));
          emitData(items);
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}

interface MapSketchCreateInput {
  mapId?: string;
  points: CampaignMapPoint[];
  color?: string;
  weight?: number;
  style?: MapRouteStyle;
  createdBy?: string | null;
  createdByName?: string;
}

export function buildMapSketchCreateData(
  campaignId: string,
  input: MapSketchCreateInput
): Record<string, unknown> {
  const points = sanitizeMapPoints(input.points, 300);
  if (points.length < 2) {
    throw new Error("Um traço livre precisa de pelo menos 2 pontos.");
  }

  const data: Record<string, unknown> = {
    campaignId,
    mapId: normalizeMapId(input.mapId || "player_map"),
    points,
    color: cleanString(input.color, "#d4a359", 32) || "#d4a359",
    weight: Math.max(1, Math.min(20, finiteNumber(input.weight, 3))),
    style: normalizeRouteStyle(input.style),
    createdBy: cleanNullableString(input.createdBy),
    createdByName: cleanString(input.createdByName, "", 80),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  assertNoUndefinedPayload(data, "traço do mapa");
  return data;
}

function normalizeSketchDocument(
  campaignId: string,
  id: string,
  data: DocumentData
): CampaignMapSketch {
  return {
    id,
    campaignId: cleanString(data.campaignId, campaignId, 128) || campaignId,
    mapId: normalizeMapId(data.mapId || "player_map"),
    points: sanitizeMapPoints(data.points, 300),
    color: cleanString(data.color, "#d4a359", 32) || "#d4a359",
    weight: Math.max(1, Math.min(20, finiteNumber(data.weight, 3))),
    style: normalizeRouteStyle(data.style),
    createdBy: cleanNullableString(data.createdBy),
    createdByName: cleanString(data.createdByName, "", 80),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export async function createMapSketch(
  campaignId: string,
  input: MapSketchCreateInput,
  scope?: MapDraftScope
): Promise<string> {
  const db = requireFirebaseDb();
  const ref = await addDoc(
    collection(db, "campaigns", campaignId, drawingCollection("mapSketches", scope)),
    buildMapSketchCreateData(campaignId, input)
  );
  return ref.id;
}

export async function deleteMapSketch(campaignId: string, sketchId: string, scope?: MapDraftScope): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, drawingCollection("mapSketches", scope), sketchId));
}

export function subscribeMapSketches(
  campaignId: string,
  onData: (sketches: CampaignMapSketch[]) => void,
  onError?: (err: Error) => void,
  mapId = "player_map",
  scope?: MapDraftScope
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<CampaignMapSketch[]>(
    `${drawingCollection("mapSketches", scope)}:${campaignId}:${mapId}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, drawingCollection("mapSketches", scope));
      return onSnapshot(
        query(col, where("mapId", "==", mapId)),
        (snap) => {
          const items = snap.docs
            .map((d) => normalizeSketchDocument(campaignId, d.id, d.data()))
            .filter((s) => s.points.length >= 2)
            .sort((a, b) =>
              (a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : Infinity) -
              (b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : Infinity)
            );
          emitData(items);
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}

const VALID_HEX_BIOMES = new Set<MapHexBiome>([
  "refuge",
  "forest",
  "ruins",
  "water",
  "road",
  "plains",
  "swamp",
  "hills",
  "desert",
  "coast",
  "cave",
  "tundra",
  "assimilated",
]);

const VALID_HEX_DANGERS = new Set<MapHexDanger>([
  "safe",
  "caution",
  "dangerous",
  "deadly",
]);

const VALID_HEX_RESOURCE_KEYS: MapHexResourceKey[] = [
  "water",
  "plants",
  "animals",
  "wood",
  "minerals",
  "biomass",
];

export function normalizeMapHexBiome(value: unknown): MapHexBiome {
  if (typeof value === "string" && VALID_HEX_BIOMES.has(value as MapHexBiome)) {
    return value as MapHexBiome;
  }
  return "plains";
}

export function normalizeMapHexDanger(value: unknown): MapHexDanger {
  if (typeof value === "string" && VALID_HEX_DANGERS.has(value as MapHexDanger)) {
    return value as MapHexDanger;
  }
  return "caution";
}

export function normalizeMapHexResources(value: unknown): MapHexResources {
  if (!value || typeof value !== "object") return {};
  const raw = value as Record<string, unknown>;
  const out: MapHexResources = {};
  for (const key of VALID_HEX_RESOURCE_KEYS) {
    const status = raw[key];
    if (status === "available" || status === "scarce" || status === "depleted") {
      out[key] = status as MapHexResourceStatus;
    }
  }
  return out;
}

export interface MapHexUpsertInput {
  q: number;
  r: number;
  name?: string;
  biome?: MapHexBiome;
  danger?: MapHexDanger;
  certainty?: MapCertainty;
  looted?: boolean;
  resources?: MapHexResources;
  notes?: string;
  createdBy?: string | null;
  createdByName?: string;
}

export function buildMapHexCreateData(
  campaignId: string,
  input: MapHexUpsertInput
): Record<string, unknown> {
  const q = clampInt(finiteNumber(input.q, 0), -50, 50);
  const r = clampInt(finiteNumber(input.r, 0), -50, 50);
  const data: Record<string, unknown> = {
    campaignId,
    mapId: "player_map",
    q: q === 0 ? 0 : q,
    r: r === 0 ? 0 : r,
    name: cleanString(input.name, "", 120),
    biome: normalizeMapHexBiome(input.biome),
    danger: normalizeMapHexDanger(input.danger),
    certainty: normalizeCertainty(input.certainty),
    looted: Boolean(input.looted),
    resources: normalizeMapHexResources(input.resources),
    notes: cleanString(input.notes, "", 2000),
    createdBy: cleanNullableString(input.createdBy),
    createdByName: cleanString(input.createdByName, "", 80),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  assertNoUndefinedPayload(data, "hexágono do mapa");
  return data;
}

export function buildMapHexUpdateData(
  patch: Partial<
    Pick<CampaignMapHex, "name" | "biome" | "danger" | "certainty" | "looted" | "resources" | "notes">
  >
): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  if (patch.name !== undefined) sanitized.name = cleanString(patch.name, "", 120);
  if (patch.biome !== undefined) sanitized.biome = normalizeMapHexBiome(patch.biome);
  if (patch.danger !== undefined) sanitized.danger = normalizeMapHexDanger(patch.danger);
  if (patch.certainty !== undefined) sanitized.certainty = normalizeCertainty(patch.certainty);
  if (patch.looted !== undefined) sanitized.looted = Boolean(patch.looted);
  if (patch.resources !== undefined) sanitized.resources = normalizeMapHexResources(patch.resources);
  if (patch.notes !== undefined) sanitized.notes = cleanString(patch.notes, "", 2000);
  sanitized.updatedAt = serverTimestamp();
  assertNoUndefinedPayload(sanitized, "hexágono do mapa");
  return sanitized;
}

export function normalizeMapHexDocument(
  campaignId: string,
  id: string,
  data: DocumentData
): CampaignMapHex {
  const q = clampInt(finiteNumber(data.q, 0), -50, 50);
  const r = clampInt(finiteNumber(data.r, 0), -50, 50);
  return {
    id,
    campaignId: cleanString(data.campaignId, campaignId, 128) || campaignId,
    mapId: "player_map",
    q: q === 0 ? 0 : q,
    r: r === 0 ? 0 : r,
    name: cleanString(data.name, "", 120),
    biome: normalizeMapHexBiome(data.biome),
    danger: normalizeMapHexDanger(data.danger),
    certainty: normalizeCertainty(data.certainty),
    looted: Boolean(data.looted),
    resources: normalizeMapHexResources(data.resources),
    notes: cleanString(data.notes, "", 2000),
    createdBy: cleanNullableString(data.createdBy),
    createdByName: cleanString(data.createdByName, "", 80),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export async function upsertMapHex(
  campaignId: string,
  input: MapHexUpsertInput,
  exists: boolean,
  scope?: MapDraftScope
): Promise<string> {
  const db = requireFirebaseDb();
  const q = clampInt(finiteNumber(input.q, 0), -50, 50);
  const r = clampInt(finiteNumber(input.r, 0), -50, 50);
  const hexId = `${q === 0 ? 0 : q}_${r === 0 ? 0 : r}`;
  const ref = doc(db, "campaigns", campaignId, drawingCollection("mapHexes", scope), hexId);

  if (exists && scope !== "master") {
    await updateDoc(ref, buildMapHexUpdateData(input));
  } else {
    // A frontier can be registered by another explorer before the local snapshot arrives.
    await runTransaction(db, async (tx) => {
      const current = await tx.get(ref);
      if (current.exists()) {
        tx.update(ref, buildMapHexUpdateData(input));
      } else {
        tx.set(ref, buildMapHexCreateData(campaignId, input));
      }
    });
  }
  return hexId;
}

export async function deleteMapHex(campaignId: string, hexId: string, scope?: MapDraftScope): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, drawingCollection("mapHexes", scope), hexId));
}

export function subscribeMapHexes(
  campaignId: string,
  onData: (hexes: CampaignMapHex[]) => void,
  onError?: (err: Error) => void,
  scope?: MapDraftScope
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }

  return subscribeCached<CampaignMapHex[]>(
    `${drawingCollection("mapHexes", scope)}:${campaignId}`,
    (emitData, emitError) => {
      const col = collection(db, "campaigns", campaignId, drawingCollection("mapHexes", scope));
      return onSnapshot(
        query(col, where("mapId", "==", "player_map")),
        (snap) => {
          emitData(snap.docs.map((d) => normalizeMapHexDocument(campaignId, d.id, d.data())));
        },
        (err) => emitError(err)
      );
    },
    onData,
    onError
  );
}

export async function saveMapHexBiome(
  campaignId: string,
  terrain: Pick<CampaignMapHex, "q" | "r" | "biome">,
  scope?: MapDraftScope
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, drawingCollection("mapHexes", scope), `${terrain.q}_${terrain.r}`);

  await runTransaction(db, async (tx) => {
    const current = await tx.get(ref);
    if (current.exists()) {
      tx.update(ref, buildMapHexUpdateData({ biome: terrain.biome }));
    } else {
      tx.set(ref, buildMapHexCreateData(campaignId, { q: terrain.q, r: terrain.r, biome: terrain.biome }));
    }
  });
}

export async function publishMasterMapDrawing(
  campaignId: string,
  drawing: CampaignMapSketch | CampaignMapLabel
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = doc(
    db, "campaigns", campaignId,
    "points" in drawing ? "mapSketches" : "mapLabels",
    `master_${drawing.id}`
  );

  await runTransaction(db, async (tx) => {
    const current = await tx.get(ref);
    if (current.exists() && "points" in drawing) return;
    const shared = { ...drawing, mapId: "player_map", isVisible: true };
    const payload = "points" in shared
      ? buildMapSketchCreateData(campaignId, shared)
      : buildMapLabelCreateData(campaignId, shared);
    if (current.exists()) {
      tx.set(ref, { ...payload, createdAt: current.get("createdAt") });
    } else {
      tx.set(ref, payload);
    }
  });
}
