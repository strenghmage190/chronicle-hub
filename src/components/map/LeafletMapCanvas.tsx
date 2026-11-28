"use client";

import "leaflet/dist/leaflet.css";
import type LType from "leaflet";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type {
  CampaignMapBounds,
  CampaignMapConfig,
  CampaignMapFog,
  CampaignMapPin,
  CampaignMapPoint,
  CampaignMapZone,
  MapPinCategory,
} from "@/lib/v5/types";

export type MapPlacingMode =
  | "none"
  | "pin"
  | "zone"
  | "polygon"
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
  selectedPinId: string | null;
  focusTarget: MapFocusTarget | null;
  isStoryteller: boolean;
  currentUserId: string | null;
  placingMode: MapPlacingMode;
  brushRadius: number;
  draftPolygonPoints?: CampaignMapPoint[];
  onSelectPin: (pinId: string) => void;
  onSelectZone: (zoneId: string) => void;
  onPinMove: (pinId: string, lat: number, lng: number) => void;
  onPartyTokenMove?: (lat: number, lng: number) => void;
  onFogBrushStroke?: (lat: number, lng: number, mode: "reveal" | "hide") => void;
  onMapClick: (lat: number, lng: number) => void;
  onViewportChange?: (snapshot: MapViewportSnapshot) => void;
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

