"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudFog,
  Compass,
  Crosshair,
  DoorOpen,
  Droplets,
  Eraser,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Landmark,
  Layers,
  Leaf,
  Link2,
  List,
  Lock,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  MousePointer2,
  Navigation,
  Paintbrush,
  PawPrint,
  Pencil,
  Plus,
  Radio,
  RotateCcw,
  Ruler,
  Search,
  Settings2,
  Sparkles,
  Spline,
  Tent,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Users,
  X,
  ZoomIn,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ComponentType, type FormEvent } from "react";
import type { GeocodeResult } from "@/app/api/geocode/route";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { FogSeal } from "@/components/rpg";
import { DetailDrawer, InfoboxRow } from "@/components/ui/DetailDrawer";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { runOptimisticWrite } from "@/lib/firebase/optimisticWrite";
import {
  publishMapCamera,
  publishMapPing,
  publishSpotlight,
  subscribeMapCamera,
  subscribeMapPing,
} from "@/lib/firebase/live";
import {
  computeRouteLengthMeters,
  createMapLabel,
  createMapPin,
  createMapRoute,
  createMapZone,
  DEFAULT_MAP_CONFIG,
  DEFAULT_MAP_FOG,
  deleteMapLabel,
  deleteMapPin,
  deleteMapRoute,
  deleteMapZone,
  isPointRevealedByFog,
  MAP_LAYERS,
  normalizeMapId,
  normalizeMapLayer,
  saveMapConfig,
  saveMapFog,
  subscribeMapConfig,
  subscribeMapFog,
  subscribeMapLabels,
  subscribeMapPins,
  subscribeMapRoutes,
  subscribeMapZones,
  updateMapLabel,
  updateMapPin,
  updateMapRoute,
  updateMapZone,
} from "@/lib/firebase/map";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  CampaignMapBounds,
  CampaignMapConfig,
  CampaignMapFog,
  CampaignMapFogStroke,
  CampaignMapLabel,
  CampaignMapPin,
  CampaignMapPing,
  CampaignMapPoint,
  CampaignMapRoute,
  CampaignMapZone,
  MapDisplayMode,
  MapLabelFont,
  MapLabelSize,
  MapLabelsVisibility,
  MapLayerId,
  MapPinCategory,
  MapPinVisibilityMode,
  MapRouteStyle,
  NpcComposite,
} from "@/lib/v5/types";
import { buildCampaignMentionTargets } from "@/lib/wiki/mentions";
import type { MapFocusTarget, MapPlacingMode, MapViewportSnapshot } from "./LeafletMapCanvas";

const LeafletMapCanvas = dynamic(
  () => import("./LeafletMapCanvas").then((m) => m.LeafletMapCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#09090d] text-sm text-[var(--text-muted)]">
        Carregando mapa tático...
      </div>
    ),
  }
);

