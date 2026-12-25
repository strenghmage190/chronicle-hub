"use client";

import "leaflet/dist/leaflet.css";
import type LType from "leaflet";
import { hexOverlayCell, hexOverlayCells, hexOverlaySteps } from "@/lib/map/hexOverlay";
import { buildShapeSketchPoints } from "@/lib/map/sketchGeometry";
import { computeZoneCentroid } from "@/lib/map/campaignMapSkin";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  HEX_BIOME_MAP,
  HEX_DANGER_META,
  HEX_RADIUS,
  HEX_RESERVE_KEYS,
  HEX_RESERVE_META,
  axialToLatLng,
  computeFrontierHexes,
  hexHasAvailableResource,
  hexKey,
  hexPolygonVertices,
  latLngToAxial,
  pinMatchesResource,
  smoothSketchPoints,
} from "@/lib/map/hexGrid";
import type {
  CampaignMapBounds,
  CampaignMapConfig,
  CampaignMapFog,
  CampaignMapHex,
  CampaignMapLabel,
  CampaignMapPin,
  CampaignMapPing,
  CampaignMapPoint,
  CampaignMapRoute,
  CampaignMapSketch,
  CampaignMapZone,
  MapHexResourceKey,
  MapPinCategory,
} from "@/lib/v5/types";

export type MapPlacingMode =
  | "none"
  | "pin"
  | "label"
  | "zone"
  | "polygon"
  | "route"
  | "sketch"
  | "sketch-erase"
  | "ruler"
  | "calibrate"
  | "hex-origin"
  | "party"
  | "fog-reveal"
  | "fog-hide";

const CATEGORY_SVG: Record<MapPinCategory, string> = {
  water: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  animals: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="8" r="4"/><circle cx="18" cy="9" r="2"/><circle cx="5" cy="14" r="2"/><path d="M8 11 6 20m5-9 1 9m2-8 3 8"/></svg>`,
  resources: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
  shelter: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18L12 4z"/><path d="M12 4v16"/></svg>`,
  danger: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  city: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`,
  faction: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  location: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  note: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  // Legacy ids still render correctly until their documents are edited.
  region: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`,
  hunt: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="8" r="4"/><circle cx="18" cy="9" r="2"/><circle cx="5" cy="14" r="2"/><path d="M8 11 6 20m5-9 1 9m2-8 3 8"/></svg>`,
  haven: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18L12 4z"/><path d="M12 4v16"/></svg>`,
  custom: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  elysium: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
  clue: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
};

const PARTY_TOKEN_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;

const TILE_URLS: Record<
  CampaignMapConfig["tileStyle"],
  {
    url: string;
    labelsUrl?: string;
    roadsUrl?: string;
    attribution: string;
    maxZoom: number;
    maxNativeZoom?: number;
    subdomains?: string;
  }
> = {
  dark: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    labelsUrl:
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
    roadsUrl:
      "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri — Dark Gray Canvas",
    maxZoom: 19,
    maxNativeZoom: 16,
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    labelsUrl:
      "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
    roadsUrl:
      "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri — World Imagery",
    maxZoom: 19,
    maxNativeZoom: 18,
  },
  topo: {
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap &copy; OpenTopoMap (CC-BY-SA)",
    maxZoom: 18,
    maxNativeZoom: 17,
    subdomains: "abc",
  },
  voyager: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    labelsUrl:
      "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
    roadsUrl:
      "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri — World Imagery",
    maxZoom: 19,
    maxNativeZoom: 18,
  },
  osm: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19,
    maxNativeZoom: 19,
  },
};

export interface MapFocusTarget {
  lat?: number;
  lng?: number;
  zoom?: number;
  bounds?: [[number, number], [number, number]];
  seq: number;
}

export interface MapViewportSnapshot {
  lat: number;
  lng: number;
  zoom: number;
  bounds: CampaignMapBounds;
}

interface LeafletMapCanvasProps {
  config: CampaignMapConfig;
  fog: CampaignMapFog;
  pins: CampaignMapPin[];
  zones: CampaignMapZone[];
  routes?: CampaignMapRoute[];
  labels?: CampaignMapLabel[];
  sketches?: CampaignMapSketch[];
  hexes?: CampaignMapHex[];
  showHexGrid?: boolean;
  showHexOverlay?: boolean;
  showHexParty?: boolean;
  previewHexOverlay?: CampaignMapConfig["hexOverlay"];
  selectedHexId?: string | null;
  highlightedResource?: MapHexResourceKey | null;
  refugeName?: string;
  refuges?: { q: number; r: number; name: string }[];
  viewportKey?: string;
  blueprint?: {
    width: number;
    height: number;
    editing: boolean;
    content: ReactNode;
  };
  home?: { q: number; r: number };
  showSketches?: boolean;
  blankCanvas?: boolean;
  showBlankGrid?: boolean;
  isCollaborativePlayerMap?: boolean;
  sketchColor?: string;
  sketchWeight?: number;
  sketchStyle?: "solid" | "dashed";
  sketchShape?: "free" | "line" | "rect" | "circle" | "arrow";
  selectedPinId: string | null;
  selectedRouteId?: string | null;
  selectedLabelId?: string | null;
  selectedSketchId?: string | null;
  focusTarget: MapFocusTarget | null;
  zoomCommand?: { delta: number; seq: number } | null;
  editingGeometry?: {
    kind: "zone" | "route";
    id: string;
    points: CampaignMapPoint[];
  } | null;
  isStoryteller: boolean;
  currentUserId: string | null;
  placingMode: MapPlacingMode;
  rulerShape?: "line" | "radius";
  campaignSystem?: string;
  atmosphere?: "none" | "paranormal" | "underground";
  brushRadius: number;
  draftPolygonPoints?: CampaignMapPoint[];
  draftRoutePoints?: CampaignMapPoint[];
  livePing?: CampaignMapPing | null;
  onSelectPin: (pinId: string) => void;
  onSelectZone: (zoneId: string) => void;
  onSelectRoute?: (routeId: string) => void;
  onSelectLabel?: (labelId: string) => void;
  onPinMove: (pinId: string, lat: number, lng: number) => void;
  onLabelMove?: (labelId: string, lat: number, lng: number) => void;
  onGeometryPointsChange?: (points: CampaignMapPoint[]) => void;
  onPartyTokenMove?: (lat: number, lng: number) => void;
  onFogBrushStroke?: (lat: number, lng: number, mode: "reveal" | "hide") => void;
  onMapClick: (lat: number, lng: number) => void;
  onMapContextMenu?: (info: {
    lat: number;
    lng: number;
    clientX: number;
    clientY: number;
  }) => void;
  onMapPing?: (lat: number, lng: number) => void;
  onCalibrateScale?: (pixelDistance: number) => void;
  onViewportChange?: (snapshot: MapViewportSnapshot) => void;
  onCreateSketch?: (points: CampaignMapPoint[]) => void;
  onDeleteSketch?: (sketchId: string) => void;
  onSelectSketch?: (sketchId: string) => void;
  onSelectHex?: (target: { q: number; r: number; key: string; isFrontier: boolean }) => void;
}

function createFogPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  const tile = document.createElement("canvas");
  tile.width = 128;
  tile.height = 128;
  const tctx = tile.getContext("2d");
  if (!tctx) return null;

  tctx.fillStyle = "#06060a";
  tctx.fillRect(0, 0, 128, 128);

  // Subtle deterministic mist grain (no randomness flicker across redraws)
  for (let i = 0; i < 180; i++) {
    const x = (i * 73) % 128;
    const y = (i * 41 + Math.floor(i / 4) * 17) % 128;
    const r = 6 + (i % 14);
    const alpha = i % 2 === 0 ? 0.05 : 0.03;
    tctx.fillStyle = i % 3 === 0 ? `rgba(48, 52, 72, ${alpha})` : `rgba(18, 20, 30, ${alpha})`;
    tctx.beginPath();
    tctx.arc(x, y, r, 0, Math.PI * 2);
    tctx.fill();
  }

  return ctx.createPattern(tile, "repeat");
}

function radiusToPixels(
  map: LType.Map,
  lat: number,
  lng: number,
  radius: number,
  isImageMode: boolean
): number {
  const p1 = map.latLngToContainerPoint([lat, lng]);
  const dLat = isImageMode ? radius : radius / 111320;
  const p2 = map.latLngToContainerPoint([lat + dLat, lng]);
  return Math.max(2, Math.hypot(p2.x - p1.x, p2.y - p1.y));
}

/**
 * Persisted territories use [{lat, lng}, ...]. Older documents may still hold
 * [lat, lng] tuples, so normalize at render time instead of trusting the shape.
 */
function toLeafletLatLngs(points: CampaignMapPoint[] | undefined): LType.LatLngTuple[] {
  if (!Array.isArray(points)) return [];
  return points
    .map((point) => {
      const raw = point as unknown;
      if (Array.isArray(raw)) {
        return [Number(raw[0]), Number(raw[1])] as LType.LatLngTuple;
      }
      const obj = raw as CampaignMapPoint;
      return [Number(obj?.lat), Number(obj?.lng)] as LType.LatLngTuple;
    })
    .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));
}