export function LeafletMapCanvas({
  config,
  fog,
  pins,
  zones,
  selectedPinId,
  focusTarget,
  isStoryteller,
  currentUserId,
  placingMode,
  brushRadius,
  draftPolygonPoints = [],
  onSelectPin,
  onSelectZone,
  onPinMove,
  onPartyTokenMove,
  onFogBrushStroke,
  onMapClick,
  onViewportChange,
}: LeafletMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fogCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fogPatternRef = useRef<CanvasPattern | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);
  const layersRef = useRef<LType.LayerGroup | null>(null);
  const overlayTilesRef = useRef<LType.LayerGroup | null>(null);
  const isPaintingRef = useRef(false);
  const lastPaintLatLngRef = useRef<{ lat: number; lng: number } | null>(null);
  const [brushCursor, setBrushCursor] = useState<{ x: number; y: number; pxRadius: number } | null>(
    null
  );
  const [draftCursor, setDraftCursor] = useState<{ lat: number; lng: number } | null>(null);

  const callbacksRef = useRef({
    onSelectPin,
    onSelectZone,
    onPinMove,
    onPartyTokenMove,
    onFogBrushStroke,
    onMapClick,
    onViewportChange,
    placingMode,
    brushRadius,
    fog,
    isStoryteller,
    isImageMode: config.mode === "image" && Boolean(config.imageUrl),
  });
  callbacksRef.current = {
    onSelectPin,
    onSelectZone,
    onPinMove,
    onPartyTokenMove,
    onFogBrushStroke,
    onMapClick,
    onViewportChange,
    placingMode,
    brushRadius,
    fog,
    isStoryteller,
    isImageMode: config.mode === "image" && Boolean(config.imageUrl),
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
        mapRef.current.remove();
        mapRef.current = null;
      }

      const useImage = config.mode === "image" && Boolean(config.imageUrl);
      const tile = TILE_URLS[config.tileStyle] ?? TILE_URLS.dark;

      const map = L.map(containerRef.current, {
        crs: useImage ? L.CRS.Simple : L.CRS.EPSG3857,
        minZoom: useImage ? -2 : 2,
        maxZoom: useImage ? 4 : tile.maxZoom,
        zoomControl: false,
        attributionControl: !useImage,
        maxBoundsViscosity: !useImage && hasTerrainBounds ? 0.85 : 0,
      });

      L.control.zoom({ position: "bottomleft" }).addTo(map);

      if (useImage && config.imageUrl) {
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

      const group = L.layerGroup().addTo(map);
      layersRef.current = group;
      mapRef.current = map;

      const emitViewport = () => {
        if (!callbacksRef.current.onViewportChange) return;
        const c = map.getCenter();
        const b = map.getBounds();
        callbacksRef.current.onViewportChange({
          lat: c.lat,
          lng: c.lng,
          zoom: map.getZoom(),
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
      redrawFog();

      map.on("move zoom viewreset resize", redrawFog);
      map.on("moveend zoomend", () => {
        emitViewport();
        redrawFog();
      });

      map.on("click", (ev: LType.LeafletMouseEvent) => {
        const mode = callbacksRef.current.placingMode;
        if (mode !== "none" && mode !== "fog-reveal" && mode !== "fog-hide") {
          callbacksRef.current.onMapClick(ev.latlng.lat, ev.latlng.lng);
        }
      });

      map.on("mousemove", (ev: LType.LeafletMouseEvent) => {
        if (callbacksRef.current.placingMode === "polygon") {
          setDraftCursor({ lat: ev.latlng.lat, lng: ev.latlng.lng });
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
    };
  }, [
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

  // Enable/disable map dragging when in Fog Brush mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (placingMode === "fog-reveal" || placingMode === "fog-hide") {
      map.dragging.disable();
    } else {
      map.dragging.enable();
      setBrushCursor(null);
      isPaintingRef.current = false;
      lastPaintLatLngRef.current = null;
    }
    if (placingMode !== "polygon") setDraftCursor(null);
  }, [placingMode]);

  // Render pins, zones (circle or polygon), party token, and live polygon draft cleanly.
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const group = layersRef.current;
    if (!L || !map || !group) return;

    group.clearLayers();
    const isBrushMode = placingMode === "fog-reveal" || placingMode === "fog-hide";

    for (const zone of zones) {
      const safeColor = zone.color || "#9f1239";
      const commonStyle: LType.PathOptions = {
        color: safeColor,
        weight: zone.isVisible ? 2 : 1.5,
        dashArray: zone.isVisible ? undefined : "6 6",
        fillColor: safeColor,
        fillOpacity: zone.isVisible ? 0.16 : 0.08,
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

      shapeLayer.bindTooltip(
        `${zone.name}${!zone.isVisible ? " (Oculto)" : ""}`,
        { sticky: true }
      );
      shapeLayer.on("click", (ev) => {
        L.DomEvent.stopPropagation(ev);
        if (callbacksRef.current.placingMode !== "none") {
          callbacksRef.current.onMapClick(ev.latlng.lat, ev.latlng.lng);
          return;
        }
        callbacksRef.current.onSelectZone(zone.id);
      });
      shapeLayer.addTo(group);
    }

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
        draggable: isStoryteller && placingMode === "none",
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
      const isSelected = pin.id === selectedPinId;
      const svg = CATEGORY_SVG[pin.category] ?? CATEGORY_SVG.custom;
      const safeColor = pin.color || "#d4a359";
      const isSecretPin = Boolean(pin.isSecret) || !pin.isVisible || pin.visibilityMode === "hidden";
      const isAlwaysVisible = pin.visibilityMode === "always_visible";
      const isRegion = pin.category === "city" || pin.category === "region";
      const canDrag =
        placingMode === "none" &&
        (isStoryteller || (Boolean(currentUserId) && pin.createdBy === currentUserId));

      const html = isRegion
        ? `
          <div style="
            display:inline-flex;align-items:center;gap:6px;
            padding:5px 11px;border-radius:9999px;
            background:rgba(12,12,18,0.88);
            border:${isSelected ? "2px solid #ffffff" : isSecretPin ? "1.5px dashed #fbbf24" : `1.5px solid ${safeColor}`};
            color:#f4f4f5;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;
            white-space:nowrap;
            box-shadow:0 6px 18px rgba(0,0,0,0.7);
            opacity:${!isSecretPin ? 1 : 0.72};
            transform:translate(-50%,-50%) ${isSelected ? "scale(1.08)" : "scale(1)"};
            transition:transform 150ms ease;
          ">
            <span style="display:inline-flex;color:${safeColor};">${svg}</span>
            <span>${pin.label.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</span>
          </div>
        `
        : `
          <div style="
            display:flex;align-items:center;justify-content:center;
            width:32px;height:32px;border-radius:9999px;
            background:${safeColor};
            border:${isSelected ? "3px solid #ffffff" : !isSecretPin ? "2px solid rgba(17,16,20,0.9)" : "2px dashed #fbbf24"};
            color:#111014;
            box-shadow:0 6px 14px rgba(0,0,0,0.55);
            opacity:${!isSecretPin ? 1 : 0.72};
            transform:${isSelected ? "scale(1.15)" : "scale(1)"};
            transition:transform 150ms ease;
          ">${svg}</div>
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
        `${pin.label}${isSecretPin ? " (Oculto)" : isAlwaysVisible ? " (Sempre Visível)" : ""}`,
        { direction: "top", offset: [0, isRegion ? -16 : -14] }
      );
      marker.on("click", (ev) => {
        L.DomEvent.stopPropagation(ev);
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
  }, [
    pins,
    zones,
    fog.partyToken,
    selectedPinId,
    isStoryteller,
    currentUserId,
    placingMode,
    draftPolygonPoints,
    draftCursor,
  ]);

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
      className="relative h-full w-full overflow-hidden bg-[#09090d]"
      onPointerDown={(e) => {
        if (!isBrushMode || e.button !== 0) return;
        isPaintingRef.current = true;
        lastPaintLatLngRef.current = null;
        emitBrushAtClientPoint(e.clientX, e.clientY, true);
      }}
      onPointerMove={(e) => {
        if (!isBrushMode) return;
        emitBrushAtClientPoint(e.clientX, e.clientY, false);
      }}
      onPointerUp={() => {
        isPaintingRef.current = false;
        lastPaintLatLngRef.current = null;
      }}
      onPointerLeave={() => {
        isPaintingRef.current = false;
        lastPaintLatLngRef.current = null;
        setBrushCursor(null);
      }}
    >
      <div
        ref={containerRef}
        className={cn("h-full w-full bg-[#09090d]")}
        style={{
          backgroundColor: "#09090d",
          cursor: isBrushMode
            ? "none"
            : placingMode !== "none"
              ? "crosshair"
              : "grab",
        }}
      />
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