const PRIMARY_PIN_CATEGORIES: MapPinCategory[] = [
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

interface PinCategoryMeta {
  label: string;
  shortLabel: string;
  emoji: string;
  defaultColor: string;
  icon: ComponentType<{ className?: string }>;
}

const PIN_CATEGORY_META: Record<MapPinCategory, PinCategoryMeta> = {
  water: {
    label: "Água",
    shortLabel: "Água",
    emoji: "💧",
    defaultColor: "#38bdf8",
    icon: Droplets,
  },
  animals: {
    label: "Animais / Caça",
    shortLabel: "Animais",
    emoji: "🦌",
    defaultColor: "#fb923c",
    icon: PawPrint,
  },
  resources: {
    label: "Recursos / Suprimentos",
    shortLabel: "Recursos",
    emoji: "🌿",
    defaultColor: "#4ade80",
    icon: Leaf,
  },
  shelter: {
    label: "Refúgio / Acampamento",
    shortLabel: "Refúgio",
    emoji: "⛺",
    defaultColor: "#60a5fa",
    icon: Tent,
  },
  danger: {
    label: "Perigo / Ameaça",
    shortLabel: "Perigo",
    emoji: "⚠️",
    defaultColor: "#ef4444",
    icon: AlertTriangle,
  },
  city: {
    label: "Cidade / Região",
    shortLabel: "Cidade",
    emoji: "🏙️",
    defaultColor: "#e2e8f0",
    icon: Building2,
  },
  faction: {
    label: "Facção / Base",
    shortLabel: "Facção",
    emoji: "🏛️",
    defaultColor: "#f59e0b",
    icon: Landmark,
  },
  location: {
    label: "Local da Wiki",
    shortLabel: "Wiki",
    emoji: "📍",
    defaultColor: "#c084fc",
    icon: MapPin,
  },
  note: {
    label: "Nota Geral",
    shortLabel: "Nota",
    emoji: "📝",
    defaultColor: "#d4a359",
    icon: FileText,
  },
  // Legacy ids are normalized on read; keep their presentation for old data.
  region: {
    label: "Cidade / Região",
    shortLabel: "Cidade",
    emoji: "🏙️",
    defaultColor: "#e2e8f0",
    icon: Building2,
  },
  hunt: {
    label: "Animais / Caça",
    shortLabel: "Animais",
    emoji: "🦌",
    defaultColor: "#fb923c",
    icon: PawPrint,
  },
  haven: {
    label: "Refúgio / Acampamento",
    shortLabel: "Refúgio",
    emoji: "⛺",
    defaultColor: "#60a5fa",
    icon: Tent,
  },
  custom: {
    label: "Nota Geral",
    shortLabel: "Nota",
    emoji: "📝",
    defaultColor: "#d4a359",
    icon: FileText,
  },
  elysium: {
    label: "Elísio / Base",
    shortLabel: "Elísio",
    emoji: "✨",
    defaultColor: "#d4a359",
    icon: Sparkles,
  },
  clue: {
    label: "Pista / Mistério",
    shortLabel: "Pista",
    emoji: "🔎",
    defaultColor: "#a78bfa",
    icon: Search,
  },
};

const CITY_PRESETS = [
  { name: "São Paulo", lat: -23.5505, lng: -46.6333, zoom: 12 },
  { name: "Rio de Janeiro", lat: -22.9068, lng: -43.1729, zoom: 12 },
  { name: "Belo Horizonte", lat: -19.9167, lng: -43.9345, zoom: 12 },
  { name: "Curitiba", lat: -25.4284, lng: -49.2733, zoom: 13 },
  { name: "Porto Alegre", lat: -30.0346, lng: -51.2177, zoom: 12 },
  { name: "Salvador", lat: -12.9714, lng: -38.5014, zoom: 12 },
  { name: "Londres", lat: 51.5074, lng: -0.1278, zoom: 12 },
  { name: "Nova Orleans", lat: 29.9511, lng: -90.0715, zoom: 13 },
  { name: "Praga", lat: 50.0755, lng: 14.4378, zoom: 13 },
];

function computePolygonSummary(
  points: CampaignMapPoint[],
  isImageMode: boolean
): { lat: number; lng: number; radius: number } {
  if (points.length === 0) {
    return { lat: 0, lng: 0, radius: isImageMode ? 140 : 600 };
  }
  let sumLat = 0;
  let sumLng = 0;
  for (const pt of points) {
    sumLat += pt.lat;
    sumLng += pt.lng;
  }
  const lat = sumLat / points.length;
  const lng = sumLng / points.length;

  let maxDist = 0;
  for (const pt of points) {
    const dLat = pt.lat - lat;
    const dLng = pt.lng - lng;
    const dist = isImageMode
      ? Math.hypot(dLat, dLng)
      : Math.hypot(dLat * 111000, dLng * 111000 * Math.cos((lat * Math.PI) / 180));
    if (dist > maxDist) maxDist = dist;
  }

  return {
    lat,
    lng,
    radius: Math.max(50, Math.round(maxDist) || (isImageMode ? 140 : 600)),
  };
}

function buildCityBounds(
  lat: number,
  lng: number,
  rawBounds?: [number, number, number, number] | null
): CampaignMapBounds {
  if (rawBounds && rawBounds.length === 4) {
    const [south, north, west, east] = rawBounds;
    if (
      Number.isFinite(south) &&
      Number.isFinite(north) &&
      Number.isFinite(west) &&
      Number.isFinite(east) &&
      south < north &&
      west < east
    ) {
      return { south, west, north, east };
    }
  }
  return {
    south: lat - 0.14,
    west: lng - 0.18,
    north: lat + 0.14,
    east: lng + 0.18,
  };
}

function zoneFocusTarget(zone: CampaignMapZone, isImageMode: boolean): MapFocusTarget {
  if (zone.shape === "polygon" && (zone.points?.length ?? 0) >= 3) {
    const lats = zone.points!.map((p) => p.lat);
    const lngs = zone.points!.map((p) => p.lng);
    return {
      bounds: [
        [Math.min(...lats), Math.min(...lngs)],
        [Math.max(...lats), Math.max(...lngs)],
      ],
      seq: Date.now(),
    };
  }
  return {
    lat: zone.lat,
    lng: zone.lng,
    zoom: isImageMode ? 1 : 14,
    seq: Date.now(),
  };
}

export function TerritoryMapHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const [activeMapId, setActiveMapId] = useState<string>("main");
  const [mapHistory, setMapHistory] = useState<{ mapId: string; label: string }[]>([
    { mapId: "main", label: "Mapa Principal" },
  ]);
  const [config, setConfig] = useState<CampaignMapConfig>(DEFAULT_MAP_CONFIG);
  const [fog, setFog] = useState<CampaignMapFog>(DEFAULT_MAP_FOG);
  const [allPins, setAllPins] = useState<CampaignMapPin[]>([]);
  const [allZones, setAllZones] = useState<CampaignMapZone[]>([]);
  const [allRoutes, setAllRoutes] = useState<CampaignMapRoute[]>([]);
  const [allLabels, setAllLabels] = useState<CampaignMapLabel[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);

  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<MapPinCategory[]>([]);
  const [filterFaction, setFilterFaction] = useState<string>("all");
  const [activeLayers, setActiveLayers] = useState<Record<MapLayerId, boolean>>({
    general: true,
    political: true,
    underground: true,
    paranormal: true,
    player_notes: true,
  });

  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [selectedLabelId, setSelectedLabelId] = useState<string | null>(null);
  const [focusTarget, setFocusTarget] = useState<MapFocusTarget | null>(null);
  const [zoomCommand, setZoomCommand] = useState<{ delta: number; seq: number } | null>(null);
  const [editingGeometry, setEditingGeometry] = useState<{
    kind: "zone" | "route";
    id: string;
    points: CampaignMapPoint[];
  } | null>(null);
  const [radialMenu, setRadialMenu] = useState<{
    x: number;
    y: number;
    lat: number;
    lng: number;
  } | null>(null);
  const [currentViewport, setCurrentViewport] = useState<MapViewportSnapshot | null>(null);
  const [livePing, setLivePing] = useState<CampaignMapPing | null>(null);

  const [placingMode, setPlacingMode] = useState<MapPlacingMode>("none");
  const [rulerShape, setRulerShape] = useState<"line" | "radius">("line");
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [layersPopoverOpen, setLayersPopoverOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [leftTab, setLeftTab] = useState<"legend" | "list" | "dossier">("legend");
  const [draftPolygonPoints, setDraftPolygonPoints] = useState<CampaignMapPoint[]>([]);
  const [draftRoutePoints, setDraftRoutePoints] = useState<CampaignMapPoint[]>([]);
  const [pendingLocationId, setPendingLocationId] = useState<string | null>(null);

  // Fog of War & Party Token UI controls
  const [fogPanelOpen, setFogPanelOpen] = useState(false);
  const [brushRadius, setBrushRadius] = useState(400);
  const [partyRadius, setPartyRadius] = useState(500);
  const fogSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingFogRef = useRef<CampaignMapFog | null>(null);

  const [listOpen, setListOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // City Jump & Terrain Limit popover
  const [cityPopoverOpen, setCityPopoverOpen] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const [citySearching, setCitySearching] = useState(false);
  const [cityResults, setCityResults] = useState<GeocodeResult[]>([]);
  const [citySearchAttempted, setCitySearchAttempted] = useState(false);
  const [lockSelectedCity, setLockSelectedCity] = useState(true);
  const [savingViewportCfg, setSavingViewportCfg] = useState(false);

  // Map Config modal
  const [configOpen, setConfigOpen] = useState(false);
  const [cfgMode, setCfgMode] = useState<"geo" | "image">("geo");
  const [cfgTileStyle, setCfgTileStyle] = useState<CampaignMapConfig["tileStyle"]>("dark");
  const [cfgLat, setCfgLat] = useState(DEFAULT_MAP_CONFIG.centerLat);
  const [cfgLng, setCfgLng] = useState(DEFAULT_MAP_CONFIG.centerLng);
  const [cfgZoom, setCfgZoom] = useState(DEFAULT_MAP_CONFIG.zoom);
  const [cfgImageUrl, setCfgImageUrl] = useState<string | null>(null);
  const [cfgImgW, setCfgImgW] = useState(1600);
  const [cfgImgH, setCfgImgH] = useState(1000);
  const [cfgBounds, setCfgBounds] = useState<CampaignMapBounds | null>(null);
  const [savingCfg, setSavingCfg] = useState(false);

  // Pin creation popover + editor modal
  const [pinCategoryPopoverOpen, setPinCategoryPopoverOpen] = useState(false);
  const [pendingPinCategory, setPendingPinCategory] = useState<MapPinCategory>("note");
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [editingPin, setEditingPin] = useState<CampaignMapPin | null>(null);
  const [pinLabel, setPinLabel] = useState("");
  const [pinSubtitle, setPinSubtitle] = useState("");
  const [pinDesc, setPinDesc] = useState("");
  const [pinLat, setPinLat] = useState(0);
  const [pinLng, setPinLng] = useState(0);
  const [pinCategory, setPinCategory] = useState<MapPinCategory>("note");
  const [pinColor, setPinColor] = useState(PIN_CATEGORY_META.note.defaultColor);
  const [pinLocationId, setPinLocationId] = useState("");
  const [pinFactionId, setPinFactionId] = useState("");
  const [pinNpcId, setPinNpcId] = useState("");
  const [pinInGameDate, setPinInGameDate] = useState("");
  const [pinLayer, setPinLayer] = useState<MapLayerId>("general");
  const [pinVisibilityMode, setPinVisibilityMode] = useState<MapPinVisibilityMode>("fog_dependent");
  const [savingPin, setSavingPin] = useState(false);

  // Zone Editor modal
  const [zoneModalOpen, setZoneModalOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<CampaignMapZone | null>(null);
  const [zoneName, setZoneName] = useState("");
  const [zoneFactionId, setZoneFactionId] = useState("");
  const [zoneColor, setZoneColor] = useState("#9f1239");
  const [zoneLat, setZoneLat] = useState(0);
  const [zoneLng, setZoneLng] = useState(0);
  const [zoneRadius, setZoneRadius] = useState(600);
  const [zoneShape, setZoneShape] = useState<"circle" | "polygon">("circle");
  const [zonePoints, setZonePoints] = useState<CampaignMapPoint[]>([]);
  const [zoneLayer, setZoneLayer] = useState<MapLayerId>("general");
  const [zoneNotes, setZoneNotes] = useState("");
  const [zoneVisible, setZoneVisible] = useState(true);
  const [savingZone, setSavingZone] = useState(false);

  // Route Editor modal
  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<CampaignMapRoute | null>(null);
  const [routeName, setRouteName] = useState("");
  const [routeColor, setRouteColor] = useState("#f59e0b");
  const [routeStyle, setRouteStyle] = useState<MapRouteStyle>("solid");
  const [routeWeight, setRouteWeight] = useState(3);
  const [routeDirectional, setRouteDirectional] = useState(false);
  const [routeLayer, setRouteLayer] = useState<MapLayerId>("general");
  const [routePoints, setRoutePoints] = useState<CampaignMapPoint[]>([]);
  const [routeNotes, setRouteNotes] = useState("");
  const [routeVisible, setRouteVisible] = useState(true);
  const [savingRoute, setSavingRoute] = useState(false);

  const handledPinParamRef = useRef<string | null>(null);
  const handledLocationParamRef = useRef<string | null>(null);
  const handledPlaceParamRef = useRef<string | null>(null);
  const lastCameraSeqRef = useRef<number | null>(null);
  const mountTimeRef = useRef<number>(Date.now());
  const lastPingAtRef = useRef<number>(0);

  const reportWriteError = (title: string, err: unknown) => {
    console.error(`[Mapa] ${title}`, err);
    pushToast({
      title,
      description: formatFirebaseError(err),
      variant: "error",
    });
  };

  useEffect(() => {
    const u1 = subscribeMapConfig(campaign.id, setConfig, undefined, activeMapId);
    const u2 = subscribeMapFog(
      campaign.id,
      (nextFog) => {
        setFog(nextFog);
        if (nextFog.partyToken?.radius) {
          setPartyRadius(nextFog.partyToken.radius);
        }
      },
      undefined,
      activeMapId
    );
    return () => {
      u1();
      u2();
    };
  }, [campaign.id, activeMapId]);

  useEffect(() => {
    const u3 = subscribeMapPins(campaign.id, isStoryteller, setAllPins);
    const u4 = subscribeMapZones(campaign.id, isStoryteller, setAllZones);
    const u5 = subscribeMapRoutes(campaign.id, isStoryteller, setAllRoutes);
    const u5b = subscribeMapLabels(campaign.id, isStoryteller, setAllLabels);
    const u6 = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);
    const u7 = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const u8 = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    const u9 = subscribeMapPing(campaign.id, (ping) => {
      if (!ping) return;
      // Ignore stale pings left in liveState before the user opened the map
      if (ping.createdAtMs < mountTimeRef.current - 3000) return;
      setLivePing(ping);
    });
    const u10 = subscribeMapCamera(campaign.id, (camera) => {
      if (!camera) return;
      if (lastCameraSeqRef.current === null) {
        lastCameraSeqRef.current = camera.seq;
        return;
      }
      if (camera.seq <= lastCameraSeqRef.current) return;
      lastCameraSeqRef.current = camera.seq;
      if (camera.triggeredBy === user?.uid) return;
      const targetMapId = normalizeMapId(camera.mapId);
      setActiveMapId(targetMapId);
      setFocusTarget({
        lat: camera.lat,
        lng: camera.lng,
        zoom: camera.zoom,
        seq: Date.now(),
      });
      pushToast({
        title: `${camera.triggeredByName || "Mestre"} puxou o olhar da mesa`,
        variant: "info",
      });
    });
    return () => {
      u3();
      u4();
      u5();
      u5b();
      u6();
      u7();
      u8();
      u9();
      u10();
    };
  }, [campaign.id, isStoryteller, user?.uid, pushToast]);

  const pins = useMemo(
    () => allPins.filter((p) => normalizeMapId(p.mapId) === activeMapId),
    [allPins, activeMapId]
  );
  const zones = useMemo(
    () => allZones.filter((z) => normalizeMapId(z.mapId) === activeMapId),
    [allZones, activeMapId]
  );
  const routes = useMemo(
    () => allRoutes.filter((r) => normalizeMapId(r.mapId) === activeMapId),
    [allRoutes, activeMapId]
  );
  const labels = useMemo(
    () => allLabels.filter((l) => normalizeMapId(l.mapId) === activeMapId),
    [allLabels, activeMapId]
  );
  const subMapParentPin = useMemo(
    () =>
      activeMapId === "main"
        ? null
        : allPins.find((p) => p.subMapId === activeMapId || `sub_${p.id}` === activeMapId) ?? null,
    [allPins, activeMapId]
  );

  const locationMap = useMemo(() => new Map(locations.map((l) => [l.id, l])), [locations]);
  const factionMap = useMemo(() => new Map(factions.map((f) => [f.id, f])), [factions]);
  const npcMap = useMemo(() => new Map(npcs.map((n) => [n.id, n])), [npcs]);
  const mentionTargets = useMemo(
    () => buildCampaignMentionTargets(campaign.id, npcs, factions, locations),
    [campaign.id, npcs, factions, locations]
  );

  const unplacedLocations = useMemo(() => {
    const pinnedLocationIds = new Set(
      pins.map((p) => p.locationId).filter((id): id is string => Boolean(id))
    );
    return locations.filter((l) => !pinnedLocationIds.has(l.id));
  }, [locations, pins]);

  const paramPin = searchParams.get("pin");
  const paramLocation = searchParams.get("location");
  const paramPlaceLocation = searchParams.get("placeLocation");

  // Deep link: ?pin=<pinId>
  useEffect(() => {
    if (!paramPin || handledPinParamRef.current === paramPin) return;
    const target = pins.find((p) => p.id === paramPin);
    if (!target) return;
    handledPinParamRef.current = paramPin;
    setSelectedZoneId(null);
    setSelectedPinId(target.id);
    setFocusTarget({
      lat: target.lat,
      lng: target.lng,
      zoom: config.mode === "image" ? 1 : 16,
      seq: Date.now(),
    });
  }, [paramPin, pins, config.mode]);

  // Deep link: ?location=<locationId>
  useEffect(() => {
    if (!paramLocation || handledLocationParamRef.current === paramLocation) return;
    const target = pins.find((p) => p.locationId === paramLocation);
    if (!target) return;
    handledLocationParamRef.current = paramLocation;
    setSelectedZoneId(null);
    setSelectedPinId(target.id);
    setFocusTarget({
      lat: target.lat,
      lng: target.lng,
      zoom: config.mode === "image" ? 1 : 16,
      seq: Date.now(),
    });
  }, [paramLocation, pins, config.mode]);

  // Deep link: ?placeLocation=<locationId>
  useEffect(() => {
    if (!paramPlaceLocation || !isStoryteller) return;
    if (handledPlaceParamRef.current === paramPlaceLocation) return;
    const loc = locationMap.get(paramPlaceLocation);
    if (!loc) return;
    handledPlaceParamRef.current = paramPlaceLocation;
    setPendingLocationId(loc.id);
    setDraftPolygonPoints([]);
    setPlacingMode("pin");
  }, [paramPlaceLocation, isStoryteller, locationMap]);

  const hasOverlayOpen =
    Boolean(selectedPinId) ||
    Boolean(selectedZoneId) ||
    Boolean(selectedRouteId) ||
    configOpen ||
    pinModalOpen ||
    zoneModalOpen ||
    routeModalOpen;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        if (radialMenu) {
          setRadialMenu(null);
          return;
        }
        if (editingGeometry) {
          setEditingGeometry(null);
          return;
        }
        if (filtersOpen) {
          setFiltersOpen(false);
          return;
        }
        if (pinCategoryPopoverOpen) {
          setPinCategoryPopoverOpen(false);
          return;
        }
        if (createMenuOpen) {
          setCreateMenuOpen(false);
          return;
        }
        if (layersPopoverOpen) {
          setLayersPopoverOpen(false);
          return;
        }
        if (cityPopoverOpen) {
          setCityPopoverOpen(false);
          return;
        }
        if (placingMode !== "none") {
          setPlacingMode("none");
          setDraftPolygonPoints([]);
          setDraftRoutePoints([]);
          setPendingLocationId(null);
          return;
        }
        if (isFullscreen && !hasOverlayOpen) {
          setIsFullscreen(false);
        }
        return;
      }

      if (isTyping || hasOverlayOpen) return;
      const k = e.key.toLowerCase();
      if (k === "v") {
        setPlacingMode("none");
        setCreateMenuOpen(false);
      } else if (k === "p") {
        setPlacingMode("pin");
        setCreateMenuOpen(false);
      } else if (k === "t" && isStoryteller) {
        setPlacingMode("label");
        setCreateMenuOpen(false);
      } else if (k === "r" && isStoryteller) {
        setDraftPolygonPoints([]);
        setPlacingMode("polygon");
        setCreateMenuOpen(false);
      } else if (k === "l" && isStoryteller) {
        setDraftRoutePoints([]);
        setPlacingMode("route");
        setCreateMenuOpen(false);
      } else if (k === "f" && isStoryteller) {
        setFogPanelOpen((v) => !v);
      } else if (k === "m") {
        setPlacingMode((m) => (m === "ruler" ? "none" : "ruler"));
        setCreateMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isFullscreen,
    isStoryteller,
    placingMode,
    cityPopoverOpen,
    pinCategoryPopoverOpen,
    createMenuOpen,
    layersPopoverOpen,
    filtersOpen,
    radialMenu,
    editingGeometry,
    hasOverlayOpen,
  ]);

  const hiddenLayersSet = useMemo(
    () => new Set<MapLayerId>(config.hiddenLayers ?? []),
    [config.hiddenLayers]
  );

  const isLayerAllowed = (layer: MapLayerId) => {
    if (!activeLayers[layer]) return false;
    if (!isStoryteller && hiddenLayersSet.has(layer)) return false;
    return true;
  };

  const atmosphere: "none" | "paranormal" | "underground" = useMemo(() => {
    if (isLayerAllowed("paranormal") && !activeLayers.general) return "paranormal";
    if (isLayerAllowed("underground") && !activeLayers.general) return "underground";
    if (activeLayers.paranormal && !hiddenLayersSet.has("paranormal")) {
      // Subtle paranormal tint only when paranormal is explicitly isolated or focused
      if (!activeLayers.political && !activeLayers.underground && !activeLayers.player_notes) {
        return "paranormal";
      }
    }
    return "none";
  }, [activeLayers, hiddenLayersSet, isStoryteller]);

  const filteredPins = useMemo(() => {
    const q = search.trim().toLowerCase();
    const isImageMode = config.mode === "image" && Boolean(config.imageUrl);
    return pins.filter((p) => {
      if (!isStoryteller) {
        if (p.isSecret || !p.isVisible || p.visibilityMode === "hidden") return false;
        const isOwnPin = Boolean(user?.uid) && p.createdBy === user?.uid;
        if (
          !isOwnPin &&
          p.visibilityMode !== "always_visible" &&
          fog.enabled &&
          !isPointRevealedByFog(p.lat, p.lng, fog, isImageMode)
        ) {
          return false;
        }
      }
      const pinLayerId = normalizeMapLayer(p.layer, "general");
      if (!activeLayers[pinLayerId]) return false;
      if (!isStoryteller && hiddenLayersSet.has(pinLayerId)) return false;
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) {
        return false;
      }
      if (filterFaction !== "all" && p.factionId !== filterFaction) return false;
      if (!q) return true;
      return (
        p.label.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.createdByName ?? "").toLowerCase().includes(q)
      );
    });
  }, [
    pins,
    search,
    selectedCategories,
    filterFaction,
    activeLayers,
    hiddenLayersSet,
    isStoryteller,
    user?.uid,
    fog,
    config.mode,
    config.imageUrl,
  ]);

  const filteredZones = useMemo(() => {
    return zones.filter((z) => {
      const zLayer = normalizeMapLayer(z.layer, "general");
      if (!activeLayers[zLayer]) return false;
      if (!isStoryteller && hiddenLayersSet.has(zLayer)) return false;
      if (filterFaction !== "all" && z.factionId !== filterFaction) return false;
      return true;
    });
  }, [zones, filterFaction, activeLayers, hiddenLayersSet, isStoryteller]);

  const filteredRoutes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return routes.filter((r) => {
      const rLayer = normalizeMapLayer(r.layer, "general");
      if (!activeLayers[rLayer]) return false;
      if (!isStoryteller && hiddenLayersSet.has(rLayer)) return false;
      if (q && !r.name.toLowerCase().includes(q) && !r.notes.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [routes, activeLayers, hiddenLayersSet, isStoryteller, search]);

  const filteredLabels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labels.filter((l) => {
      const lLayer = normalizeMapLayer(l.layer, "general");
      if (!activeLayers[lLayer]) return false;
      if (!isStoryteller && hiddenLayersSet.has(lLayer)) return false;
      if (q && !l.text.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [labels, activeLayers, hiddenLayersSet, isStoryteller, search]);

  const selectedPin = useMemo(
    () => (selectedPinId ? pins.find((p) => p.id === selectedPinId) ?? null : null),
    [pins, selectedPinId]
  );
  const selectedZone = useMemo(
    () => (selectedZoneId ? zones.find((z) => z.id === selectedZoneId) ?? null : null),
    [zones, selectedZoneId]
  );
  const selectedRoute = useMemo(
    () => (selectedRouteId ? routes.find((r) => r.id === selectedRouteId) ?? null : null),
    [routes, selectedRouteId]
  );
  const selectedLabel = useMemo(
    () => (selectedLabelId ? labels.find((l) => l.id === selectedLabelId) ?? null : null),
    [labels, selectedLabelId]
  );

  const pendingLocation = pendingLocationId ? locationMap.get(pendingLocationId) ?? null : null;

  const openConfigModal = () => {
    setCfgMode(config.mode);
    setCfgTileStyle(config.tileStyle);
    setCfgLat(config.centerLat);
    setCfgLng(config.centerLng);
    setCfgZoom(config.zoom);
    setCfgImageUrl(config.imageUrl);
    setCfgImgW(config.imageWidth);
    setCfgImgH(config.imageHeight);
    setCfgBounds(config.bounds ?? null);
    setConfigOpen(true);
  };

  const handleSaveConfig = async (e: FormEvent) => {
    e.preventDefault();
    setSavingCfg(true);
    try {
      await saveMapConfig(
        campaign.id,
        {
          mode: cfgMode,
          tileStyle: cfgTileStyle,
          centerLat: cfgLat,
          centerLng: cfgLng,
          zoom: cfgZoom,
          imageUrl: cfgImageUrl,
          imageWidth: cfgImgW,
          imageHeight: cfgImgH,
          bounds: cfgMode === "image" ? null : cfgBounds,
        },
        activeMapId
      );
      pushToast({ title: "Configuração do mapa salva!", variant: "success" });
      setConfigOpen(false);
    } catch (err) {
      reportWriteError("Erro ao salvar mapa", err);
    } finally {
      setSavingCfg(false);
    }
  };

  const handleCitySearch = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? cityQuery).trim();
    if (q.length < 2) return;
    setCitySearching(true);
    setCitySearchAttempted(true);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
      if (!res.ok) {
        setCityResults([]);
        return;
      }
      const data = (await res.json()) as { results?: GeocodeResult[] };
      setCityResults(data.results ?? []);
    } catch {
      setCityResults([]);
    } finally {
      setCitySearching(false);
    }
  };

  const handleChooseCityForCampaign = async (city: {
    name: string;
    lat: number;
    lng: number;
    zoom?: number;
    rawBounds?: [number, number, number, number] | null;
  }) => {
    if (!isStoryteller) return;
    const targetBounds = lockSelectedCity
      ? buildCityBounds(city.lat, city.lng, city.rawBounds)
      : null;

    setSavingViewportCfg(true);
    try {
      await saveMapConfig(campaign.id, {
        ...config,
        mode: "geo",
        centerLat: Number(city.lat.toFixed(6)),
        centerLng: Number(city.lng.toFixed(6)),
        zoom: city.zoom ?? 12,
        bounds: targetBounds,
      });
      if (targetBounds) {
        setFocusTarget({
          bounds: [
            [targetBounds.south, targetBounds.west],
            [targetBounds.north, targetBounds.east],
          ],
          seq: Date.now(),
        });
      } else {
        setFocusTarget({
          lat: city.lat,
          lng: city.lng,
          zoom: city.zoom ?? 12,
          seq: Date.now(),
        });
      }
      setCityPopoverOpen(false);
      pushToast({
        title: `Mapa definido para ${city.name}!`,
        description: targetBounds
          ? "A câmera agora está focada e limitada a esta cidade."
          : "Centro padrão atualizado para esta cidade.",
        variant: "success",
      });
    } catch (err) {
      reportWriteError("Erro ao definir cidade do mapa", err);
    } finally {
      setSavingViewportCfg(false);
    }
  };

  const handleSaveCurrentViewAsDefault = async () => {
    if (!isStoryteller || !currentViewport) return;
    setSavingViewportCfg(true);
    try {
      await saveMapConfig(campaign.id, {
        ...config,
        mode: "geo",
        centerLat: Number(currentViewport.lat.toFixed(6)),
        centerLng: Number(currentViewport.lng.toFixed(6)),
        zoom: Math.round(currentViewport.zoom),
      });
      pushToast({ title: "Cidade e zoom padrão salvos para a mesa!", variant: "success" });
    } catch (err) {
      reportWriteError("Erro ao definir vista padrão", err);
    } finally {
      setSavingViewportCfg(false);
    }
  };

  const handleToggleTerrainLimit = async (removeOnly = false) => {
    if (!isStoryteller) return;
    if (!removeOnly && !currentViewport) return;
    setSavingViewportCfg(true);
    try {
      const nextBounds = removeOnly || config.bounds ? null : currentViewport!.bounds;
      await saveMapConfig(campaign.id, {
        ...config,
        centerLat: currentViewport ? Number(currentViewport.lat.toFixed(6)) : config.centerLat,
        centerLng: currentViewport ? Number(currentViewport.lng.toFixed(6)) : config.centerLng,
        zoom: currentViewport ? Math.round(currentViewport.zoom) : config.zoom,
        bounds: nextBounds,
      });
      pushToast({
        title: nextBounds
          ? "Mapa limitado à área visível!"
          : "Limite de área removido!",
        variant: "success",
      });
      setCityPopoverOpen(false);
    } catch (err) {
      reportWriteError("Erro ao atualizar limite do terreno", err);
    } finally {
      setSavingViewportCfg(false);
    }
  };

  const defaultCoords = () =>
    config.mode === "image"
      ? { lat: Math.round(config.imageHeight / 2), lng: Math.round(config.imageWidth / 2) }
      : currentViewport
        ? { lat: currentViewport.lat, lng: currentViewport.lng }
        : { lat: config.centerLat, lng: config.centerLng };

  const scheduleFogSave = (nextFog: CampaignMapFog, immediate = false) => {
    setFog(nextFog);
    pendingFogRef.current = nextFog;
    if (fogSaveTimerRef.current) {
      clearTimeout(fogSaveTimerRef.current);
      fogSaveTimerRef.current = null;
    }
    if (immediate) {
      pendingFogRef.current = null;
      void saveMapFog(campaign.id, nextFog, activeMapId).catch((err) => {
        reportWriteError("Erro ao salvar névoa", err);
      });
      return;
    }
    fogSaveTimerRef.current = setTimeout(() => {
      const toSave = pendingFogRef.current;
      pendingFogRef.current = null;
      fogSaveTimerRef.current = null;
      if (toSave) {
        void saveMapFog(campaign.id, toSave, activeMapId).catch((err) => {
          reportWriteError("Erro ao sincronizar névoa", err);
        });
      }
    }, 350);
  };

  const handleToggleFogEnabled = () => {
    if (!isStoryteller) return;
    const nextEnabled = !fog.enabled;
    scheduleFogSave({ ...fog, enabled: nextEnabled }, true);
    pushToast({
      title: nextEnabled ? "Névoa de Guerra ativada" : "Névoa de Guerra desativada",
      variant: "info",
    });
  };

  const handleResetFog = () => {
    if (!isStoryteller) return;
    if (!window.confirm("Resetar toda a Névoa de Guerra? Todo o mapa será coberto novamente.")) {
      return;
    }
    scheduleFogSave({ ...fog, enabled: true, strokes: [] }, true);
    pushToast({ title: "Névoa resetada!", variant: "success" });
  };

  const handleFogBrushStroke = (lat: number, lng: number, mode: "reveal" | "hide") => {
    if (!isStoryteller) return;
    const stroke: CampaignMapFogStroke = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      lat,
      lng,
      radius: brushRadius,
      mode,
    };
    const nextFog: CampaignMapFog = {
      ...fog,
      enabled: true,
      strokes: [...fog.strokes.slice(-799), stroke],
    };
    scheduleFogSave(nextFog, false);
  };

  const handlePartyTokenMove = (lat: number, lng: number) => {
    if (!isStoryteller) return;
    const stroke: CampaignMapFogStroke = {
      id: `party-${Date.now().toString(36)}`,
      lat,
      lng,
      radius: partyRadius,
      mode: "reveal",
    };
    const nextFog: CampaignMapFog = {
      ...fog,
      enabled: true,
      partyToken: {
        enabled: true,
        lat,
        lng,
        radius: partyRadius,
      },
      strokes: [...fog.strokes.slice(-799), stroke],
    };
    scheduleFogSave(nextFog, true);
    pushToast({
      title: "Grupo movido e área revelada",
      variant: "info",
    });
  };

  const handleToggleCategoryChip = (cat: MapPinCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const applyWikiLocationToPinForm = (loc: CampaignLocation, overwriteAll: boolean) => {
    setPinLocationId(loc.id);
    if (overwriteAll || !pinLabel.trim()) setPinLabel(loc.name);
    if (overwriteAll || !pinSubtitle.trim()) setPinSubtitle(loc.district);
    if (overwriteAll || !pinDesc.trim()) setPinDesc(loc.description);
    if (loc.factionId && (overwriteAll || !pinFactionId)) setPinFactionId(loc.factionId);
    if (loc.controllerNpcId && (overwriteAll || !pinNpcId)) setPinNpcId(loc.controllerNpcId);
    if (overwriteAll && isStoryteller) {
      setPinVisibilityMode(loc.isVisible ? "fog_dependent" : "hidden");
    }
  };

  const openCreatePin = (
    lat?: number,
    lng?: number,
    prefillLocId?: string | null,
    presetCategory?: MapPinCategory
  ) => {
    const fallback = defaultCoords();
    const loc = prefillLocId ? locationMap.get(prefillLocId) : undefined;
    const defaultCat: MapPinCategory = loc ? "location" : presetCategory ?? pendingPinCategory;
    setEditingPin(null);
    setPinLabel(loc?.name ?? "");
    setPinSubtitle(loc?.district ?? "");
    setPinDesc(loc?.description ?? "");
    setPinLat(lat ?? fallback.lat);
    setPinLng(lng ?? fallback.lng);
    setPinCategory(defaultCat);
    setPinColor(PIN_CATEGORY_META[defaultCat].defaultColor);
    setPinLocationId(loc?.id ?? "");
    setPinFactionId(loc?.factionId ?? "");
    setPinNpcId(loc?.controllerNpcId ?? "");
    setPinInGameDate("");
    setPinLayer(isStoryteller ? "general" : "player_notes");
    setPinVisibilityMode("fog_dependent");
    setPinModalOpen(true);
  };

  const openEditPin = (pin: CampaignMapPin) => {
    setEditingPin(pin);
    setPinLabel(pin.label);
    setPinSubtitle(pin.subtitle);
    setPinDesc(pin.description);
    setPinLat(pin.lat);
    setPinLng(pin.lng);
    setPinCategory(pin.category);
    setPinColor(pin.color);
    setPinLocationId(pin.locationId ?? "");
    setPinFactionId(pin.factionId ?? "");
    setPinNpcId(pin.npcId ?? "");
    setPinInGameDate(pin.inGameDate ?? "");
    setPinLayer(normalizeMapLayer(pin.layer, "general"));
    setPinVisibilityMode(
      pin.visibilityMode ?? (pin.isSecret || !pin.isVisible ? "hidden" : "fog_dependent")
    );
    setPinModalOpen(true);
  };

  const handleSavePin = async (e: FormEvent) => {
    e.preventDefault();
    if (!pinLabel.trim()) return;
    if (!isStoryteller && !user?.uid) {
      reportWriteError(
        "Erro ao salvar marcador",
        new Error("Você precisa estar autenticado para criar um marcador.")
      );
      return;
    }
    const effectiveMode: MapPinVisibilityMode = isStoryteller ? pinVisibilityMode : "fog_dependent";
    const effectiveSecret = effectiveMode === "hidden";
    setSavingPin(true);
    try {
      if (editingPin) {
        runOptimisticWrite(
          updateMapPin(campaign.id, editingPin.id, {
            label: pinLabel,
            subtitle: pinSubtitle,
            description: pinDesc,
            lat: pinLat,
            lng: pinLng,
            category: pinCategory,
            color: pinColor,
            locationId: pinLocationId || null,
            factionId: pinFactionId || null,
            npcId: pinNpcId || null,
            layer: pinLayer,
            inGameDate: pinInGameDate,
            visibilityMode: effectiveMode,
            isSecret: effectiveSecret,
            isVisible: !effectiveSecret,
          }),
          (err) => reportWriteError("Erro ao salvar marcador", err)
        );
        pushToast({ title: "Marcador atualizado!", variant: "success" });
        setPinModalOpen(false);
        setSavingPin(false);
        return;
      } else {
        const authorName =
          user?.displayName || user?.email?.split("@")[0] || (isStoryteller ? "Mestre" : "Jogador");
        const id = await createMapPin(campaign.id, {
          mapId: activeMapId,
          layer: pinLayer,
          label: pinLabel,
          subtitle: pinSubtitle,
          description: pinDesc,
          lat: pinLat,
          lng: pinLng,
          category: pinCategory,
          color: pinColor,
          locationId: pinLocationId || null,
          factionId: pinFactionId || null,
          npcId: pinNpcId || null,
          inGameDate: pinInGameDate,
          visibilityMode: effectiveMode,
          isSecret: effectiveSecret,
          isVisible: !effectiveSecret,
          createdBy: user?.uid ?? null,
          createdByName: authorName,
        });
        setSelectedPinId(id);
        pushToast({ title: "Marcador criado no mapa!", variant: "success" });
      }
      setPinModalOpen(false);
    } catch (err) {
      reportWriteError("Erro ao salvar marcador", err);
    } finally {
      setSavingPin(false);
    }
  };

  const openCreateZone = (lat?: number, lng?: number) => {
    const fallback = defaultCoords();
    setEditingZone(null);
    setZoneName("");
    setZoneFactionId("");
    setZoneColor("#9f1239");
    setZoneLat(lat ?? fallback.lat);
    setZoneLng(lng ?? fallback.lng);
    setZoneRadius(config.mode === "image" ? 140 : 750);
    setZoneShape("circle");
    setZonePoints([]);
    setZoneLayer("political");
    setZoneNotes("");
    setZoneVisible(true);
    setZoneModalOpen(true);
  };

  const openPolygonZoneModal = (points: CampaignMapPoint[]) => {
    const summary = computePolygonSummary(points, config.mode === "image");
    setZoneLat(summary.lat);
    setZoneLng(summary.lng);
    setZoneRadius(summary.radius);
    setZoneShape("polygon");
    setZonePoints(points);
    if (!editingZone) {
      setZoneName("");
      setZoneFactionId("");
      setZoneColor("#9f1239");
      setZoneLayer("political");
      setZoneNotes("");
      setZoneVisible(true);
    }
    setZoneModalOpen(true);
  };

  const openEditZone = (z: CampaignMapZone) => {
    setEditingZone(z);
    setZoneName(z.name);
    setZoneFactionId(z.factionId ?? "");
    setZoneColor(z.color);
    setZoneLat(z.lat);
    setZoneLng(z.lng);
    setZoneRadius(z.radius);
    setZoneShape(z.shape === "polygon" && (z.points?.length ?? 0) >= 3 ? "polygon" : "circle");
    setZonePoints(z.points ?? []);
    setZoneLayer(normalizeMapLayer(z.layer, "general"));
    setZoneNotes(z.notes);
    setZoneVisible(z.isVisible);
    setZoneModalOpen(true);
  };

  const handleSaveZone = async (e: FormEvent) => {
    e.preventDefault();
    if (!zoneName.trim()) return;
    if (!isStoryteller) {
      reportWriteError("Erro ao salvar território", new Error("Somente o Mestre pode delimitar territórios."));
      return;
    }
    setSavingZone(true);
    try {
      const effectiveShape =
        zoneShape === "polygon" && zonePoints.length >= 3 ? "polygon" : "circle";
      if (editingZone) {
        runOptimisticWrite(
          updateMapZone(campaign.id, editingZone.id, {
            name: zoneName,
            factionId: zoneFactionId || null,
            color: zoneColor,
            lat: zoneLat,
            lng: zoneLng,
            radius: zoneRadius,
            shape: effectiveShape,
            points: effectiveShape === "polygon" ? zonePoints : [],
            layer: zoneLayer,
            notes: zoneNotes,
            isVisible: zoneVisible,
          }),
          (err) => reportWriteError("Erro ao salvar território", err)
        );
        pushToast({ title: "Território atualizado!", variant: "success" });
        setZoneModalOpen(false);
        setSavingZone(false);
        return;
      } else {
        const id = await createMapZone(campaign.id, {
          mapId: activeMapId,
          layer: zoneLayer,
          name: zoneName,
          factionId: zoneFactionId || null,
          color: zoneColor,
          lat: zoneLat,
          lng: zoneLng,
          radius: zoneRadius,
          shape: effectiveShape,
          points: effectiveShape === "polygon" ? zonePoints : [],
          notes: zoneNotes,
          isVisible: zoneVisible,
        });
        setSelectedZoneId(id);
        pushToast({ title: "Território delimitado com sucesso!", variant: "success" });
      }
      setZoneModalOpen(false);
    } catch (err) {
      reportWriteError("Erro ao salvar território", err);
    } finally {
      setSavingZone(false);
    }
  };

  const handleMapPing = (lat: number, lng: number) => {
    if (!user?.uid) return;
    const now = Date.now();
    if (now - lastPingAtRef.current < 1500) return;
    lastPingAtRef.current = now;
    const palette = ["#f59e0b", "#14b8a6", "#a855f7", "#38bdf8", "#ec4899"];
    const hash = user.uid.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const pingColor = isStoryteller ? "#e11d48" : palette[hash % palette.length];
    const userName =
      user.displayName || user.email?.split("@")[0] || (isStoryteller ? "Mestre" : "Jogador");
    const ping: Omit<CampaignMapPing, "updatedAt"> = {
      id: `${user.uid}_${now}`,
      mapId: activeMapId,
      lat,
      lng,
      userId: user.uid,
      userName,
      color: pingColor,
      createdAtMs: now,
    };
    setLivePing(ping);
    void publishMapPing(campaign.id, ping).catch((err) => {
      reportWriteError("Erro ao enviar ping tático", err);
    });
  };

  const handlePullTableGaze = async () => {
    if (!isStoryteller || !user?.uid) return;
    const lat = currentViewport?.lat ?? config.centerLat;
    const lng = currentViewport?.lng ?? config.centerLng;
    const zoom = currentViewport ? Math.round(currentViewport.zoom * 10) / 10 : config.zoom;
    const seq = Date.now();
    lastCameraSeqRef.current = seq;
    try {
      await publishMapCamera(campaign.id, {
        mapId: activeMapId,
        lat,
        lng,
        zoom,
        seq,
        triggeredBy: user.uid,
        triggeredByName: user.displayName || user.email?.split("@")[0] || "Mestre",
      });
      pushToast({ title: "Olhar da mesa sincronizado!", variant: "success" });
    } catch (err) {
      reportWriteError("Erro ao puxar olhar da mesa", err);
    }
  };

  const handleEnterSubMap = async (pin: CampaignMapPin) => {
    const targetSubMapId = pin.subMapId || `sub_${pin.id}`;
    try {
      if (!pin.subMapId) {
        if (!isStoryteller) return;
        await updateMapPin(campaign.id, pin.id, { subMapId: targetSubMapId });
        await saveMapConfig(
          campaign.id,
          {
            mode: "image",
            imageUrl: null,
            imageWidth: 1600,
            imageHeight: 1000,
            centerLat: 500,
            centerLng: 800,
            zoom: 0,
            bounds: null,
          },
          targetSubMapId
        );
      }
      setSelectedPinId(null);
      setSelectedZoneId(null);
      setSelectedRouteId(null);
      setPlacingMode("none");
      setMapHistory((prev) => {
        const idx = prev.findIndex((item) => item.mapId === targetSubMapId);
        if (idx >= 0) return prev.slice(0, idx + 1);
        return [...prev, { mapId: targetSubMapId, label: pin.label }];
      });
      setActiveMapId(targetSubMapId);
    } catch (err) {
      reportWriteError("Erro ao abrir mapa interno", err);
    }
  };

  const handleCalibrateScale = async (pixelDistance: number) => {
    setPlacingMode("none");
    if (!isStoryteller) return;
    const raw = window.prompt(
      "Quantos metros reais correspondem à distância entre esses dois pontos?",
      "10"
    );
    if (!raw) return;
    const meters = Number(raw.replace(",", "."));
    if (!Number.isFinite(meters) || meters <= 0) {
      pushToast({ title: "Valor inválido para calibração", variant: "error" });
      return;
    }
    const ppm = Math.max(0.1, Math.min(5000, Math.round((pixelDistance / meters) * 100) / 100));
    try {
      await saveMapConfig(campaign.id, { ...config, pixelsPerMeter: ppm }, activeMapId);
      pushToast({
        title: `Escala calibrada: ${ppm} px/m`,
        variant: "success",
      });
    } catch (err) {
      reportWriteError("Erro ao salvar escala do mapa", err);
    }
  };

  const handleToggleLayerLock = async (layerId: MapLayerId) => {
    if (!isStoryteller) return;
    const current = new Set<MapLayerId>(config.hiddenLayers ?? []);
    if (current.has(layerId)) {
      current.delete(layerId);
    } else {
      current.add(layerId);
    }
    try {
      await saveMapConfig(
        campaign.id,
        { ...config, hiddenLayers: Array.from(current) },
        activeMapId
      );
    } catch (err) {
      reportWriteError("Erro ao atualizar visibilidade da camada", err);
    }
  };

  const openRouteModal = (points: CampaignMapPoint[]) => {
    setEditingRoute(null);
    setRouteName("");
    setRouteColor("#f59e0b");
    setRouteStyle("solid");
    setRouteWeight(3);
    setRouteDirectional(false);
    setRouteLayer("general");
    setRoutePoints(points);
    setRouteNotes("");
    setRouteVisible(true);
    setRouteModalOpen(true);
  };

  const openEditRoute = (route: CampaignMapRoute) => {
    setEditingRoute(route);
    setRouteName(route.name);
    setRouteColor(route.color);
    setRouteStyle(route.style);
    setRouteWeight(route.weight);
    setRouteDirectional(Boolean(route.directional));
    setRouteLayer(normalizeMapLayer(route.layer, "general"));
    setRoutePoints(route.points);
    setRouteNotes(route.notes);
    setRouteVisible(route.isVisible);
    setRouteModalOpen(true);
  };

  const handleSaveRoute = async (e: FormEvent) => {
    e.preventDefault();
    if (!routeName.trim() || routePoints.length < 2 || !isStoryteller) return;
    setSavingRoute(true);
    try {
      if (editingRoute) {
        await updateMapRoute(campaign.id, editingRoute.id, {
          name: routeName,
          color: routeColor,
          style: routeStyle,
          weight: routeWeight,
          directional: routeDirectional,
          layer: routeLayer,
          points: routePoints,
          notes: routeNotes,
          isVisible: routeVisible,
        });
        pushToast({ title: "Rota atualizada!", variant: "success" });
      } else {
        const id = await createMapRoute(campaign.id, {
          mapId: activeMapId,
          layer: routeLayer,
          name: routeName,
          color: routeColor,
          style: routeStyle,
          weight: routeWeight,
          directional: routeDirectional,
          points: routePoints,
          notes: routeNotes,
          isVisible: routeVisible,
        });
        setSelectedRouteId(id);
        pushToast({ title: "Rota criada no mapa!", variant: "success" });
      }
      setRouteModalOpen(false);
    } catch (err) {
      reportWriteError("Erro ao salvar rota", err);
    } finally {
      setSavingRoute(false);
    }
  };

  const clearSelections = () => {
    setSelectedPinId(null);
    setSelectedZoneId(null);
    setSelectedRouteId(null);
    setSelectedLabelId(null);
    setEditingGeometry(null);
  };

  const handleCreateLabelAt = async (lat: number, lng: number) => {
    if (!isStoryteller) return;
    try {
      const id = await createMapLabel(campaign.id, {
        mapId: activeMapId,
        layer: "general",
        text: "Novo Rótulo",
        lat,
        lng,
        size: "md",
        font: "serif",
        color: "#eee9e2",
        outline: true,
        isVisible: true,
      });
      clearSelections();
      setSelectedLabelId(id);
    } catch (err) {
      reportWriteError("Erro ao criar rótulo", err);
    }
  };

  const handleGeometryPointsChange = (nextPoints: CampaignMapPoint[]) => {
    if (!editingGeometry) return;
    setEditingGeometry({ ...editingGeometry, points: nextPoints });
    if (editingGeometry.kind === "zone") {
      const summary = computePolygonSummary(nextPoints, config.mode === "image");
      void updateMapZone(campaign.id, editingGeometry.id, {
        points: nextPoints,
        lat: summary.lat,
        lng: summary.lng,
        radius: summary.radius,
      }).catch((err) => reportWriteError("Erro ao atualizar vértices do território", err));
    } else {
      void updateMapRoute(campaign.id, editingGeometry.id, {
        points: nextPoints,
      }).catch((err) => reportWriteError("Erro ao atualizar vértices da rota", err));
    }
  };

  const linkedLocation = selectedPin?.locationId
    ? locationMap.get(selectedPin.locationId)
    : undefined;
  const linkedFaction = selectedPin?.factionId
    ? factionMap.get(selectedPin.factionId)
    : linkedLocation?.factionId
      ? factionMap.get(linkedLocation.factionId)
      : undefined;
  const linkedNpc = selectedPin?.npcId
    ? npcMap.get(selectedPin.npcId)
    : linkedLocation?.controllerNpcId
      ? npcMap.get(linkedLocation.controllerNpcId)
      : undefined;

  return (
    <>
      <div
        className={cn(
          "isolate overflow-hidden bg-[#09090d]",
          isFullscreen
            ? "fixed inset-0 z-40 h-dvh w-screen"
            : "relative z-0 h-full w-full"
        )}
      >
        <div className="absolute inset-0 z-0">
          <LeafletMapCanvas
            config={config}
            fog={fog}
            pins={filteredPins}
            zones={filteredZones}
            routes={filteredRoutes}
            labels={filteredLabels}
            selectedPinId={selectedPinId}
            selectedRouteId={selectedRouteId}
            selectedLabelId={selectedLabelId}
            focusTarget={focusTarget}
            zoomCommand={zoomCommand}
            editingGeometry={editingGeometry}
            isStoryteller={isStoryteller}
            currentUserId={user?.uid ?? null}
            placingMode={placingMode}
            rulerShape={rulerShape}
            campaignSystem={campaign.system}
            atmosphere={atmosphere}
            brushRadius={brushRadius}
            draftPolygonPoints={draftPolygonPoints}
            draftRoutePoints={draftRoutePoints}
            livePing={livePing && normalizeMapId(livePing.mapId) === activeMapId ? livePing : null}
            onCalibrateScale={(px) => void handleCalibrateScale(px)}
            onViewportChange={setCurrentViewport}
            onSelectPin={(id) => {
              clearSelections();
              setSelectedPinId(id);
            }}
            onSelectZone={(id) => {
              clearSelections();
              setSelectedZoneId(id);
            }}
            onSelectRoute={(id) => {
              clearSelections();
              setSelectedRouteId(id);
            }}
            onSelectLabel={(id) => {
              clearSelections();
              setSelectedLabelId(id);
            }}
            onPinMove={(pinId, lat, lng) => {
              void updateMapPin(campaign.id, pinId, { lat, lng })
                .then(() => pushToast({ title: "Posição do pin atualizada", variant: "info" }))
                .catch((err) => reportWriteError("Erro ao mover marcador", err));
            }}
            onLabelMove={(labelId, lat, lng) => {
              void updateMapLabel(campaign.id, labelId, { lat, lng })
                .catch((err) => reportWriteError("Erro ao mover rótulo", err));
            }}
            onGeometryPointsChange={handleGeometryPointsChange}
            onPartyTokenMove={handlePartyTokenMove}
            onFogBrushStroke={handleFogBrushStroke}
            onMapPing={handleMapPing}
            onMapContextMenu={(info) => {
              setRadialMenu({ x: info.clientX, y: info.clientY, lat: info.lat, lng: info.lng });
            }}
            onMapClick={(lat, lng) => {
              if (radialMenu) {
                setRadialMenu(null);
                return;
              }
              if (placingMode === "polygon") {
                setDraftPolygonPoints((prev) => [...prev, { lat, lng }]);
                return;
              }
              if (placingMode === "route") {
                setDraftRoutePoints((prev) => [...prev, { lat, lng }]);
                return;
              }
              if (placingMode === "party") {
                setPlacingMode("none");
                handlePartyTokenMove(lat, lng);
                return;
              }
              const mode = placingMode;
              const locId = pendingLocationId;
              setPlacingMode("none");
              setPendingLocationId(null);
              if (mode === "pin") {
                openCreatePin(lat, lng, locId, pendingPinCategory);
              } else if (mode === "label") {
                void handleCreateLabelAt(lat, lng);
              } else if (mode === "zone") {
                openCreateZone(lat, lng);
              }
            }}
          />
        </div>

        {/* Top Floating HUD Bar — 1 clean row (Left: Brand/Breadcrumb, Right: Context/Config) */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-[500] flex items-center justify-between gap-2">
          <div className="pointer-events-auto flex min-w-0 items-center gap-2 rounded-xl border border-[var(--border)] bg-[#111314]/92 px-2.5 py-1.5 shadow-xl backdrop-blur-md">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-950/60 text-rose-400">
              <Compass className="h-4 w-4" />
            </div>
            {activeMapId === "main" ? (
              <div className="hidden min-w-0 flex-col sm:flex">
                <span className="text-[9px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Atlas Tático
                </span>
                <strong className="font-display truncate text-xs text-[var(--text-primary)]">
                  {campaign.name}
                </strong>
              </div>
            ) : (
              <div className="flex min-w-0 items-center gap-1.5 text-xs">
                <DoorOpen className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                {mapHistory.map((item, idx) => {
                  const isLast = idx === mapHistory.length - 1;
                  return (
                    <span key={item.mapId} className="inline-flex min-w-0 items-center gap-1">
                      {idx > 0 ? <span className="text-amber-500">›</span> : null}
                      {isLast ? (
                        <span className="truncate font-semibold text-amber-100">
                          {subMapParentPin?.label ?? item.label}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            clearSelections();
                            setPlacingMode("none");
                            setMapHistory((prev) => prev.slice(0, idx + 1));
                            setActiveMapId(item.mapId);
                          }}
                          className="truncate text-amber-300/90 hover:text-white hover:underline"
                        >
                          {item.label}
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pointer-events-auto relative flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[#111314]/92 p-1 shadow-xl backdrop-blur-md">
            {config.mode === "geo" ? (
              <button
                type="button"
                onClick={() => setCityPopoverOpen((v) => !v)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-white/5 hover:text-[var(--text-primary)]",
                  cityPopoverOpen && "bg-white/10 text-[var(--text-primary)]"
                )}
                title="Escolher cidade ou limitar área"
              >
                {config.bounds ? (
                  <Lock className="h-3 w-3 text-amber-400" />
                ) : (
                  <Navigation className="h-3 w-3 text-[var(--accent-muted)]" />
                )}
                <span className="hidden sm:inline">
                  {config.bounds ? "Área limitada" : isStoryteller ? "Cidade" : "Ir para"}
                </span>
              </button>
            ) : null}

            {isStoryteller ? (
              <>
                <div className="h-4 w-px bg-[var(--border)]" />
                <button
                  type="button"
                  onClick={openConfigModal}
                  className="grid h-8 w-8 place-items-center rounded-lg text-[var(--text-secondary)] transition hover:bg-white/5 hover:text-[var(--text-primary)]"
                  title="Configurar mapa, imagem ou limite"
                  aria-label="Configurar mapa"
                >
                  <Settings2 className="h-4 w-4" />
                </button>
              </>
            ) : null}

            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="grid h-8 w-8 place-items-center rounded-lg text-[var(--text-secondary)] transition hover:bg-white/5 hover:text-[var(--text-primary)]"
              title={isFullscreen ? "Sair da tela cheia (Esc)" : "Expandir em tela cheia"}
              aria-label="Tela cheia"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>

            {/* City Navigation & Terrain Limit Popover */}
            {cityPopoverOpen && config.mode === "geo" ? (
              <div className="absolute top-12 right-0 z-[520] w-[340px] max-w-[calc(100vw-24px)] space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-3.5 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                  <span className="font-display text-xs font-semibold text-[var(--text-primary)]">
                    {isStoryteller ? "Escolher Cidade do Mapa" : "Ir para Cidade / Região"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCityPopoverOpen(false)}
                    className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void handleCitySearch();
                      }
                    }}
                    placeholder="Ex.: Belo Horizonte, Savassi..."
                    className="input-dark h-8 flex-1 rounded-lg px-2.5 text-xs"
                  />
                  <button
                    type="button"
                    disabled={citySearching || cityQuery.trim().length < 2}
                    onClick={() => void handleCitySearch()}
                    className="btn-accent h-8 rounded-lg px-3 text-xs font-semibold disabled:opacity-50"
                  >
                    {citySearching ? "..." : "Buscar"}
                  </button>
                </div>

                {isStoryteller ? (
                  <label className="flex cursor-pointer items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                    <input
                      type="checkbox"
                      checked={lockSelectedCity}
                      onChange={(e) => setLockSelectedCity(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[var(--accent)]"
                    />
                    Limitar o mapa apenas à cidade escolhida
                  </label>
                ) : null}

                {citySearchAttempted && !citySearching && cityResults.length === 0 ? (
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Nenhum lugar encontrado para esta busca.
                  </p>
                ) : null}

                {cityResults.length > 0 ? (
                  <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
                    {cityResults.map((res) => (
                      <div
                        key={res.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-transparent bg-[var(--bg-base)]/60 px-2.5 py-1.5 transition hover:border-[var(--border)]"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (res.bounds) {
                              const [south, north, west, east] = res.bounds;
                              setFocusTarget({
                                bounds: [
                                  [south, west],
                                  [north, east],
                                ],
                                seq: Date.now(),
                              });
                            } else {
                              setFocusTarget({
                                lat: res.lat,
                                lng: res.lng,
                                zoom: 13,
                                seq: Date.now(),
                              });
                            }
                            if (!isStoryteller) setCityPopoverOpen(false);
                          }}
                          className="min-w-0 flex-1 text-left"
                          title="Pré-visualizar região no mapa"
                        >
                          <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                            {res.name}
                          </p>
                          <p className="truncate text-[10px] text-[var(--text-muted)]">
                            {res.displayName}
                          </p>
                        </button>
                        {isStoryteller ? (
                          <button
                            type="button"
                            disabled={savingViewportCfg}
                            onClick={() =>
                              void handleChooseCityForCampaign({
                                name: res.name,
                                lat: res.lat,
                                lng: res.lng,
                                zoom: 12,
                                rawBounds: res.bounds,
                              })
                            }
                            className="shrink-0 rounded-md border border-amber-500/40 bg-amber-950/60 px-2 py-1 text-[10px] font-semibold text-amber-200 hover:bg-amber-900 disabled:opacity-50"
                          >
                            Usar cidade
                          </button>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {isStoryteller ? "Atalhos rápidos (clique para aplicar)" : "Atalhos rápidos"}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {CITY_PRESETS.map((city) => (
                      <button
                        key={city.name}
                        type="button"
                        disabled={savingViewportCfg}
                        onClick={() => {
                          if (isStoryteller) {
                            void handleChooseCityForCampaign({
                              name: city.name,
                              lat: city.lat,
                              lng: city.lng,
                              zoom: city.zoom,
                            });
                            return;
                          }
                          setFocusTarget({
                            lat: city.lat,
                            lng: city.lng,
                            zoom: city.zoom,
                            seq: Date.now(),
                          });
                          setCityPopoverOpen(false);
                        }}
                        className="rounded-md border border-[var(--border)] bg-[var(--bg-base)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] disabled:opacity-50"
                      >
                        {city.name}
                      </button>
                    ))}
                  </div>
                </div>

                {isStoryteller ? (
                  <div className="space-y-1.5 border-t border-[var(--border)] pt-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Controles do Mestre (vista atual)
                    </p>
                    <div className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        disabled={savingViewportCfg || !currentViewport}
                        onClick={() => void handleSaveCurrentViewAsDefault()}
                        className="btn-ghost-glass flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium disabled:opacity-50"
                      >
                        <Compass className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
                        Definir vista atual como cidade padrão
                      </button>
                      <button
                        type="button"
                        disabled={savingViewportCfg || (!config.bounds && !currentViewport)}
                        onClick={() => void handleToggleTerrainLimit(false)}
                        className={cn(
                          "flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-50",
                          config.bounds
                            ? "border-amber-500/50 bg-amber-950/50 text-amber-200 hover:bg-amber-900/50"
                            : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                        )}
                      >
                        {config.bounds ? (
                          <>
                            <Unlock className="h-3.5 w-3.5" />
                            Remover limite da área visível
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            Limitar mapa à área visível
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
            {/* Fog of War & Party Token Popover (GM only) */}
            {fogPanelOpen && isStoryteller ? (
              <div className="absolute top-12 right-0 z-[520] w-[330px] max-w-[calc(100vw-24px)] space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-3.5 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                  <span className="font-display inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <CloudFog className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
                    Névoa de Guerra & Exploradores
                  </span>
                  <button
                    type="button"
                    onClick={() => setFogPanelOpen(false)}
                    className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--text-secondary)]">
                    Status da Névoa
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleFogEnabled}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition",
                      fog.enabled
                        ? "border-emerald-500/40 bg-emerald-950/60 text-emerald-200"
                        : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                    )}
                  >
                    {fog.enabled ? "Ativa (45% Mestre)" : "Desativada"}
                  </button>
                </div>

                {/* Party Token Section */}
                <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                      <Compass className="h-3.5 w-3.5 text-amber-400" />
                      Token do Grupo
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPlacingMode((m) => (m === "party" ? "none" : "party"));
                        setFogPanelOpen(false);
                      }}
                      className={cn(
                        "rounded-lg px-2.5 py-1 text-[11px] font-semibold transition",
                        placingMode === "party"
                          ? "bg-amber-500 text-zinc-950"
                          : "border border-amber-500/40 bg-amber-950/60 text-amber-200 hover:bg-amber-900/60"
                      )}
                    >
                      {fog.partyToken?.enabled ? "Reposicionar" : "Posicionar"}
                    </button>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>Raio de visão ao mover</span>
                      <span className="font-mono-num text-[var(--text-primary)]">
                        {config.mode === "image"
                          ? `${partyRadius} px`
                          : partyRadius >= 1000
                            ? `${(partyRadius / 1000).toFixed(1)} km`
                            : `${partyRadius} m`}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(config.mode === "image"
                        ? [80, 160, 300, 500]
                        : [200, 500, 1000, 2000, 5000]
                      ).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            setPartyRadius(r);
                            if (fog.partyToken?.enabled) {
                              scheduleFogSave(
                                {
                                  ...fog,
                                  partyToken: { ...fog.partyToken, radius: r },
                                },
                                true
                              );
                            }
                          }}
                          className={cn(
                            "rounded-md border px-2 py-0.5 text-[10px] font-medium transition",
                            partyRadius === r
                              ? "border-amber-400 bg-amber-950/70 text-amber-100"
                              : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          )}
                        >
                          {config.mode === "image"
                            ? `${r}px`
                            : r >= 1000
                              ? `${r / 1000}km`
                              : `${r}m`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Fog Brush Section */}
                <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-2.5">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    Pincel Manual
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPlacingMode((m) => (m === "fog-reveal" ? "none" : "fog-reveal"));
                        setFogPanelOpen(false);
                      }}
                      className={cn(
                        "inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition",
                        placingMode === "fog-reveal"
                          ? "border-emerald-400 bg-emerald-950 text-emerald-100"
                          : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-emerald-500/40"
                      )}
                    >
                      <Paintbrush className="h-3.5 w-3.5 text-emerald-400" />
                      Revelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPlacingMode((m) => (m === "fog-hide" ? "none" : "fog-hide"));
                        setFogPanelOpen(false);
                      }}
                      className={cn(
                        "inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition",
                        placingMode === "fog-hide"
                          ? "border-rose-400 bg-rose-950 text-rose-100"
                          : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-rose-500/40"
                      )}
                    >
                      <Eraser className="h-3.5 w-3.5 text-rose-400" />
                      Ocultar
                    </button>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>Tamanho do pincel</span>
                      <span className="font-mono-num text-[var(--text-primary)]">
                        {config.mode === "image"
                          ? `${brushRadius} px`
                          : brushRadius >= 1000
                            ? `${(brushRadius / 1000).toFixed(1)} km`
                            : `${brushRadius} m`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={config.mode === "image" ? 30 : 100}
                      max={config.mode === "image" ? 500 : 3000}
                      step={config.mode === "image" ? 10 : 50}
                      value={brushRadius}
                      onChange={(e) => setBrushRadius(Number(e.target.value))}
                      className="w-full accent-[var(--accent)]"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleResetFog}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-950/40 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-900/50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Resetar Névoa (Cobrir tudo)
                </button>

                {/* Real-World Labels & Roads Controls (Geo mode) */}
                {config.mode === "geo" ? (
                  <div className="space-y-2 border-t border-[var(--border)] pt-2.5">
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                        Rótulos Reais (Cidades/Ruas)
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        {(
                          [
                            { id: "off", label: "Desligado" },
                            { id: "gm_only", label: "Só Mestre" },
                            { id: "all", label: "Todos" },
                          ] as { id: MapLabelsVisibility; label: string }[]
                        ).map((opt) => {
                          const active = (config.labelsVisibility ?? "all") === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                void saveMapConfig(
                                  campaign.id,
                                  {
                                    ...config,
                                    labelsVisibility: opt.id,
                                  },
                                  activeMapId
                                ).catch((err) =>
                                  reportWriteError("Erro ao salvar rótulos do mapa", err)
                                );
                              }}
                              className={cn(
                                "rounded-lg border px-1.5 py-1 text-[10px] font-semibold transition",
                                active
                                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                                  : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                              )}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {(config.tileStyle === "satellite" || config.tileStyle === "voyager") ? (
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[var(--text-secondary)]">
                          Estradas / Rodovias
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            void saveMapConfig(campaign.id, {
                              ...config,
                              showRoads: config.showRoads === false,
                            }).catch((err) => reportWriteError("Erro ao salvar estradas do mapa", err));
                          }}
                          className={cn(
                            "rounded-lg border px-2.5 py-1 text-[10px] font-semibold transition",
                            config.showRoads !== false
                              ? "border-emerald-500/40 bg-emerald-950/60 text-emerald-200"
                              : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                          )}
                        >
                          {config.showRoads !== false ? "Visíveis" : "Ocultas"}
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        {/* Collapsible Left Panel (Legend / List / Wiki Dossier + Filters + Manage Layers) */}
        <section
          className={cn(
            "pointer-events-auto absolute z-[500] flex flex-col rounded-xl border border-[var(--border)] bg-[#141617]/95 shadow-2xl backdrop-blur-md transition-all duration-200",
            listOpen
              ? "top-16 bottom-24 left-3 w-[264px] max-w-[calc(100vw-24px)]"
              : "top-16 left-3 h-[42px] w-[42px] items-center justify-center p-1"
          )}
        >
          {listOpen ? (
            <>
              <div className="flex items-center gap-1.5 px-2.5 pt-2.5 pb-1">
                <div className="grid flex-1 grid-cols-2 rounded-lg bg-white/[0.04] p-0.5">
                  <button
                    type="button"
                    onClick={() => setLeftTab("legend")}
                    className={cn(
                      "h-7 rounded-md text-[11px] font-semibold transition",
                      leftTab === "legend"
                        ? "bg-[#2c2e2f] text-[var(--text-primary)] shadow"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    Legenda
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeftTab("list")}
                    className={cn(
                      "h-7 rounded-md text-[11px] font-semibold transition",
                      leftTab === "list"
                        ? "bg-[#2c2e2f] text-[var(--text-primary)] shadow"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    Lista ({filteredPins.length + filteredZones.length + filteredRoutes.length})
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setListOpen(false)}
                  aria-label="Recolher painel"
                  className="grid h-7 w-7 place-items-center rounded-lg text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>

              {leftTab === "dossier" && selectedPin ? (
                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setLeftTab("legend")}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-muted)] hover:underline"
                  >
                    <ArrowLeft className="h-3 w-3" /> Voltar à Legenda
                  </button>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                      {linkedLocation?.name ?? selectedPin.label}
                    </h3>
                    {selectedPin.subtitle || linkedLocation?.district ? (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {selectedPin.subtitle || linkedLocation?.district}
                      </p>
                    ) : null}
                  </div>
                  <div className="rpg-prose text-xs">
                    <MentionText
                      text={selectedPin.description || linkedLocation?.description || ""}
                      targets={mentionTargets}
                      emptyFallback="Sem descrição registrada."
                    />
                  </div>
                  {linkedLocation ? (
                    <Link
                      href={`/c/${campaign.id}/locations?selected=${encodeURIComponent(linkedLocation.id)}`}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent-muted)] hover:underline"
                    >
                      <Link2 className="h-3 w-3" /> Abrir página completa na Wiki
                    </Link>
                  ) : null}
                </div>
              ) : (
                <>
                  <div className="relative mx-2.5 mt-1.5 flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-black/40 px-2.5 py-1.5">
                    <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar no mapa..."
                      aria-label="Buscar marcador"
                      className="min-w-0 flex-1 bg-transparent text-[11px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setFiltersOpen((v) => !v)}
                      aria-label="Abrir filtros"
                      className={cn(
                        "grid h-6 w-6 place-items-center rounded-md transition",
                        filtersOpen || selectedCategories.length > 0
                          ? "bg-[#b83f55]/35 text-white"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      <Filter className="h-3.5 w-3.5" />
                    </button>

                    {filtersOpen ? (
                      <div className="absolute top-10 right-0 left-0 z-[530] space-y-1.5 rounded-xl border border-[var(--border)] bg-[#1c1e20] p-2.5 shadow-2xl">
                        <div className="flex items-center justify-between text-[10px]">
                          <strong className="text-[var(--text-primary)]">Filtrar categorias</strong>
                          <button
                            type="button"
                            onClick={() => setSelectedCategories([])}
                            className="text-[var(--accent-muted)] hover:underline"
                          >
                            Limpar
                          </button>
                        </div>
                        <div className="max-h-56 space-y-0.5 overflow-y-auto">
                          {PRIMARY_PIN_CATEGORIES.map((cat) => {
                            const meta = PIN_CATEGORY_META[cat];
                            const CatIcon = meta.icon;
                            const active =
                              selectedCategories.length === 0 || selectedCategories.includes(cat);
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => handleToggleCategoryChip(cat)}
                                className={cn(
                                  "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] transition",
                                  active
                                    ? "bg-white/5 text-[var(--text-primary)]"
                                    : "text-[var(--text-muted)] opacity-55 hover:opacity-100"
                                )}
                              >
                                <span className="inline-flex shrink-0" style={{ color: meta.defaultColor }}>
                                  <CatIcon className="h-3.5 w-3.5" />
                                </span>
                                <span className="flex-1 truncate">{meta.shortLabel}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-2.5 py-2">
                    {leftTab === "legend" ? (
                      <>
                        {PRIMARY_PIN_CATEGORIES.map((cat) => {
                          const catPins = filteredPins.filter((p) => p.category === cat);
                          if (catPins.length === 0) return null;
                          const meta = PIN_CATEGORY_META[cat];
                          const CatIcon = meta.icon;
                          return (
                            <div key={cat} className="space-y-0.5">
                              <div className="flex items-center justify-between px-1.5 py-1 text-[9px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="inline-flex shrink-0" style={{ color: meta.defaultColor }}>
                                    <CatIcon className="h-3 w-3" />
                                  </span>
                                  {meta.shortLabel}
                                </span>
                                <span>{catPins.length}</span>
                              </div>
                              {catPins.map((pin) => (
                                <button
                                  key={pin.id}
                                  type="button"
                                  onClick={() => {
                                    clearSelections();
                                    setSelectedPinId(pin.id);
                                    setFocusTarget({
                                      lat: pin.lat,
                                      lng: pin.lng,
                                      zoom: config.mode === "image" ? 1 : 16,
                                      seq: Date.now(),
                                    });
                                  }}
                                  className={cn(
                                    "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition",
                                    selectedPinId === pin.id
                                      ? "bg-white/10 text-[var(--text-primary)]"
                                      : "text-[var(--text-secondary)] hover:bg-white/5"
                                  )}
                                >
                                  <MapPin
                                    className="h-3.5 w-3.5 shrink-0"
                                    style={{ color: pin.color }}
                                  />
                                  <span className="min-w-0 flex-1">
                                    <b className="block truncate text-[11px] font-medium">
                                      {pin.label}
                                    </b>
                                    {pin.subtitle ? (
                                      <small className="block truncate text-[9px] text-[var(--text-muted)]">
                                        {pin.subtitle}
                                      </small>
                                    ) : null}
                                  </span>
                                </button>
                              ))}
                            </div>
                          );
                        })}
                      </>
                    ) : (
                      <div className="space-y-1">
                        {filteredPins.map((pin) => (
                          <button
                            key={pin.id}
                            type="button"
                            onClick={() => {
                              clearSelections();
                              setSelectedPinId(pin.id);
                              setFocusTarget({
                                lat: pin.lat,
                                lng: pin.lng,
                                zoom: config.mode === "image" ? 1 : 16,
                                seq: Date.now(),
                              });
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] text-[var(--text-secondary)] hover:bg-white/5"
                          >
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: pin.color }}
                            />
                            <span className="truncate font-medium">{pin.label}</span>
                          </button>
                        ))}
                        {filteredZones.map((zone) => (
                          <button
                            key={zone.id}
                            type="button"
                            onClick={() => {
                              clearSelections();
                              setSelectedZoneId(zone.id);
                              setFocusTarget(zoneFocusTarget(zone, config.mode === "image"));
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] text-[var(--text-secondary)] hover:bg-white/5"
                          >
                            <Layers className="h-3 w-3 shrink-0" style={{ color: zone.color }} />
                            <span className="truncate font-medium">{zone.name}</span>
                          </button>
                        ))}
                        {filteredRoutes.map((route) => (
                          <button
                            key={route.id}
                            type="button"
                            onClick={() => {
                              clearSelections();
                              setSelectedRouteId(route.id);
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] text-[var(--text-secondary)] hover:bg-white/5"
                          >
                            <Spline className="h-3 w-3 shrink-0" style={{ color: route.color }} />
                            <span className="truncate font-medium">{route.name}</span>
                          </button>
                        ))}
                        {filteredLabels.map((lbl) => (
                          <button
                            key={lbl.id}
                            type="button"
                            onClick={() => {
                              clearSelections();
                              setSelectedLabelId(lbl.id);
                              setFocusTarget({ lat: lbl.lat, lng: lbl.lng, seq: Date.now() });
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] text-[var(--text-secondary)] hover:bg-white/5"
                          >
                            <Type className="h-3 w-3 shrink-0" style={{ color: lbl.color }} />
                            <span className="truncate font-medium">{lbl.text}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="relative border-t border-[var(--border)] p-2">
                    <button
                      type="button"
                      onClick={() => setLayersPopoverOpen((v) => !v)}
                      className="flex w-full items-center gap-2 rounded-lg border border-[var(--border)] bg-white/[0.03] px-2.5 py-2 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-white/[0.06] hover:text-[var(--text-primary)]"
                    >
                      <Layers className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
                      <span className="flex-1 text-left">Gerenciar camadas</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>

                    {layersPopoverOpen ? (
                      <div className="absolute bottom-12 left-0 z-[530] w-64 space-y-1.5 rounded-xl border border-[var(--border)] bg-[#1c1e20] p-3 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[var(--border)] pb-1.5">
                          <span className="font-display text-xs font-semibold text-[var(--text-primary)]">
                            Camadas Temáticas
                          </span>
                          <button
                            type="button"
                            onClick={() => setLayersPopoverOpen(false)}
                            className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {MAP_LAYERS.filter(
                          (layer) => isStoryteller || !hiddenLayersSet.has(layer.id)
                        ).map((layer) => {
                          const active = activeLayers[layer.id];
                          const locked = hiddenLayersSet.has(layer.id);
                          return (
                            <div
                              key={layer.id}
                              className="flex items-center justify-between gap-2 rounded-lg px-1.5 py-1 hover:bg-white/5"
                            >
                              <label className="flex flex-1 cursor-pointer items-center gap-2 text-xs text-[var(--text-primary)]">
                                <input
                                  type="checkbox"
                                  checked={active}
                                  onChange={() =>
                                    setActiveLayers((prev) => ({
                                      ...prev,
                                      [layer.id]: !prev[layer.id],
                                    }))
                                  }
                                  className="h-3.5 w-3.5 accent-[#b83f55]"
                                />
                                <span className={cn(locked && "opacity-60")}>{layer.label}</span>
                              </label>
                              {isStoryteller ? (
                                <button
                                  type="button"
                                  onClick={() => void handleToggleLayerLock(layer.id)}
                                  title={
                                    locked
                                      ? "Oculta para jogadores — clique para revelar"
                                      : "Visível para jogadores — clique para ocultar"
                                  }
                                  className={cn(
                                    "rounded-md p-1 transition",
                                    locked
                                      ? "bg-rose-950/70 text-rose-300"
                                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                                  )}
                                >
                                  {locked ? (
                                    <Lock className="h-3.5 w-3.5" />
                                  ) : (
                                    <Unlock className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                </>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={() => setListOpen(true)}
              aria-label="Abrir painel do mapa"
              className="grid h-8 w-8 place-items-center rounded-lg text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"
            >
              <List className="h-4 w-4" />
            </button>
          )}
        </section>

        {/* Bottom-Center Icon Dock (Felt + LegendKeeper style) */}
        <nav
          aria-label="Ferramentas do mapa"
          className="pointer-events-auto absolute bottom-20 left-1/2 z-[500] flex max-w-[calc(100vw-130px)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-xl border border-[var(--border)] bg-[#141617]/95 p-1 shadow-2xl backdrop-blur-md md:bottom-5"
        >
          <button
            type="button"
            onClick={() => setPlacingMode("none")}
            className={cn(
              "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
              placingMode === "none"
                ? "bg-[#b83f55] text-white shadow"
                : "text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
            )}
            title="Selecionar / Navegar (V) — Alt+Clique para Ping"
          >
            <MousePointer2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setPlacingMode((m) => (m === "pin" ? "none" : "pin"))}
            className={cn(
              "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
              placingMode === "pin"
                ? "bg-[#b83f55] text-white shadow"
                : "text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
            )}
            title="Novo Pin (P)"
          >
            <MapPin className="h-4 w-4" />
          </button>

          {isStoryteller ? (
            <>
              <button
                type="button"
                onClick={() => setPlacingMode((m) => (m === "label" ? "none" : "label"))}
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                  placingMode === "label"
                    ? "bg-[#b83f55] text-white shadow"
                    : "text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
                )}
                title="Rótulo de Texto (T)"
              >
                <Type className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftPolygonPoints([]);
                  setPlacingMode((m) => (m === "polygon" ? "none" : "polygon"));
                }}
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                  placingMode === "polygon" || placingMode === "zone"
                    ? "bg-[#b83f55] text-white shadow"
                    : "text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
                )}
                title="Território / Região (R)"
              >
                <Layers className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftRoutePoints([]);
                  setPlacingMode((m) => (m === "route" ? "none" : "route"));
                }}
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                  placingMode === "route"
                    ? "bg-[#b83f55] text-white shadow"
                    : "text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
                )}
                title="Rota / Investigação (L)"
              >
                <Spline className="h-4 w-4" />
              </button>
              <span className="mx-0.5 h-5 w-px shrink-0 bg-[var(--border)]" />
              <button
                type="button"
                onClick={() => setFogPanelOpen((v) => !v)}
                className={cn(
                  "relative grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                  fogPanelOpen || placingMode === "fog-reveal" || placingMode === "fog-hide"
                    ? "bg-[#b83f55] text-white shadow"
                    : "text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
                )}
                title="Névoa de Guerra (F)"
              >
                <CloudFog className="h-4 w-4" />
                <span
                  className={cn(
                    "absolute right-1 bottom-1 h-1.5 w-1.5 rounded-full",
                    fog.enabled ? "bg-emerald-400" : "bg-zinc-600"
                  )}
                />
              </button>
            </>
          ) : null}

          <button
            type="button"
            onClick={() => setPlacingMode((m) => (m === "ruler" ? "none" : "ruler"))}
            className={cn(
              "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
              placingMode === "ruler" || placingMode === "calibrate"
                ? "bg-[#b83f55] text-white shadow"
                : "text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
            )}
            title="Régua de Distância & Tempo (M)"
          >
            <Ruler className="h-4 w-4" />
          </button>

          {isStoryteller ? (
            <>
              <span className="mx-0.5 h-5 w-px shrink-0 bg-[var(--border)]" />
              <button
                type="button"
                onClick={() => void handlePullTableGaze()}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-amber-400 transition hover:bg-white/5 hover:text-amber-300"
                title="Puxar olhar da mesa (sincronizar câmera)"
              >
                <Eye className="h-4 w-4" />
              </button>
            </>
          ) : null}
        </nav>

        {/* Bottom-Left Custom Zoom Pill */}
        <div className="pointer-events-auto absolute bottom-20 left-3 z-[500] hidden items-center rounded-xl border border-[var(--border)] bg-[#141617]/95 p-1 shadow-xl backdrop-blur-md sm:flex md:bottom-5">
          <div className="flex items-center gap-2 px-2.5 text-[10px] font-medium text-[var(--text-muted)]">
            <span className="font-mono-num">
              {Math.round(currentViewport?.zoom ?? config.zoom)}z
            </span>
            <span className="h-3 w-px bg-[var(--border)]" />
            <span>
              {config.mode === "image"
                ? config.pixelsPerMeter
                  ? `${config.pixelsPerMeter} px/m`
                  : "Planta"
                : "500m"}
            </span>
          </div>
          <div className="flex items-center border-l border-[var(--border)] pl-1">
            <button
              type="button"
              onClick={() => setZoomCommand({ delta: -1, seq: Date.now() })}
              aria-label="Diminuir zoom"
              className="grid h-7 w-7 place-items-center rounded-lg text-[var(--text-secondary)] hover:bg-white/5 hover:text-white"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomCommand({ delta: 1, seq: Date.now() })}
              aria-label="Aumentar zoom"
              className="grid h-7 w-7 place-items-center rounded-lg text-[var(--text-secondary)] hover:bg-white/5 hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setFocusTarget({
                  lat: config.centerLat,
                  lng: config.centerLng,
                  zoom: config.zoom,
                  seq: Date.now(),
                })
              }
              aria-label="Centralizar mapa"
              title="Centralizar mapa"
              className="grid h-7 w-7 place-items-center rounded-lg text-[var(--text-secondary)] hover:bg-white/5 hover:text-white"
            >
              <Crosshair className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right-Click Radial Context Menu */}
        {radialMenu ? (
          <div
            className="chronicle-radial-menu"
            style={{ left: radialMenu.x, top: radialMenu.y }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="chronicle-radial-0"
              onClick={() => {
                const { lat, lng } = radialMenu;
                setRadialMenu(null);
                openCreatePin(lat, lng, null, pendingPinCategory);
              }}
            >
              <MapPin className="h-4 w-4" />
              <span>Pin</span>
            </button>
            {isStoryteller ? (
              <>
                <button
                  type="button"
                  className="chronicle-radial-1"
                  onClick={() => {
                    const { lat, lng } = radialMenu;
                    setRadialMenu(null);
                    setDraftPolygonPoints([{ lat, lng }]);
                    setPlacingMode("polygon");
                  }}
                >
                  <Layers className="h-4 w-4" />
                  <span>Região</span>
                </button>
                <button
                  type="button"
                  className="chronicle-radial-2"
                  onClick={() => {
                    const { lat, lng } = radialMenu;
                    setRadialMenu(null);
                    setDraftRoutePoints([{ lat, lng }]);
                    setPlacingMode("route");
                  }}
                >
                  <Spline className="h-4 w-4" />
                  <span>Rota</span>
                </button>
                <button
                  type="button"
                  className="chronicle-radial-3"
                  onClick={() => {
                    const { lat, lng } = radialMenu;
                    setRadialMenu(null);
                    void handleCreateLabelAt(lat, lng);
                  }}
                >
                  <Type className="h-4 w-4" />
                  <span>Texto</span>
                </button>
              </>
            ) : null}
            <button
              type="button"
              className="chronicle-radial-center"
              title="Disparar Ping Tático aqui"
              onClick={() => {
                const { lat, lng } = radialMenu;
                setRadialMenu(null);
                handleMapPing(lat, lng);
              }}
            >
              <Radio className="h-3.5 w-3.5 text-amber-400" />
            </button>
          </div>
        ) : null}

        {/* Placing / Polygon Drawing / Fog Brush Banner */}
        {placingMode !== "none" ? (
          <div className="pointer-events-auto absolute top-28 left-1/2 z-[500] flex max-w-[calc(100vw-24px)] -translate-x-1/2 flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/50 bg-amber-950/95 px-4 py-2 text-xs text-amber-100 shadow-2xl backdrop-blur-md">
            {placingMode === "ruler" ? (
              <>
                <span>
                  Régua ({rulerShape === "radius" ? "Raio" : "Linha"}): arraste ou clique em dois pontos
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRulerShape((s) => (s === "line" ? "radius" : "line"))}
                    className="rounded-lg border border-amber-400/40 bg-amber-900/50 px-2.5 py-1 font-medium text-amber-100 hover:bg-amber-800/60"
                  >
                    {rulerShape === "line" ? "Modo Raio" : "Modo Linha"}
                  </button>
                  {isStoryteller && config.mode === "image" ? (
                    <button
                      type="button"
                      onClick={() => setPlacingMode("calibrate")}
                      className="rounded-lg border border-emerald-400/40 bg-emerald-950/60 px-2.5 py-1 font-medium text-emerald-200 hover:bg-emerald-900/60"
                    >
                      Calibrar Escala
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setPlacingMode("none")}
                    className="rounded-lg px-2 py-1 text-amber-300 hover:text-white"
                  >
                    Fechar (Esc)
                  </button>
                </div>
              </>
            ) : placingMode === "calibrate" ? (
              <>
                <span>
                  Calibrar escala: clique em dois pontos de distância conhecida na planta baixa
                </span>
                <button
                  type="button"
                  onClick={() => setPlacingMode("none")}
                  className="rounded-lg px-2 py-1 text-amber-300 hover:text-white"
                >
                  Cancelar (Esc)
                </button>
              </>
            ) : placingMode === "route" ? (
              <>
                <span>
                  Traçar rota: clique nos pontos do trajeto ({draftRoutePoints.length}{" "}
                  {draftRoutePoints.length === 1 ? "ponto" : "pontos"})
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={draftRoutePoints.length === 0}
                    onClick={() => setDraftRoutePoints((prev) => prev.slice(0, -1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 px-2 py-1 font-medium hover:bg-amber-900/50 disabled:opacity-40"
                  >
                    <Undo2 className="h-3 w-3" />
                    Desfazer
                  </button>
                  <button
                    type="button"
                    disabled={draftRoutePoints.length < 2}
                    onClick={() => {
                      const pts = draftRoutePoints;
                      setPlacingMode("none");
                      setDraftRoutePoints([]);
                      openRouteModal(pts);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-40"
                  >
                    <Check className="h-3 w-3" />
                    Salvar Rota
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlacingMode("none");
                      setDraftRoutePoints([]);
                    }}
                    className="rounded-lg px-2 py-1 text-amber-300 hover:text-white"
                  >
                    Cancelar
                  </button>
                </div>
              </>
            ) : placingMode === "polygon" ? (
              <>
                <span>
                  Delimitar terreno: clique nos cantos ({draftPolygonPoints.length}{" "}
                  {draftPolygonPoints.length === 1 ? "ponto" : "pontos"})
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={draftPolygonPoints.length === 0}
                    onClick={() => setDraftPolygonPoints((prev) => prev.slice(0, -1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 px-2 py-1 font-medium hover:bg-amber-900/50 disabled:opacity-40"
                  >
                    <Undo2 className="h-3 w-3" />
                    Desfazer
                  </button>
                  <button
                    type="button"
                    disabled={draftPolygonPoints.length < 3}
                    onClick={() => {
                      const pts = draftPolygonPoints;
                      setPlacingMode("none");
                      setDraftPolygonPoints([]);
                      openPolygonZoneModal(pts);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-40"
                  >
                    <Check className="h-3 w-3" />
                    Fechar Terreno
                  </button>
                  {!editingZone ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftPolygonPoints([]);
                        setPlacingMode("zone");
                      }}
                      className="rounded-lg border border-amber-400/40 px-2 py-1 text-amber-200 hover:bg-amber-900/50"
                    >
                      Usar Círculo
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      setPlacingMode("none");
                      setDraftPolygonPoints([]);
                    }}
                    className="rounded-lg px-2 py-1 text-amber-300 hover:text-white"
                  >
                    Cancelar
                  </button>
                </div>
              </>
            ) : (
              <>
                <span>
                  {placingMode === "pin" ? (
                    pendingLocation ? (
                      <>
                        Clique no mapa para posicionar{" "}
                        <strong>{pendingLocation.name}</strong>
                      </>
                    ) : (
                      <>
                        Clique em qualquer ponto para colocar{" "}
                        <strong>
                          {PIN_CATEGORY_META[pendingPinCategory].emoji}{" "}
                          {PIN_CATEGORY_META[pendingPinCategory].label}
                        </strong>
                      </>
                    )
                  ) : placingMode === "party" ? (
                    <>
                      Clique no mapa para posicionar o{" "}
                      <strong>Token do Grupo</strong> e revelar a área
                    </>
                  ) : placingMode === "fog-reveal" ? (
                    <>
                      <strong>Pincel Revelar:</strong> clique e arraste no mapa para abrir a névoa
                    </>
                  ) : placingMode === "label" ? (
                    <>
                      <strong>Novo Rótulo:</strong> clique no mapa para posicionar o texto
                    </>
                  ) : placingMode === "fog-hide" ? (
                    <>
                      <strong>Pincel Ocultar:</strong> clique e arraste no mapa para fechar a névoa
                    </>
                  ) : (
                    <>
                      Clique no mapa para definir{" "}
                      <strong>o centro do círculo territorial</strong>
                    </>
                  )}
                </span>
                <div className="flex shrink-0 gap-2">
                  {placingMode === "pin" || placingMode === "zone" ? (
                    <button
                      type="button"
                      onClick={() => {
                        const mode = placingMode;
                        const locId = pendingLocationId;
                        setPlacingMode("none");
                        setPendingLocationId(null);
                        if (mode === "pin") openCreatePin(undefined, undefined, locId);
                        else openCreateZone();
                      }}
                      className="rounded-lg border border-amber-400/50 px-2.5 py-1 font-medium hover:bg-amber-900/40"
                    >
                      Usar centro
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      setPlacingMode("none");
                      setPendingLocationId(null);
                    }}
                    className="rounded-lg px-2 py-1 text-amber-300 hover:text-white"
                  >
                    {placingMode === "fog-reveal" || placingMode === "fog-hide" ? "Concluir" : "Cancelar"}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : null}

        {/* Floating Right Contextual Inspector (Felt + LegendKeeper style) */}
        {(selectedPin || selectedZone || selectedRoute || selectedLabel) ? (
          <aside className="pointer-events-auto absolute top-16 right-3 z-[510] max-h-[calc(100%-9.5rem)] w-[276px] max-w-[calc(100vw-24px)] space-y-3 overflow-y-auto rounded-xl border border-[var(--border)] bg-[#141617]/96 p-3.5 shadow-2xl backdrop-blur-md">
            {selectedPin ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#d25a6f] shadow-[0_0_8px_#b83f55]" />
                    {PIN_CATEGORY_META[selectedPin.category].shortLabel}
                  </span>
                  <button
                    type="button"
                    onClick={clearSelections}
                    aria-label="Fechar inspetor"
                    className="grid h-6 w-6 place-items-center rounded-md text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <input
                  key={`pin-title-${selectedPin.id}`}
                  defaultValue={selectedPin.label}
                  disabled={!isStoryteller && selectedPin.createdBy !== user?.uid}
                  onBlur={(e) => {
                    const next = e.target.value.trim();
                    if (next && next !== selectedPin.label) {
                      void updateMapPin(campaign.id, selectedPin.id, { label: next });
                    }
                  }}
                  className="font-display w-full bg-transparent text-base font-medium text-[var(--text-primary)] focus:outline-none"
                />

                {linkedLocation ? (
                  <button
                    type="button"
                    onClick={() => {
                      setListOpen(true);
                      setLeftTab("dossier");
                    }}
                    className="flex w-full items-center gap-2 rounded-lg border border-[var(--border)] bg-white/[0.03] px-2.5 py-2 text-left hover:bg-white/[0.06]"
                  >
                    <Link2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-muted)]" />
                    <span className="min-w-0 flex-1">
                      <small className="block text-[8px] text-[var(--text-muted)] uppercase">
                        Vínculo da Wiki
                      </small>
                      <span className="block truncate text-[11px] font-medium text-[var(--text-primary)]">
                        Dossiê: {linkedLocation.name}
                      </span>
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  </button>
                ) : null}

                {activeMapId === "main" && (selectedPin.subMapId || isStoryteller) ? (
                  <button
                    type="button"
                    onClick={() => void handleEnterSubMap(selectedPin)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900/70"
                  >
                    <DoorOpen className="h-3.5 w-3.5" />
                    {selectedPin.subMapId ? "Entrar no Mapa Interno" : "Criar Mapa Interno"}
                  </button>
                ) : null}

                {(isStoryteller || selectedPin.createdBy === user?.uid) ? (
                  <>
                    <div className="space-y-1.5 border-y border-[var(--border)] py-2.5">
                      <span className="block text-[9px] font-semibold text-[var(--text-muted)] uppercase">
                        Cor do marcador
                      </span>
                      <div className="flex items-center gap-1.5">
                        {["#cf5268", "#c99a62", "#8f7bd9", "#5fa6a0", "#6e93c5", "#dad2c4"].map(
                          (swatch) => (
                            <button
                              key={swatch}
                              type="button"
                              onClick={() =>
                                void updateMapPin(campaign.id, selectedPin.id, { color: swatch })
                              }
                              style={{ backgroundColor: swatch }}
                              className={cn(
                                "h-6 w-6 rounded-md border border-white/15 transition",
                                selectedPin.color.toLowerCase() === swatch.toLowerCase() &&
                                  "ring-2 ring-[#d25a6f] ring-offset-1 ring-offset-[#141617]"
                              )}
                              aria-label={`Cor ${swatch}`}
                            />
                          )
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5 border-b border-[var(--border)] pb-2.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-[var(--text-muted)]">Zoom mínimo / máximo</span>
                        <span className="font-mono-num text-[#ba7783]">
                          {selectedPin.minZoom ?? 0} — {selectedPin.maxZoom ?? 20}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          min={0}
                          max={20}
                          placeholder="Min (0)"
                          defaultValue={selectedPin.minZoom ?? ""}
                          onBlur={(e) => {
                            const val = e.target.value === "" ? null : Number(e.target.value);
                            void updateMapPin(campaign.id, selectedPin.id, { minZoom: val });
                          }}
                          className="input-dark rounded-md px-2 py-1 text-[11px]"
                        />
                        <input
                          type="number"
                          min={0}
                          max={20}
                          placeholder="Max (20)"
                          defaultValue={selectedPin.maxZoom ?? ""}
                          onBlur={(e) => {
                            const val = e.target.value === "" ? null : Number(e.target.value);
                            void updateMapPin(campaign.id, selectedPin.id, { maxZoom: val });
                          }}
                          className="input-dark rounded-md px-2 py-1 text-[11px]"
                        />
                      </div>
                    </div>

                    <textarea
                      key={`pin-desc-${selectedPin.id}`}
                      rows={3}
                      defaultValue={selectedPin.description}
                      placeholder="Nota rápida sobre este local..."
                      onBlur={(e) => {
                        if (e.target.value !== selectedPin.description) {
                          void updateMapPin(campaign.id, selectedPin.id, {
                            description: e.target.value,
                          });
                        }
                      }}
                      className="w-full resize-none rounded-lg border border-[var(--border)] bg-black/35 p-2 text-[11px] text-[var(--text-secondary)] focus:outline-none"
                    />
                  </>
                ) : (
                  <p className="text-xs text-[var(--text-secondary)]">
                    {selectedPin.description || "Sem notas."}
                  </p>
                )}

                <div className="flex items-center justify-between gap-1.5 pt-1">
                  <div className="flex items-center gap-1">
                    {isStoryteller || selectedPin.createdBy === user?.uid ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditPin(selectedPin)}
                          className="rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[10px] font-medium text-[var(--text-secondary)] hover:bg-white/5 hover:text-white"
                        >
                          Mais opções
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Remover "${selectedPin.label}"?`)) return;
                            await deleteMapPin(campaign.id, selectedPin.id);
                            clearSelections();
                          }}
                          aria-label="Excluir pin"
                          className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={clearSelections}
                    className="rounded-lg bg-[#9f3448] px-3 py-1.5 text-[10px] font-semibold text-white hover:bg-[#b83f55]"
                  >
                    Concluído
                  </button>
                </div>
              </>
            ) : selectedZone ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#d25a6f]" />
                    Região / Território
                  </span>
                  <button
                    type="button"
                    onClick={clearSelections}
                    className="grid h-6 w-6 place-items-center rounded-md text-[var(--text-muted)] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <input
                  key={`zone-title-${selectedZone.id}`}
                  defaultValue={selectedZone.name}
                  disabled={!isStoryteller}
                  onBlur={(e) => {
                    const next = e.target.value.trim();
                    if (next && next !== selectedZone.name) {
                      void updateMapZone(campaign.id, selectedZone.id, { name: next });
                    }
                  }}
                  className="font-display w-full bg-transparent text-base font-medium text-[var(--text-primary)] focus:outline-none"
                />

                {isStoryteller ? (
                  <>
                    <div className="flex items-center gap-1.5 border-y border-[var(--border)] py-2.5">
                      {["#cf5268", "#c99a62", "#8f7bd9", "#5fa6a0", "#6e93c5", "#dad2c4"].map(
                        (swatch) => (
                          <button
                            key={swatch}
                            type="button"
                            onClick={() =>
                              void updateMapZone(campaign.id, selectedZone.id, { color: swatch })
                            }
                            style={{ backgroundColor: swatch }}
                            className={cn(
                              "h-6 w-6 rounded-md border border-white/15",
                              selectedZone.color.toLowerCase() === swatch.toLowerCase() &&
                                "ring-2 ring-[#d25a6f] ring-offset-1 ring-offset-[#141617]"
                            )}
                          />
                        )
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[var(--text-muted)]">Exibição</span>
                      <select
                        value={selectedZone.displayMode ?? "always"}
                        onChange={(e) =>
                          void updateMapZone(campaign.id, selectedZone.id, {
                            displayMode: e.target.value as MapDisplayMode,
                          })
                        }
                        className="input-dark rounded-md px-2 py-1 text-[11px]"
                      >
                        <option value="always">Sempre visível</option>
                        <option value="hover">Ao passar o mouse</option>
                      </select>
                    </div>

                    {selectedZone.shape === "polygon" && (selectedZone.points?.length ?? 0) >= 3 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingGeometry((prev) =>
                            prev?.id === selectedZone.id
                              ? null
                              : {
                                  kind: "zone",
                                  id: selectedZone.id,
                                  points: selectedZone.points ?? [],
                                }
                          )
                        }
                        className={cn(
                          "flex w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium",
                          editingGeometry?.id === selectedZone.id
                            ? "border-amber-400 bg-amber-950/70 text-amber-200"
                            : "border-[var(--border)] bg-white/[0.03] text-[var(--text-secondary)] hover:bg-white/[0.06]"
                        )}
                      >
                        <Pencil className="h-3 w-3" />
                        {editingGeometry?.id === selectedZone.id
                          ? "Concluir edição de pontos"
                          : "Editar pontos no mapa"}
                      </button>
                    ) : null}
                  </>
                ) : null}

                <div className="flex items-center justify-between gap-1.5 pt-1">
                  <div className="flex items-center gap-1">
                    {isStoryteller ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditZone(selectedZone)}
                          className="rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[10px] font-medium text-[var(--text-secondary)] hover:bg-white/5"
                        >
                          Mais opções
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Remover "${selectedZone.name}"?`)) return;
                            await deleteMapZone(campaign.id, selectedZone.id);
                            clearSelections();
                          }}
                          className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={clearSelections}
                    className="rounded-lg bg-[#9f3448] px-3 py-1.5 text-[10px] font-semibold text-white hover:bg-[#b83f55]"
                  >
                    Concluído
                  </button>
                </div>
              </>
            ) : selectedRoute ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    Rota / Caminho
                  </span>
                  <button
                    type="button"
                    onClick={clearSelections}
                    className="grid h-6 w-6 place-items-center rounded-md text-[var(--text-muted)] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <input
                  key={`route-title-${selectedRoute.id}`}
                  defaultValue={selectedRoute.name}
                  disabled={!isStoryteller}
                  onBlur={(e) => {
                    const next = e.target.value.trim();
                    if (next && next !== selectedRoute.name) {
                      void updateMapRoute(campaign.id, selectedRoute.id, { name: next });
                    }
                  }}
                  className="font-display w-full bg-transparent text-base font-medium text-[var(--text-primary)] focus:outline-none"
                />

                <div className="rounded-lg border border-[var(--border)] bg-black/30 px-2.5 py-2 text-[11px]">
                  <span className="block text-[9px] text-[var(--text-muted)] uppercase">
                    Extensão estimada
                  </span>
                  <strong className="font-mono-num text-amber-300">
                    {(() => {
                      const meters = computeRouteLengthMeters(
                        selectedRoute.points,
                        config.mode === "image" && Boolean(config.imageUrl),
                        config.pixelsPerMeter
                      );
                      if (meters < 1000) return `${Math.round(meters)} m`;
                      const km = meters / 1000;
                      const walkMin = Math.max(1, Math.round((km / 5) * 60));
                      return `${km.toFixed(2)} km (~${walkMin} min a pé)`;
                    })()}
                  </strong>
                </div>

                {isStoryteller ? (
                  <>
                    <div className="flex items-center gap-1.5 border-y border-[var(--border)] py-2.5">
                      {["#cf5268", "#c99a62", "#8f7bd9", "#5fa6a0", "#6e93c5", "#dad2c4"].map(
                        (swatch) => (
                          <button
                            key={swatch}
                            type="button"
                            onClick={() =>
                              void updateMapRoute(campaign.id, selectedRoute.id, { color: swatch })
                            }
                            style={{ backgroundColor: swatch }}
                            className={cn(
                              "h-6 w-6 rounded-md border border-white/15",
                              selectedRoute.color.toLowerCase() === swatch.toLowerCase() &&
                                "ring-2 ring-[#d25a6f] ring-offset-1 ring-offset-[#141617]"
                            )}
                          />
                        )
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[var(--text-muted)]">Estilo</span>
                      <select
                        value={selectedRoute.style}
                        onChange={(e) =>
                          void updateMapRoute(campaign.id, selectedRoute.id, {
                            style: e.target.value as MapRouteStyle,
                          })
                        }
                        className="input-dark rounded-md px-2 py-1 text-[11px]"
                      >
                        <option value="solid">Contínua</option>
                        <option value="dashed">Tracejada</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setEditingGeometry((prev) =>
                          prev?.id === selectedRoute.id
                            ? null
                            : {
                                kind: "route",
                                id: selectedRoute.id,
                                points: selectedRoute.points,
                              }
                        )
                      }
                      className={cn(
                        "flex w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium",
                        editingGeometry?.id === selectedRoute.id
                          ? "border-amber-400 bg-amber-950/70 text-amber-200"
                          : "border-[var(--border)] bg-white/[0.03] text-[var(--text-secondary)] hover:bg-white/[0.06]"
                      )}
                    >
                      <Pencil className="h-3 w-3" />
                      {editingGeometry?.id === selectedRoute.id
                        ? "Concluir edição de pontos"
                        : "Editar pontos no mapa"}
                    </button>
                  </>
                ) : null}

                <div className="flex items-center justify-between gap-1.5 pt-1">
                  <div className="flex items-center gap-1">
                    {isStoryteller ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditRoute(selectedRoute)}
                          className="rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[10px] font-medium text-[var(--text-secondary)] hover:bg-white/5"
                        >
                          Mais opções
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Remover "${selectedRoute.name}"?`)) return;
                            await deleteMapRoute(campaign.id, selectedRoute.id);
                            clearSelections();
                          }}
                          className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={clearSelections}
                    className="rounded-lg bg-[#9f3448] px-3 py-1.5 text-[10px] font-semibold text-white hover:bg-[#b83f55]"
                  >
                    Concluído
                  </button>
                </div>
              </>
            ) : selectedLabel ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    <Type className="h-3 w-3 text-amber-400" />
                    Rótulo de Texto
                  </span>
                  <button
                    type="button"
                    onClick={clearSelections}
                    className="grid h-6 w-6 place-items-center rounded-md text-[var(--text-muted)] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <input
                  key={`lbl-text-${selectedLabel.id}`}
                  defaultValue={selectedLabel.text}
                  disabled={!isStoryteller}
                  onBlur={(e) => {
                    const next = e.target.value.trim();
                    if (next && next !== selectedLabel.text) {
                      void updateMapLabel(campaign.id, selectedLabel.id, { text: next });
                    }
                  }}
                  className="font-display w-full bg-transparent text-base font-medium text-[var(--text-primary)] focus:outline-none"
                />

                {isStoryteller ? (
                  <>
                    <div className="grid grid-cols-3 gap-1">
                      {(["sm", "md", "lg"] as MapLabelSize[]).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() =>
                            void updateMapLabel(campaign.id, selectedLabel.id, { size: sz })
                          }
                          className={cn(
                            "rounded-md border py-1 text-[10px] font-semibold uppercase",
                            selectedLabel.size === sz
                              ? "border-[#d25a6f] bg-[#9f3448] text-white"
                              : "border-[var(--border)] text-[var(--text-secondary)]"
                          )}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-1">
                      {(["sans", "serif", "mono"] as MapLabelFont[]).map((ft) => (
                        <button
                          key={ft}
                          type="button"
                          onClick={() =>
                            void updateMapLabel(campaign.id, selectedLabel.id, { font: ft })
                          }
                          className={cn(
                            "rounded-md border py-1 text-[10px] font-semibold capitalize",
                            selectedLabel.font === ft
                              ? "border-[#d25a6f] bg-[#9f3448] text-white"
                              : "border-[var(--border)] text-[var(--text-secondary)]"
                          )}
                        >
                          {ft}
                        </button>
                      ))}
                    </div>

                    <label className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                      <span>Contorno legível</span>
                      <input
                        type="checkbox"
                        checked={selectedLabel.outline}
                        onChange={(e) =>
                          void updateMapLabel(campaign.id, selectedLabel.id, {
                            outline: e.target.checked,
                          })
                        }
                        className="h-3.5 w-3.5 accent-[#b83f55]"
                      />
                    </label>
                  </>
                ) : null}

                <div className="flex items-center justify-between gap-1.5 pt-1">
                  {isStoryteller ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteMapLabel(campaign.id, selectedLabel.id);
                        clearSelections();
                      }}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={clearSelections}
                    className="rounded-lg bg-[#9f3448] px-3 py-1.5 text-[10px] font-semibold text-white hover:bg-[#b83f55]"
                  >
                    Concluído
                  </button>
                </div>
              </>
            ) : null}
          </aside>
        ) : null}

      </div>


      {/* Map Configuration Modal */}
      {configOpen ? (
        <Modal
          open={configOpen}
          onClose={() => setConfigOpen(false)}
          title="Configurar Mapa da Campanha"
          subtitle="Use um mapa urbano real (Leaflet) ou envie uma imagem de mapa personalizado."
          maxWidthClass="max-w-xl"
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfigOpen(false)}
                className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="map-config-form"
                disabled={savingCfg}
                className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {savingCfg ? "Salvando..." : "Salvar Mapa"}
              </button>
            </div>
          }
        >
          <form id="map-config-form" onSubmit={handleSaveConfig} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCfgMode("geo")}
                className={cn(
                  "rounded-xl border p-3 text-left text-xs transition",
                  cfgMode === "geo"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--border)] bg-[var(--bg-base)]"
                )}
              >
                <p className="font-semibold text-[var(--text-primary)]">Cidade / Mundo Real</p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  Ruas, satélite e bairros interativos via Leaflet.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setCfgMode("image")}
                className={cn(
                  "rounded-xl border p-3 text-left text-xs transition",
                  cfgMode === "image"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--border)] bg-[var(--bg-base)]"
                )}
              >
                <p className="font-semibold text-[var(--text-primary)]">Imagem Personalizada</p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  Mapa de fantasia, planta de prédio ou mapa próprio (Cloudinary).
                </p>
              </button>
            </div>

            {cfgMode === "geo" ? (
              <div className="space-y-3">
                <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-3">
                  <label className="text-xs font-medium text-[var(--accent-muted)]">
                    Buscar cidade pelo nome
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={cityQuery}
                      onChange={(e) => setCityQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void handleCitySearch();
                        }
                      }}
                      placeholder="Ex.: São Paulo, Londres, Nova Orleans..."
                      className="input-dark h-8 flex-1 rounded-lg px-2.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={citySearching || cityQuery.trim().length < 2}
                      onClick={() => void handleCitySearch()}
                      className="btn-accent h-8 rounded-lg px-3 text-xs font-semibold disabled:opacity-50"
                    >
                      {citySearching ? "..." : "Buscar"}
                    </button>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                    <input
                      type="checkbox"
                      checked={lockSelectedCity}
                      onChange={(e) => setLockSelectedCity(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[var(--accent)]"
                    />
                    Limitar o mapa apenas à cidade escolhida
                  </label>
                  {cityResults.length > 0 ? (
                    <div className="max-h-32 space-y-1 overflow-y-auto pt-1">
                      {cityResults.map((res) => (
                        <button
                          key={res.id}
                          type="button"
                          onClick={() => {
                            setCfgLat(Number(res.lat.toFixed(6)));
                            setCfgLng(Number(res.lng.toFixed(6)));
                            setCfgZoom(12);
                            setCfgBounds(
                              lockSelectedCity
                                ? buildCityBounds(res.lat, res.lng, res.bounds)
                                : null
                            );
                            pushToast({
                              title: `${res.name} selecionada`,
                              description: "Clique em 'Salvar Mapa' para confirmar.",
                              variant: "info",
                            });
                          }}
                          className="w-full rounded-lg border border-transparent bg-[var(--bg-surface)] px-2.5 py-1.5 text-left transition hover:border-[var(--accent)]"
                        >
                          <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                            {res.name}
                          </p>
                          <p className="truncate text-[10px] text-[var(--text-muted)]">
                            {res.displayName}
                          </p>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Atalhos de Cidade
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {CITY_PRESETS.map((city) => (
                      <button
                        key={city.name}
                        type="button"
                        onClick={() => {
                          setCfgLat(city.lat);
                          setCfgLng(city.lng);
                          setCfgZoom(city.zoom);
                          setCfgBounds(
                            lockSelectedCity ? buildCityBounds(city.lat, city.lng) : null
                          );
                        }}
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                      >
                        {city.name}
                      </button>
                    ))}
                  </div>
                </div>

                <details className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/40 px-3 py-2">
                  <summary className="cursor-pointer text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-secondary)]">
                    Coordenadas manuais (avançado)
                  </summary>
                  <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1">
                      <label className="text-xs text-[var(--text-secondary)]">Latitude</label>
                      <input
                        type="number"
                        step="any"
                        value={cfgLat}
                        onChange={(e) => setCfgLat(Number(e.target.value))}
                        className="input-dark font-mono-num w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-[var(--text-secondary)]">Longitude</label>
                      <input
                        type="number"
                        step="any"
                        value={cfgLng}
                        onChange={(e) => setCfgLng(Number(e.target.value))}
                        className="input-dark font-mono-num w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-[var(--text-secondary)]">Zoom (2–19)</label>
                      <input
                        type="number"
                        min={2}
                        max={19}
                        value={cfgZoom}
                        onChange={(e) => setCfgZoom(Number(e.target.value))}
                        className="input-dark font-mono-num w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </details>

                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Estilo do Mapa</label>
                  <select
                    value={cfgTileStyle}
                    onChange={(e) =>
                      setCfgTileStyle(e.target.value as CampaignMapConfig["tileStyle"])
                    }
                    className="input-dark w-full rounded-xl px-3 py-2 text-xs"
                  >
                    <option value="dark">Tático Escuro (Esri Dark Gray)</option>
                    <option value="satellite">Satélite Real (Esri World Imagery)</option>
                    <option value="topo">Topográfico (OpenTopoMap)</option>
                    <option value="osm">Ruas Clássico (OpenStreetMap)</option>
                  </select>
                </div>

                {cfgBounds ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-950/30 px-3 py-2 text-xs text-amber-200">
                    <span className="flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5" />
                      Navegação travada na área delimitada.
                    </span>
                    <button
                      type="button"
                      onClick={() => setCfgBounds(null)}
                      className="rounded-lg border border-amber-400/40 px-2.5 py-1 text-[11px] font-medium hover:bg-amber-900/40"
                    >
                      Remover limite
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="space-y-3">
                <ImageUpload
                  label="Imagem do Mapa (Cloudinary ou URL)"
                  value={cfgImageUrl}
                  onChange={setCfgImageUrl}
                  aspect="free"
                  showPreview
                />
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-[var(--text-secondary)]">
                      Largura (unidades)
                    </label>
                    <input
                      type="number"
                      min={100}
                      max={20000}
                      value={cfgImgW}
                      onChange={(e) => setCfgImgW(Number(e.target.value) || 1600)}
                      className="input-dark font-mono-num w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-[var(--text-secondary)]">
                      Altura (unidades)
                    </label>
                    <input
                      type="number"
                      min={100}
                      max={20000}
                      value={cfgImgH}
                      onChange={(e) => setCfgImgH(Number(e.target.value) || 1000)}
                      className="input-dark font-mono-num w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>
            )}
          </form>
        </Modal>
      ) : null}

      {/* Pin Editor Modal */}
      {pinModalOpen ? (
        <Modal
          open={pinModalOpen}
          onClose={() => setPinModalOpen(false)}
          title={editingPin ? `Editar ${editingPin.label}` : "Novo Pin no Mapa"}
          maxWidthClass="max-w-xl"
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="pin-editor-form"
                disabled={savingPin || !pinLabel.trim()}
                className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {savingPin ? "Salvando..." : "Salvar Pin"}
              </button>
            </div>
          }
        >
          <form id="pin-editor-form" onSubmit={handleSavePin} className="space-y-3.5">
            {locations.length > 0 ? (
              <div className="space-y-1 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-2.5">
                <label className="text-xs font-medium text-[var(--accent-muted)]">
                  Puxar Local já criado na Wiki
                </label>
                <select
                  value={pinLocationId}
                  onChange={(e) => {
                    const id = e.target.value;
                    if (!id) {
                      setPinLocationId("");
                      return;
                    }
                    const loc = locationMap.get(id);
                    if (loc) applyWikiLocationToPinForm(loc, !editingPin);
                    else setPinLocationId(id);
                  }}
                  className="input-dark w-full rounded-xl px-2.5 py-2 text-xs"
                >
                  <option value="">Pin livre (sem vínculo obrigatório)</option>
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                      {l.district ? ` — ${l.district}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Nome *</label>
                <input
                  type="text"
                  required
                  value={pinLabel}
                  onChange={(e) => setPinLabel(e.target.value)}
                  placeholder="Ex.: Elysium do Teatro Municipal"
                  className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Subtítulo
                </label>
                <input
                  type="text"
                  value={pinSubtitle}
                  onChange={(e) => setPinSubtitle(e.target.value)}
                  placeholder="Ex.: Centro Histórico"
                  className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Categoria
                </label>
                <select
                  value={pinCategory}
                  onChange={(e) => {
                    const next = e.target.value as MapPinCategory;
                    setPinCategory(next);
                    setPinColor(PIN_CATEGORY_META[next]?.defaultColor ?? "#d4a359");
                  }}
                  className="input-dark w-full rounded-xl px-3 py-2 text-xs"
                >
                  {[
                    ...PRIMARY_PIN_CATEGORIES,
                    ...(PRIMARY_PIN_CATEGORIES.includes(pinCategory) ? [] : [pinCategory]),
                  ].map((k) => (
                    <option key={k} value={k}>
                      {PIN_CATEGORY_META[k].emoji} {PIN_CATEGORY_META[k].label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Cor</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={pinColor}
                    onChange={(e) => setPinColor(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded-lg border border-[var(--border)] bg-transparent"
                  />
                  <span className="font-mono-num text-xs text-[var(--text-muted)]">{pinColor}</span>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Facção</label>
                <select
                  value={pinFactionId}
                  onChange={(e) => setPinFactionId(e.target.value)}
                  className="input-dark w-full rounded-xl px-2.5 py-2 text-xs"
                >
                  <option value="">Nenhuma</option>
                  {factions.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">NPC</label>
                <select
                  value={pinNpcId}
                  onChange={(e) => setPinNpcId(e.target.value)}
                  className="input-dark w-full rounded-xl px-2.5 py-2 text-xs"
                >
                  <option value="">Nenhum</option>
                  {npcs.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Data In-Game (opcional)
                </label>
                <input
                  type="text"
                  value={pinInGameDate}
                  onChange={(e) => setPinInGameDate(e.target.value)}
                  placeholder="Ex.: Dia 14 — Outono, 23h"
                  className="input-dark w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Camada Temática
                </label>
                <select
                  value={pinLayer}
                  onChange={(e) => setPinLayer(e.target.value as MapLayerId)}
                  className="input-dark w-full rounded-xl px-2.5 py-2 text-xs"
                >
                  {MAP_LAYERS.map((layer) => (
                    <option key={layer.id} value={layer.id}>
                      {layer.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Descrição / Informações (suporta @menções e Markdown)
              </label>
              <MentionTextarea
                rows={3}
                value={pinDesc}
                onChange={setPinDesc}
                targets={mentionTargets}
              />
            </div>

            {isStoryteller ? (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Visibilidade na Névoa de Guerra
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "hidden", label: "Oculto (Só Mestre)" },
                      { id: "fog_dependent", label: "Com a Névoa" },
                      { id: "always_visible", label: "Sempre Visível" },
                    ] as { id: MapPinVisibilityMode; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPinVisibilityMode(opt.id)}
                      className={cn(
                        "rounded-xl border px-2 py-2 text-[11px] font-semibold transition",
                        pinVisibilityMode === opt.id
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                          : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </form>
        </Modal>
      ) : null}

      {/* Zone / Terrain Editor Modal */}
      {zoneModalOpen ? (
        <Modal
          open={zoneModalOpen}
          onClose={() => setZoneModalOpen(false)}
          title={editingZone ? `Editar ${editingZone.name}` : "Delimitar Terreno / Zona"}
          maxWidthClass="max-w-lg"
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setZoneModalOpen(false)}
                className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="zone-editor-form"
                disabled={savingZone || !zoneName.trim()}
                className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {savingZone ? "Salvando..." : "Salvar Terreno"}
              </button>
            </div>
          }
        >
          <form id="zone-editor-form" onSubmit={handleSaveZone} className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 px-3 py-2 text-xs">
              <span className="text-[var(--text-secondary)]">
                Formato:{" "}
                <strong className="text-[var(--text-primary)]">
                  {zoneShape === "polygon" && zonePoints.length >= 3
                    ? `Polígono (${zonePoints.length} cantos)`
                    : "Círculo"}
                </strong>
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setZoneModalOpen(false);
                    setDraftPolygonPoints([]);
                    setPlacingMode("polygon");
                  }}
                  className="rounded-lg border border-amber-500/40 bg-amber-950/50 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-900"
                >
                  {zoneShape === "polygon" ? "Redesenhar cantos" : "Desenhar polígono"}
                </button>
                {zoneShape === "polygon" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setZoneShape("circle");
                      setZonePoints([]);
                    }}
                    className="rounded-lg border border-[var(--border)] px-2.5 py-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    Mudar para círculo
                  </button>
                ) : null}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Nome do Terreno *
              </label>
              <input
                type="text"
                required
                value={zoneName}
                onChange={(e) => setZoneName(e.target.value)}
                placeholder="Ex.: Domínio Toreador — Centro"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Facção</label>
                <select
                  value={zoneFactionId}
                  onChange={(e) => setZoneFactionId(e.target.value)}
                  className="input-dark w-full rounded-xl px-2.5 py-2 text-xs"
                >
                  <option value="">Nenhuma</option>
                  {factions.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              {zoneShape === "circle" ? (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Raio ({config.mode === "geo" ? "metros" : "unid."})
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={5000000}
                    value={zoneRadius}
                    onChange={(e) => setZoneRadius(Number(e.target.value) || 500)}
                    className="input-dark font-mono-num w-full rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Área aprox.
                  </label>
                  <div className="font-mono-num flex h-9 items-center rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 text-xs text-[var(--text-muted)]">
                    ~{zoneRadius * 2}
                    {config.mode === "geo" ? "m diâm." : "u"}
                  </div>
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Cor</label>
                <input
                  type="color"
                  value={zoneColor}
                  onChange={(e) => setZoneColor(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-lg border border-[var(--border)] bg-transparent"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Camada Temática
              </label>
              <select
                value={zoneLayer}
                onChange={(e) => setZoneLayer(e.target.value as MapLayerId)}
                className="input-dark w-full rounded-xl px-2.5 py-2 text-xs"
              >
                {MAP_LAYERS.map((layer) => (
                  <option key={layer.id} value={layer.id}>
                    {layer.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Notas</label>
              <textarea
                rows={3}
                value={zoneNotes}
                onChange={(e) => setZoneNotes(e.target.value)}
                className="input-dark w-full rounded-xl p-2.5 text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={zoneVisible}
                onChange={(e) => setZoneVisible(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Visível para os jogadores
            </label>
          </form>
        </Modal>
      ) : null}

      {/* Route Editor Modal */}
      {isStoryteller ? (
        <Modal
          open={routeModalOpen}
          onClose={() => setRouteModalOpen(false)}
          title={editingRoute ? "Editar Rota" : "Nova Rota / Linha"}
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRouteModalOpen(false)}
                className="btn-ghost-glass rounded-xl px-4 py-2 text-xs"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="route-editor-form"
                disabled={savingRoute || !routeName.trim() || routePoints.length < 2}
                className="btn-blood rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {savingRoute ? "Salvando..." : "Salvar Rota"}
              </button>
            </div>
          }
        >
          <form id="route-editor-form" onSubmit={handleSaveRoute} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Nome da rota *
              </label>
              <input
                type="text"
                required
                value={routeName}
                onChange={(e) => setRouteName(e.target.value)}
                placeholder="Ex.: Linha Vermelha do Metrô / Rota de Fuga"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Estilo</label>
                <select
                  value={routeStyle}
                  onChange={(e) => setRouteStyle(e.target.value as MapRouteStyle)}
                  className="input-dark w-full rounded-xl px-2.5 py-2 text-xs"
                >
                  <option value="solid">Contínua</option>
                  <option value="dashed">Tracejada</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Espessura ({routeWeight}px)
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={routeWeight}
                  onChange={(e) => setRouteWeight(Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--accent)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Cor</label>
                <input
                  type="color"
                  value={routeColor}
                  onChange={(e) => setRouteColor(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-lg border border-[var(--border)] bg-transparent"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Camada Temática
              </label>
              <select
                value={routeLayer}
                onChange={(e) => setRouteLayer(e.target.value as MapLayerId)}
                className="input-dark w-full rounded-xl px-2.5 py-2 text-xs"
              >
                {MAP_LAYERS.map((layer) => (
                  <option key={layer.id} value={layer.id}>
                    {layer.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Notas</label>
              <textarea
                rows={3}
                value={routeNotes}
                onChange={(e) => setRouteNotes(e.target.value)}
                className="input-dark w-full rounded-xl p-2.5 text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={routeDirectional}
                onChange={(e) => setRouteDirectional(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Setas direcionais (→ quadro de investigação)
            </label>
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={routeVisible}
                onChange={(e) => setRouteVisible(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Visível para os jogadores
            </label>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
