"use client";

import {
  AlertTriangle,
  Building2,
  Check,
  CloudFog,
  Compass,
  Crosshair,
  Droplets,
  Eraser,
  Eye,
  EyeOff,
  FileText,
  Landmark,
  Layers,
  Leaf,
  List,
  Lock,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Minimize2,
  Navigation,
  Paintbrush,
  PawPrint,
  Pencil,
  Radio,
  RotateCcw,
  Search,
  Settings2,
  Sparkles,
  Tent,
  Trash2,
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
import { publishSpotlight } from "@/lib/firebase/live";
import {
  createMapPin,
  createMapZone,
  DEFAULT_MAP_CONFIG,
  DEFAULT_MAP_FOG,
  deleteMapPin,
  deleteMapZone,
  isPointRevealedByFog,
  saveMapConfig,
  saveMapFog,
  subscribeMapConfig,
  subscribeMapFog,
  subscribeMapPins,
  subscribeMapZones,
  updateMapPin,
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
  CampaignMapPin,
  CampaignMapPoint,
  CampaignMapZone,
  MapLabelsVisibility,
  MapPinCategory,
  MapPinVisibilityMode,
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

  const [config, setConfig] = useState<CampaignMapConfig>(DEFAULT_MAP_CONFIG);
  const [fog, setFog] = useState<CampaignMapFog>(DEFAULT_MAP_FOG);
  const [pins, setPins] = useState<CampaignMapPin[]>([]);
  const [zones, setZones] = useState<CampaignMapZone[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);

  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<MapPinCategory[]>([]);
  const [filterFaction, setFilterFaction] = useState<string>("all");

  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [focusTarget, setFocusTarget] = useState<MapFocusTarget | null>(null);
  const [currentViewport, setCurrentViewport] = useState<MapViewportSnapshot | null>(null);

  const [placingMode, setPlacingMode] = useState<MapPlacingMode>("none");
  const [draftPolygonPoints, setDraftPolygonPoints] = useState<CampaignMapPoint[]>([]);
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
  const [zoneNotes, setZoneNotes] = useState("");
  const [zoneVisible, setZoneVisible] = useState(true);
  const [savingZone, setSavingZone] = useState(false);

  const handledPinParamRef = useRef<string | null>(null);
  const handledLocationParamRef = useRef<string | null>(null);
  const handledPlaceParamRef = useRef<string | null>(null);

  const reportWriteError = (title: string, err: unknown) => {
    console.error(`[Mapa] ${title}`, err);
    pushToast({
      title,
      description: formatFirebaseError(err),
      variant: "error",
    });
  };

  useEffect(() => {
    const u1 = subscribeMapConfig(campaign.id, setConfig);
    const u2 = subscribeMapFog(campaign.id, (nextFog) => {
      setFog(nextFog);
      if (nextFog.partyToken?.radius) {
        setPartyRadius(nextFog.partyToken.radius);
      }
    });
    const u3 = subscribeMapPins(campaign.id, isStoryteller, setPins);
    const u4 = subscribeMapZones(campaign.id, isStoryteller, setZones);
    const u5 = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);
    const u6 = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const u7 = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
      u6();
      u7();
    };
  }, [campaign.id, isStoryteller]);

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
    configOpen ||
    pinModalOpen ||
    zoneModalOpen;

  useEffect(() => {
    if (!isFullscreen && placingMode === "none" && !cityPopoverOpen && !pinCategoryPopoverOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (pinCategoryPopoverOpen) {
        setPinCategoryPopoverOpen(false);
        return;
      }
      if (cityPopoverOpen) {
        setCityPopoverOpen(false);
        return;
      }
      if (placingMode !== "none") {
        setPlacingMode("none");
        setDraftPolygonPoints([]);
        setPendingLocationId(null);
        return;
      }
      if (isFullscreen && !hasOverlayOpen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen, placingMode, cityPopoverOpen, pinCategoryPopoverOpen, hasOverlayOpen]);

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
    isStoryteller,
    user?.uid,
    fog,
    config.mode,
    config.imageUrl,
  ]);

  const filteredZones = useMemo(() => {
    if (filterFaction === "all") return zones;
    return zones.filter((z) => z.factionId === filterFaction);
  }, [zones, filterFaction]);

  const selectedPin = useMemo(
    () => (selectedPinId ? pins.find((p) => p.id === selectedPinId) ?? null : null),
    [pins, selectedPinId]
  );
  const selectedZone = useMemo(
    () => (selectedZoneId ? zones.find((z) => z.id === selectedZoneId) ?? null : null),
    [zones, selectedZoneId]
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
      await saveMapConfig(campaign.id, {
        mode: cfgMode,
        tileStyle: cfgTileStyle,
        centerLat: cfgLat,
        centerLng: cfgLng,
        zoom: cfgZoom,
        imageUrl: cfgImageUrl,
        imageWidth: cfgImgW,
        imageHeight: cfgImgH,
        bounds: cfgMode === "image" ? null : cfgBounds,
      });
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
      void saveMapFog(campaign.id, nextFog).catch((err) => {
        reportWriteError("Erro ao salvar névoa", err);
      });
      return;
    }
    fogSaveTimerRef.current = setTimeout(() => {
      const toSave = pendingFogRef.current;
      pendingFogRef.current = null;
      fogSaveTimerRef.current = null;
      if (toSave) {
        void saveMapFog(campaign.id, toSave).catch((err) => {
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
        await updateMapPin(campaign.id, editingPin.id, {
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
        });
        pushToast({ title: "Marcador atualizado!", variant: "success" });
      } else {
        const authorName =
          user?.displayName || user?.email?.split("@")[0] || (isStoryteller ? "Mestre" : "Jogador");
        const id = await createMapPin(campaign.id, {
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
        await updateMapZone(campaign.id, editingZone.id, {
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
        pushToast({ title: "Território atualizado!", variant: "success" });
      } else {
        const id = await createMapZone(campaign.id, {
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
            selectedPinId={selectedPinId}
            focusTarget={focusTarget}
            isStoryteller={isStoryteller}
            currentUserId={user?.uid ?? null}
            placingMode={placingMode}
            brushRadius={brushRadius}
            draftPolygonPoints={draftPolygonPoints}
            onViewportChange={setCurrentViewport}
            onSelectPin={(id) => {
              setSelectedZoneId(null);
              setSelectedPinId(id);
            }}
            onSelectZone={(id) => {
              setSelectedPinId(null);
              setSelectedZoneId(id);
            }}
            onPinMove={(pinId, lat, lng) => {
              void updateMapPin(campaign.id, pinId, { lat, lng })
                .then(() => pushToast({ title: "Posição do pin atualizada", variant: "info" }))
                .catch((err) => reportWriteError("Erro ao mover marcador", err));
            }}
            onPartyTokenMove={handlePartyTokenMove}
            onFogBrushStroke={handleFogBrushStroke}
            onMapClick={(lat, lng) => {
              if (placingMode === "polygon") {
                setDraftPolygonPoints((prev) => [...prev, { lat, lng }]);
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
                // Jogadores podem marcar pontos de exploração em qualquer área;
                // a névoa apenas controla a visibilidade, não a criação.
                openCreatePin(lat, lng, locId, pendingPinCategory);
              }
              if (mode === "zone") openCreateZone(lat, lng);
            }}
          />
        </div>

        {/* Top Floating HUD Bar */}
        <div className="pointer-events-none absolute top-3 right-3 left-3 z-[500] flex flex-wrap items-start justify-between gap-2">
          <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/90 px-3 py-2 shadow-2xl backdrop-blur-md">
            <span className="inline-flex items-center gap-1.5 pr-1 text-xs font-semibold text-[var(--text-primary)]">
              <Compass className="h-4 w-4 text-[var(--accent-muted)]" />
              <span className="font-display hidden sm:inline">Mapa</span>
              <span className="font-mono-num rounded-full border border-[var(--border)] bg-[var(--bg-base)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                {pins.length}
                {zones.length > 0 ? `+${zones.length}` : ""}
              </span>
            </span>

            <div className="relative min-w-[140px] flex-1 sm:w-48 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar marcador..."
                aria-label="Buscar marcador"
                className="h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-base)]/90 pr-2.5 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            {factions.length > 0 ? (
              <select
                value={filterFaction}
                onChange={(e) => setFilterFaction(e.target.value)}
                aria-label="Filtrar por organização"
                className="h-8 rounded-lg border border-[var(--border)] bg-[var(--bg-base)]/90 px-2.5 text-xs text-[var(--text-secondary)]"
              >
                <option value="all">Todas facções</option>
                {factions.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            ) : null}

            {config.mode === "geo" && config.bounds ? (
              <span
                className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-950/60 px-2 py-0.5 text-[10px] font-medium text-amber-200"
                title="Navegação limitada à área configurada pelo Mestre"
              >
                <Lock className="h-2.5 w-2.5" />
                Área limitada
              </span>
            ) : null}
          </div>

          <div className="pointer-events-auto relative flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/90 p-1.5 shadow-2xl backdrop-blur-md">
            {config.mode === "geo" ? (
              <button
                type="button"
                onClick={() => setCityPopoverOpen((v) => !v)}
                className={cn(
                  "btn-ghost-glass inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium",
                  cityPopoverOpen && "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                )}
                title="Escolher cidade, endereço ou limitar área do mapa"
              >
                <Navigation className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
                <span className="hidden sm:inline">
                  {isStoryteller ? "Escolher Cidade" : "Ir para cidade"}
                </span>
              </button>
            ) : null}

            {/* Collaborative Pin Button (GM + Players) */}
            <button
              type="button"
              onClick={() => {
                setPendingLocationId(null);
                setDraftPolygonPoints([]);
                setPlacingMode("none");
                setPinCategoryPopoverOpen((v) => !v);
              }}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition",
                pinCategoryPopoverOpen || placingMode === "pin"
                  ? "border border-amber-400 bg-amber-950 text-amber-100"
                  : "btn-accent"
              )}
              title="Escolha a categoria e clique no mapa para adicionar um pin de exploração"
            >
              <Crosshair className="h-3.5 w-3.5" />
              {placingMode === "pin" ? "Clique no mapa..." : "Adicionar Pin"}
            </button>

            {pinCategoryPopoverOpen ? (
              <div className="absolute top-12 left-1/2 z-[520] w-[330px] max-w-[calc(100vw-24px)] -translate-x-1/2 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-3 shadow-2xl backdrop-blur-xl">
                <div className="mb-2 flex items-center justify-between border-b border-[var(--border)] pb-2">
                  <span className="font-display text-xs font-semibold text-[var(--text-primary)]">
                    Tipo de marcador
                  </span>
                  <button
                    type="button"
                    onClick={() => setPinCategoryPopoverOpen(false)}
                    aria-label="Fechar categorias de marcador"
                    className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mb-2 text-[10px] text-[var(--text-muted)]">
                  Escolha uma categoria e clique no mapa no ponto exato.
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {PRIMARY_PIN_CATEGORIES.map((cat) => {
                    const meta = PIN_CATEGORY_META[cat];
                    const Icon = meta.icon;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setPendingPinCategory(cat);
                          setPinCategory(cat);
                          setPinColor(meta.defaultColor);
                          setPinCategoryPopoverOpen(false);
                          setPendingLocationId(null);
                          setDraftPolygonPoints([]);
                          setPlacingMode("pin");
                        }}
                        title={meta.label}
                        className="flex flex-col items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/70 px-1.5 py-2 text-[10px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                      >
                        <span
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full"
                          style={{ backgroundColor: `${meta.defaultColor}22`, color: meta.defaultColor }}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span aria-hidden="true">{meta.emoji}</span>
                        <span className="truncate">{meta.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPinCategoryPopoverOpen(false);
                    setPlacingMode("none");
                  }}
                  className="mt-2 w-full rounded-lg border border-[var(--border)] py-1 text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Cancelar
                </button>
              </div>
            ) : null}

            {isStoryteller ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setPendingLocationId(null);
                    setEditingZone(null);
                    if (placingMode === "polygon") {
                      setPlacingMode("none");
                      setDraftPolygonPoints([]);
                    } else {
                      setDraftPolygonPoints([]);
                      setPlacingMode("polygon");
                    }
                  }}
                  className={cn(
                    "btn-ghost-glass inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium",
                    (placingMode === "polygon" || placingMode === "zone") &&
                      "border-amber-400 bg-amber-950/60 text-amber-200"
                  )}
                  title="Desenhar contorno ou círculo de território no mapa"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {placingMode === "polygon" ? "Desenhando..." : "Território"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setFogPanelOpen((v) => !v)}
                  className={cn(
                    "btn-ghost-glass inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium",
                    (fogPanelOpen ||
                      placingMode === "fog-reveal" ||
                      placingMode === "fog-hide" ||
                      placingMode === "party") &&
                      "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                  )}
                  title="Névoa de Guerra e Token do Grupo"
                >
                  <CloudFog className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
                  <span className="hidden sm:inline">Névoa</span>
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      fog.enabled ? "bg-emerald-400" : "bg-zinc-500"
                    )}
                  />
                </button>
                <button
                  type="button"
                  onClick={openConfigModal}
                  className="btn-ghost-glass inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium"
                  title="Configurar mapa, imagem ou limite"
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Configurar</span>
                </button>
              </>
            ) : null}

            <button
              type="button"
              onClick={() => setListOpen((prev) => !prev)}
              className={cn(
                "btn-ghost-glass inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium",
                listOpen && "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
              )}
              title="Pontos, territórios e locais da Wiki"
            >
              <List className="h-3.5 w-3.5" />
              <span>Pontos</span>
              <span className="font-mono-num text-[10px] opacity-80">
                {filteredPins.length + filteredZones.length}
              </span>
              {isStoryteller && unplacedLocations.length > 0 ? (
                <span
                  className="h-2 w-2 rounded-full bg-amber-400"
                  title={`${unplacedLocations.length} local(is) da Wiki sem pin no mapa`}
                />
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="btn-ghost-glass inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium"
              title={isFullscreen ? "Sair da tela cheia (Esc)" : "Expandir em tela cheia"}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sair</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Tela cheia</span>
                </>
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
                                void saveMapConfig(campaign.id, {
                                  ...config,
                                  labelsVisibility: opt.id,
                                }).catch((err) => reportWriteError("Erro ao salvar rótulos do mapa", err));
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

          {/* Floating Category Filter Chips (SVG only, multi-select) */}
          <div className="pointer-events-auto flex w-full flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategories([])}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition",
                selectedCategories.length === 0
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)] shadow"
                  : "border-[var(--border)] bg-[var(--bg-surface)]/80 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              Todas
            </button>
            {PRIMARY_PIN_CATEGORIES.map((cat) => {
              const meta = PIN_CATEGORY_META[cat];
              const Icon = meta.icon;
              const active = selectedCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleToggleCategoryChip(cat)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition",
                    active
                      ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow"
                      : "border-[var(--border)] bg-[var(--bg-surface)]/75 text-[var(--text-secondary)] hover:border-[var(--accent)]/60 hover:text-[var(--text-primary)]"
                  )}
                >
                  <span
                    className="inline-flex h-2 w-2 rounded-full"
                    style={{ backgroundColor: meta.defaultColor }}
                  />
                  <Icon className="h-3 w-3" />
                  <span aria-hidden="true">{meta.emoji}</span>
                  <span>{meta.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Placing / Polygon Drawing / Fog Brush Banner */}
        {placingMode !== "none" ? (
          <div className="pointer-events-auto absolute top-28 left-1/2 z-[500] flex max-w-[calc(100vw-24px)] -translate-x-1/2 flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/50 bg-amber-950/95 px-4 py-2 text-xs text-amber-100 shadow-2xl backdrop-blur-md">
            {placingMode === "polygon" ? (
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

        {/* Slide-Over Index Panel */}
        {listOpen ? (
          <aside className="absolute top-16 right-3 bottom-4 z-[500] flex w-80 max-w-[calc(100vw-24px)] flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-3.5 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
              <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Pontos & Territórios
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-xs text-[var(--text-muted)]">
                  {filteredPins.length + filteredZones.length}
                </span>
                <button
                  type="button"
                  onClick={() => setListOpen(false)}
                  aria-label="Fechar lista"
                  className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
              {filteredPins.length === 0 &&
              filteredZones.length === 0 &&
              (!isStoryteller || unplacedLocations.length === 0) ? (
                <div className="py-8 text-center text-xs text-[var(--text-muted)]">
                  <MapIcon className="mx-auto mb-2 h-7 w-7 opacity-40" />
                  {isStoryteller
                    ? "Use 'Novo Pin' ou 'Delimitar Terreno' para marcar o mapa."
                    : "Nenhum ponto revelado no mapa ainda."}
                </div>
              ) : null}

              {filteredPins.map((pin) => {
                const active = selectedPinId === pin.id;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => {
                      setSelectedZoneId(null);
                      setSelectedPinId(pin.id);
                      setFocusTarget({
                        lat: pin.lat,
                        lng: pin.lng,
                        zoom: config.mode === "image" ? 1 : 16,
                        seq: Date.now(),
                      });
                    }}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition",
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-transparent bg-[var(--bg-base)]/60 hover:border-[var(--border)]"
                    )}
                  >
                    <span
                      className="mt-1 h-3 w-3 shrink-0 rounded-full border border-black/40"
                      style={{ backgroundColor: pin.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {pin.label}
                        </span>
                        {!pin.isVisible && isStoryteller ? (
                          <EyeOff className="h-3 w-3 shrink-0 text-amber-400" />
                        ) : null}
                      </div>
                      <p className="truncate text-[11px] text-[var(--text-muted)]">
                        {pin.subtitle || PIN_CATEGORY_META[pin.category].label}
                      </p>
                    </div>
                  </button>
                );
              })}

              {filteredZones.length > 0 ? (
                <div className="pt-2">
                  <p className="mb-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
                    Zonas & Terrenos
                  </p>
                  <div className="space-y-1.5">
                    {filteredZones.map((zone) => {
                      const isPoly =
                        zone.shape === "polygon" && (zone.points?.length ?? 0) >= 3;
                      return (
                        <button
                          key={zone.id}
                          type="button"
                          onClick={() => {
                            setSelectedPinId(null);
                            setSelectedZoneId(zone.id);
                            setFocusTarget(zoneFocusTarget(zone, config.mode === "image"));
                          }}
                          className={cn(
                            "flex w-full items-center justify-between gap-2 rounded-xl border p-2 text-left text-xs transition",
                            selectedZoneId === zone.id
                              ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                              : "border-transparent bg-[var(--bg-base)]/50 hover:border-[var(--border)]"
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className="h-3 w-3 shrink-0 rounded-full border border-white/25"
                              style={{ backgroundColor: zone.color }}
                            />
                            <span className="min-w-0">
                              <span className="block truncate font-medium text-[var(--text-primary)]">
                                {zone.name}
                              </span>
                              <span className="block text-[10px] text-[var(--text-muted)]">
                                {isPoly
                                  ? `Polígono (${zone.points?.length} cantos)`
                                  : `Círculo (${zone.radius}${config.mode === "geo" ? "m" : "u"})`}
                              </span>
                            </span>
                          </span>
                          {!zone.isVisible && isStoryteller ? (
                            <EyeOff className="h-3 w-3 shrink-0 text-amber-400" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {isStoryteller && unplacedLocations.length > 0 ? (
                <div className="border-t border-[var(--border)] pt-2.5">
                  <p className="mb-1.5 text-[11px] font-semibold text-amber-300">
                    Locais da Wiki (sem pin)
                  </p>
                  <div className="space-y-1.5">
                    {unplacedLocations.map((loc) => (
                      <div
                        key={loc.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)]/70 bg-[var(--bg-base)]/70 px-2.5 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                            {loc.name}
                          </p>
                          {loc.district ? (
                            <p className="truncate text-[10px] text-[var(--text-muted)]">
                              {loc.district}
                            </p>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPendingLocationId(loc.id);
                            setDraftPolygonPoints([]);
                            setPlacingMode("pin");
                            if (typeof window !== "undefined" && window.innerWidth < 768) {
                              setListOpen(false);
                            }
                          }}
                          className="shrink-0 rounded-lg border border-amber-500/40 bg-amber-950/60 px-2 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-900"
                        >
                          Colocar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </aside>
        ) : null}
      </div>

      {/* Pin Detail Drawer */}
      {selectedPin ? (
        <DetailDrawer
          open={Boolean(selectedPin)}
          onClose={() => setSelectedPinId(null)}
          title={selectedPin.label}
          subtitle={selectedPin.subtitle || PIN_CATEGORY_META[selectedPin.category].label}
          seed={selectedPin.id}
          coverUrl={linkedLocation?.imageUrl}
          coverFallbackIcon={<MapPin className="h-20 w-20" strokeWidth={1.25} />}
          badges={
            <>
              <span
                className="rounded-full border border-black/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#111014]"
                style={{ backgroundColor: selectedPin.color }}
              >
                {PIN_CATEGORY_META[selectedPin.category].label}
              </span>
              {isStoryteller ? (
                <FogSeal state={selectedPin.isVisible ? "revealed" : "hidden"} />
              ) : null}
            </>
          }
          headerActions={
            <>
              <button
                type="button"
                onClick={() =>
                  setFocusTarget({
                    lat: selectedPin.lat,
                    lng: selectedPin.lng,
                    zoom: config.mode === "image" ? 2 : 17,
                    seq: Date.now(),
                  })
                }
                className="inline-flex h-10 items-center gap-1 rounded-xl border border-white/[0.14] bg-black/60 px-3 text-xs font-medium text-zinc-100 hover:bg-black/80"
              >
                <ZoomIn className="h-3.5 w-3.5 text-[var(--accent-muted)]" /> Dar zoom
              </button>
              {isStoryteller ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) return;
                      void publishSpotlight(campaign.id, {
                        kind: "location",
                        title: selectedPin.label,
                        subtitle:
                          selectedPin.subtitle || PIN_CATEGORY_META[selectedPin.category].label,
                        imageUrl: linkedLocation?.imageUrl ?? null,
                        body: selectedPin.description || linkedLocation?.description || "",
                        triggeredBy: user.uid,
                      });
                      pushToast({ title: "Exibido para toda a mesa!", variant: "success" });
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/70 px-3 text-xs font-medium text-amber-200 transition hover:bg-amber-900"
                  >
                    <Radio className="h-3.5 w-3.5" /> Mostrar p/ mesa
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextSecret = !(Boolean(selectedPin.isSecret) || !selectedPin.isVisible);
                      void updateMapPin(campaign.id, selectedPin.id, {
                        isSecret: nextSecret,
                        isVisible: !nextSecret,
                      });
                    }}
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-white/[0.14] bg-black/60 px-3 text-xs font-medium text-zinc-200 hover:bg-black/80"
                  >
                    {selectedPin.isSecret || !selectedPin.isVisible ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    {selectedPin.isSecret || !selectedPin.isVisible ? "Revelar" : "Ocultar"}
                  </button>
                </>
              ) : null}
              {isStoryteller || (user?.uid && selectedPin.createdBy === user.uid) ? (
                <>
                  <button
                    type="button"
                    onClick={() => openEditPin(selectedPin)}
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-white/[0.14] bg-black/60 px-3 text-xs font-medium text-zinc-200 hover:bg-black/80"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Remover o pin "${selectedPin.label}"?`)) return;
                      await deleteMapPin(campaign.id, selectedPin.id);
                      setSelectedPinId(null);
                    }}
                    aria-label="Excluir pin"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] bg-black/60 text-zinc-300 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </>
              ) : null}
            </>
          }
          infobox={
            <>
              <InfoboxRow label="Categoria">
                {PIN_CATEGORY_META[selectedPin.category]?.label ?? "Nota Geral"}
              </InfoboxRow>
              {selectedPin.createdByName ? (
                <InfoboxRow label="Autor">
                  {selectedPin.createdByName}
                </InfoboxRow>
              ) : null}
              {selectedPin.inGameDate ? (
                <InfoboxRow label="Data In-Game">
                  {selectedPin.inGameDate}
                </InfoboxRow>
              ) : null}
              <InfoboxRow label="Local na Wiki">
                {linkedLocation ? (
                  <Link
                    href={`/c/${campaign.id}/locations?selected=${encodeURIComponent(linkedLocation.id)}`}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--accent-muted)] hover:underline"
                  >
                    <MapPin className="h-3 w-3" /> {linkedLocation.name}
                  </Link>
                ) : (
                  "—"
                )}
              </InfoboxRow>
              <InfoboxRow label="Facção / Domínio">
                {linkedFaction ? (
                  <Link
                    href={`/c/${campaign.id}/factions?selected=${encodeURIComponent(linkedFaction.id)}`}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--accent-muted)] hover:underline"
                  >
                    <Building2 className="h-3 w-3" /> {linkedFaction.name}
                  </Link>
                ) : (
                  "—"
                )}
              </InfoboxRow>
              <InfoboxRow label="Responsável (NPC)">
                {linkedNpc ? (
                  <Link
                    href={`/c/${campaign.id}/npcs?selected=${encodeURIComponent(linkedNpc.id)}`}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--accent-muted)] hover:underline"
                  >
                    <Users className="h-3 w-3" /> {linkedNpc.name}
                  </Link>
                ) : (
                  "—"
                )}
              </InfoboxRow>
              <InfoboxRow label="Coordenadas">
                <span className="font-mono-num text-xs">
                  {selectedPin.lat.toFixed(4)}, {selectedPin.lng.toFixed(4)}
                </span>
              </InfoboxRow>
            </>
          }
        >
          <div className="space-y-4">
            <section className="rpg-prose">
              <h3 className="font-display">Notas do Ponto</h3>
              <MentionText
                text={selectedPin.description || linkedLocation?.description || ""}
                targets={mentionTargets}
                emptyFallback="Sem descrição registrada para este marcador."
              />
            </section>
          </div>
        </DetailDrawer>
      ) : null}

      {/* Selected Zone Modal */}
      {selectedZone ? (
        <Modal
          open={Boolean(selectedZone)}
          onClose={() => setSelectedZoneId(null)}
          title={selectedZone.name}
          subtitle={
            selectedZone.shape === "polygon" && (selectedZone.points?.length ?? 0) >= 3
              ? `Terreno delimitado (${selectedZone.points?.length} cantos)`
              : "Zona circular de domínio"
          }
          footer={
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setFocusTarget(zoneFocusTarget(selectedZone, config.mode === "image"));
                  setSelectedZoneId(null);
                }}
                className="btn-ghost-glass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
              >
                <ZoomIn className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
                Dar zoom no terreno
              </button>
              {isStoryteller ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Remover a zona "${selectedZone.name}"?`)) return;
                      await deleteMapZone(campaign.id, selectedZone.id);
                      setSelectedZoneId(null);
                    }}
                    className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2 text-xs font-medium text-rose-200"
                  >
                    Excluir
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const z = selectedZone;
                      setSelectedZoneId(null);
                      openEditZone(z);
                    }}
                    className="btn-accent rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    Editar Terreno
                  </button>
                </div>
              ) : null}
            </div>
          }
        >
          <div className="space-y-3 text-sm">
            {selectedZone.factionId && factionMap.get(selectedZone.factionId) ? (
              <p className="text-xs text-[var(--text-secondary)]">
                Facção:{" "}
                <Link
                  href={`/c/${campaign.id}/factions?selected=${encodeURIComponent(selectedZone.factionId)}`}
                  className="font-semibold text-[var(--accent-muted)] hover:underline"
                >
                  {factionMap.get(selectedZone.factionId)?.name}
                </Link>
              </p>
            ) : null}
            <MentionText
              text={selectedZone.notes}
              targets={mentionTargets}
              emptyFallback="Sem observações sobre este território."
            />
          </div>
        </Modal>
      ) : null}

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
    </>
  );
}