function formatDurationMinutes(hours: number): string {
  const totalMinutes = Math.max(1, Math.round(hours * 60));
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function tooltipText(value: string): HTMLElement {
  const label = document.createElement("span");
  label.textContent = value;
  return label;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatRulerTooltipHtml(
  start: CampaignMapPoint,
  end: CampaignMapPoint,
  map: LType.Map,
  isImageMode: boolean,
  options: {
    rulerShape: "line" | "radius";
    pixelsPerMeter?: number | null;
    campaignSystem?: string;
  }
): string {
  const isRadius = options.rulerShape === "radius";
  const isOrdem = options.campaignSystem === "ordem";

  if (isImageMode) {
    const units = Math.hypot(end.lat - start.lat, end.lng - start.lng);
    const scale = options.pixelsPerMeter && options.pixelsPerMeter > 0 ? options.pixelsPerMeter : 10;
    const meters = units / scale;
    const squares = Math.max(1, Math.round((meters / 1.5) * 10) / 10);
    const ordemRange =
      meters <= 9
        ? "Curto (≤9m)"
        : meters <= 18
          ? "Médio (≤18m)"
          : meters <= 36
            ? "Longo (≤36m)"
            : "Extremo (>36m)";
    const calibratedNote = options.pixelsPerMeter
      ? `Escala: ${options.pixelsPerMeter} px/m`
      : "Escala padrão (10 px/m)";
    return `
      <div style="font-size:11px;line-height:1.45;min-width:165px;">
        <div style="font-weight:700;color:#fbbf24;">${isRadius ? "Raio: " : ""}${meters.toFixed(1)} m (${squares} quad.)</div>
        ${isRadius ? `<div style="color:#e4e4e7;">Diâmetro: <strong>${(meters * 2).toFixed(1)} m</strong></div>` : ""}
        <div style="color:#e4e4e7;">${isOrdem ? `Alcance Ordem: <strong>${ordemRange}</strong>` : `~${Math.max(1, Math.ceil(meters / 9))} turno(s) de desloc.`}</div>
        <div style="color:#a1a1aa;">${calibratedNote}</div>
      </div>
    `;
  }

  const meters = map.distance([start.lat, start.lng], [end.lat, end.lng]);
  const km = meters / 1000;
  const distLabel =
    meters < 1000 ? `${Math.round(meters)} m` : `${km.toFixed(km >= 10 ? 1 : 2)} km`;
  const walkTime = formatDurationMinutes(km / 5);
  const fleeTime = formatDurationMinutes(km / 10);
  const carTime = formatDurationMinutes(km / 40);
  const thematicLine = isOrdem
    ? meters <= 500
      ? "Alcance rádio / drone tático"
      : "Deslocamento de viatura"
    : km <= 3
      ? "Fuga segura antes do amanhecer"
      : "Atenção ao horário do amanhecer";

  return `
    <div style="font-size:11px;line-height:1.45;min-width:175px;">
      <div style="font-weight:700;color:#fbbf24;margin-bottom:2px;">${isRadius ? "Raio: " : ""}${distLabel}</div>
      ${
        isRadius
          ? `<div>Diâmetro: <strong>${meters * 2 < 1000 ? `${Math.round(meters * 2)} m` : `${((meters * 2) / 1000).toFixed(2)} km`}</strong></div>`
          : `<div>A pé (5 km/h): <strong>${walkTime}</strong></div>
             <div>Fuga (10 km/h): <strong>${fleeTime}</strong></div>
             <div>Carro (40 km/h): <strong>${carTime}</strong></div>`
      }
      <div style="color:#a1a1aa;margin-top:2px;">${thematicLine}</div>
    </div>
  `;
}

function distancePointToSegmentPx(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 0.0001) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

const EMPTY_ROUTES: CampaignMapRoute[] = [];
const EMPTY_LABELS: CampaignMapLabel[] = [];
const EMPTY_POINTS: CampaignMapPoint[] = [];
const EMPTY_SKETCHES: CampaignMapSketch[] = [];

export function LeafletMapCanvas({
  config,
  fog,
  pins,
  zones,
  routes = EMPTY_ROUTES,
  labels = EMPTY_LABELS,
  sketches = EMPTY_SKETCHES,
  hexes = [],
  showHexGrid = false,
  showHexOverlay = false,
  showHexParty = true,
  previewHexOverlay,
  selectedHexId = null,
  highlightedResource = null,
  refugeName = "Refúgio",
  refuges, viewportKey, home, blueprint,
  showSketches = true,
  blankCanvas = false,
  showBlankGrid = true,
  isCollaborativePlayerMap = false,
  sketchColor = "#d4a359",
  sketchWeight = 3,
  sketchStyle = "solid",
  sketchShape = "free",
  selectedPinId,
  selectedRouteId = null,
  selectedLabelId = null,
  selectedSketchId = null,
  focusTarget,
  zoomCommand = null,
  editingGeometry = null,
  isStoryteller,
  currentUserId,
  placingMode,
  rulerShape = "line",
  campaignSystem = "v5",
  atmosphere = "none",
  brushRadius,
  draftPolygonPoints = EMPTY_POINTS,
  draftRoutePoints = EMPTY_POINTS,
  livePing = null,
  onSelectPin,
  onSelectZone,
  onSelectRoute,
  onSelectLabel,
  onPinMove,
  onLabelMove,
  onGeometryPointsChange,
  onPartyTokenMove,
  onFogBrushStroke,
  onMapClick,
  onMapContextMenu,
  onMapPing,
  onCalibrateScale,
  onViewportChange,
  onCreateSketch,
  onSelectSketch,
  onDeleteSketch,
  onSelectHex,
}: LeafletMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fogCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fogPatternRef = useRef<CanvasPattern | null>(null);
  const canSelectSketch = Boolean(onSelectSketch);
  const mapRef = useRef<LType.Map | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);
  const hexLayerRef = useRef<LType.LayerGroup | null>(null);
  const layersRef = useRef<LType.LayerGroup | null>(null);
  const pingLayerRef = useRef<LType.LayerGroup | null>(null);
  const rulerLayerRef = useRef<LType.LayerGroup | null>(null);
  const overlayTilesRef = useRef<LType.LayerGroup | null>(null);
  const isPaintingRef = useRef(false);
  const lastPaintLatLngRef = useRef<{ lat: number; lng: number } | null>(null);
  const isSketchingRef = useRef(false);
  const sketchPointsRef = useRef<CampaignMapPoint[]>([]);
  const sketchOriginRef = useRef<CampaignMapPoint | null>(null);
  const sketchPreviewRef = useRef<LType.Polyline | null>(null);
  const lastSketchClientPtRef = useRef<{ x: number; y: number } | null>(null);
  const isErasingSketchRef = useRef(false);
  const erasedSketchIdsRef = useRef<Set<string>>(new Set());
  const [eraserCursor, setEraserCursor] = useState<{ x: number; y: number } | null>(null);
  const rulerDragStart = useRef<CampaignMapPoint | null>(null);
  const rulerDragEnd = useRef<CampaignMapPoint | null>(null);
  const [brushCursor, setBrushCursor] = useState<{ x: number; y: number; pxRadius: number } | null>(
    null
  );
  const [draftCursor, setDraftCursor] = useState<{ lat: number; lng: number } | null>(null);
  const [rulerPoints, setRulerPoints] = useState<{
    start: CampaignMapPoint;
    end: CampaignMapPoint;
    locked: boolean;
  } | null>(null);
  const [calibrateStart, setCalibrateStart] = useState<CampaignMapPoint | null>(null);
  const [currentZoom, setCurrentZoom] = useState<number>(config.zoom ?? 13);
  const [mapReadySeq, setMapReadySeq] = useState(0);
  const [pendingSketches, setPendingSketches] = useState<
    { id: string; points: CampaignMapPoint[]; color: string; weight: number; style: "solid" | "dashed" }[]
  >([]);
  const [offscreenPing, setOffscreenPing] = useState<{
    angleDeg: number;
    leftPct: number;
    topPct: number;
    userName: string;
    color: string;
    lat: number;
    lng: number;
  } | null>(null);

  const callbacksRef = useRef({
    onSelectPin,
    onSelectZone,
    onSelectRoute,
    onSelectLabel,
    onPinMove,
    onLabelMove,
    onGeometryPointsChange,
    onPartyTokenMove,
    onFogBrushStroke,
    onMapClick,
    onMapContextMenu,
    onMapPing,
    onCalibrateScale,
    onViewportChange,
    onCreateSketch,
    onSelectSketch,
    onDeleteSketch,
    onSelectHex,
    selectEmptyHex: showHexGrid && Boolean(refuges),
    placingMode,
    brushRadius,
    fog,
    pins,
    sketches,
    showSketches,
    isStoryteller,
    currentUserId,
    isCollaborativePlayerMap,
    sketchColor,
    sketchWeight,
    sketchStyle,
    sketchShape,
    isImageMode: blankCanvas || (config.mode === "image" && Boolean(config.imageUrl)),
  });
  callbacksRef.current = {
    onSelectPin,
    onSelectZone,
    onSelectRoute,
    onSelectLabel,
    onPinMove,
    onLabelMove,
    onGeometryPointsChange,
    onPartyTokenMove,
    onFogBrushStroke,
    onMapClick,
    onMapContextMenu,
    onMapPing,
    onCalibrateScale,
    onViewportChange,
    onCreateSketch,
    onSelectSketch,
    onDeleteSketch,
    onSelectHex,
    selectEmptyHex: showHexGrid && Boolean(refuges),
    placingMode,
    brushRadius,
    fog,
    pins,
    sketches,
    showSketches,
    isStoryteller,
    currentUserId,
    isCollaborativePlayerMap,
    sketchColor,
    sketchWeight,
    sketchStyle,
    sketchShape,
    isImageMode: blankCanvas || (config.mode === "image" && Boolean(config.imageUrl)),
  };

  const boundsSouth = config.bounds?.south ?? null;
  const boundsWest = config.bounds?.west ?? null;
  const boundsNorth = config.bounds?.north ?? null;
  const boundsEast = config.bounds?.east ?? null;

  const hasTerrainBounds =
    boundsSouth !== null &&
    boundsWest !== null &&
    boundsNorth !== null &&
    boundsEast !== null;

  const drawFogRef = useRef<() => void>(() => {});
  drawFogRef.current = () => {
    const map = mapRef.current;
    const canvas = fogCanvasRef.current;
    if (!map || !canvas) return;

    const currentFog = callbacksRef.current.fog;
    const gm = callbacksRef.current.isStoryteller;
    const isImg = callbacksRef.current.isImageMode;

    const size = map.getSize();
    if (size.x <= 0 || size.y <= 0) return;

    if (canvas.width !== size.x || canvas.height !== size.y) {
      canvas.width = size.x;
      canvas.height = size.y;
    }

    // Position the canvas aligned to the map viewport even during CSS pan transforms
    const topLeft = map.containerPointToLayerPoint([0, 0]);
    const L = leafletRef.current;
    if (L) {
      L.DomUtil.setPosition(canvas, topLeft);
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!currentFog.enabled) {
      canvas.style.display = "none";
      return;
    }

    canvas.style.display = "block";
    canvas.style.opacity = gm ? "0.45" : "1";

    if (!fogPatternRef.current) {
      fogPatternRef.current = createFogPattern(ctx);
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = fogPatternRef.current ?? "#06060a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const stroke of currentFog.strokes) {
      const pt = map.latLngToContainerPoint([stroke.lat, stroke.lng]);
      const pxRadius = radiusToPixels(map, stroke.lat, stroke.lng, stroke.radius, isImg);

      // Skip strokes far outside viewport for performance
      if (
        pt.x + pxRadius < 0 ||
        pt.y + pxRadius < 0 ||
        pt.x - pxRadius > canvas.width ||
        pt.y - pxRadius > canvas.height
      ) {
        continue;
      }

      if (stroke.mode === "reveal") {
        ctx.globalCompositeOperation = "destination-out";
        const grad = ctx.createRadialGradient(pt.x, pt.y, pxRadius * 0.65, pt.x, pt.y, pxRadius);
        grad.addColorStop(0, "rgba(0,0,0,1)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
      } else {
        ctx.globalCompositeOperation = "source-over";
        const grad = ctx.createRadialGradient(pt.x, pt.y, pxRadius * 0.65, pt.x, pt.y, pxRadius);
        grad.addColorStop(0, "rgba(6,6,10,1)");
        grad.addColorStop(1, "rgba(6,6,10,0)");
        ctx.fillStyle = grad;
      }

      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pxRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = "source-over";
  };

  const [overlayNode, setOverlayNode] = useState<SVGSVGElement | null>(null);
  const blueprintWidth = blueprint?.width;
  const blueprintHeight = blueprint?.height;
  const editingBlueprint = blueprint?.editing;
  const initialExtent = useRef({ width: blueprintWidth, height: blueprintHeight });
  const homeRef = useRef(home);
  useEffect(() => { homeRef.current = home; }, [home]);

  // Initialize / re-initialize Leaflet whenever mode, tileStyle, custom image, or terrain bounds change.
  useEffect(() => {
    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    const el = containerRef.current;
    if (!el) return;

    async function init() {
      const L = await import("leaflet");
      if (cancelled || !containerRef.current) return;

      leafletRef.current = L;
      if (mapRef.current) {
        mapRef.current.stop();
        mapRef.current.remove();
        mapRef.current = null;
      }

      const useImage = !blankCanvas && config.mode === "image" && Boolean(config.imageUrl);
      const useSimpleCrs = blankCanvas || useImage;
      const tile = TILE_URLS[config.tileStyle] ?? TILE_URLS.dark;

      const map = L.map(containerRef.current, {
        crs: useSimpleCrs ? L.CRS.Simple : L.CRS.EPSG3857,
        minZoom: useSimpleCrs ? -2 : 2,
        maxZoom: useSimpleCrs ? 4 : tile.maxZoom,
        // Leaflet 1.9's CSS zoom fallback can fire after remove() deletes the map pane.
        zoomAnimation: false,
        zoomControl: false,
        attributionControl: !useSimpleCrs,
        maxBoundsViscosity: !useSimpleCrs && hasTerrainBounds ? 0.85 : 0,
      });

      if (blankCanvas) {
        if (config.imageUrl) {
          const imgBounds: LType.LatLngBoundsExpression = [
            [0, 0],
            [config.imageHeight || 1000, config.imageWidth || 1600],
          ];
          L.imageOverlay(config.imageUrl, imgBounds, { opacity: 0.92 }).addTo(map);
          map.fitBounds(imgBounds);
        } else {
          const blankBounds: LType.LatLngBoundsExpression = [
            [0, 0],
            [1600, 2400],
          ];
          map.fitBounds(blankBounds);
          const center = homeRef.current && axialToLatLng(homeRef.current.q, homeRef.current.r);
          const { width, height } = initialExtent.current;
          if (width && height) {
            map.fitBounds([[-height / 2, -width / 2], [height / 2, width / 2]], { padding: [20, 72], maxZoom: 1 });
          } else {
            map.setView(center ?? [800, 1200], 0, { animate: false });
          }
        }
        if (viewportKey) {
          try {
            const view = JSON.parse(localStorage.getItem(viewportKey) || "null");
            if (view && [view.lat, view.lng, view.zoom].every(Number.isFinite)) map.setView([view.lat, view.lng], view.zoom, { animate: false });
          } catch { /* Storage can be unavailable. */ }
        }
      } else if (useImage && config.imageUrl) {
        const bounds: LType.LatLngBoundsExpression = [
          [0, 0],
          [config.imageHeight || 1000, config.imageWidth || 1600],
        ];
        L.imageOverlay(config.imageUrl, bounds).addTo(map);
        map.fitBounds(bounds);
      } else {
        L.tileLayer(tile.url, {
          attribution: tile.attribution,
          maxZoom: tile.maxZoom,
          maxNativeZoom: tile.maxNativeZoom ?? tile.maxZoom,
          ...(tile.subdomains ? { subdomains: tile.subdomains } : {}),
        }).addTo(map);
        map.setView([config.centerLat, config.centerLng], config.zoom || 13);

        if (hasTerrainBounds) {
          const rectBounds: [[number, number], [number, number]] = [
            [boundsSouth!, boundsWest!],
            [boundsNorth!, boundsEast!],
          ];
          map.setMaxBounds(rectBounds);
          const minAllowedZoom = Math.max(2, map.getBoundsZoom(rectBounds, true) - 1);
          map.setMinZoom(minAllowedZoom);
          L.rectangle(rectBounds, {
            color: "#d4a359",
            weight: 1.5,
            opacity: 0.55,
            dashArray: "8 8",
            fill: false,
            interactive: false,
          }).addTo(map);
        }
      }

      // Dedicated pane for optional real-world labels & roads (above base tiles, below fogPane=450)
      const refPane = map.createPane("referencePane");
      refPane.style.zIndex = "350";
      refPane.style.pointerEvents = "none";

      // Keep the hex grid below routes and freehand strokes when layers are redrawn.
      if (blankCanvas) map.createPane("hexPane").style.zIndex = "390";

      // Dedicated Fog of War pane above territories (overlayPane=400) and below markers (markerPane=600)
      const fogPane = map.createPane("fogPane");
      fogPane.style.zIndex = "450";
      fogPane.style.pointerEvents = "none";

      // Dedicated pane for pins marked "always_visible" above Fog of War
      const alwaysVisiblePane = map.createPane("alwaysVisiblePane");
      alwaysVisiblePane.style.zIndex = "650";

      const fogCanvas = document.createElement("canvas");
      fogCanvas.style.position = "absolute";
      fogCanvas.style.top = "0";
      fogCanvas.style.left = "0";
      fogCanvas.style.pointerEvents = "none";
      fogPane.appendChild(fogCanvas);
      fogCanvasRef.current = fogCanvas;
      fogPatternRef.current = null;

      const overlayTiles = L.layerGroup().addTo(map);
      overlayTilesRef.current = overlayTiles;

      hexLayerRef.current = L.layerGroup().addTo(map);
      const group = L.layerGroup().addTo(map);
      layersRef.current = group;
      pingLayerRef.current = L.layerGroup().addTo(map);
      rulerLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;

      const emitViewport = () => {
        const z = map.getZoom();
        if (containerRef.current) {
          containerRef.current.dataset.hexZoom = z <= -2 ? "tiny" : z < 0 ? "compact" : "full";
        }
        if (!callbacksRef.current.onViewportChange) return;
        const c = map.getCenter();
        const b = map.getBounds();
        callbacksRef.current.onViewportChange({
          lat: c.lat,
          lng: c.lng,
          zoom: z,
          bounds: {
            south: b.getSouth(),
            west: b.getWest(),
            north: b.getNorth(),
            east: b.getEast(),
          },
        });
      };

      const redrawFog = () => drawFogRef.current();
      emitViewport();
      setCurrentZoom(map.getZoom());
      redrawFog();
      setMapReadySeq((s) => s + 1);

      map.on("move zoom viewreset resize", redrawFog);
      map.on("moveend zoomend", () => {
        if (viewportKey) {
          const { lat, lng } = map.getCenter();
          try { localStorage.setItem(viewportKey, JSON.stringify({ lat, lng, zoom: map.getZoom() })); } catch { /* Storage can be unavailable. */ }
        }
        setCurrentZoom(map.getZoom());
        emitViewport();
        redrawFog();
      });

      map.on("click", (ev: LType.LeafletMouseEvent) => {
        if (ev.originalEvent.altKey) {
          callbacksRef.current.onMapPing?.(ev.latlng.lat, ev.latlng.lng);
          return;
        }
        const mode = callbacksRef.current.placingMode;
        if (mode === "none" && callbacksRef.current.selectEmptyHex && ev.originalEvent.target === map.getContainer()) {
          const { q, r } = latLngToAxial(ev.latlng.lat, ev.latlng.lng);
          if (Math.abs(q) <= 25 && Math.abs(r) <= 25) {
            callbacksRef.current.onSelectHex?.({ q, r, key: hexKey(q, r), isFrontier: true });
          }
          return;
        }
        if (mode === "ruler") {
          const pt = { lat: ev.latlng.lat, lng: ev.latlng.lng };
          const dragEnd = rulerDragEnd.current;
          rulerDragEnd.current = null;
          if (dragEnd?.lat === pt.lat && dragEnd.lng === pt.lng) return;
          setRulerPoints((prev) => {
            if (!prev || prev.locked) {
              return { start: pt, end: pt, locked: false };
            }
            return { start: prev.start, end: pt, locked: true };
          });
          return;
        }
        if (mode === "calibrate") {
          const pt = { lat: ev.latlng.lat, lng: ev.latlng.lng };
          setCalibrateStart((prev) => {
            if (!prev) return pt;
            const pxDist = Math.hypot(pt.lat - prev.lat, pt.lng - prev.lng);
            if (pxDist > 1) {
              callbacksRef.current.onCalibrateScale?.(pxDist);
            }
            return null;
          });
          return;
        }
        if (mode === "route") {
          // Snap to nearest pin within 22 screen pixels if close
          const clickPt = map.latLngToContainerPoint(ev.latlng);
          let bestLat = ev.latlng.lat;
          let bestLng = ev.latlng.lng;
          let bestDist = 22;
          for (const pin of callbacksRef.current.pins) {
            const pPt = map.latLngToContainerPoint([pin.lat, pin.lng]);
            const d = clickPt.distanceTo(pPt);
            if (d < bestDist) {
              bestDist = d;
              bestLat = pin.lat;
              bestLng = pin.lng;
            }
          }
          callbacksRef.current.onMapClick(bestLat, bestLng);
          return;
        }
        if (
          mode !== "none" &&
          mode !== "fog-reveal" &&
          mode !== "fog-hide" &&
          mode !== "sketch" &&
          mode !== "sketch-erase"
        ) {
          callbacksRef.current.onMapClick(ev.latlng.lat, ev.latlng.lng);
        }
      });

      map.on("contextmenu", (ev: LType.LeafletMouseEvent) => {
        ev.originalEvent.preventDefault();
        if (callbacksRef.current.onMapContextMenu) {
          callbacksRef.current.onMapContextMenu({
            lat: ev.latlng.lat,
            lng: ev.latlng.lng,
            clientX: ev.originalEvent.clientX,
            clientY: ev.originalEvent.clientY,
          });
          return;
        }
        callbacksRef.current.onMapPing?.(ev.latlng.lat, ev.latlng.lng);
      });

      map.on("mousedown", (ev: LType.LeafletMouseEvent) => {
        if (callbacksRef.current.placingMode === "ruler" && ev.originalEvent.button === 0) {
          rulerDragEnd.current = null;
          rulerDragStart.current = { lat: ev.latlng.lat, lng: ev.latlng.lng };
        }
      });

      map.on("mouseup", (ev: LType.LeafletMouseEvent) => {
        const start = rulerDragStart.current;
        rulerDragStart.current = null;
        if (callbacksRef.current.placingMode !== "ruler" || !start) return;
        if (map.latLngToContainerPoint(start).distanceTo(ev.containerPoint) < 3) return;
        const end = { lat: ev.latlng.lat, lng: ev.latlng.lng };
        rulerDragEnd.current = end;
        setRulerPoints({ start, end, locked: true });
      });

      map.on("mousemove", (ev: LType.LeafletMouseEvent) => {
        const mode = callbacksRef.current.placingMode;
        if (mode === "polygon" || mode === "route") {
          setDraftCursor({ lat: ev.latlng.lat, lng: ev.latlng.lng });
        } else if (mode === "ruler") {
          const pt = { lat: ev.latlng.lat, lng: ev.latlng.lng };
          const start = rulerDragStart.current;
          if (start && map.latLngToContainerPoint(start).distanceTo(ev.containerPoint) >= 3) {
            setRulerPoints({ start, end: pt, locked: false });
            return;
          }
          setRulerPoints((prev) => {
            if (!prev || prev.locked) return prev;
            return { start: prev.start, end: pt, locked: false };
          });
        }
      });
      map.on("mouseout", () => setDraftCursor(null));

      if (typeof ResizeObserver !== "undefined" && containerRef.current) {
        resizeObserver = new ResizeObserver(() => {
          mapRef.current?.invalidateSize();
          drawFogRef.current();
        });
        resizeObserver.observe(containerRef.current);
      }
    }

    void init();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      fogCanvasRef.current = null;
      overlayTilesRef.current = null;
      layersRef.current = null;
      pingLayerRef.current = null;
      rulerLayerRef.current = null;
    };
  }, [
    blankCanvas,
    viewportKey,
    config.mode,
    config.imageUrl,
    config.imageWidth,
    config.imageHeight,
    config.tileStyle,
    config.centerLat,
    config.centerLng,
    config.zoom,
    hasTerrainBounds,
    boundsSouth,
    boundsWest,
    boundsNorth,
    boundsEast,
  ]);

  // Sync optional real-world labels & roads overlay layers without rebuilding the map
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const overlayGroup = overlayTilesRef.current;
    if (!L || !map || !overlayGroup) return;

    overlayGroup.clearLayers();
    if (config.mode === "image" && Boolean(config.imageUrl)) return;

    const tile = TILE_URLS[config.tileStyle] ?? TILE_URLS.dark;
    const labelsMode = config.labelsVisibility ?? "all";
    const showLabels =
      labelsMode === "all" || (labelsMode === "gm_only" && isStoryteller);
    const showRoads = config.showRoads !== false;

    if (showRoads && tile.roadsUrl) {
      L.tileLayer(tile.roadsUrl, {
        maxZoom: tile.maxZoom,
        maxNativeZoom: 18,
        pane: "referencePane",
      }).addTo(overlayGroup);
    }

    if (showLabels && tile.labelsUrl) {
      L.tileLayer(tile.labelsUrl, {
        maxZoom: tile.maxZoom,
        maxNativeZoom: tile.maxNativeZoom ?? tile.maxZoom,
        pane: "referencePane",
        ...(tile.subdomains ? { subdomains: tile.subdomains } : {}),
      }).addTo(overlayGroup);
    }
  }, [config.mode, config.imageUrl, config.tileStyle, config.labelsVisibility, config.showRoads, isStoryteller]);

  // Redraw Fog of War whenever fog state or storyteller role changes
  useEffect(() => {
    drawFogRef.current();
  }, [fog, isStoryteller]);

  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!mapReadySeq || !map || !L || !blueprintWidth || !blueprintHeight) return;
    const node = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    node.setAttribute("viewBox", `${-blueprintWidth / 2} ${-blueprintHeight / 2} ${blueprintWidth} ${blueprintHeight}`);
    const layer = L.svgOverlay(node, [
      [-blueprintHeight / 2, -blueprintWidth / 2], [blueprintHeight / 2, blueprintWidth / 2],
    ], { interactive: true }).addTo(map);
    // Portal clicks reach React before Leaflet can discard a click after a pan.
    let panned = false;
    const startGesture = () => { panned = false; };
    const markDrag = () => { panned = true; };
    map.on("dragstart", markDrag);
    node.addEventListener("pointerdown", startGesture, true);
    const suppressDragClick = (event: MouseEvent) => {
      if (event.detail && panned) event.stopImmediatePropagation();
    };
    node.addEventListener("click", suppressDragClick, true);
    setOverlayNode(node);
    return () => {
      map.off("dragstart", markDrag);
      node.removeEventListener("pointerdown", startGesture, true);
      node.removeEventListener("click", suppressDragClick, true);
      layer.remove();
      setOverlayNode(null);
    };
  }, [mapReadySeq, blueprintWidth, blueprintHeight]);

  // Enable/disable map dragging when in Fog Brush, Sketch, or Ruler mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (
      editingBlueprint || placingMode === "fog-reveal" ||
      placingMode === "fog-hide" ||
      placingMode === "sketch" ||
      placingMode === "sketch-erase" ||
      placingMode === "ruler"
    ) {
      map.dragging.disable();
    } else {
      map.dragging.enable();
      setBrushCursor(null);
      isPaintingRef.current = false;
      lastPaintLatLngRef.current = null;
    }
    if (placingMode !== "sketch") {
      isSketchingRef.current = false;
      sketchPointsRef.current = [];
      lastSketchClientPtRef.current = null;
      if (sketchPreviewRef.current) {
        sketchPreviewRef.current.remove();
        sketchPreviewRef.current = null;
      }
    }
    if (placingMode !== "sketch-erase") {
      isErasingSketchRef.current = false;
      erasedSketchIdsRef.current.clear();
      setEraserCursor(null);
    }
    if (placingMode !== "polygon" && placingMode !== "route") setDraftCursor(null);
    if (placingMode !== "ruler") {
      rulerDragStart.current = null;
      rulerDragEnd.current = null;
      setRulerPoints(null);
    }
    if (placingMode !== "calibrate") {
      setCalibrateStart(null);
    }
  }, [placingMode, editingBlueprint, mapReadySeq]);

  // Render saved map features and the party token.
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const group = layersRef.current;
    if (!L || !map || !group) return;

    group.clearLayers();
    const isBrushMode = placingMode === "fog-reveal" || placingMode === "fog-hide";

    const isVisibleAtZoom = (minZoom?: number | null, maxZoom?: number | null) => {
      if (typeof minZoom === "number" && currentZoom < minZoom) return false;
      if (typeof maxZoom === "number" && currentZoom > maxZoom) return false;
      return true;
    };

    for (const zone of zones) {
      if (!isVisibleAtZoom(zone.minZoom, zone.maxZoom)) continue;
      const safeColor = zone.color || "var(--map-control-hover, var(--accent-hover))";
      const isRumorZone = zone.certainty === "rumor";
      const isHoverOnly = zone.displayMode === "hover";
      const baseStrokeOpacity = zone.isVisible ? (isHoverOnly ? 0.28 : isRumorZone ? 0.72 : 0.9) : 0.45;
      const baseFillOpacity = zone.isVisible ? (isHoverOnly ? 0.03 : isRumorZone ? 0.08 : 0.16) : 0.08;
      const commonStyle: LType.PathOptions = {
        color: safeColor,
        weight: zone.isVisible ? 2 : 1.5,
        dashArray: !zone.isVisible || isRumorZone ? "6 6" : undefined,
        opacity: baseStrokeOpacity,
        fillColor: safeColor,
        fillOpacity: baseFillOpacity,
        interactive: !isBrushMode,
      };

      const zoneLatLngs = toLeafletLatLngs(zone.points);
      const shapeLayer =
        zone.shape === "polygon" && zoneLatLngs.length >= 3
          ? L.polygon(zoneLatLngs, commonStyle)
          : L.circle([zone.lat, zone.lng], {
              radius: zone.radius,
              ...commonStyle,
            });

      // Subtle diagonal hatch overlay inside territory zone
      const hatchLayer =
        zone.shape === "polygon" && zoneLatLngs.length >= 3
          ? L.polygon(zoneLatLngs, {
              stroke: false,
              fillColor: safeColor,
              fillOpacity: 0.08,
              dashArray: "4 6",
              interactive: false,
            })
          : null;
      if (hatchLayer) {
        hatchLayer.addTo(group);
      }

      shapeLayer.bindTooltip(
        tooltipText(
          `${zone.name}${isRumorZone ? " (Rumor ?)" : ""}${!zone.isVisible ? " (Oculto)" : ""}`
        ),
        { sticky: true }
      );
      if (isHoverOnly) {
        shapeLayer.on("mouseover", () => {
          shapeLayer.setStyle({ opacity: 0.95, fillOpacity: 0.22 });
        });
        shapeLayer.on("mouseout", () => {
          shapeLayer.setStyle({ opacity: baseStrokeOpacity, fillOpacity: baseFillOpacity });
        });
      }
      shapeLayer.on("click", (ev) => {
        L.DomEvent.stopPropagation(ev);
        if (callbacksRef.current.placingMode !== "none") {
          callbacksRef.current.onMapClick(ev.latlng.lat, ev.latlng.lng);
          return;
        }
        callbacksRef.current.onSelectZone(zone.id);
      });
      shapeLayer.addTo(group);

      if (!isHoverOnly && zone.name) {
        const centroid =
          zone.shape === "polygon"
            ? computeZoneCentroid(zone.points, zone.lat, zone.lng)
            : ([zone.lat, zone.lng] as [number, number]);
        L.marker(centroid, {
          interactive: false,
          icon: L.divIcon({
            html: `<span class="chronicle-zone-label">${escapeHtml(zone.name)}${!zone.isVisible ? " (Oculto)" : ""}</span>`,
            className: "",
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          }),
        }).addTo(group);
      }
    }

    // Party Token (Exploradores)
    if (fog.partyToken?.enabled) {
      const { lat, lng, radius } = fog.partyToken;
      if (isStoryteller) {
        L.circle([lat, lng], {
          radius,
          color: "#f59e0b",
          weight: 1.5,
          dashArray: "5 5",
          fillColor: "#f59e0b",
          fillOpacity: 0.05,
          interactive: false,
        }).addTo(group);
      }

      const partyHtml = `
        <div style="
          display:flex;align-items:center;justify-content:center;
          width:38px;height:38px;border-radius:9999px;
          background:#18181f;
          border:2.5px solid #f59e0b;
          color:#f59e0b;
          box-shadow:0 0 18px rgba(245,158,11,0.45), 0 4px 12px rgba(0,0,0,0.65);
        ">${PARTY_TOKEN_SVG}</div>
      `;

      const partyIcon = L.divIcon({
        html: partyHtml,
        className: "chronicle-leaflet-pin",
        iconSize: [38, 38],
        iconAnchor: [19, 19],
      });

      const partyMarker = L.marker([lat, lng], {
        icon: partyIcon,
        draggable: (isStoryteller || isCollaborativePlayerMap) && placingMode === "none",
        zIndexOffset: 500,
      });
      partyMarker.bindTooltip("Grupo de Exploradores", {
        direction: "top",
        offset: [0, -18],
      });
      partyMarker.on("dragend", () => {
        const pos = partyMarker.getLatLng();
        callbacksRef.current.onPartyTokenMove?.(pos.lat, pos.lng);
      });
      partyMarker.addTo(group);
    }

    for (const pin of pins) {
      if (!isVisibleAtZoom(pin.minZoom, pin.maxZoom)) continue;
      const isSelected = pin.id === selectedPinId;
      const svg = CATEGORY_SVG[pin.category] ?? CATEGORY_SVG.custom;
      const safeColor = /^#[0-9a-f]{3,8}$/i.test(pin.color) ? pin.color : "#d4a359";
      const isSecretPin = Boolean(pin.isSecret) || !pin.isVisible || pin.visibilityMode === "hidden";
      const isRumorPin = pin.certainty === "rumor";
      const resourceStatus = pin.resourceStatus ?? "intact";
      const isDepletedPin = resourceStatus === "depleted";
      const isPartialPin = resourceStatus === "partial";
      const renderColor = isDepletedPin ? "#71717a" : safeColor;
      const pinOpacity = isDepletedPin ? 0.48 : isSecretPin || isRumorPin ? 0.78 : 1;
      const isAlwaysVisible = pin.visibilityMode === "always_visible";
      const isResourceMatch = Boolean(
        highlightedResource && pinMatchesResource(pin, highlightedResource)
      );
      const isRegion = pin.category === "city" || pin.category === "region";
      const canDrag =
        placingMode === "none" &&
        (isStoryteller ||
          isCollaborativePlayerMap ||
          (Boolean(currentUserId) && pin.createdBy === currentUserId));

      const doorBadge = pin.subMapId
        ? `<span title="Possui mapa interno" style="position:absolute;right:-4px;bottom:-4px;width:15px;height:15px;border-radius:9999px;background:#059669;border:1.5px solid #09090d;display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 2px 6px rgba(0,0,0,0.6);"><svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h3"/><path d="M13 20h9"/><path d="M10 12v.01"/><path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"/></svg></span>`
        : isDepletedPin
          ? `<span title="Recurso Esgotado" style="position:absolute;right:-4px;bottom:-4px;width:15px;height:15px;border-radius:9999px;background:#18181f;border:1.5px solid #ef4444;display:flex;align-items:center;justify-content:center;color:#ef4444;font-size:9px;font-weight:800;box-shadow:0 2px 6px rgba(0,0,0,0.6);">✕</span>`
          : isPartialPin
            ? `<span title="Recurso Parcial" style="position:absolute;right:-4px;bottom:-4px;width:15px;height:15px;border-radius:9999px;background:#18181f;border:1.5px solid #f59e0b;display:flex;align-items:center;justify-content:center;color:#f59e0b;font-size:9px;font-weight:800;box-shadow:0 2px 6px rgba(0,0,0,0.6);">½</span>`
            : isRumorPin
              ? `<span title="Rumor / Incerto" style="position:absolute;right:-4px;top:-4px;width:15px;height:15px;border-radius:9999px;background:#18181f;border:1.5px solid #fbbf24;display:flex;align-items:center;justify-content:center;color:#fbbf24;font-size:10px;font-weight:800;box-shadow:0 2px 6px rgba(0,0,0,0.6);">?</span>`
              : "";
      const radarHtml = isSelected
        ? `<span class="chronicle-pin-radar" style="--pin-color:${renderColor};" aria-hidden="true"></span>`
        : "";
      const secretHtml = isSecretPin
        ? `<span class="chronicle-pin-secret-tag">SÓ MESTRE</span>`
        : "";

      const html = isRegion
        ? `
          <div style="position:relative;
            display:inline-flex;align-items:center;gap:6px;
            padding:5px 11px;border-radius:9999px;
            background:rgba(12,12,18,0.88);
            border:${isSelected ? "2px solid #ffffff" : isSecretPin || isRumorPin ? "1.5px dashed #fbbf24" : `1.5px solid ${renderColor}`};
            color:#f4f4f5;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;
            white-space:nowrap;
            box-shadow:0 6px 18px rgba(0,0,0,0.7);
            opacity:${pinOpacity};
            transform:translate(-50%,-50%) ${isSelected ? "scale(1.08)" : "scale(1)"};
            transition:transform 150ms ease;
          ">
            ${radarHtml}
            ${secretHtml}
            <span style="display:inline-flex;color:${renderColor};">${svg}</span>
            <span>${pin.label.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</span>
            ${doorBadge}
          </div>
        `
        : `
          <div style="position:relative;
            display:flex;align-items:center;justify-content:center;
            width:32px;height:32px;border-radius:9999px;
            background:${renderColor};
            border:${isSelected ? "3px solid #ffffff" : isSecretPin || isRumorPin ? "2px dashed #fbbf24" : "2px solid rgba(17,16,20,0.9)"};
            color:#111014;
            box-shadow:${isResourceMatch ? "0 0 0 3px #fbbf24, 0 0 18px rgba(251,191,36,0.7), " : ""}0 6px 14px rgba(0,0,0,0.55);
            opacity:${pinOpacity};
            transform:${isSelected ? "scale(1.15)" : isResourceMatch ? "scale(1.12)" : "scale(1)"};
            transition:transform 150ms ease;
          ">${radarHtml}${secretHtml}${svg}${doorBadge}</div>
        `;

      const icon = L.divIcon({
        html,
        className: "chronicle-leaflet-pin",
        iconSize: isRegion ? [0, 0] : [32, 32],
        iconAnchor: isRegion ? [0, 0] : [16, 16],
      });

      const marker = L.marker([pin.lat, pin.lng], {
        icon,
        draggable: canDrag,
        interactive: !isBrushMode,
        pane: isAlwaysVisible ? "alwaysVisiblePane" : "markerPane",
      });
      marker.bindTooltip(
        tooltipText(
          `${pin.label}${isDepletedPin ? " (Esgotado)" : isPartialPin ? " (Parcial)" : ""}${isRumorPin ? " (Rumor ?)" : ""}${isSecretPin ? " (Oculto)" : isAlwaysVisible ? " (Sempre Visível)" : ""}`
        ),
        { direction: "top", offset: [0, isRegion ? -16 : -14] }
      );
      marker.on("click", (ev) => {
        L.DomEvent.stopPropagation(ev);
        if (ev.originalEvent.altKey) {
          callbacksRef.current.onMapPing?.(ev.latlng.lat, ev.latlng.lng);
          return;
        }
        if (callbacksRef.current.placingMode === "route") {
          callbacksRef.current.onMapClick(pin.lat, pin.lng);
          return;
        }
        if (callbacksRef.current.placingMode !== "none") {
          callbacksRef.current.onMapClick(ev.latlng.lat, ev.latlng.lng);
          return;
        }
        callbacksRef.current.onSelectPin(pin.id);
      });
      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        callbacksRef.current.onPinMove(pin.id, pos.lat, pos.lng);
      });
      marker.addTo(group);
    }

    // Render saved routes (polylines)
    for (const route of routes) {
      if (!isVisibleAtZoom(route.minZoom, route.maxZoom)) continue;
      const routeLatLngs = toLeafletLatLngs(route.points);
      if (routeLatLngs.length < 2) continue;
      const isSelected = route.id === selectedRouteId;
      const isHoverOnly = route.displayMode === "hover" && !isSelected;
      const baseOpacity = route.isVisible ? (isSelected ? 1 : isHoverOnly ? 0.25 : 0.88) : 0.45;
      const line = L.polyline(routeLatLngs, {
        color: route.color || "#f59e0b",
        weight: isSelected ? Math.min(14, (route.weight || 3) + 2) : route.weight || 3,
        dashArray: route.style === "dashed" ? "10 8" : undefined,
        opacity: baseOpacity,
        interactive: !isBrushMode && placingMode !== "ruler",
      });
      if (isHoverOnly) {
        line.on("mouseover", () => line.setStyle({ opacity: 0.95 }));
        line.on("mouseout", () => line.setStyle({ opacity: baseOpacity }));
      }
      line.bindTooltip(
        tooltipText(`${route.name}${!route.isVisible ? " (Oculta)" : ""}`),
        { sticky: true }
      );
      line.on("click", (ev) => {
        L.DomEvent.stopPropagation(ev);
        if (ev.originalEvent.altKey) {
          callbacksRef.current.onMapPing?.(ev.latlng.lat, ev.latlng.lng);
          return;
        }
        if (callbacksRef.current.placingMode !== "none") {
          callbacksRef.current.onMapClick(ev.latlng.lat, ev.latlng.lng);
          return;
        }
        callbacksRef.current.onSelectRoute?.(route.id);
      });
      line.addTo(group);

      if (route.directional) {
        const routeColor = route.color || "#f59e0b";
        for (let i = 1; i < routeLatLngs.length; i++) {
          const [lat1, lng1] = routeLatLngs[i - 1];
          const [lat2, lng2] = routeLatLngs[i];
          const midLat = (lat1 + lat2) / 2;
          const midLng = (lng1 + lng2) / 2;
          const p1 = map.latLngToLayerPoint([lat1, lng1]);
          const p2 = map.latLngToLayerPoint([lat2, lng2]);
          const angleDeg = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
          const arrowIcon = L.divIcon({
            className: "",
            iconSize: [16, 16],
            iconAnchor: [8, 8],
            html: `<div style="width:16px;height:16px;display:flex;align-items:center;justify-content:center;transform:rotate(${angleDeg}deg);color:${escapeHtml(routeColor)};filter:drop-shadow(0 1px 2px rgba(0,0,0,0.9));"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M5 3l14 9-14 9V3z"/></svg></div>`,
          });
          L.marker([midLat, midLng], {
            icon: arrowIcon,
            interactive: false,
          }).addTo(group);
        }
      }
    }

    // Render Map Typography Labels
    for (const lbl of labels) {
      if (!isVisibleAtZoom(lbl.minZoom, lbl.maxZoom)) continue;
      const isSelected = lbl.id === selectedLabelId;
      const fontSize = lbl.size === "lg" ? "20px" : lbl.size === "sm" ? "11px" : "15px";
      const fontFamily =
        lbl.font === "serif"
          ? "'Cinzel', 'Marcellus', Georgia, serif"
          : lbl.font === "mono"
            ? "ui-monospace, SFMono-Regular, Menlo, monospace"
            : "inherit";
      const textShadow = lbl.outline
        ? "0 1px 3px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.85)"
        : "none";
      const labelIcon = L.divIcon({
        className: "chronicle-leaflet-pin",
        iconSize: [0, 0],
        iconAnchor: [0, 0],
        html: `<div style="transform:translate(-50%,-50%);white-space:nowrap;font-size:${fontSize};font-family:${fontFamily};font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${escapeHtml(lbl.color || "#eee9e2")};text-shadow:${textShadow};opacity:${lbl.isVisible ? 0.92 : 0.45};border:${isSelected ? "1px dashed #fbbf24" : "none"};padding:2px 6px;border-radius:6px;">${escapeHtml(lbl.text)}</div>`,
      });
      const lblMarker = L.marker([lbl.lat, lbl.lng], {
        icon: labelIcon,
        draggable: (isStoryteller || isCollaborativePlayerMap) && placingMode === "none",
        interactive: !isBrushMode,
      });
      lblMarker.on("click", (ev) => {
        L.DomEvent.stopPropagation(ev);
        if (callbacksRef.current.placingMode !== "none") {
          callbacksRef.current.onMapClick(ev.latlng.lat, ev.latlng.lng);
          return;
        }
        callbacksRef.current.onSelectLabel?.(lbl.id);
      });
      lblMarker.on("dragend", () => {
        const pos = lblMarker.getLatLng();
        callbacksRef.current.onLabelMove?.(lbl.id, pos.lat, pos.lng);
      });
      lblMarker.addTo(group);
    }

    for (const sketch of showSketches ? sketches : []) {
      const latLngs = toLeafletLatLngs(sketch.points);
      if (latLngs.length < 2) continue;
      const canErase =
        placingMode === "sketch-erase" &&
        (isStoryteller || (Boolean(currentUserId) && sketch.createdBy === currentUserId));
      const canSelect = placingMode === "none" && canSelectSketch;
      const isSelected = sketch.id === selectedSketchId;
      const stroke = L.polyline(latLngs, {
        color: sketch.color || "#d4a359",
        weight: Math.max(1, Math.min(20, sketch.weight || 3)) + (isSelected ? 3 : 0),
        opacity: 0.9,
        dashArray: sketch.style === "dashed" ? "8 6" : undefined,
        lineCap: "round",
        lineJoin: "round",
        interactive: placingMode === "sketch-erase" || canSelect,
      });
      if (canSelect) {
        stroke.on("click", (ev) => {
          L.DomEvent.stopPropagation(ev);
          callbacksRef.current.onSelectSketch?.(sketch.id);
        });
      }
      if (placingMode === "sketch-erase") {
        stroke.bindTooltip(
          tooltipText(
            canErase
              ? "Clique para apagar traço"
              : `Traço de ${sketch.createdByName || "outro jogador"} (apenas autor ou Mestre pode apagar)`
          ),
          { sticky: true }
        );
        stroke.on("click", (ev) => {
          L.DomEvent.stopPropagation(ev);
          if (canErase) {
            callbacksRef.current.onDeleteSketch?.(sketch.id);
          }
        });
        stroke.on("mouseover", () => {
          if (canErase && isErasingSketchRef.current) {
            callbacksRef.current.onDeleteSketch?.(sketch.id);
            return;
          }
          if (canErase) stroke.setStyle({ opacity: 0.45, color: "#ef4444" });
        });
        stroke.on("mouseout", () => {
          if (canErase) stroke.setStyle({ opacity: 0.9, color: sketch.color || "#d4a359" });
        });
      }
      stroke.addTo(group);
    }

    for (const pending of showSketches ? pendingSketches : []) {
      const latLngs = toLeafletLatLngs(pending.points);
      if (latLngs.length < 2) continue;
      L.polyline(latLngs, {
        color: pending.color || "#d4a359",
        weight: Math.max(1, Math.min(20, pending.weight || 3)),
        opacity: 0.75,
        dashArray: pending.style === "dashed" ? "8 6" : undefined,
        lineCap: "round",
        lineJoin: "round",
        interactive: false,
      }).addTo(group);
    }

    // Render live draggable vertices when editing a polygon or route
    if (editingGeometry && editingGeometry.points.length > 0) {
      editingGeometry.points.forEach((pt, idx) => {
        const handleIcon = L.divIcon({
          className: "",
          iconSize: [14, 14],
          iconAnchor: [7, 7],
          html: `<div style="width:14px;height:14px;border-radius:9999px;background:#f59e0b;border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.8);cursor:grab;"></div>`,
        });
        const vMarker = L.marker([pt.lat, pt.lng], {
          icon: handleIcon,
          draggable: true,
          pane: "alwaysVisiblePane",
        });
        vMarker.bindTooltip(`Vértice ${idx + 1} (arraste)`, { direction: "top" });
        vMarker.on("dragend", () => {
          const pos = vMarker.getLatLng();
          const next = editingGeometry.points.map((p, i) =>
            i === idx ? { lat: pos.lat, lng: pos.lng } : p
          );
          callbacksRef.current.onGeometryPointsChange?.(next);
        });
        vMarker.addTo(group);
      });
    }
  }, [
    pins,
    zones,
    routes,
    labels,
    sketches,
    pendingSketches,
    mapReadySeq,
    fog.partyToken,
    selectedPinId,
    selectedRouteId,
    selectedSketchId,
    canSelectSketch,
    selectedLabelId,
    editingGeometry,
    currentZoom,
    isStoryteller,
    isCollaborativePlayerMap,
    currentUserId,
    placingMode,
    showSketches,
    highlightedResource,
  ]);

  // Cursor updates should only redraw the draft, leaving saved features mounted.
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    if (!L || !map || (placingMode !== "polygon" && placingMode !== "route")) return;

    const group = L.layerGroup().addTo(map);
    if (placingMode === "polygon" && draftPolygonPoints.length > 0) {
      const latLngs = toLeafletLatLngs(draftPolygonPoints);
      const cursorLatLng: LType.LatLngTuple | null = draftCursor
        ? [draftCursor.lat, draftCursor.lng]
        : null;
      const preview = cursorLatLng && latLngs.length > 0 ? [...latLngs, cursorLatLng] : latLngs;

      if (preview.length >= 3) {
        L.polygon(preview, {
          color: "#f59e0b",
          weight: 2.5,
          dashArray: "6 6",
          fillColor: "#f59e0b",
          fillOpacity: 0.14,
          interactive: false,
        }).addTo(group);
      } else if (preview.length >= 2) {
        L.polyline(preview, {
          color: "#f59e0b",
          weight: 2.5,
          dashArray: "6 6",
          interactive: false,
        }).addTo(group);
      }

      latLngs.forEach((pt, idx) => {
        const vertex = L.circleMarker(pt, {
          radius: 6,
          color: "#ffffff",
          weight: 2,
          fillColor: "#f59e0b",
          fillOpacity: 1,
          interactive: false,
        });
        vertex.bindTooltip(`Ponto ${idx + 1}`, { permanent: false, direction: "top" });
        vertex.addTo(group);
      });

      if (cursorLatLng) {
        L.circleMarker(cursorLatLng, {
          radius: 4,
          color: "#f59e0b",
          weight: 1.5,
          fillColor: "#f59e0b",
          fillOpacity: 0.6,
          interactive: false,
        }).addTo(group);
      }
    }

    // Render live route draft
    if (placingMode === "route" && draftRoutePoints.length > 0) {
      const latLngs = toLeafletLatLngs(draftRoutePoints);
      const cursorLatLng: LType.LatLngTuple | null = draftCursor
        ? [draftCursor.lat, draftCursor.lng]
        : null;
      const preview = cursorLatLng && latLngs.length > 0 ? [...latLngs, cursorLatLng] : latLngs;
      if (preview.length >= 2) {
        L.polyline(preview, {
          color: "#f59e0b",
          weight: 3,
          dashArray: "8 6",
          interactive: false,
        }).addTo(group);
      }
      latLngs.forEach((pt, idx) => {
        const vertex = L.circleMarker(pt, {
          radius: 5,
          color: "#ffffff",
          weight: 2,
          fillColor: "#f59e0b",
          fillOpacity: 1,
          interactive: false,
        });
        vertex.bindTooltip(`Ponto ${idx + 1}`, { permanent: false, direction: "top" });
        vertex.addTo(group);
      });
    }

    return () => { group.remove(); };
  }, [mapReadySeq, placingMode, draftPolygonPoints, draftRoutePoints, draftCursor]);

  const grid = previewHexOverlay ?? config.hexOverlay;
  const gridScale = config.pixelsPerMeter;
  const party = showHexParty ? fog.partyToken : null;
  const [gridNeedsZoom, setGridNeedsZoom] = useState(false);
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!map || !L || !grid || !showHexOverlay || blankCanvas || grid.mode !== config.mode) {
      setGridNeedsZoom(false);
      return;
    }
    const outline = L.polygon([], {
      className: "chronicle-hex-overlay",
      pane: "referencePane",
      interactive: false,
      fill: false,
      color: "#edc488",
      opacity: 0.46,
      weight: 1,
    }).addTo(map);
    const point = previewHexOverlay ? { lat: grid.originLat, lng: grid.originLng } : party?.enabled ? party : null;
    const active = point && hexOverlayCell(grid, point, gridScale);
    const highlight = active ? L.polygon(active.vertices.map(({ lat, lng }) => [lat, lng] as LType.LatLngTuple), {
      className: "chronicle-hex-origin",
      pane: "referencePane",
      interactive: false,
      color: "#ffe2a8",
      weight: 2,
      fillColor: "#ac6335",
      fillOpacity: 0.18,
    }) : null;
    const coordinate = active && point ? L.marker([point.lat, point.lng], {
      interactive: false,
      keyboard: false,
      icon: L.divIcon({
        className: "chronicle-hex-coordinate",
        iconSize: [0, 0],
        iconAnchor: [0, 0],
        html: `<span>${previewHexOverlay ? "Origem" : "Grupo"} · Q ${active.q} · R ${active.r}</span>`,
      }),
    }) : null;
    const redraw = () => {
      if (mapRef.current !== map) return;
      const bounds = map.getBounds();
      const cells = hexOverlayCells(grid, {
        south: bounds.getSouth(), west: bounds.getWest(),
        north: bounds.getNorth(), east: bounds.getEast(),
      }, gridScale);
      outline.setLatLngs(cells.map(cell => cell.map(point => [point.lat, point.lng] as LType.LatLngTuple)));
      if (cells.length) {
        highlight?.addTo(map);
        coordinate?.addTo(map);
      } else {
        highlight?.remove();
        coordinate?.remove();
      }
      setGridNeedsZoom(cells.length === 0);
    };
    redraw();
    map.on("moveend resize", redraw);
    return () => {
      map.off("moveend resize", redraw);
      outline.remove();
      highlight?.remove();
      coordinate?.remove();
    };
  }, [grid, gridScale, config.mode, showHexOverlay, blankCanvas, mapReadySeq, party, previewHexOverlay]);

  // Render Hexcrawl layer on blankCanvas (always beneath pins/routes/sketches)
  useEffect(() => {
    const L = leafletRef.current;
    const hexGroup = hexLayerRef.current;
    if (!L || !hexGroup) return;

    hexGroup.clearLayers();
    if (!blankCanvas || !showHexGrid) return;

    const hexByKey = new Map<string, CampaignMapHex>();
    for (const h of hexes) {
      hexByKey.set(hexKey(h.q, h.r), h);
    }
    const refugeNames = new Map<string, string[]>();
    const bases = refuges ?? (hexByKey.has("0_0") ? [] : [{ q: 0, r: 0, name: refugeName }]);
    for (const { q, r, name } of bases) {
      const key = hexKey(q, r);
      const names = [...(refugeNames.get(key) ?? []), name];
      refugeNames.set(key, names);
      const sector = hexByKey.get(key);
      hexByKey.set(key, {
        id: key, campaignId: "", mapId: "player_map", q, r, danger: "safe",
        certainty: "confirmed", looted: false, resources: {}, notes: "", createdBy: null,
        ...sector, name: names.join(" / "), biome: "refuge",
      });
    }

    for (const [key, hex] of hexByKey.entries()) {
      const meta = HEX_BIOME_MAP[hex.biome] ?? HEX_BIOME_MAP.plains;
      const isSelected = selectedHexId === key;
      const isMatch = Boolean(
        highlightedResource && hexHasAvailableResource(hex, highlightedResource)
      );
      const isDimmed = Boolean(highlightedResource && !isMatch);
      const isRumor = hex.certainty === "rumor";

      const verts = hexPolygonVertices(hex.q, hex.r, HEX_RADIUS * 0.965);
      const latLngs = verts.map((v) => [v.lat, v.lng] as LType.LatLngTuple);

      const poly = L.polygon(latLngs, {
        pane: "hexPane",
        color: isSelected
          ? "#ffffff"
          : isMatch
            ? "#fbbf24"
            : hex.looted
              ? "#52525b"
              : meta.borderColor,
        weight: isSelected ? 3 : isMatch ? 3.2 : 1.5,
        opacity: isDimmed ? 0.35 : isRumor ? 0.78 : 0.9,
        dashArray: isRumor ? "6 5" : undefined,
        fillColor: hex.looted ? "#18181b" : meta.fillColor,
        fillOpacity: isDimmed ? 0.12 : isMatch ? 0.48 : hex.looted ? 0.22 : 0.34,
        className: cn(isSelected && "chronicle-hex-selected", isMatch && "chronicle-hex-highlight"),
      });

      poly.on("click", (ev) => {
        if (callbacksRef.current.placingMode !== "none") return;
        L.DomEvent.stopPropagation(ev);
        callbacksRef.current.onSelectHex?.({
          q: hex.q,
          r: hex.r,
          key,
          isFrontier: false,
        });
      });

      poly.bindTooltip(tooltipText(hex.name || meta.shortLabel), {
        direction: "top",
        sticky: true,
      });

      poly.addTo(hexGroup);

      const center = axialToLatLng(hex.q, hex.r, HEX_RADIUS);
      const activeResDots = HEX_RESERVE_KEYS.filter((rk) => {
        const st = hex.resources?.[rk];
        return st === "available" || st === "scarce";
      })
        .map((rk) => {
          const rMeta = HEX_RESERVE_META[rk];
          const isScarce = hex.resources?.[rk] === "scarce";
          return `<span title="${rMeta.label}${isScarce ? " (Escasso)" : ""}" style="width:6px;height:6px;border-radius:9999px;background:${rMeta.color};opacity:${isScarce ? 0.55 : 1};border:1px solid #09090d;"></span>`;
        })
        .join("");

      const dangerBadge =
        hex.danger === "dangerous" || hex.danger === "deadly"
          ? `<span title="${HEX_DANGER_META[hex.danger].label}" style="width:6px;height:6px;border-radius:9999px;background:${HEX_DANGER_META[hex.danger].color};border:1px solid #09090d;"></span>`
          : "";

      const displayName = (hex.name || meta.shortLabel)
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      const labelHtml = `
        <div class="chronicle-hex-label" style="opacity:${isDimmed ? 0.45 : hex.looted ? 0.55 : 0.95};">
          <div style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:9999px;background:rgba(12,12,16,0.78);border:1px solid ${hex.looted ? "#52525b" : meta.borderColor};color:${hex.looted ? "#a1a1aa" : meta.accentColor};">
            ${meta.svg}
          </div>
          <span class="chronicle-hex-label-name" style="${hex.looted ? "text-decoration:line-through;color:#a1a1aa;" : ""}">${displayName}${isRumor ? " ?" : ""}</span>
          ${activeResDots || dangerBadge ? `<div style="display:flex;align-items:center;gap:2px;">${activeResDots}${dangerBadge}</div>` : ""}
        </div>
      `;

      const centerMarker = L.marker([center.lat, center.lng], {
        interactive: false,
        icon: L.divIcon({
          html: labelHtml,
          className: "chronicle-leaflet-pin",
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        }),
      });
      centerMarker.addTo(hexGroup);
    }

    const frontier = computeFrontierHexes(hexByKey.keys());
    for (const f of frontier) {
      const isSelected = selectedHexId === f.key;
      const verts = hexPolygonVertices(f.q, f.r, HEX_RADIUS * 0.965);
      const latLngs = verts.map((v) => [v.lat, v.lng] as LType.LatLngTuple);

      const poly = L.polygon(latLngs, {
        pane: "hexPane",
        color: isSelected ? "#fbbf24" : "#a1a1aa",
        weight: isSelected ? 2.5 : 1,
        opacity: isSelected ? 0.95 : 0.2,
        dashArray: "4 6",
        fillColor: "#18181b",
        fillOpacity: isSelected ? 0.25 : 0.04,
        className: isSelected ? "chronicle-hex-frontier chronicle-hex-selected" : "chronicle-hex-frontier",
      });

      poly.on("mouseover", () => {
        if (callbacksRef.current.placingMode === "none" && selectedHexId !== f.key) {
          poly.setStyle({ opacity: 0.68, fillOpacity: 0.18 });
        }
      });
      poly.on("mouseout", () => {
        if (selectedHexId !== f.key) {
          poly.setStyle({ opacity: 0.2, fillOpacity: 0.04 });
        }
      });
      poly.on("click", (ev) => {
        if (callbacksRef.current.placingMode !== "none") return;
        L.DomEvent.stopPropagation(ev);
        callbacksRef.current.onSelectHex?.({
          q: f.q,
          r: f.r,
          key: f.key,
          isFrontier: true,
        });
      });

      poly.addTo(hexGroup);
    }
  }, [
    blankCanvas,
    showHexGrid,
    hexes,
    selectedHexId,
    highlightedResource,
    refugeName,
    refuges,
    mapReadySeq,
  ]);

  // Imperative zoom command from custom bottom-left zoom pill
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !zoomCommand) return;
    if (zoomCommand.delta > 0) map.zoomIn();
    else if (zoomCommand.delta < 0) map.zoomOut();
  }, [zoomCommand]);

  // Render distance & travel-time ruler overlay (line or radius) + calibration marker
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const rulerGroup = rulerLayerRef.current;
    if (!L || !map || !rulerGroup) return;

    rulerGroup.clearLayers();
    if (placingMode === "calibrate" && calibrateStart) {
      L.circleMarker([calibrateStart.lat, calibrateStart.lng], {
        radius: 6,
        color: "#ffffff",
        weight: 2,
        fillColor: "#10b981",
        fillOpacity: 1,
        interactive: false,
      })
        .bindTooltip("Ponto A da calibração — clique no Ponto B", {
          permanent: true,
          direction: "top",
          offset: [0, -8],
        })
        .addTo(rulerGroup);
      return;
    }

    if (placingMode !== "ruler" || !rulerPoints) return;

    const { start, end } = rulerPoints;
    const moved = Math.hypot(end.lat - start.lat, end.lng - start.lng) > 1e-7;
    const isImg = config.mode === "image" && Boolean(config.imageUrl);

    L.circleMarker([start.lat, start.lng], {
      radius: 5,
      color: "#ffffff",
      weight: 2,
      fillColor: "#fbbf24",
      fillOpacity: 1,
      interactive: false,
    }).addTo(rulerGroup);

    if (moved) {
      if (rulerShape === "radius") {
        const radiusVal = isImg
          ? Math.hypot(end.lat - start.lat, end.lng - start.lng)
          : map.distance([start.lat, start.lng], [end.lat, end.lng]);
        L.circle([start.lat, start.lng], {
          radius: radiusVal,
          color: "#fbbf24",
          weight: 2,
          dashArray: "6 6",
          fillColor: "#fbbf24",
          fillOpacity: 0.12,
          interactive: false,
        }).addTo(rulerGroup);
      }

      const line = L.polyline(
        [
          [start.lat, start.lng],
          [end.lat, end.lng],
        ],
        {
          color: "#fbbf24",
          weight: 3,
          dashArray: "6 6",
          interactive: false,
        }
      ).addTo(rulerGroup);

      L.circleMarker([end.lat, end.lng], {
        radius: 5,
        color: "#ffffff",
        weight: 2,
        fillColor: "#fbbf24",
        fillOpacity: 1,
        interactive: false,
      }).addTo(rulerGroup);

      const steps = showHexOverlay && grid && !blankCanvas
        ? hexOverlaySteps(grid, start, end, config.pixelsPerMeter)
        : null;
      const html = formatRulerTooltipHtml(start, end, map, isImg, {
        rulerShape,
        pixelsPerMeter: config.pixelsPerMeter,
        campaignSystem,
      });
      line
        .bindTooltip(html + (steps === null ? "" : `<div class="chronicle-hex-steps">${steps} ${steps === 1 ? "passo" : "passos"} pela grade</div>`), {
          permanent: true,
          direction: "top",
          offset: [0, -8],
          opacity: 0.96,
        })
        .openTooltip([end.lat, end.lng]);
    }
  }, [
    rulerPoints,
    calibrateStart,
    placingMode,
    rulerShape,
    config.mode,
    config.imageUrl,
    config.pixelsPerMeter,
    campaignSystem,
    showHexOverlay, grid, blankCanvas,
  ]);

  // Render real-time tactical ping ("Olhem aqui!") + off-screen edge indicator, auto-expire after 4.5s
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const pingGroup = pingLayerRef.current;
    if (!L || !map || !pingGroup) return;

    pingGroup.clearLayers();
    setOffscreenPing(null);
    if (!livePing) return;

    const ageMs = Date.now() - (livePing.createdAtMs || 0);
    if (ageMs > 6000) return;

    const safeColor = livePing.color || "#f59e0b";
    const safeName = escapeHtml(livePing.userName || "Jogador");
    const icon = L.divIcon({
      className: "",
      iconSize: [0, 0],
      iconAnchor: [0, 0],
      html: `
        <div class="chronicle-map-ping" style="--ping-color:${escapeHtml(safeColor)}">
          <div class="chronicle-map-ping-ring"></div>
          <div class="chronicle-map-ping-ring chronicle-map-ping-ring--delayed"></div>
          <div class="chronicle-map-ping-dot"></div>
          <div class="chronicle-map-ping-label">${safeName}: Olhem aqui!</div>
        </div>
      `,
    });

    const marker = L.marker([livePing.lat, livePing.lng], {
      icon,
      interactive: false,
      pane: "alwaysVisiblePane",
    });
    marker.addTo(pingGroup);

    const updateOffscreen = () => {
      const size = map.getSize();
      const targetPt = map.latLngToContainerPoint([livePing.lat, livePing.lng]);
      const hudBottom = blankCanvas ? (size.x < 640 ? 122 : 102) : 66;
      const markerInView = targetPt.y >= hudBottom && map.getBounds().contains([livePing.lat, livePing.lng]);
      marker.setOpacity(markerInView ? 1 : 0);
      if (markerInView) {
        setOffscreenPing(null);
        return;
      }
      const cx = size.x / 2;
      const cy = size.y / 2;
      const dx = targetPt.x - cx;
      const dy = targetPt.y - cy;
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      const maxX = Math.max(1, cx - 36);
      const maxY = Math.max(1, cy - 36);
      const scale = Math.max(Math.abs(dx) / maxX, Math.abs(dy) / maxY, 1);
      const px = cx + dx / scale;
      const py = cy + dy / scale;
      setOffscreenPing({
        angleDeg,
        leftPct: (px / Math.max(1, size.x)) * 100,
        topPct: (Math.max(hudBottom, py) / Math.max(1, size.y)) * 100,
        userName: livePing.userName || "Jogador",
        color: safeColor,
        lat: livePing.lat,
        lng: livePing.lng,
      });
    };

    updateOffscreen();
    map.on("move zoom resize", updateOffscreen);

    const timer = window.setTimeout(() => {
      pingGroup.clearLayers();
      setOffscreenPing(null);
    }, 4500);

    return () => {
      map.off("move zoom resize", updateOffscreen);
      window.clearTimeout(timer);
    };
  }, [blankCanvas, livePing, mapReadySeq]);

  // Smooth flyTo / flyToBounds when navigating to city, pin, or zone.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusTarget) return;
    if (focusTarget.bounds) {
      map.flyToBounds(focusTarget.bounds, {
        padding: [56, 56],
        maxZoom: 16,
        duration: 0.85,
      });
      return;
    }
    if (typeof focusTarget.lat === "number" && typeof focusTarget.lng === "number") {
      const fallbackZoom = config.mode === "image" ? 1 : 16;
      map.flyTo(
        [focusTarget.lat, focusTarget.lng],
        focusTarget.zoom ?? Math.max(map.getZoom(), fallbackZoom),
        { duration: 0.85 }
      );
    }
  }, [focusTarget, config.mode]);

  const isBrushMode = placingMode === "fog-reveal" || placingMode === "fog-hide";
  const isSketchMode = placingMode === "sketch";
  const isSketchEraseMode = placingMode === "sketch-erase";

  const appendSketchPoint = (clientX: number, clientY: number, force = false) => {
    const map = mapRef.current;
    const el = containerRef.current;
    const L = leafletRef.current;
    if (!map || !el || !L) return;

    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const prevPx = lastSketchClientPtRef.current;
    if (!force && prevPx && Math.hypot(x - prevPx.x, y - prevPx.y) < 5) {
      return;
    }
    lastSketchClientPtRef.current = { x, y };

    const latlng = map.containerPointToLatLng([x, y]);
    const currentShape = callbacksRef.current.sketchShape || "free";
    let nextPts: CampaignMapPoint[];
    if (currentShape === "free") {
      nextPts = [...sketchPointsRef.current, { lat: latlng.lat, lng: latlng.lng }];
      if (nextPts.length > 290) return;
    } else {
      if (force || !sketchOriginRef.current) {
        sketchOriginRef.current = { lat: latlng.lat, lng: latlng.lng };
        nextPts = [sketchOriginRef.current];
      } else {
        nextPts = buildShapeSketchPoints(currentShape, sketchOriginRef.current, {
          lat: latlng.lat,
          lng: latlng.lng,
        });
      }
    }
    sketchPointsRef.current = nextPts;

    const latLngTuples = nextPts.map((p) => [p.lat, p.lng] as LType.LatLngTuple);
    if (!sketchPreviewRef.current) {
      sketchPreviewRef.current = L.polyline(latLngTuples, {
        color: callbacksRef.current.sketchColor || "#d4a359",
        weight: callbacksRef.current.sketchWeight || 3,
        opacity: 0.9,
        dashArray: callbacksRef.current.sketchStyle === "dashed" ? "8 6" : undefined,
        lineCap: "round",
        lineJoin: "round",
        interactive: false,
      }).addTo(map);
    } else {
      sketchPreviewRef.current.setLatLngs(latLngTuples);
    }
  };

  useEffect(() => {
    setPendingSketches((pending) => pending.length > 0 ? [] : pending);
  }, [sketches]);

  const finishSketchStroke = () => {
    if (!isSketchingRef.current) return;
    isSketchingRef.current = false;
    lastSketchClientPtRef.current = null;
    sketchOriginRef.current = null;
    let pts = sketchPointsRef.current;
    sketchPointsRef.current = [];
    if (sketchPreviewRef.current) {
      sketchPreviewRef.current.remove();
      sketchPreviewRef.current = null;
    }
    if ((callbacksRef.current.sketchShape || "free") === "free" && pts.length >= 3) {
      pts = smoothSketchPoints(pts, 290);
    }
    if (pts.length >= 2) {
      const tempId = `pending-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      setPendingSketches((prev) => [
        ...prev,
        {
          id: tempId,
          points: pts,
          color: callbacksRef.current.sketchColor || "#d4a359",
          weight: callbacksRef.current.sketchWeight || 3,
          style: callbacksRef.current.sketchStyle || "solid",
        },
      ]);
      callbacksRef.current.onCreateSketch?.(pts);
    }
  };

  const eraseSketchesNearClientPoint = (clientX: number, clientY: number, performErase: boolean) => {
    const map = mapRef.current;
    const el = containerRef.current;
    if (!map || !el) return;

    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    setEraserCursor({ x, y });

    if (!performErase || !callbacksRef.current.showSketches) return;

    const gm = callbacksRef.current.isStoryteller;
    const uid = callbacksRef.current.currentUserId;
    for (const sketch of callbacksRef.current.sketches) {
      if (erasedSketchIdsRef.current.has(sketch.id)) continue;
      const canErase = gm || (Boolean(uid) && sketch.createdBy === uid);
      if (!canErase || sketch.points.length < 2) continue;

      const hitRadius = 16 + (sketch.weight || 3) / 2;
      let hit = false;
      for (let i = 1; i < sketch.points.length; i++) {
        const a = map.latLngToContainerPoint([sketch.points[i - 1].lat, sketch.points[i - 1].lng]);
        const b = map.latLngToContainerPoint([sketch.points[i].lat, sketch.points[i].lng]);
        if (distancePointToSegmentPx(x, y, a.x, a.y, b.x, b.y) <= hitRadius) {
          hit = true;
          break;
        }
      }
      if (hit) {
        erasedSketchIdsRef.current.add(sketch.id);
        callbacksRef.current.onDeleteSketch?.(sketch.id);
      }
    }
  };

  const emitBrushAtClientPoint = (clientX: number, clientY: number, force = false) => {
    const map = mapRef.current;
    const el = containerRef.current;
    if (!map || !el) return;

    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const latlng = map.containerPointToLatLng([x, y]);

    const pxRadius = radiusToPixels(
      map,
      latlng.lat,
      latlng.lng,
      brushRadius,
      callbacksRef.current.isImageMode
    );
    setBrushCursor({ x, y, pxRadius });

    if (!isPaintingRef.current && !force) return;

    const prev = lastPaintLatLngRef.current;
    if (!force && prev) {
      const cosLat = Math.cos((latlng.lat * Math.PI) / 180);
      const dist = callbacksRef.current.isImageMode
        ? Math.hypot(latlng.lat - prev.lat, latlng.lng - prev.lng)
        : Math.hypot(
            (latlng.lat - prev.lat) * 111320,
            (latlng.lng - prev.lng) * 111320 * cosLat
          );
      if (dist < brushRadius * 0.35) return;
    }

    lastPaintLatLngRef.current = { lat: latlng.lat, lng: latlng.lng };
    const mode = placingMode === "fog-hide" ? "hide" : "reveal";
    callbacksRef.current.onFogBrushStroke?.(latlng.lat, latlng.lng, mode);
  };

  return (
    <div
      className="relative isolate h-full w-full overflow-hidden bg-[#09090d]"
      onPointerDown={(e) => {
        if (isSketchEraseMode && e.button === 0) {
          e.preventDefault();
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
          isErasingSketchRef.current = true;
          eraseSketchesNearClientPoint(e.clientX, e.clientY, true);
          return;
        }
        if (isSketchMode && e.button === 0) {
          e.preventDefault();
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // ignore if pointer capture unsupported
          }
          isSketchingRef.current = true;
          sketchPointsRef.current = [];
          lastSketchClientPtRef.current = null;
          appendSketchPoint(e.clientX, e.clientY, true);
          return;
        }
        if (!isBrushMode || e.button !== 0) return;
        isPaintingRef.current = true;
        lastPaintLatLngRef.current = null;
        emitBrushAtClientPoint(e.clientX, e.clientY, true);
      }}
      onPointerMove={(e) => {
        if (isSketchEraseMode) {
          eraseSketchesNearClientPoint(e.clientX, e.clientY, isErasingSketchRef.current);
          return;
        }
        if (isSketchMode && isSketchingRef.current) {
          appendSketchPoint(e.clientX, e.clientY, false);
          return;
        }
        if (!isBrushMode) return;
        emitBrushAtClientPoint(e.clientX, e.clientY, false);
      }}
      onPointerUp={() => {
        isErasingSketchRef.current = false;
        erasedSketchIdsRef.current.clear();
        finishSketchStroke();
        isPaintingRef.current = false;
        lastPaintLatLngRef.current = null;
      }}
      onPointerLeave={() => {
        isErasingSketchRef.current = false;
        erasedSketchIdsRef.current.clear();
        setEraserCursor(null);
        finishSketchStroke();
        isPaintingRef.current = false;
        lastPaintLatLngRef.current = null;
        setBrushCursor(null);
      }}
    >
      {showHexOverlay && gridNeedsZoom && (
        <p role="status" className="chronicle-hex-notice">Aproxime o mapa para ver os hexágonos.</p>
      )}
      <div
        ref={containerRef}
        className={cn(
          "h-full w-full",
          blankCanvas ? "chronicle-blank-map-canvas" : "bg-[#09090d]"
        )}
        style={{
          backgroundColor: blankCanvas ? "var(--bg-base, #12100e)" : "#09090d",
          backgroundImage: blankCanvas
            ? showBlankGrid
              ? "radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--accent, #d4a359) 8%, transparent) 0%, transparent 65%), linear-gradient(to right, color-mix(in srgb, var(--border-strong, #52525b) 50%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--border-strong, #52525b) 50%, transparent) 1px, transparent 1px)"
              : "radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--accent, #d4a359) 8%, transparent) 0%, transparent 65%)"
            : undefined,
          backgroundSize: blankCanvas && showBlankGrid ? "100% 100%, 48px 48px, 48px 48px" : undefined,
          cursor: isBrushMode
            ? "none"
            : isSketchMode || isSketchEraseMode || placingMode !== "none"
              ? "crosshair"
              : "grab",
        }}
      />
      {overlayNode && blueprint && createPortal(blueprint.content, overlayNode)}
      {blankCanvas && (
        <div
          className="pointer-events-none absolute bottom-20 right-4 z-[405] flex flex-col items-center gap-1 opacity-45 select-none"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 64 64"
            className="h-14 w-14 text-[var(--accent,#d4a359)]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            <circle cx="32" cy="32" r="24" strokeDasharray="3 3" opacity="0.65" />
            <circle cx="32" cy="32" r="4" />
            <polygon points="32,4 36,28 32,24 28,28" fill="currentColor" stroke="none" />
            <polygon points="32,60 36,36 32,40 28,36" opacity="0.55" fill="currentColor" stroke="none" />
            <polygon points="4,32 28,28 24,32 28,36" opacity="0.55" fill="currentColor" stroke="none" />
            <polygon points="60,32 36,28 40,32 36,36" opacity="0.55" fill="currentColor" stroke="none" />
          </svg>
          <span className="font-mono-num text-[9px] tracking-[0.22em] text-[var(--text-secondary,#a1a1aa)]">
            N
          </span>
        </div>
      )}
      {atmosphere !== "none" && (
        <div
          className="pointer-events-none absolute inset-0 z-[410] transition-opacity duration-300"
          style={{
            background:
              atmosphere === "paranormal"
                ? "radial-gradient(circle at center, transparent 52%, rgba(126, 34, 206, 0.24) 100%)"
                : "radial-gradient(circle at center, rgba(9, 9, 13, 0.22) 0%, rgba(4, 4, 8, 0.55) 100%)",
          }}
        />
      )}
      {offscreenPing && (
        <button
          type="button"
          onClick={() => {
            mapRef.current?.flyTo([offscreenPing.lat, offscreenPing.lng], undefined, {
              duration: 0.65,
            });
          }}
          style={{
            left: `clamp(4.5rem, ${offscreenPing.leftPct}%, calc(100% - 4.5rem))`,
            top: `${offscreenPing.topPct}%`,
            borderColor: offscreenPing.color,
          }}
          className="absolute z-[510] flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full border-2 bg-[#0b0b10]/96 px-2.5 py-1 text-[11px] font-semibold text-zinc-100 shadow-2xl transition-transform hover:scale-105"
          title={`Ir para ping de ${offscreenPing.userName}`}
        >
          <span
            className="inline-block text-xs font-bold"
            style={{
              color: offscreenPing.color,
              transform: `rotate(${offscreenPing.angleDeg}deg)`,
            }}
          >
            ➤
          </span>
          <span className="max-w-24 truncate">{offscreenPing.userName}</span>
        </button>
      )}
      {isSketchEraseMode && eraserCursor && (
        <div
          className="pointer-events-none absolute z-[1000] h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-[var(--accent)] bg-[var(--accent)]/15"
          style={{
            left: eraserCursor.x,
            top: eraserCursor.y,
          }}
        />
      )}
      {isBrushMode && brushCursor && (
        <div
          className="pointer-events-none absolute z-[1000] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed"
          style={{
            left: brushCursor.x,
            top: brushCursor.y,
            width: Math.max(12, brushCursor.pxRadius * 2),
            height: Math.max(12, brushCursor.pxRadius * 2),
            borderColor: placingMode === "fog-reveal" ? "#34d399" : "#ef4444",
            backgroundColor:
              placingMode === "fog-reveal"
                ? "rgba(52, 211, 153, 0.12)"
                : "rgba(239, 68, 68, 0.12)",
          }}
        />
      )}
    </div>
  );
}
