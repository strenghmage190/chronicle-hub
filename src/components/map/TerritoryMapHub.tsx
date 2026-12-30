"use client";

import { attachTabHideFlush } from "@/lib/firebase/optimisticWrite";
import { campaignFogQueue } from "@/lib/map/fogQueue";
import { LoadFailure, SectionLoading } from "@/components/layout/SectionLoading";
import { normalizeHexOverlay } from "@/lib/map/hexOverlay";
import { MapHexSettings } from "./MapHexSettings";
import { BEYONDERS_MAPS } from "@/lib/systems/beyondersAssets";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  CloudFog,
  Compass,
  Crosshair,
  Dices,
  DoorOpen,
  Droplets,
  Eraser,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Hexagon,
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
  Square,
  Tent,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Users,
  X,
  ZoomIn,
  Presentation,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ComponentType, type FormEvent } from "react";
import { appCheckHeaders, getFirebaseAuth } from "@/lib/firebase/config";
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
import {
  publishMapCamera,
  publishMapPing,
  publishSpotlight,
  subscribeMapCamera,
  subscribeMapPing,
} from "@/lib/firebase/live";
import {
  MAP_TERRAIN_PRESETS,
  MAP_TRAVEL_MODES,
  summarizeRouteTravel,
} from "@/lib/map/travelTime";
import {
  computeRouteLengthMeters,
  createMapLabel,
  createMapPin,
  createMapRoute,
  createMapSketch,
  createMapZone,
  DEFAULT_MAP_CONFIG,
  DEFAULT_MAP_FOG,
  deleteMapLabel,
  deleteMapPin,
  deleteMapRoute,
  deleteMapSketch,
  deleteMapZone,
  isPointRevealedByFog,
  MAP_LAYERS,
  normalizeMapId,
  normalizeMapLayer,
  saveMapConfig,
  saveMapHexOverlay,
  saveMapFog,
  savePlayerMapAttachment,
  subscribeMapConfig,
  subscribeMapFog,
  subscribeMapLabels,
  subscribeMapPins,
  subscribeMapRoutes,
  subscribeMapSketches,
  subscribeMapZones,
  updateMapLabel,
  updateMapPin,
  updateMapRoute,
  updateMapZone,
} from "@/lib/firebase/map";
import { updateCampaignSettings } from "@/lib/firebase/campaigns";
import { subscribeCampaignCharacters } from "@/lib/firebase/characterSubscriptions";
import { watchExpeditions } from "@/lib/firebase/expeditions";
import { RefugeLocationControls } from "./RefugeLocationControls";
import { subscribeGroupSheet, subscribeRefugeLocations, type RefugeLocation } from "@/lib/firebase/groupSheet";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { axialToLatLng, hexKey } from "@/lib/map/hexGrid";
import type { Expedition } from "@/lib/systems/expedition";
import type { GroupSheetData } from "@/lib/systems/groupSheet";
import {
  deleteMapHex,
  subscribeMapHexes,
  upsertMapHex,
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
  MapHexOverlay,
  CampaignMapFog,
  CampaignMapFogStroke,
  CampaignMapHex,
  CampaignMapLabel,
  CampaignMapPin,
  CampaignMapPing,
  CampaignMapPoint,
  CampaignMapRoute,
  CampaignMapSketch,
  CampaignMapZone,
  CharacterData,
  MapDisplayMode,
  MapHexResourceKey,
  MapLabelFont,
  MapLabelSize,
  MapLabelsVisibility,
  MapLayerId,
  MapPinCategory,
  MapPinVisibilityMode,
  MapRouteStyle,
  MapTravelMode,
  NpcComposite,
} from "@/lib/v5/types";
import { buildCampaignMentionTargets } from "@/lib/wiki/mentions";
import { refugeSheetId } from "@/lib/map/refugeMap";
import { HexInspectorPanel } from "./HexInspectorPanel";
import type { MapFocusTarget, MapPlacingMode, MapViewportSnapshot } from "./LeafletMapCanvas";
import { PlayerMapToolbar } from "./PlayerMapToolbar";
import { tablePins } from "./tablePins";
import { MasterMapWorkspace } from "./MasterMapWorkspace";
import { QuickExpeditionModal } from "./QuickExpeditionModal";
import { RefugeResourceRadar } from "./RefugeResourceRadar";

const LeafletMapCanvas = dynamic(
  () => import("./LeafletMapCanvas").then((m) => m.LeafletMapCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[var(--bg-base)] text-sm text-[var(--text-muted)]">
        Carregando mapa tático...
      </div>
    ),
  }
);
function TableMap({ cid, mapId, pins, close }: {
  cid: string;
  mapId: "main" | "player_map";
  pins: CampaignMapPin[];
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [config, setConfig] = useState<CampaignMapConfig>();
  const [fog, setFog] = useState<CampaignMapFog>();
  const [error, fail] = useState("");
  const [showGrid, setShowGrid] = useState(false);
  const [zoom, setZoom] = useState<{ delta: number; seq: number } | null>(null);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    const onError = () => fail("Não foi possível carregar a visão da mesa.");
    // Use the players' published background, never the storyteller's working map.
    const stopConfig = subscribeMapConfig(cid, setConfig, onError, mapId, false);
    const stopFog = subscribeMapFog(cid, setFog, onError, mapId);
    return () => {
      stopConfig();
      stopFog();
      node.close();
    };
  }, [cid, mapId]);
  const visible = useMemo(() => tablePins(pins, cid, mapId, config, fog), [cid, config, fog, pins, mapId]);
  return <dialog ref={dialog} className="ns-presentation" aria-label="Mapa para a mesa"
    onCancel={event => { event.preventDefault(); close(); }} onKeyDown={event => event.stopPropagation()}>
    {error ? <p role="alert">{error}</p> : !config || !fog ? <p role="status">Abrindo mapa…</p> :
      <LeafletMapCanvas config={config} fog={fog} pins={visible} zones={[]} showHexOverlay={showGrid} blankCanvas={mapId === "player_map"}
        campaignSystem="vtm_v5" isStoryteller={false} currentUserId={null} placingMode="none" brushRadius={0}
        selectedPinId={null} focusTarget={null} zoomCommand={zoom}
        onMapClick={() => {}} onPinMove={() => {}} onSelectPin={() => {}} onSelectZone={() => {}} />}
    <div className="ns-present-tools">
      <span>Mapa da mesa</span>
      {[-1, 1].map(delta => <button type="button" key={delta} aria-label={delta < 0 ? "Afastar" : "Aproximar"}
        onClick={() => setZoom({ delta, seq: Date.now() })}>{delta < 0 ? <Minus size={18}/> : <Plus size={18}/>}</button>)}
      {config?.hexOverlay && mapId !== "player_map" && (
        <button type="button" aria-label="Grade hexagonal" aria-pressed={showGrid}
          onClick={() => setShowGrid(on => !on)}><Hexagon size={18} /></button>
      )}
      <button type="button" onClick={close}>Sair da apresentação</button>
    </div>
  </dialog>;
}

const MapExplorerOverlay = dynamic(
  () => import("./MapExplorerOverlay").then((m) => m.MapExplorerOverlay),
  { ssr: false }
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

  const isPlayerCartographyOnly = Boolean(campaign.playerCartographyMode);
  const [activeMapId, setActiveMapId] = useState<string>(
    !isStoryteller && isPlayerCartographyOnly ? "player_map" : "main"
  );
  const [presenting, present] = useState<string | null>(null);
  const [masterMapOpen, setMasterMapOpen] = useState(false);
  const isMasterMapView = isStoryteller && masterMapOpen;
  const isPlayerMapView = activeMapId === "player_map";
  const canEditCurrentMap = isStoryteller || isPlayerMapView;
  const canDeleteOnCurrentMap = (createdBy?: string | null) =>
    isStoryteller || (isPlayerMapView && Boolean(user?.uid) && createdBy === user?.uid);
  const [mapHistory, setMapHistory] = useState<{ mapId: string; label: string }[]>([
    { mapId: "main", label: "Mapa Principal" },
  ]);
  const [config, setConfig] = useState<CampaignMapConfig>(DEFAULT_MAP_CONFIG);
  const [fog, setFog] = useState<CampaignMapFog>(DEFAULT_MAP_FOG);
  const [allPins, setAllPins] = useState<CampaignMapPin[]>([]);
  const [allZones, setAllZones] = useState<CampaignMapZone[]>([]);
  const [allRoutes, setAllRoutes] = useState<CampaignMapRoute[]>([]);
  const [allLabels, setAllLabels] = useState<CampaignMapLabel[]>([]);
  const [sketches, setSketches] = useState<CampaignMapSketch[]>([]);
  const [hexes, setHexes] = useState<CampaignMapHex[]>([]);
  const [showHexGrid, setShowHexGrid] = useState(campaign.system === "assimilacao");
  const [showSketches, setShowSketches] = useState(true);
  const [playerMapToolTab, setPlayerMapToolTab] = useState<"explore" | "draw">("explore");
  const [selectedHexTarget, setSelectedHexTarget] = useState<{
    q: number;
    r: number;
    key: string;
    isFrontier: boolean;
  } | null>(null);
  const [highlightedResource, setHighlightedResource] = useState<MapHexResourceKey | null>(null);
  const [hoursPerHex, setHoursPerHex] = useState<number>(2);
  const [hexSaving, setHexSaving] = useState(false);
  const [groupSheet, setGroupSheet] = useState<GroupSheetData | null>(null);
  const [refugeMap, setRefugeMap] = useState<{ campaignId: string; locations: RefugeLocation[] } | null>(null);
  const refugeLocations = refugeMap?.campaignId === campaign.id ? refugeMap.locations : undefined;
  const placedRefuges = useMemo(() => refugeLocations?.flatMap((sheet) =>
    sheet.position ? [{ ...sheet.position, name: sheet.name }] : []), [refugeLocations]);
  const home = refugeLocations?.find((sheet) => sheet.id === "main")?.position;
  const basesHere = placedRefuges?.filter((sheet) => sheet.q === selectedHexTarget?.q && sheet.r === selectedHexTarget.r);
  const selectedIsRefuge = campaign.system === "assimilacao" ? Boolean(basesHere?.length) : selectedHexTarget?.key === "0_0";
  const [campaignCharacters, setCampaignCharacters] = useState<CharacterData[]>([]);
  const [expeditions, setExpeditions] = useState<Expedition[]>([]);
  const [expeditionModalOpen, setExpeditionModalOpen] = useState(false);
  const [expeditionInitialDest, setExpeditionInitialDest] = useState("");
  const [pointcrawlOrigin, setPointcrawlOrigin] = useState<{
    label: string;
    lat: number;
    lng: number;
  } | null>(null);
  const [sketchColor, setSketchColor] = useState("#d4a359");
  const [sketchWeight, setSketchWeight] = useState(3);
  const [sketchStyle, setSketchStyle] = useState<"solid" | "dashed">("solid");
  const [sketchShape, setSketchShape] = useState<"free" | "line" | "rect" | "circle" | "arrow">(
    "free"
  );
  const [showBlankGrid, setShowBlankGrid] = useState(true);
  const [togglingCartography, setTogglingCartography] = useState(false);
  const [playerMapAttachOpen, setPlayerMapAttachOpen] = useState(false);
  const [pointcrawlOpen, setPointcrawlOpen] = useState(false);
  const [pcName, setPcName] = useState("");
  const [pcCategory, setPcCategory] = useState<MapPinCategory>("location");
  const [pcDirection, setPcDirection] = useState<"N" | "NE" | "L" | "SE" | "S" | "SO" | "O" | "NO">("N");
  const [pcDistance, setPcDistance] = useState<"near" | "medium" | "far">("medium");
  const [pcTravelNote, setPcTravelNote] = useState("");
  const [pcCertainty, setPcCertainty] = useState<"confirmed" | "rumor">("confirmed");
  const [pcMoveParty, setPcMoveParty] = useState(true);
  const [pcSubmitting, setPcSubmitting] = useState(false);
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
  const [mapMenuOpen, setMapMenuOpen] = useState(false);
  const [explorerOpen, setExplorerOpen] = useState(false);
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
  const [attempt, retry] = useState(0);
  const [failedMap, failMap] = useState<string | null>(null);
  const [layerError, failLayers] = useState(false);
  const uid = user?.uid ?? "";
  const fogQueue = useMemo(() => campaignFogQueue(uid, campaign.id, async (id, draft) => {
    if (!uid || getFirebaseAuth()?.currentUser?.uid !== uid) throw new Error("A conta mudou.");
    await saveMapFog(campaign.id, draft, id);
  }), [uid, campaign.id]);

  useEffect(() => fogQueue.onError(id => {
    if (id !== activeMapId) return;
    failMap(id);
    pushToast({ title: "Não foi possível salvar a névoa.", variant: "error" });
  }), [fogQueue, activeMapId, pushToast]);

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
  const [loadedFogMap, setLoadedFogMap] = useState<string | null>(null);
  const [loadedMap, setLoadedMap] = useState<string | null>(null);
  const [hexSettings, setHexSettings] = useState<string | null>(null);
  const [hexDraft, setHexDraft] = useState<MapHexOverlay | null>(null);
  const [hexView, setHexView] = useState<string | null>(null);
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

  // Pin creation popover + inline inspector state
  const [pinCategoryPopoverOpen, setPinCategoryPopoverOpen] = useState(false);
  const [pendingPinCategory, setPendingPinCategory] = useState<MapPinCategory>("note");
  const [redrawingZoneId, setRedrawingZoneId] = useState<string | null>(null);
  const [justCreatedItemId, setJustCreatedItemId] = useState<string | null>(null);
  const [pinDescDraft, setPinDescDraft] = useState("");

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
    if (!isStoryteller && isPlayerCartographyOnly && activeMapId !== "player_map") {
      setActiveMapId("player_map");
      clearSelections();
      setPlacingMode("none");
    } else if (!isStoryteller && !isPlayerCartographyOnly && activeMapId === "player_map") {
      setActiveMapId("main");
    }
  }, [isStoryteller, isPlayerCartographyOnly, activeMapId]);

  useEffect(() => {
    const effectiveMapId = !isStoryteller && isPlayerCartographyOnly ? "player_map" : activeMapId;
    let current = true;
    const fail = () => { if (current) failMap(effectiveMapId); };
    const flush = () => fogQueue.flush(effectiveMapId);
    const detach = attachTabHideFlush(flush);
    setLoadedMap(null);
    setLoadedFogMap(null);
    setHexSettings(null);
    setHexDraft(null);
    setPlacingMode(mode => mode === "hex-origin" ? "none" : mode);
    const u1 = subscribeMapConfig(
      campaign.id,
      next => {
        if (!current) return;
        setConfig(next);
        setLoadedMap(effectiveMapId);
      },
      fail,
      effectiveMapId,
      effectiveMapId === "player_map" ? false : isStoryteller
    );
    const u2 = subscribeMapFog(
      campaign.id,
      (nextFog) => {
        if (!current) return;
        setFog(fogQueue.pending(effectiveMapId) ?? nextFog);
        setLoadedFogMap(effectiveMapId);
        if (nextFog.partyToken?.radius) {
          setPartyRadius(nextFog.partyToken.radius);
        }
      },
      fail,
      effectiveMapId
    );
    return () => {
      current = false;
      detach();
      flush();
      u1();
      u2();
    };
  }, [campaign.id, activeMapId, isStoryteller, isPlayerCartographyOnly, fogQueue, attempt]);

  useEffect(() => {
    const fail = () => failLayers(true);
    const onlyMapId = !isStoryteller && isPlayerCartographyOnly ? "player_map" : undefined;
    const u3 = subscribeMapPins(campaign.id, isStoryteller, setAllPins, fail, onlyMapId);
    const u4 = subscribeMapZones(campaign.id, isStoryteller, setAllZones, fail, onlyMapId);
    const u5 = subscribeMapRoutes(campaign.id, isStoryteller, setAllRoutes, fail, onlyMapId);
    const u5b = subscribeMapLabels(campaign.id, isStoryteller, setAllLabels, fail, onlyMapId);
    const u5c =
      isStoryteller || isPlayerCartographyOnly
        ? subscribeMapSketches(campaign.id, setSketches)
        : (() => {
            setSketches([]);
            return () => {};
          })();
    const u5d =
      isStoryteller || isPlayerCartographyOnly
        ? subscribeMapHexes(campaign.id, setHexes)
        : (() => {
            setHexes([]);
            return () => {};
          })();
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
      if (!camera) {
        lastCameraSeqRef.current ??= 0;
        return;
      }
      if (lastCameraSeqRef.current === null) {
        lastCameraSeqRef.current = camera.seq;
        return;
      }
      if (camera.seq <= lastCameraSeqRef.current) return;
      lastCameraSeqRef.current = camera.seq;
      if (camera.triggeredBy === user?.uid) return;
      const targetMapId = normalizeMapId(camera.mapId);
      if (!isStoryteller && isPlayerCartographyOnly && targetMapId !== "player_map") return;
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
      u5c();
      u5d();
      u6();
      u7();
      u8();
      u9();
      u10();
    };
  }, [campaign.id, isStoryteller, isPlayerCartographyOnly, user?.uid, pushToast, attempt]);

  useEffect(() => {
    if (campaign.system !== "assimilacao") {
      setGroupSheet(null);
      setCampaignCharacters([]);
      setExpeditions([]);
      return;
    }
    const stopLocations = subscribeRefugeLocations(campaign.id,
      (locations) => setRefugeMap({ campaignId: campaign.id, locations }),
      (error) => {
        setRefugeMap({ campaignId: campaign.id, locations: [] });
        pushToast({ title: "Falha ao carregar os Refúgios", description: formatFirebaseError(error), variant: "error" });
      });
    const uGroup = subscribeGroupSheet(campaign.id, campaign.system, setGroupSheet);
    const uChars = subscribeCampaignCharacters(campaign.id, setCampaignCharacters);
    const uExp = watchExpeditions(campaign.id, "main", setExpeditions, () => {});
    return () => {
      stopLocations();
      uGroup();
      uChars();
      uExp();
    };
  }, [campaign.id, campaign.system, pushToast]);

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

  const ready = loadedMap === activeMapId && loadedFogMap === activeMapId &&
    !layerError && failedMap !== activeMapId &&
    (isStoryteller || !isPlayerCartographyOnly || isPlayerMapView);
  const paramPin = searchParams?.get("pin");
  const paramLocation = searchParams?.get("location");
  const paramPlaceLocation = searchParams?.get("placeLocation");

  const mapParam = searchParams?.get("map");
  useEffect(() => {
    if (!mapParam || refugeSheetId(mapParam)) return;
    const id = normalizeMapId(mapParam);
    setActiveMapId(id);
    if (id === "player_map") setMapHistory([{ mapId: id, label: "Mapa dos Jogadores" }]);
  }, [mapParam]);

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
    Boolean(selectedLabelId) ||
    configOpen || (hexSettings === activeMapId && placingMode !== "hex-origin");

  useEffect(() => {
    if (isMasterMapView || !ready) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (document.querySelector("dialog.ns-presentation[open]")) return;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        if (hexSettings === activeMapId) {
          if (placingMode === "hex-origin") setPlacingMode("none");
          return;
        }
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
          setRedrawingZoneId(null);
          return;
        }
        if (isFullscreen && !hasOverlayOpen) {
          setIsFullscreen(false);
        }
        return;
      }

      if (isTyping || hasOverlayOpen || placingMode === "hex-origin") return;
      if (isPlayerMapView && playerMapToolTab === "draw") {
        if (e.key === "1") {
          setPlacingMode("none");
          return;
        }
        if (e.key === "2") {
          setSketchShape("free");
          setPlacingMode("sketch");
          return;
        }
        if (e.key === "3") {
          setSketchShape("arrow");
          setPlacingMode("sketch");
          return;
        }
        if (e.key === "4") {
          setSketchShape("line");
          setPlacingMode("sketch");
          return;
        }
        if (e.key === "5") {
          setSketchShape("rect");
          setPlacingMode("sketch");
          return;
        }
        if (e.key === "6") {
          setSketchShape("circle");
          setPlacingMode("sketch");
          return;
        }
        if (e.key === "7") {
          setPlacingMode("label");
          return;
        }
        if (e.key === "8") {
          setPlacingMode("sketch-erase");
          return;
        }
      }
      const k = e.key.toLowerCase();
      if (k === "v") {
        setPlacingMode("none");
        setCreateMenuOpen(false);
      } else if (k === "p") {
        setPlacingMode("pin");
        if (isPlayerMapView) setPlayerMapToolTab("explore");
        setCreateMenuOpen(false);
      } else if (k === "t" && canEditCurrentMap) {
        setPlacingMode("label");
        setCreateMenuOpen(false);
      } else if (k === "r" && canEditCurrentMap) {
        setDraftPolygonPoints([]);
        setPlacingMode("polygon");
        setCreateMenuOpen(false);
      } else if (k === "l" && canEditCurrentMap) {
        setDraftRoutePoints([]);
        setPlacingMode("route");
        setCreateMenuOpen(false);
      } else if (k === "f" && isStoryteller && !isPlayerMapView) {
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
    isMasterMapView,
    ready,
    isStoryteller,
    canEditCurrentMap,
    activeMapId,
    hexSettings,
    isPlayerMapView,
    placingMode,
    cityPopoverOpen,
    pinCategoryPopoverOpen,
    createMenuOpen,
    layersPopoverOpen,
    filtersOpen,
    radialMenu,
    editingGeometry,
    hasOverlayOpen,
    playerMapToolTab,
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

  useEffect(() => {
    setPinDescDraft(selectedPin?.description ?? "");
  }, [selectedPin?.id, selectedPin?.description]);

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
      const token = await user?.getIdToken();
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`, {
        headers: token ? { ...await appCheckHeaders(), Authorization: `Bearer ${token}` } : undefined,
      });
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
    isPlayerMapView
      ? currentViewport
        ? { lat: currentViewport.lat, lng: currentViewport.lng }
        : { lat: 800, lng: 1200 }
      : config.mode === "image"
        ? { lat: Math.round(config.imageHeight / 2), lng: Math.round(config.imageWidth / 2) }
        : currentViewport
          ? { lat: currentViewport.lat, lng: currentViewport.lng }
          : { lat: config.centerLat, lng: config.centerLng };

  const scheduleFogSave = (nextFog: CampaignMapFog, immediate = false) => {
    if (!ready) return;
    setFog(nextFog);
    fogQueue.schedule(activeMapId, nextFog, immediate);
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
      strokes: [...(fogQueue.pending(activeMapId) ?? fog).strokes.slice(-799), stroke],
    };
    scheduleFogSave(nextFog, false);
  };

  const handlePartyTokenMove = (lat: number, lng: number) => {
    if (!canEditCurrentMap) return;
    if (isPlayerMapView) {
      const nextFog: CampaignMapFog = {
        enabled: false,
        partyToken: {
          enabled: true,
          lat,
          lng,
          radius: partyRadius,
        },
        strokes: [],
      };
      scheduleFogSave(nextFog, true);
      return;
    }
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
      strokes: [...(fogQueue.pending(activeMapId) ?? fog).strokes.slice(-799), stroke],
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

  const handleCreatePinAt = async (
    lat?: number,
    lng?: number,
    prefillLocId?: string | null,
    presetCategory?: MapPinCategory
  ) => {
    if (!isStoryteller && !user?.uid) {
      reportWriteError(
        "Erro ao criar marcador",
        new Error("Você precisa estar autenticado para criar um marcador.")
      );
      return;
    }
    const fallback = defaultCoords();
    const loc = prefillLocId ? locationMap.get(prefillLocId) : undefined;
    const defaultCat: MapPinCategory = loc ? "location" : presetCategory ?? pendingPinCategory;
    const effectiveMode: MapPinVisibilityMode =
      loc && isStoryteller && !loc.isVisible ? "hidden" : "fog_dependent";
    const authorName =
      user?.displayName || user?.email?.split("@")[0] || (isStoryteller ? "Mestre" : "Jogador");
    try {
      const id = await createMapPin(campaign.id, {
        mapId: activeMapId,
        layer: isStoryteller ? "general" : "player_notes",
        label: loc?.name || "Novo Marcador",
        subtitle: loc?.district ?? "",
        description: loc?.description ?? "",
        lat: lat ?? fallback.lat,
        lng: lng ?? fallback.lng,
        category: defaultCat,
        color: PIN_CATEGORY_META[defaultCat].defaultColor,
        locationId: loc?.id ?? null,
        factionId: loc?.factionId ?? null,
        npcId: loc?.controllerNpcId ?? null,
        inGameDate: "",
        visibilityMode: effectiveMode,
        isSecret: effectiveMode === "hidden",
        isVisible: effectiveMode !== "hidden",
        createdBy: user?.uid ?? null,
        createdByName: authorName,
      });
      clearSelections();
      setSelectedPinId(id);
      setJustCreatedItemId(id);
    } catch (err) {
      reportWriteError("Erro ao criar marcador", err);
    }
  };

  const handleCreateCircleZoneAt = async (lat?: number, lng?: number) => {
    if (!canEditCurrentMap) return;
    const fallback = defaultCoords();
    const authorName =
      user?.displayName || user?.email?.split("@")[0] || (isStoryteller ? "Mestre" : "Jogador");
    try {
      const id = await createMapZone(campaign.id, {
        mapId: activeMapId,
        layer: isPlayerMapView && !isStoryteller ? "player_notes" : "political",
        name: "Novo Território",
        factionId: null,
        color: campaign.system === "assimilacao" ? "#52744b" : "#cf5268",
        lat: lat ?? fallback.lat,
        lng: lng ?? fallback.lng,
        radius: isPlayerMapView || config.mode === "image" ? 140 : 750,
        shape: "circle",
        points: [],
        notes: "",
        isVisible: true,
        createdBy: user?.uid ?? null,
        createdByName: authorName,
      });
      clearSelections();
      setSelectedZoneId(id);
      setJustCreatedItemId(id);
    } catch (err) {
      reportWriteError("Erro ao criar território", err);
    }
  };

  const handleFinishPolygonZone = async (points: CampaignMapPoint[]) => {
    if (!canEditCurrentMap || points.length < 3) return;
    const isSimple = isPlayerMapView || config.mode === "image";
    const summary = computePolygonSummary(points, isSimple);
    const authorName =
      user?.displayName || user?.email?.split("@")[0] || (isStoryteller ? "Mestre" : "Jogador");
    try {
      if (redrawingZoneId) {
        const targetId = redrawingZoneId;
        await updateMapZone(campaign.id, targetId, {
          lat: summary.lat,
          lng: summary.lng,
          radius: summary.radius,
          shape: "polygon",
          points,
        });
        setRedrawingZoneId(null);
        clearSelections();
        setSelectedZoneId(targetId);
      } else {
        const id = await createMapZone(campaign.id, {
          mapId: activeMapId,
          layer: isPlayerMapView && !isStoryteller ? "player_notes" : "political",
          name: "Novo Território",
          factionId: null,
          color: campaign.system === "assimilacao" ? "#52744b" : "#cf5268",
          lat: summary.lat,
          lng: summary.lng,
          radius: summary.radius,
          shape: "polygon",
          points,
          notes: "",
          isVisible: true,
          createdBy: user?.uid ?? null,
          createdByName: authorName,
        });
        clearSelections();
        setSelectedZoneId(id);
        setJustCreatedItemId(id);
      }
    } catch (err) {
      reportWriteError("Erro ao salvar território", err);
    }
  };

  const handleMapPing = (lat: number, lng: number) => {
    if (!user?.uid) return;
    const now = Date.now();
    if (now - lastPingAtRef.current < 1500) return;
    lastPingAtRef.current = now;
    const palette = ["#f59e0b", "#14b8a6", "#a855f7", "#38bdf8", "#ec4899"];
    const hash = user.uid.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const storytellerColor = campaign.system === "assimilacao" ? "#d99b26" : "#e11d48";
    const pingColor = isStoryteller ? storytellerColor : palette[hash % palette.length];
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

  const handleCreateRoute = async (points: CampaignMapPoint[]) => {
    if (!canEditCurrentMap || points.length < 2) return;
    const authorName =
      user?.displayName || user?.email?.split("@")[0] || (isStoryteller ? "Mestre" : "Jogador");
    try {
      const id = await createMapRoute(campaign.id, {
        mapId: activeMapId,
        layer: isPlayerMapView && !isStoryteller ? "player_notes" : "general",
        name: "Nova Rota",
        color: "#c99a62",
        style: "solid",
        weight: 3,
        directional: false,
        points,
        notes: "",
        isVisible: true,
        createdBy: user?.uid ?? null,
        createdByName: authorName,
      });
      clearSelections();
      setSelectedRouteId(id);
      setJustCreatedItemId(id);
    } catch (err) {
      reportWriteError("Erro ao criar rota", err);
    }
  };

  const clearSelections = () => {
    setSelectedPinId(null);
    setSelectedZoneId(null);
    setSelectedRouteId(null);
    setSelectedLabelId(null);
    setSelectedHexTarget(null);
    setEditingGeometry(null);
    setJustCreatedItemId(null);
  };

  const handleCreateLabelAt = async (lat: number, lng: number) => {
    if (!canEditCurrentMap) return;
    const authorName =
      user?.displayName || user?.email?.split("@")[0] || (isStoryteller ? "Mestre" : "Jogador");
    try {
      const id = await createMapLabel(campaign.id, {
        mapId: activeMapId,
        layer: isPlayerMapView && !isStoryteller ? "player_notes" : "general",
        text: "Novo Rótulo",
        lat,
        lng,
        size: "md",
        font: "serif",
        color: "#eee9e2",
        outline: true,
        isVisible: true,
        createdBy: user?.uid ?? null,
        createdByName: authorName,
      });
      clearSelections();
      setSelectedLabelId(id);
      setJustCreatedItemId(id);
    } catch (err) {
      reportWriteError("Erro ao criar rótulo", err);
    }
  };

  const handleCreateSketch = async (points: CampaignMapPoint[]) => {
    if (!canEditCurrentMap || !isPlayerMapView || points.length < 2) return;
    const authorName =
      user?.displayName || user?.email?.split("@")[0] || (isStoryteller ? "Mestre" : "Jogador");
    try {
      await createMapSketch(campaign.id, {
        mapId: "player_map",
        points,
        color: sketchColor,
        weight: sketchWeight,
        style: sketchStyle,
        createdBy: user?.uid ?? null,
        createdByName: authorName,
      });
    } catch (err) {
      reportWriteError("Erro ao salvar traço livre", err);
    }
  };

  const handleDeleteSketch = async (sketchId: string) => {
    try {
      await deleteMapSketch(campaign.id, sketchId);
    } catch (err) {
      reportWriteError("Erro ao apagar traço livre", err);
    }
  };

  const handleUndoLastSketch = async () => {
    const candidates = sketches.filter(
      (s) => isStoryteller || (Boolean(user?.uid) && s.createdBy === user?.uid)
    );
    const last = candidates[candidates.length - 1];
    if (!last) return;
    await handleDeleteSketch(last.id);
  };

  const handleTogglePlayerCartographyMode = async (nextValue: boolean) => {
    if (!isStoryteller || togglingCartography) return;
    setTogglingCartography(true);
    try {
      await updateCampaignSettings(campaign.id, { playerCartographyMode: nextValue });
      pushToast({
        title: nextValue
          ? "Modo Exploração ativado"
          : "Modo Exploração desativado",
        description: nextValue
          ? "Jogadores agora veem apenas o Caderno de Exploração."
          : "Jogadores voltaram a ver o Mapa da Mesa.",
        variant: "info",
      });
    } catch (err) {
      reportWriteError("Erro ao alterar modo de exploração", err);
    } finally {
      setTogglingCartography(false);
    }
  };

  const handleSwitchStorytellerView = (target: "real" | "master" | "player_map") => {
    if (!isStoryteller) return;
    clearSelections();
    setPlacingMode("none");
    setFogPanelOpen(false);
    setExplorerOpen(false);
    setHexSettings(null);
    setHexDraft(null);
    setMasterMapOpen(target === "master");
    if (target === "master") return;
    if (target === "player_map") {
      setActiveMapId("player_map");
      setMapHistory([{ mapId: "player_map", label: "Mapa dos Jogadores" }]);
    } else {
      setActiveMapId("main");
      setMapHistory([{ mapId: "main", label: "Mapa Principal" }]);
    }
  };

  const nextPlayerMapCoords = () => {
    const playerPins = allPins.filter((p) => normalizeMapId(p.mapId) === "player_map").length;
    const playerZones = allZones.filter((z) => normalizeMapId(z.mapId) === "player_map").length;
    const idx = playerPins + playerZones;
    if (idx === 0) return { lat: 800, lng: 1200 };
    const angle = idx * 1.1;
    const dist = 70 + (idx % 4) * 45;
    return {
      lat: Math.round(800 + Math.sin(angle) * dist),
      lng: Math.round(1200 + Math.cos(angle) * dist),
    };
  };

  const handleProjectToSpotlight = async (title: string, subtitle?: string, body?: string) => {
    if (!isStoryteller || !user?.uid) return;
    try {
      await publishSpotlight(campaign.id, {
        kind: "location",
        title,
        subtitle: subtitle || undefined,
        body: body || undefined,
        triggeredBy: user.uid,
      });
      pushToast({ title: `"${title}" projetado no Spotlight`, variant: "success" });
    } catch (err) {
      reportWriteError("Erro ao projetar no Spotlight", err);
    }
  };

  const handleSendPinToPlayerMap = async (pin: CampaignMapPin) => {
    if (!isStoryteller) return;
    const pos = nextPlayerMapCoords();
    try {
      await createMapPin(campaign.id, {
        mapId: "player_map",
        layer: "player_notes",
        label: pin.label,
        subtitle: pin.subtitle,
        description: pin.description,
        lat: pos.lat,
        lng: pos.lng,
        category: pin.category,
        color: pin.color,
        isVisible: true,
        isSecret: false,
        visibilityMode: "always_visible",
        certainty: pin.certainty ?? "confirmed",
        resourceStatus: pin.resourceStatus ?? "intact",
        createdBy: user?.uid ?? null,
        createdByName: "Mestre (Fragmento)",
      });
      pushToast({ title: `"${pin.label}" enviado ao Mapa dos Jogadores`, variant: "success" });
    } catch (err) {
      reportWriteError("Erro ao enviar pin aos jogadores", err);
    }
  };

  const handleSendZoneToPlayerMap = async (zone: CampaignMapZone) => {
    if (!isStoryteller) return;
    const pos = nextPlayerMapCoords();
    try {
      await createMapZone(campaign.id, {
        mapId: "player_map",
        layer: "player_notes",
        name: zone.name,
        color: zone.color,
        lat: pos.lat,
        lng: pos.lng,
        radius: 140,
        shape: "circle",
        points: [],
        notes: zone.notes,
        isVisible: true,
        certainty: zone.certainty ?? "confirmed",
        createdBy: user?.uid ?? null,
        createdByName: "Mestre (Fragmento)",
      });
      pushToast({ title: `"${zone.name}" enviada ao Mapa dos Jogadores`, variant: "success" });
    } catch (err) {
      reportWriteError("Erro ao enviar território aos jogadores", err);
    }
  };

  const handleSendRouteToPlayerMap = async (route: CampaignMapRoute) => {
    if (!isStoryteller) return;
    try {
      await createMapRoute(campaign.id, {
        mapId: "player_map",
        layer: "player_notes",
        name: route.name,
        color: route.color,
        style: route.style,
        weight: route.weight,
        directional: route.directional,
        points: [
          { lat: 760, lng: 1120 },
          { lat: 840, lng: 1280 },
        ],
        notes: route.notes,
        isVisible: true,
        createdBy: user?.uid ?? null,
        createdByName: "Mestre (Fragmento)",
      });
      pushToast({ title: `"${route.name}" enviada ao Mapa dos Jogadores`, variant: "success" });
    } catch (err) {
      reportWriteError("Erro ao enviar rota aos jogadores", err);
    }
  };

  const handleExploreRoll = (kind: "map" | "track", title: string) => {
    if (campaign.system === "assimilacao") {
      if (kind === "map") {
        requestDiceRoll({
          label: `Explorar: Percepção + Geografia (${title})`,
          assimInstinct: "percepcao",
          assimAptitude: "geografia",
        });
      } else {
        requestDiceRoll({
          label: `Rastrear: Sagacidade + Sobrevivência (${title})`,
          assimInstinct: "sagacidade",
          assimAptitude: "sobrevivencia",
        });
      }
      return;
    }
    requestDiceRoll({
      label: kind === "map" ? `Explorar: ${title}` : `Rastrear: ${title}`,
    });
  };

  const handleSaveHex = async (payload: {
    q: number;
    r: number;
    name: string;
    biome: CampaignMapHex["biome"];
    danger: CampaignMapHex["danger"];
    certainty: CampaignMapHex["certainty"];
    looted: boolean;
    resources: CampaignMapHex["resources"];
    notes: string;
  }) => {
    if (!canEditCurrentMap || !isPlayerMapView || hexSaving) return;
    const key = hexKey(payload.q, payload.r);
    const exists = hexes.some((h) => hexKey(h.q, h.r) === key);
    const authorName =
      user?.displayName || user?.email?.split("@")[0] || (isStoryteller ? "Mestre" : "Jogador");
    setHexSaving(true);
    try {
      await upsertMapHex(
        campaign.id,
        {
          ...payload,
          createdBy: user?.uid ?? null,
          createdByName: authorName,
        },
        exists
      );
      setSelectedHexTarget({ q: payload.q, r: payload.r, key, isFrontier: false });
      pushToast({
        title: exists ? "Hexágono atualizado" : "Setor registrado no mapa",
        variant: "success",
      });
    } catch (err) {
      reportWriteError("Erro ao salvar hexágono", err);
    } finally {
      setHexSaving(false);
    }
  };

  const handleDeleteHex = async () => {
    if (!selectedHexTarget || selectedIsRefuge) return;
    setHexSaving(true);
    try {
      await deleteMapHex(campaign.id, selectedHexTarget.key);
      setSelectedHexTarget(null);
      pushToast({ title: "Hexágono removido", variant: "info" });
    } catch (err) {
      reportWriteError("Erro ao apagar hexágono", err);
    } finally {
      setHexSaving(false);
    }
  };

  const handleMarkTargetHexAfterExpedition = async (
    hex: CampaignMapHex,
    mode: "scarce" | "depleted" | "looted"
  ) => {
    const nextResources = { ...hex.resources };
    if (mode === "scarce" || mode === "depleted") {
      for (const rk of Object.keys(nextResources) as MapHexResourceKey[]) {
        if (nextResources[rk]) nextResources[rk] = mode;
      }
    }
    await upsertMapHex(
      campaign.id,
      {
        q: hex.q,
        r: hex.r,
        name: hex.name,
        biome: hex.biome,
        danger: hex.danger,
        certainty: "confirmed",
        looted: mode === "looted" ? true : hex.looted,
        resources: nextResources,
        notes: hex.notes,
      },
      true
    );
    pushToast({ title: "Estado do setor atualizado no mapa", variant: "success" });
  };

  const handleCreatePointcrawlDestination = async (e: FormEvent) => {
    e.preventDefault();
    const origin =
      pointcrawlOrigin ??
      (selectedPin
        ? { label: selectedPin.label, lat: selectedPin.lat, lng: selectedPin.lng }
        : null);
    if (!origin || !isPlayerMapView || pcSubmitting) return;
    const cleanName = pcName.trim() || "Novo Destino";
    const distMap = { near: 120, medium: 240, far: 400 } as const;
    const d = distMap[pcDistance];
    const dirAngles: Record<typeof pcDirection, number> = {
      L: 0,
      NE: Math.PI / 4,
      N: Math.PI / 2,
      NO: (3 * Math.PI) / 4,
      O: Math.PI,
      SO: (5 * Math.PI) / 4,
      S: (3 * Math.PI) / 2,
      SE: (7 * Math.PI) / 4,
    };
    const angle = dirAngles[pcDirection];
    const targetLat = Math.round(origin.lat + Math.sin(angle) * d);
    const targetLng = Math.round(origin.lng + Math.cos(angle) * d);
    const authorName =
      user?.displayName || user?.email?.split("@")[0] || (isStoryteller ? "Mestre" : "Jogador");

    setPcSubmitting(true);
    try {
      const newPinId = await createMapPin(campaign.id, {
        mapId: "player_map",
        layer: "player_notes",
        label: cleanName,
        subtitle: pcTravelNote.trim(),
        description: "",
        lat: targetLat,
        lng: targetLng,
        category: pcCategory,
        color: PIN_CATEGORY_META[pcCategory].defaultColor,
        isVisible: true,
        isSecret: false,
        visibilityMode: "always_visible",
        certainty: pcCertainty,
        resourceStatus: "intact",
        createdBy: user?.uid ?? null,
        createdByName: authorName,
      });

      await createMapRoute(campaign.id, {
        mapId: "player_map",
        layer: "player_notes",
        name: pcTravelNote.trim() || `${origin.label} → ${cleanName}`,
        color: pcCertainty === "rumor" ? "#fbbf24" : "#d4a359",
        style: pcCertainty === "rumor" ? "dashed" : "solid",
        weight: 3,
        directional: true,
        points: [
          { lat: origin.lat, lng: origin.lng },
          { lat: targetLat, lng: targetLng },
        ],
        notes: pcTravelNote.trim(),
        isVisible: true,
        createdBy: user?.uid ?? null,
        createdByName: authorName,
      });

      if (pcMoveParty) {
        handlePartyTokenMove(targetLat, targetLng);
      }

      setPointcrawlOpen(false);
      setPointcrawlOrigin(null);
      setPcName("");
      setPcTravelNote("");
      clearSelections();
      setSelectedPinId(newPinId);
      setFocusTarget({ lat: targetLat, lng: targetLng, zoom: 0, seq: Date.now() });
      pushToast({ title: `Destino "${cleanName}" conectado`, variant: "success" });
    } catch (err) {
      reportWriteError("Erro ao criar destino no Pointcrawl", err);
    } finally {
      setPcSubmitting(false);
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

  const defaultBaseName =
    campaign.system === "assimilacao"
      ? groupSheet?.name || "Refúgio"
      : groupSheet?.name || "Base / Origem";

  const storytellerTabs = isStoryteller ? (
    <div
      className="flex shrink-0 items-center rounded-[var(--radius-control)] border border-[var(--border)] bg-black/40 p-0.5"
      role="tablist"
      aria-label="Visão do mapa"
    >
      {([
        {
          id: "real",
          label: "Mapa da Mesa",
          title: "Mapa principal da campanha (cidade ou imagem). Por padrão, é o mapa que os jogadores veem.",
          active: !isMasterMapView && !isPlayerMapView,
        },
        {
          id: "master",
          label: "Rascunho GM",
          title: "Mapa hexagonal privado apenas dos Mestres. Jogadores nunca veem esta aba.",
          active: isMasterMapView,
        },
        {
          id: "player_map",
          label: "Caderno Jogadores",
          title: "Caderno colaborativo onde jogadores desenham e mapeiam quando o Modo Exploração está ativo.",
          active: !isMasterMapView && isPlayerMapView,
        },
      ] as const).map(({ id, label, title, active }) => (
        <button
          key={id}
          type="button"
          role="tab"
          title={title}
          aria-selected={active}
          onClick={() => handleSwitchStorytellerView(id)}
          className={cn(
            "min-h-9 whitespace-nowrap rounded-[var(--radius-control)] px-1.5 text-[11px] font-semibold transition sm:min-h-7 sm:px-2.5",
            active
              ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  ) : null;

  const currentMapLoaded = loadedMap === activeMapId;
  const gridAvailable = currentMapLoaded && !isPlayerMapView && Boolean(config.hexOverlay);
  const gridVisible = gridAvailable && hexView === activeMapId;
  const editingGrid = currentMapLoaded && hexSettings === activeMapId && isStoryteller && !isPlayerMapView;
  const pickingHex = editingGrid && placingMode === "hex-origin";

  const presentation = (campaign.system ?? "vtm_v5") === "vtm_v5" && isStoryteller &&
    (activeMapId === "player_map" || (activeMapId === "main" && !isPlayerCartographyOnly)) ? activeMapId : null;
  if (isMasterMapView) {
    return (
      <MasterMapWorkspace
        key={campaign.id}
        campaignId={campaign.id}
        campaignSystem={campaign.system ?? "generic"}
        refugeName={defaultBaseName}
        author={{
          createdBy: user?.uid ?? null,
          createdByName: user?.displayName || user?.email?.split("@")[0] || "Mestre",
        }}
        playerCartographyEnabled={isPlayerCartographyOnly}
        isFullscreen={isFullscreen}
        navigation={
          <div className="flex items-center gap-1">
            {storytellerTabs}
            <button
              type="button"
              className="btn-ghost-glass grid h-9 w-9 shrink-0 place-items-center rounded-[var(--radius-control)]"
              aria-label={isFullscreen ? "Sair da tela cheia" : "Expandir em tela cheia"}
              onClick={() => setIsFullscreen((value) => !value)}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        }
      />
    );
  }

  if (failedMap === activeMapId || layerError) {
    return <LoadFailure message="Não foi possível sincronizar o mapa." retry={() => {
      failMap(null);
      failLayers(false);
      setLoadedMap(null);
      fogQueue.flush(activeMapId);
      retry(n => n + 1);
    }} />;
  }
  if (!ready) return <SectionLoading title="Abrindo mapa…" />;

  return (
    <div
      className="chronicle-map contents"
      data-campaign-system={campaign.system ?? "generic"}
      data-night-map={(campaign.system ?? "vtm_v5") === "vtm_v5" || undefined}
      data-theme={campaign.system === "assimilacao" ? "assimilacao-overgrown" : undefined}
    >
      <div
        className={cn(
          "isolate overflow-hidden bg-[var(--bg-base)]",
          isFullscreen
            ? "fixed inset-0 z-40 h-dvh w-screen"
            : "relative isolate z-0 h-full w-full"
        )}
      >
        <div className="absolute inset-0 z-0">
          {(!isPlayerMapView || campaign.system !== "assimilacao" || refugeLocations) && <LeafletMapCanvas
            config={config}
            fog={fog}
            pins={filteredPins}
            zones={filteredZones}
            routes={filteredRoutes}
            labels={filteredLabels}
            sketches={isPlayerMapView ? sketches : undefined}
            hexes={isPlayerMapView ? hexes : []}
            showHexGrid={isPlayerMapView && showHexGrid}
            showHexOverlay={gridVisible || pickingHex}
            showHexParty={loadedFogMap === activeMapId}
            previewHexOverlay={pickingHex ? hexDraft : null}
            selectedHexId={isPlayerMapView ? selectedHexTarget?.key ?? null : null}
            highlightedResource={isPlayerMapView ? highlightedResource : null}
            refugeName={defaultBaseName}
            refuges={placedRefuges}
            home={home ?? undefined}
            viewportKey={isPlayerMapView && user ? `player-map-view:${campaign.id}:${user.uid}` : undefined}
            showSketches={showSketches}
            onSelectHex={(target) => {
              clearSelections();
              setSelectedHexTarget(target);
            }}
            blankCanvas={isPlayerMapView}
            showBlankGrid={showBlankGrid}
            isCollaborativePlayerMap={isPlayerMapView}
            sketchColor={sketchColor}
            sketchWeight={sketchWeight}
            sketchStyle={sketchStyle}
            sketchShape={sketchShape}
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
            campaignSystem={campaign.system ?? "generic"}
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
            onCreateSketch={(pts) => void handleCreateSketch(pts)}
            onDeleteSketch={(id) => void handleDeleteSketch(id)}
            onMapPing={pickingHex ? undefined : handleMapPing}
            onMapContextMenu={pickingHex ? undefined : (info) => {
              setRadialMenu({ x: info.clientX, y: info.clientY, lat: info.lat, lng: info.lng });
            }}
            onMapClick={(lat, lng) => {
              if (placingMode === "hex-origin") {
                if (!pickingHex || !hexDraft) return;
                const originLng = config.mode === "geo" ? ((lng + 180) % 360 + 360) % 360 - 180 : lng;
                const precision = config.mode === "geo" ? 6 : 2;
                const next = normalizeHexOverlay({
                  ...hexDraft,
                  originLat: Number(lat.toFixed(precision)),
                  originLng: Number(originLng.toFixed(precision)),
                }, config.mode);
                if (next) setHexDraft(next);
                else pushToast({ title: "Escolha um ponto dentro do mapa.", variant: "error" });
                return;
              }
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
                void handleCreatePinAt(lat, lng, locId, pendingPinCategory);
              } else if (mode === "label") {
                void handleCreateLabelAt(lat, lng);
              } else if (mode === "zone") {
                void handleCreateCircleZoneAt(lat, lng);
              }
            }}
          />}
        </div>

        {isPlayerMapView && selectedHexTarget && !selectedPin && !selectedZone && !selectedRoute && !selectedLabel ? (
          <HexInspectorPanel
            key={selectedHexTarget.key}
            isRefuge={selectedIsRefuge}
            origin={home ?? undefined}
            refugeControls={campaign.system === "assimilacao" && refugeLocations && (
              <RefugeLocationControls campaignId={campaign.id} userId={user?.uid} locations={refugeLocations}
                isStoryteller={isStoryteller} q={selectedHexTarget.q} r={selectedHexTarget.r} onError={reportWriteError} />
            )}
            hex={hexes.find((h) => hexKey(h.q, h.r) === selectedHexTarget.key) ?? null}
            isFrontier={selectedHexTarget.isFrontier && !selectedIsRefuge}
            coords={{ q: selectedHexTarget.q, r: selectedHexTarget.r }}
            refugeName={basesHere?.map((base) => base.name).join(" / ") || defaultBaseName}
            hoursPerHex={hoursPerHex}
            canDelete={canDeleteOnCurrentMap(
              hexes.find((h) => hexKey(h.q, h.r) === selectedHexTarget.key)?.createdBy
            )}
            canExpedition={
              campaign.system === "assimilacao" &&
              Boolean(groupSheet) &&
              (isStoryteller || Boolean(groupSheet?.allowPlayerEdit))
            }
            saving={hexSaving}
            onSave={handleSaveHex}
            onDelete={handleDeleteHex}
            onClose={() => setSelectedHexTarget(null)}
            onExpandPointcrawl={(origin) => {
              setPointcrawlOrigin(origin);
              setPcName("");
              setPcTravelNote("");
              setPcCertainty("confirmed");
              setPointcrawlOpen(true);
            }}
            onOpenExpedition={(destTitle) => {
              setExpeditionInitialDest(destTitle);
              setExpeditionModalOpen(true);
            }}
            onRollExplore={handleExploreRoll}
          />
        ) : null}

        {presentation && presenting === campaign.id + "/" + presentation &&
          <TableMap key={presenting} cid={campaign.id} mapId={presentation} pins={allPins} close={() => present(null)}/>}
        <div className="ns-map-bar pointer-events-none absolute inset-x-3 top-3 z-[500] grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1.5">
          <div className="map-left-bar map-floating-panel pointer-events-auto flex min-w-0 w-fit max-w-full items-center gap-1.5 p-1 pr-2.5">
            <button
              type="button"
              onClick={() => {
                setListOpen((open) => {
                  const next = !open;
                  if (next) setExplorerOpen(false);
                  return next;
                });
              }}
              aria-label={listOpen ? "Recolher painel do mapa" : "Abrir painel do mapa"}
              aria-expanded={listOpen}
              aria-controls="map-legend-panel"
              title={listOpen ? "Recolher painel do mapa" : "Abrir lista e legenda"}
              className="map-bar-btn shrink-0"
            >
              <List className="h-4 w-4" />
            </button>
            {activeMapId === "main" ? (
              <div className="flex min-w-0 items-center gap-2">
                <div className="map-atlas-title hidden min-w-0 flex-col sm:flex">
                  <span className="text-[9px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    Atlas Tático
                  </span>
                  <strong className="font-display truncate text-xs text-[var(--text-primary)]">
                    {campaign.name}
                  </strong>
                </div>
                {isStoryteller ? (
                  <span
                    className={cn(
                      "hidden items-center gap-1 rounded-[var(--radius-badge)] border px-2 py-0.5 text-[10px] font-semibold md:inline-flex",
                      isPlayerCartographyOnly
                        ? "border-amber-500/40 bg-amber-950/50 text-amber-200"
                        : "border-[var(--border)] bg-[var(--bg-base)]/80 text-[var(--text-secondary)]"
                    )}
                    title={
                      isPlayerCartographyOnly
                        ? "Modo Exploração ativo: jogadores estão restritos ao Caderno Jogadores."
                        : "Jogadores veem este Mapa da Mesa (respeitando a Névoa de Guerra)."
                    }
                  >
                    {isPlayerCartographyOnly ? (
                      <>
                        <Lock className="h-3 w-3 shrink-0" />
                        Oculto · Jogadores veem Caderno
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3 shrink-0 text-[var(--accent-muted)]" />
                        Visível aos jogadores
                      </>
                    )}
                  </span>
                ) : null}
              </div>
            ) : isPlayerMapView ? (
              <div className="flex min-w-0 items-center gap-2">
                <h2 className="font-display truncate text-xs" title="Caderno de Exploração">
                  Caderno de Exploração
                </h2>
                {isStoryteller ? (
                  isPlayerCartographyOnly ? (
                    <span className="hidden items-center gap-1 rounded-[var(--radius-badge)] border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-muted)] md:inline-flex">
                      <Eye className="h-3 w-3 shrink-0" />
                      Ativo p/ jogadores
                    </span>
                  ) : (
                    <div className="hidden items-center gap-1.5 md:flex">
                      <span className="text-[10px] text-[var(--text-muted)]">
                        Jogadores veem Mapa da Mesa
                      </span>
                      <button
                        type="button"
                        disabled={togglingCartography}
                        onClick={() => void handleTogglePlayerCartographyMode(true)}
                        className="btn-ghost-glass rounded-[var(--radius-control)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-muted)]"
                      >
                        Mostrar p/ jogadores
                      </button>
                    </div>
                  )
                ) : null}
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

          <div className="map-right-bar pointer-events-auto relative z-[530] ml-auto flex items-center gap-1 map-floating-panel p-1">
            {storytellerTabs}
            {!isPlayerMapView ? (
              <button
                type="button"
                onClick={() => {
                  setMapMenuOpen(false);
                  setCityPopoverOpen(false);
                  setFogPanelOpen(false);
                  setExplorerOpen((v) => !v);
                }}
                className={cn(
                  "map-bar-btn",
                  explorerOpen && "border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[var(--text-primary)]"
                )}
                aria-expanded={explorerOpen}
                title="Explorar mapas, personagens, verbete e conexões"
                aria-label="Explorar mapa"
              >
                <Compass className="h-4 w-4 text-[var(--accent-muted)]" />
                <span>Explorar</span>
              </button>
            ) : null}
            {(isStoryteller || (!isPlayerMapView && config.mode === "geo")) ? (
              <div
                className="relative"
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setMapMenuOpen(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && mapMenuOpen) {
                    e.stopPropagation();
                    setMapMenuOpen(false);
                    e.currentTarget.querySelector("button")?.focus();
                  }
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setCityPopoverOpen(false);
                    setExplorerOpen(false);
                    setFogPanelOpen(false);
                    setMapMenuOpen((open) => !open);
                  }}
                  className="map-bar-btn"
                  aria-expanded={mapMenuOpen}
                  title="Opções do mapa"
                  aria-label="Opções do mapa"
                >
                  <Settings2 className="h-4 w-4" />
                  <span>Opções</span>
                </button>
                {mapMenuOpen ? (
                  <div className="map-options-menu map-floating-panel">
                    {!isPlayerMapView && config.mode === "geo" ? (
                      <>
                        <p className="map-options-heading">Navegação</p>
                        <button
                          type="button"
                          onClick={() => {
                            setMapMenuOpen(false);
                            setCityPopoverOpen(true);
                          }}
                        >
                          {config.bounds ? (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                          ) : (
                            <Navigation className="h-3.5 w-3.5 shrink-0 text-[var(--accent-muted)]" />
                          )}
                          <span className="whitespace-nowrap">
                            {config.bounds ? "Área limitada / Cidade" : isStoryteller ? "Escolher cidade" : "Ir para cidade"}
                          </span>
                        </button>
                      </>
                    ) : null}
                    {isStoryteller ? (
                      <>
                        <p className="map-options-heading">Mesa &amp; Visão</p>
                        <button
                          type="button"
                          onClick={() => {
                            setMapMenuOpen(false);
                            void handlePullTableGaze();
                          }}
                        >
                          <Eye className="h-3.5 w-3.5 shrink-0 text-[var(--accent-muted)]" />
                          <span className="whitespace-nowrap">Puxar câmera da mesa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMapMenuOpen(false);
                            openConfigModal();
                          }}
                        >
                          <Settings2 className="h-3.5 w-3.5 shrink-0" />
                          <span className="whitespace-nowrap">Configurar mapa e limites</span>
                        </button>
                        {presentation ? (
                          <button
                            type="button"
                            onClick={() => {
                              setMapMenuOpen(false);
                              present(campaign.id + "/" + presentation);
                            }}
                          >
                            <Presentation className="h-3.5 w-3.5 shrink-0" />
                            <span className="whitespace-nowrap">Apresentar mapa da mesa</span>
                          </button>
                        ) : null}
                        {isPlayerMapView ? (
                          <button
                            type="button"
                            onClick={() => {
                              setMapMenuOpen(false);
                              setPlayerMapAttachOpen(true);
                            }}
                          >
                            <FileText className="h-3.5 w-3.5 shrink-0" />
                            <span className="whitespace-nowrap">
                              {config.imageUrl ? "Alterar mapa anexo" : "Anexar mapa aos jogadores"}
                            </span>
                          </button>
                        ) : null}
                        <hr className="my-1 border-[var(--border)]" />
                        <button
                          type="button"
                          disabled={togglingCartography}
                          onClick={() => {
                            setMapMenuOpen(false);
                            void handleTogglePlayerCartographyMode(!isPlayerCartographyOnly);
                          }}
                        >
                          {isPlayerCartographyOnly ? (
                            <>
                              <Unlock className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                              <span className="whitespace-nowrap">Liberar Mapa da Mesa p/ jogadores</span>
                            </>
                          ) : (
                            <>
                              <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--accent-muted)]" />
                              <span className="whitespace-nowrap">Restringir jogadores ao Caderno</span>
                            </>
                          )}
                        </button>
                      </>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="map-bar-btn"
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
              <div className="absolute top-12 right-0 z-[520] w-[340px] max-w-[calc(100vw-24px)] space-y-3 map-floating-panel p-3.5">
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
                    className="btn-ghost-glass h-8 rounded-lg px-3 text-xs font-semibold disabled:opacity-50"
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
              <div className="absolute top-12 right-0 z-[520] w-[330px] max-w-[calc(100vw-24px)] space-y-3 map-floating-panel p-3.5">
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
                          ? "border-[var(--accent)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                          : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]/40"
                      )}
                    >
                      <Eraser className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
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
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--accent)]/35 bg-[var(--bg-surface-elevated)]/40 px-3 py-1.5 text-xs font-medium text-[var(--accent-muted)] hover:bg-[var(--accent-soft)]/50"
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
          <div className="col-span-2 min-w-0 empty:hidden">
            {isPlayerMapView && campaign.system === "assimilacao" && groupSheet ? (
              <RefugeResourceRadar
                groupSheet={groupSheet}
                hexes={hexes}
                pins={pins}
                expeditions={expeditions}
                highlightedResource={highlightedResource}
                hoursPerHex={hoursPerHex}
                onToggleResource={setHighlightedResource}
                onCycleHoursPerHex={() =>
                  setHoursPerHex((h) => (h === 1 ? 2 : h === 2 ? 4 : 1))
                }
                onOpenExpeditions={() => {
                  setExpeditionInitialDest("");
                  setExpeditionModalOpen(true);
                }}
              />
            ) : null}
          </div>
          {!isPlayerMapView ? (
            <MapExplorerOverlay
              open={explorerOpen}
              onClose={() => setExplorerOpen(false)}
              campaignId={campaign.id}
              activeMapId={activeMapId}
              allPins={allPins}
              selectedPin={selectedPin}
              selectedZone={selectedZone}
              npcs={npcs}
              factions={factions}
              locations={locations}
              isStoryteller={isStoryteller}
              onSwitchMap={(mapId) => {
                clearSelections();
                setActiveMapId(mapId);
              }}
              onSelectPin={(pinId) => {
                clearSelections();
                setSelectedPinId(pinId);
              }}
            />
          ) : null}
        </div>

        {/* Collapsible Left Panel (Legend / List / Wiki Dossier + Filters + Manage Layers) */}
        <section
          id="map-legend-panel"
          hidden={!listOpen}
          className={cn(
            "pointer-events-auto absolute bottom-28 left-3 z-[510] w-[264px] max-w-[calc(100%-24px)] flex-col map-floating-panel",
            isPlayerMapView && campaign.system === "assimilacao" && groupSheet ? "top-28 sm:top-24" : "top-16",
            listOpen && "flex"
          )}
        >
          {listOpen ? (
            <>
              <div className="flex items-center gap-1.5 px-2.5 pt-2.5 pb-1">
                <div className="grid flex-1 grid-cols-2 rounded-[var(--radius-control)] bg-white/[0.04] p-0.5">
                  <button
                    type="button"
                    onClick={() => setLeftTab("legend")}
                    className={cn(
                      "min-h-9 max-sm:min-h-11 rounded-[var(--radius-control)] text-[11px] font-semibold transition",
                      leftTab === "legend"
                        ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] shadow"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    Legenda
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeftTab("list")}
                    className={cn(
                      "min-h-9 max-sm:min-h-11 rounded-[var(--radius-control)] text-[11px] font-semibold transition",
                      leftTab === "list"
                        ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] shadow"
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
                  className="grid h-9 w-9 max-sm:h-11 max-sm:w-11 place-items-center rounded-[var(--radius-control)] text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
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

                  {selectedPin.isSecret || !selectedPin.isVisible || selectedPin.visibilityMode === "hidden" ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-amber-500/45 bg-amber-950/35 px-2.5 py-2">
                      <span className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-amber-200">
                        SÓ MESTRE
                      </span>
                      {isStoryteller ? (
                        <button
                          type="button"
                          onClick={() => {
                            void updateMapPin(campaign.id, selectedPin.id, {
                              isVisible: true,
                              isSecret: false,
                              visibilityMode: "always_visible",
                            }).then(() => {
                              handleMapPing(selectedPin.lat, selectedPin.lng);
                              pushToast({
                                title: `${selectedPin.label} revelado aos jogadores`,
                                variant: "success",
                              });
                            }).catch((err) => reportWriteError("Erro ao revelar pin", err));
                          }}
                          className="btn-accent inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2.5 py-1 text-[10.5px] font-bold"
                        >
                          <Eye className="h-3 w-3" />
                          Revelar p/ Jogadores
                        </button>
                      ) : null}
                    </div>
                  ) : null}

                  <div>
                    <span className="font-mono-num inline-block rounded-[var(--radius-badge)] border border-[var(--border)] bg-black/35 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase text-[var(--text-muted)]">
                      {PIN_CATEGORY_META[selectedPin.category]?.shortLabel ?? selectedPin.category}
                    </span>
                    <h3 className="font-display mt-1 text-sm font-semibold text-[var(--text-primary)]">
                      {linkedLocation?.name ?? selectedPin.label}
                    </h3>
                    {selectedPin.subtitle || linkedLocation?.district ? (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {selectedPin.subtitle || linkedLocation?.district}
                      </p>
                    ) : null}
                  </div>
                  {isStoryteller && !campaign.archived && !isPlayerMapView && (
                    <Link className="btn-ghost-glass inline-flex min-h-11 items-center px-3 text-xs"
                      href={{ pathname: `/c/${campaign.id}/diary`, query: {
                        view: "horizontal", newEvent: "pin", sourceId: selectedPin.id, map: activeMapId,
                        location: selectedPin.locationId ?? "", npc: selectedPin.npcId ?? "",
                      } }}>
                      Criar evento na cronologia
                    </Link>
                  )}
                  <div className="rpg-prose text-xs">
                    <MentionText
                      text={selectedPin.description || linkedLocation?.description || ""}
                      targets={mentionTargets}
                      emptyFallback="Sem descrição registrada."
                    />
                  </div>
                  {linkedNpc ? (
                    <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-black/30 px-2.5 py-1.5 text-[11px]">
                      <span className="text-[var(--text-muted)]">NPC ligado:</span>{" "}
                      <Link
                        href={`/c/${campaign.id}/npcs?selected=${encodeURIComponent(linkedNpc.id)}`}
                        className="font-semibold text-[var(--accent-muted)] hover:underline"
                      >
                        {linkedNpc.name}
                      </Link>
                    </div>
                  ) : null}
                  {linkedFaction ? (
                    <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-black/30 px-2.5 py-1.5 text-[11px]">
                      <span className="text-[var(--text-muted)]">Facção:</span>{" "}
                      <Link
                        href={`/c/${campaign.id}/factions?selected=${encodeURIComponent(linkedFaction.id)}`}
                        className="font-semibold text-[var(--accent-muted)] hover:underline"
                      >
                        {linkedFaction.name}
                      </Link>
                    </div>
                  ) : null}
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
                  <div className="relative mx-2.5 mt-1.5 flex items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-black/40 px-2.5 py-1.5 focus-within:border-[var(--accent)] focus-within:ring-1 focus-within:ring-[var(--accent)]">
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
                        "grid h-11 w-11 place-items-center rounded-[var(--radius-control)] transition sm:h-7 sm:w-7",
                        filtersOpen || selectedCategories.length > 0
                          ? "bg-[var(--accent-soft)] text-[var(--text-primary)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      <Filter className="h-3.5 w-3.5" />
                    </button>

                    {filtersOpen ? (
                      <div className="absolute top-10 right-0 left-0 z-[530] space-y-1.5 map-floating-panel p-2.5">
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
                        {isStoryteller && !isPlayerMapView && unplacedLocations.length > 0 ? (
                          <div className="mt-2 border-t border-[var(--border)] pt-2">
                            <div className="flex items-center justify-between px-1.5 py-1 text-[9px] font-semibold tracking-wider text-amber-300/90 uppercase">
                              <span>Locais da Wiki sem pin</span>
                              <span>{unplacedLocations.length}</span>
                            </div>
                            {unplacedLocations.slice(0, 8).map((loc) => (
                              <button
                                key={loc.id}
                                type="button"
                                onClick={() => {
                                  setPendingLocationId(loc.id);
                                  setPlacingMode("pin");
                                }}
                                className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-[11px] text-[var(--text-secondary)] transition hover:bg-white/5 hover:text-[var(--text-primary)]"
                                title="Clique e depois posicione no mapa"
                              >
                                <span className="truncate">{loc.name}</span>
                                <Plus className="h-3 w-3 shrink-0 text-amber-400" />
                              </button>
                            ))}
                          </div>
                        ) : null}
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
                      <div className="absolute bottom-12 left-0 z-[530] w-64 space-y-1.5 map-floating-panel p-3">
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
                                  className="h-3.5 w-3.5 accent-[var(--map-control-hover)]"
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
                                      ? "bg-[var(--accent-soft)] text-[var(--accent-muted)]"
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
          ) : null}
        </section>

        {/* Bottom-Center Icon Dock (Felt + LegendKeeper style) */}
        {isPlayerMapView && placingMode === "pin" ? (
          <div className="map-tool-options pointer-events-auto absolute bottom-36 left-1/2 z-[500] flex max-w-[calc(100%-24px)] -translate-x-1/2 items-center gap-1 overflow-x-auto map-floating-panel px-2 py-1 md:bottom-16">
            <span className="hidden px-1 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase sm:inline">
              Carimbos
            </span>
            {(["water", "shelter", "danger", "resources", "animals", "note"] as MapPinCategory[]).map(
              (cat) => {
                const meta = PIN_CATEGORY_META[cat];
                const Icon = meta.icon;
                const active = pendingPinCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setPendingPinCategory(cat);
                    }}
                    className={cn(
                      "btn-ghost-glass inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-[var(--radius-control)] px-2 text-[11px] font-medium sm:h-7 sm:min-w-7",
                      active
                        ? "bg-[var(--accent)]! text-[var(--accent-foreground)]!"
                        : "text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                    )}
                    title={`Carimbo rápido: ${meta.label}`}
                    aria-label={`Carimbo rápido: ${meta.label}`}
                    aria-pressed={active}
                  >
                    <span className="inline-flex" style={{ color: active ? undefined : meta.defaultColor }}>
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="hidden sm:inline">{meta.label}</span>
                  </button>
                );
              }
            )}
          </div>
        ) : null}

        {isPlayerMapView &&
        !showHexGrid &&
        !config.imageUrl &&
        filteredPins.length === 0 &&
        sketches.length === 0 &&
        hexes.length === 0 ? (
          <div className="pointer-events-none absolute inset-0 z-[410] flex items-center justify-center p-4">
            <div className="pointer-events-auto max-w-sm space-y-2.5 map-floating-panel p-4 text-center">
              <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Caderno colaborativo em branco
              </p>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Desenhe livremente, marque locais, ative a grade hexagonal ou anexe uma imagem de fundo.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowHexGrid(true)}
                  className="btn-accent min-h-9 px-3 text-xs"
                >
                  Ativar grade hexagonal
                </button>
                {isStoryteller ? (
                  <button
                    type="button"
                    onClick={() => setPlayerMapAttachOpen(true)}
                    className="btn-ghost-glass min-h-9 px-3 text-xs"
                  >
                    Anexar imagem
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {isPlayerMapView ? (
          <PlayerMapToolbar
            toolTab={playerMapToolTab}
            onChangeToolTab={setPlayerMapToolTab}
            placingMode={placingMode}
            onChangePlacingMode={setPlacingMode}
            sketchShape={sketchShape}
            onChangeSketchShape={setSketchShape}
            sketchColor={sketchColor}
            onChangeSketchColor={setSketchColor}
            sketchWeight={sketchWeight}
            onChangeSketchWeight={setSketchWeight}
            sketchStyle={sketchStyle}
            onChangeSketchStyle={setSketchStyle}
            showHexGrid={showHexGrid}
            onToggleHexGrid={() => setShowHexGrid((v) => !v)}
            showSketches={showSketches}
            onToggleSketches={() => setShowSketches((v) => !v)}
            showBlankGrid={showBlankGrid}
            onToggleBlankGrid={() => setShowBlankGrid((v) => !v)}
            canUndoSketch={sketches.some(
              (s) => isStoryteller || (Boolean(user?.uid) && s.createdBy === user?.uid)
            )}
            onUndoLastSketch={() => void handleUndoLastSketch()}
            canExpandPointcrawl={Boolean(selectedPin || selectedHexTarget)}
            onOpenPointcrawl={() => {
              if (selectedPin) {
                setPointcrawlOrigin({
                  label: selectedPin.label,
                  lat: selectedPin.lat,
                  lng: selectedPin.lng,
                });
              } else if (selectedHexTarget) {
                const existingHex = hexes.find((h) => hexKey(h.q, h.r) === selectedHexTarget.key);
                const center = axialToLatLng(selectedHexTarget.q, selectedHexTarget.r);
                const label =
                  existingHex?.name ||
                  (selectedIsRefuge
                    ? basesHere?.[0]?.name || defaultBaseName
                    : `Setor (${selectedHexTarget.q}, ${selectedHexTarget.r})`);
                setPointcrawlOrigin({ label, lat: center.lat, lng: center.lng });
              }
              setPcName("");
              setPcTravelNote("");
              setPcCertainty("confirmed");
              setPointcrawlOpen(true);
            }}
            onResetDrafts={() => {
              setDraftRoutePoints([]);
              setDraftPolygonPoints([]);
            }}
          />
        ) : !pickingHex && (
          <nav
            aria-label="Ferramentas do mapa"
            className="territory-map-tools pointer-events-auto absolute bottom-20 left-1/2 z-[500] flex w-max max-w-[calc(100%-24px)] -translate-x-1/2 flex-wrap items-center justify-center gap-0.5 map-floating-panel p-1 md:bottom-5"
          >
            {[
              { label: "Navegar (V)", shortLabel: "Navegar", Icon: MousePointer2, pressed: placingMode === "none", select: () => setPlacingMode("none") },
              { label: "Régua (M)", shortLabel: "Régua", Icon: Ruler, pressed: placingMode === "ruler" || placingMode === "calibrate", select: () => setPlacingMode(mode => mode === "ruler" ? "none" : "ruler") },
              ...(gridAvailable ? [{ label: "Grade hexagonal", shortLabel: "Grade", Icon: Hexagon, pressed: gridVisible, select: () => setHexView(gridVisible ? null : activeMapId) }] : []),
            ].map(({ label, shortLabel, Icon, pressed, select }) => (
              <button key={label} type="button" title={label} aria-label={label} aria-pressed={pressed}
                onClick={select} className="territory-map-tool">
                <Icon size={16} aria-hidden />
                <span className="hidden lg:inline text-[11px] font-medium">{shortLabel}</span>
              </button>
            ))}
            <span aria-hidden="true" className="map-tool-divider" />
            {[
              { label: "Novo marco (P)", shortLabel: "Marco", Icon: MapPin, pressed: placingMode === "pin", select: () => setPlacingMode(mode => mode === "pin" ? "none" : "pin") },
              ...(canEditCurrentMap ? [
                { label: "Território (R)", shortLabel: "Território", Icon: Layers, pressed: placingMode === "polygon" || placingMode === "zone", select: () => {
                  setDraftPolygonPoints([]);
                  setPlacingMode(mode => mode === "polygon" ? "none" : "polygon");
                } },
                { label: "Rota (L)", shortLabel: "Rota", Icon: Spline, pressed: placingMode === "route", select: () => {
                  setDraftRoutePoints([]);
                  setPlacingMode(mode => mode === "route" ? "none" : "route");
                } },
              ] : []),
            ].map(({ label, shortLabel, Icon, pressed, select }) => (
              <button key={label} type="button" title={label} aria-label={label} aria-pressed={pressed}
                onClick={select} className="territory-map-tool">
                <Icon size={16} aria-hidden />
                <span className="hidden lg:inline text-[11px] font-medium">{shortLabel}</span>
              </button>
            ))}
            {isStoryteller && (
              <div className="relative" onBlur={e => {
                if (!e.currentTarget.contains(e.relatedTarget)) setCreateMenuOpen(false);
              }} onKeyDown={e => {
                if (e.key === "Escape" && createMenuOpen) {
                  e.stopPropagation();
                  setCreateMenuOpen(false);
                  e.currentTarget.querySelector("button")?.focus();
                }
              }}>
                <button type="button" className="territory-map-tool" aria-expanded={createMenuOpen}
                  title="Mais ferramentas" aria-label="Mais ferramentas"
                  onClick={() => setCreateMenuOpen(open => !open)}>
                  <Plus size={16} aria-hidden />
                  <span className="hidden lg:inline text-[11px] font-medium">Mais</span>
                </button>
                {createMenuOpen && (
                  <div className="absolute right-0 bottom-full mb-2 grid w-52 gap-1 map-floating-panel p-1.5">
                    {[
                      { label: "Rótulo (T)", Icon: Type, pressed: placingMode === "label", select: () => setPlacingMode(mode => mode === "label" ? "none" : "label") },
                      { label: "Névoa de guerra (F)", Icon: CloudFog, pressed: fogPanelOpen || placingMode === "fog-reveal" || placingMode === "fog-hide", select: () => setFogPanelOpen(open => !open) },
                    ].map(({ label, Icon, pressed, select }) => (
                      <button key={label} type="button" aria-pressed={pressed}
                        className="territory-map-tool territory-map-tool-label"
                        onClick={e => {
                          const trigger = e.currentTarget.parentElement?.previousElementSibling;
                          if (trigger instanceof HTMLElement) trigger.focus();
                          setCreateMenuOpen(false);
                          select();
                        }}>
                        <Icon size={16} aria-hidden />
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </nav>
        )}

        {/* Bottom-Left Custom Zoom Pill */}
        <div className="map-zoom pointer-events-auto absolute bottom-36 left-2 z-[500] flex items-center map-floating-panel p-1 sm:bottom-20 sm:left-3 md:bottom-5">
          <div className="hidden items-center gap-2 px-2.5 text-[10px] font-medium text-[var(--text-muted)] sm:flex">
            <span className="font-mono-num">
              {Math.round(currentViewport?.zoom ?? config.zoom)}z
            </span>
            <span className="h-3 w-px bg-[var(--border)]" />
            <span>
              {isPlayerMapView
                ? "Caderno"
                : config.mode === "image"
                  ? config.pixelsPerMeter
                    ? `${config.pixelsPerMeter} px/m`
                    : "Planta"
                  : (() => {
                      const lat = currentViewport?.lat ?? config.centerLat;
                      const z = currentViewport?.zoom ?? config.zoom;
                      const rawMeters =
                        ((156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, z)) * 80;
                      const steps = [
                        10, 25, 50, 100, 250, 500, 1000, 2000, 5000, 10000, 25000, 50000, 100000,
                      ];
                      const snapped =
                        steps.find((s) => s >= rawMeters) ?? steps[steps.length - 1];
                      return snapped >= 1000 ? `${snapped / 1000}km` : `${snapped}m`;
                    })()}
            </span>
          </div>
          <div className="flex items-center sm:border-l sm:border-[var(--border)] sm:pl-1">
            <button
              type="button"
              onClick={() => setZoomCommand({ delta: -1, seq: Date.now() })}
              aria-label="Diminuir zoom"
              className="grid h-11 w-11 place-items-center rounded-lg text-[var(--text-secondary)] hover:bg-white/5 hover:text-white sm:h-8 sm:w-8"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomCommand({ delta: 1, seq: Date.now() })}
              aria-label="Aumentar zoom"
              className="grid h-11 w-11 place-items-center rounded-lg text-[var(--text-secondary)] hover:bg-white/5 hover:text-white sm:h-8 sm:w-8"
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
              className="grid h-11 w-11 place-items-center rounded-lg text-[var(--text-secondary)] hover:bg-white/5 hover:text-white sm:h-8 sm:w-8"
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
                void handleCreatePinAt(lat, lng, null, pendingPinCategory);
              }}
            >
              <MapPin className="h-4 w-4" />
              <span>Pin</span>
            </button>
            {canEditCurrentMap ? (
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
        {pickingHex && (
          <div className="chronicle-hex-picker map-floating-panel">
            <span role="status">Toque ou clique no mapa para mover a origem.</span>
            <button type="button" className="btn-accent min-h-11 px-3" onClick={() => setPlacingMode("none")}>
              Revisar grade
            </button>
            <button type="button" className="btn-ghost-glass min-h-11 px-3" onClick={() => {
              setPlacingMode("none");
              setHexSettings(null);
              setHexDraft(null);
            }}>Cancelar</button>
          </div>
        )}
        {placingMode !== "none" && placingMode !== "hex-origin" ? (
          <div className="pointer-events-auto absolute top-28 left-1/2 z-[500] flex max-w-[calc(100vw-24px)] -translate-x-1/2 flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/50 bg-amber-950/96 px-4 py-2 text-xs text-amber-100 shadow-2xl">
            {placingMode === "ruler" ? (
              <>
                <span>
                  Régua ({rulerShape === "radius" ? "Raio" : "Linha"}): arraste ou clique em dois pontos
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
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
                      void handleCreateRoute(pts);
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
                      void handleFinishPolygonZone(pts);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-40"
                  >
                    <Check className="h-3 w-3" />
                    Fechar Terreno
                  </button>
                  {!redrawingZoneId ? (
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
                      setRedrawingZoneId(null);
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
                        if (mode === "pin") void handleCreatePinAt(undefined, undefined, locId);
                        else void handleCreateCircleZoneAt();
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
          <aside className="pointer-events-auto absolute top-16 right-3 z-[510] max-h-[calc(100%-9.5rem)] w-[304px] max-w-[calc(100vw-24px)] space-y-3 overflow-y-auto map-floating-panel p-3.5">
            {selectedPin ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--map-emphasis)] shadow-[0_0_8px_var(--map-control-hover)]" />
                    {PIN_CATEGORY_META[selectedPin.category].shortLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        (isStoryteller || selectedPin.createdBy === user?.uid) &&
                        pinDescDraft !== selectedPin.description
                      ) {
                        void updateMapPin(campaign.id, selectedPin.id, {
                          description: pinDescDraft,
                        });
                      }
                      clearSelections();
                    }}
                    aria-label="Fechar inspetor"
                    className="grid h-6 w-6 place-items-center rounded-md text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="space-y-1">
                  <input
                    key={`pin-title-${selectedPin.id}`}
                    ref={(el) => {
                      if (el && justCreatedItemId === selectedPin.id) {
                        requestAnimationFrame(() => {
                          if (document.activeElement !== el) {
                            el.focus();
                            el.select();
                          }
                        });
                      }
                    }}
                    defaultValue={selectedPin.label}
                    disabled={!isStoryteller && selectedPin.createdBy !== user?.uid}
                    onFocus={() => {
                      if (justCreatedItemId === selectedPin.id) setJustCreatedItemId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                    }}
                    onBlur={(e) => {
                      const next = e.target.value.trim();
                      if (next && next !== selectedPin.label) {
                        void updateMapPin(campaign.id, selectedPin.id, { label: next });
                      }
                    }}
                    className="font-display w-full bg-transparent text-base font-medium text-[var(--text-primary)] focus:outline-none"
                  />
                  {(isStoryteller || selectedPin.createdBy === user?.uid) ? (
                    <input
                      key={`pin-subtitle-${selectedPin.id}`}
                      defaultValue={selectedPin.subtitle}
                      placeholder="Subtítulo ou distrito..."
                      onKeyDown={(e) => {
                        if (e.key === "Enter") e.currentTarget.blur();
                      }}
                      onBlur={(e) => {
                        const next = e.target.value.trim();
                        if (next !== selectedPin.subtitle) {
                          void updateMapPin(campaign.id, selectedPin.id, { subtitle: next });
                        }
                      }}
                      className="w-full bg-transparent text-[11px] text-[var(--text-muted)] placeholder:text-[var(--text-muted)]/60 focus:text-[var(--text-secondary)] focus:outline-none"
                    />
                  ) : selectedPin.subtitle ? (
                    <p className="text-[11px] text-[var(--text-muted)]">{selectedPin.subtitle}</p>
                  ) : null}
                </div>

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
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 text-[11px]">
                      <span className="text-[var(--text-muted)]">Categoria</span>
                      <select
                        value={selectedPin.category}
                        onChange={(e) => {
                          const next = e.target.value as MapPinCategory;
                          void updateMapPin(campaign.id, selectedPin.id, {
                            category: next,
                            color: PIN_CATEGORY_META[next]?.defaultColor ?? selectedPin.color,
                          });
                        }}
                        className="input-dark max-w-[175px] rounded-md px-2 py-1 text-[11px]"
                      >
                        {[
                          ...PRIMARY_PIN_CATEGORIES,
                          ...(PRIMARY_PIN_CATEGORIES.includes(selectedPin.category)
                            ? []
                            : [selectedPin.category]),
                        ].map((k) => (
                          <option key={k} value={k}>
                            {PIN_CATEGORY_META[k].emoji} {PIN_CATEGORY_META[k].label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {isStoryteller ? (
                      <details className="rounded-lg border border-[var(--border)] bg-black/20 p-2 text-[11px]">
                        <summary className="font-medium text-[var(--text-secondary)]">
                          Trilha sonora do marco
                        </summary>
                        <div className="mt-2 space-y-1.5">
                          <input
                            type="text"
                            key={`pin-audio-label-${selectedPin.id}`}
                            defaultValue={selectedPin.ambientAudioLabel ?? ""}
                            maxLength={80}
                            placeholder="Nome da trilha (ex.: Chuva no Cais)"
                            onBlur={(e) => {
                              const next = e.target.value.trim() || null;
                              if (next !== (selectedPin.ambientAudioLabel ?? null)) {
                                void updateMapPin(campaign.id, selectedPin.id, {
                                  ambientAudioLabel: next,
                                });
                              }
                            }}
                            className="input-dark w-full rounded-md px-2 py-1 text-[11px]"
                          />
                          <input
                            type="text"
                            key={`pin-audio-url-${selectedPin.id}`}
                            defaultValue={selectedPin.ambientAudioUrl ?? ""}
                            maxLength={1500}
                            placeholder="https://... ou /audio/..."
                            onBlur={(e) => {
                              const next = e.target.value.trim() || null;
                              if (next !== (selectedPin.ambientAudioUrl ?? null)) {
                                void updateMapPin(campaign.id, selectedPin.id, {
                                  ambientAudioUrl: next,
                                });
                              }
                            }}
                            className="input-dark w-full rounded-md px-2 py-1 text-[11px]"
                          />
                        </div>
                      </details>
                    ) : null}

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
                                  "ring-2 ring-[var(--map-emphasis)] ring-offset-1 ring-offset-[#141617]"
                              )}
                              aria-label={`Cor ${swatch}`}
                            />
                          )
                        )}
                        <input
                          type="color"
                          value={selectedPin.color}
                          onChange={(e) =>
                            void updateMapPin(campaign.id, selectedPin.id, { color: e.target.value })
                          }
                          aria-label="Cor personalizada"
                          className="h-6 w-7 cursor-pointer rounded-md border border-white/15 bg-transparent"
                        />
                      </div>
                    </div>

                    {isStoryteller ? (
                      <div className="space-y-1">
                        <span className="block text-[9px] font-semibold text-[var(--text-muted)] uppercase">
                          Visibilidade na Névoa
                        </span>
                        <div className="grid grid-cols-3 gap-1">
                          {(
                            [
                              { id: "hidden", label: "Oculto" },
                              { id: "fog_dependent", label: "Névoa" },
                              { id: "always_visible", label: "Visível" },
                            ] as { id: MapPinVisibilityMode; label: string }[]
                          ).map((opt) => {
                            const currentMode: MapPinVisibilityMode =
                              selectedPin.visibilityMode ??
                              (selectedPin.isSecret || !selectedPin.isVisible
                                ? "hidden"
                                : "fog_dependent");
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  void updateMapPin(campaign.id, selectedPin.id, {
                                    visibilityMode: opt.id,
                                    isSecret: opt.id === "hidden",
                                    isVisible: opt.id !== "hidden",
                                  })
                                }
                                className={cn(
                                  "rounded-md border py-1 text-[10px] font-semibold transition",
                                  currentMode === opt.id
                                    ? "border-[var(--map-emphasis)] bg-[var(--map-control)] text-[var(--map-control-ink)]"
                                    : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-white/5"
                                )}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}

                    <div className="space-y-1">
                      <span className="block text-[9px] font-semibold text-[var(--text-muted)] uppercase">
                        Certeza da Informação
                      </span>
                      <div className="grid grid-cols-2 gap-1">
                        {(
                          [
                            { id: "confirmed", label: "Confirmado" },
                            { id: "rumor", label: "Rumor ?" },
                          ] as const
                        ).map((opt) => {
                          const currentCertainty = selectedPin.certainty ?? "confirmed";
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                void updateMapPin(campaign.id, selectedPin.id, {
                                  certainty: opt.id,
                                })
                              }
                              className={cn(
                                "rounded-md border py-1 text-[10px] font-semibold transition",
                                currentCertainty === opt.id
                                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                                  : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-white/5"
                              )}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="block text-[9px] font-semibold text-[var(--text-muted)] uppercase">
                        Estado do Recurso
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        {(
                          [
                            { id: "intact", label: "Intacto" },
                            { id: "partial", label: "Parcial" },
                            { id: "depleted", label: "Esgotado" },
                          ] as const
                        ).map((opt) => {
                          const currentStatus = selectedPin.resourceStatus ?? "intact";
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                void updateMapPin(campaign.id, selectedPin.id, {
                                  resourceStatus: opt.id,
                                })
                              }
                              className={cn(
                                "rounded-md border py-1 text-[10px] font-semibold transition",
                                currentStatus === opt.id
                                  ? opt.id === "depleted"
                                    ? "border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[var(--accent-muted)]"
                                    : opt.id === "partial"
                                      ? "border-amber-500/60 bg-amber-950/70 text-amber-200"
                                      : "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                                  : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-white/5"
                              )}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {isPlayerMapView ? (
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPointcrawlOrigin({
                              label: selectedPin.label,
                              lat: selectedPin.lat,
                              lng: selectedPin.lng,
                            });
                            setPcName("");
                            setPcTravelNote("");
                            setPcCertainty("confirmed");
                            setPointcrawlOpen(true);
                          }}
                          className="btn-accent flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-semibold"
                        >
                          <Compass className="h-3.5 w-3.5" />
                          + Expandir daqui
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExploreRoll("map", selectedPin.label)}
                          className="btn-ghost-glass flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-semibold"
                        >
                          <Dices className="h-3.5 w-3.5 text-amber-300" />
                          Rolar Exploração
                        </button>
                      </div>
                    ) : null}

                    <div className="space-y-1">
                      <span className="block text-[9px] font-semibold text-[var(--text-muted)] uppercase">
                        Descrição (@menções e Markdown)
                      </span>
                      <MentionTextarea
                        key={`pin-desc-${selectedPin.id}`}
                        rows={3}
                        value={pinDescDraft}
                        onChange={setPinDescDraft}
                        onBlur={() => {
                          if (pinDescDraft !== selectedPin.description) {
                            void updateMapPin(campaign.id, selectedPin.id, {
                              description: pinDescDraft,
                            });
                          }
                        }}
                        placeholder="Nota rápida sobre este local..."
                        targets={mentionTargets}
                        className="rounded-lg bg-black/35 p-2 text-[11px] text-[var(--text-secondary)]"
                      />
                    </div>

                    <details className="rounded-lg border border-[var(--border)] bg-black/25 px-2.5 py-2">
                      <summary className="cursor-pointer text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase select-none hover:text-[var(--text-primary)]">
                        Vínculos, camada e zoom
                      </summary>
                      <div className="mt-2.5 space-y-2 border-t border-[var(--border)] pt-2">
                        {locations.length > 0 ? (
                          <div className="space-y-1">
                            <span className="block text-[10px] text-[var(--text-muted)]">
                              Local da Wiki
                            </span>
                            <select
                              value={selectedPin.locationId ?? ""}
                              onChange={(e) => {
                                const id = e.target.value;
                                const loc = id ? locationMap.get(id) : undefined;
                                const patch: Partial<CampaignMapPin> = { locationId: id || null };
                                if (loc && selectedPin.label === "Novo Marcador") {
                                  patch.label = loc.name;
                                  patch.subtitle = loc.district;
                                  patch.description = loc.description;
                                  if (loc.factionId) patch.factionId = loc.factionId;
                                  if (loc.controllerNpcId) patch.npcId = loc.controllerNpcId;
                                  setPinDescDraft(loc.description);
                                }
                                void updateMapPin(campaign.id, selectedPin.id, patch);
                              }}
                              className="input-dark w-full rounded-md px-2 py-1 text-[11px]"
                            >
                              <option value="">Pin livre (sem vínculo)</option>
                              {locations.map((l) => (
                                <option key={l.id} value={l.id}>
                                  {l.name}
                                  {l.district ? ` — ${l.district}` : ""}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : null}

                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <span className="block text-[10px] text-[var(--text-muted)]">Facção</span>
                            <select
                              value={selectedPin.factionId ?? ""}
                              onChange={(e) =>
                                void updateMapPin(campaign.id, selectedPin.id, {
                                  factionId: e.target.value || null,
                                })
                              }
                              className="input-dark w-full rounded-md px-2 py-1 text-[11px]"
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
                            <span className="block text-[10px] text-[var(--text-muted)]">NPC</span>
                            <select
                              value={selectedPin.npcId ?? ""}
                              onChange={(e) =>
                                void updateMapPin(campaign.id, selectedPin.id, {
                                  npcId: e.target.value || null,
                                })
                              }
                              className="input-dark w-full rounded-md px-2 py-1 text-[11px]"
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
                          <span className="block text-[10px] text-[var(--text-muted)]">
                            Camada Temática
                          </span>
                          <select
                            value={normalizeMapLayer(selectedPin.layer, "general")}
                            onChange={(e) =>
                              void updateMapPin(campaign.id, selectedPin.id, {
                                layer: e.target.value as MapLayerId,
                              })
                            }
                            className="input-dark w-full rounded-md px-2 py-1 text-[11px]"
                          >
                            {MAP_LAYERS.map((layer) => (
                              <option key={layer.id} value={layer.id}>
                                {layer.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <span className="block text-[10px] text-[var(--text-muted)]">
                            Data In-Game
                          </span>
                          <input
                            key={`pin-date-${selectedPin.id}`}
                            type="text"
                            defaultValue={selectedPin.inGameDate ?? ""}
                            placeholder="Ex.: Dia 14 — Outono, 23h"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") e.currentTarget.blur();
                            }}
                            onBlur={(e) => {
                              if (e.target.value !== (selectedPin.inGameDate ?? "")) {
                                void updateMapPin(campaign.id, selectedPin.id, {
                                  inGameDate: e.target.value,
                                });
                              }
                            }}
                            className="input-dark w-full rounded-md px-2 py-1 text-[11px]"
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="text-[var(--text-muted)]">Zoom mínimo / máximo</span>
                            <span className="font-mono-num text-[var(--map-emphasis)]">
                              {selectedPin.minZoom ?? 0} — {selectedPin.maxZoom ?? 20}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              key={`pin-minz-${selectedPin.id}`}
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
                              key={`pin-maxz-${selectedPin.id}`}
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
                      </div>
                    </details>
                  </>
                ) : (
                  <p className="text-xs text-[var(--text-secondary)]">
                    {selectedPin.description || "Sem notas."}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
                  <div className="flex flex-wrap items-center gap-1">
                    {isStoryteller || selectedPin.createdBy === user?.uid ? (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Remover "${selectedPin.label}"?`)) return;
                          await deleteMapPin(campaign.id, selectedPin.id);
                          clearSelections();
                        }}
                        aria-label="Excluir pin"
                        className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--accent-muted)] sm:h-8 sm:w-8"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                    {isStoryteller && !isPlayerMapView ? (
                      <button
                        type="button"
                        onClick={() => void handleSendPinToPlayerMap(selectedPin)}
                        className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-200 transition hover:bg-amber-500/20"
                        title="Copiar marcador para o Mapa dos Jogadores"
                      >
                        Enviar p/ Jogadores
                      </button>
                    ) : null}
                    {isStoryteller ? (
                      <button
                        type="button"
                        onClick={() =>
                          void handleProjectToSpotlight(
                            linkedLocation?.name ?? selectedPin.label,
                            selectedPin.subtitle || linkedLocation?.district,
                            selectedPin.description || linkedLocation?.description
                          )
                        }
                        className="rounded-lg border border-[var(--border)] bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-[var(--text-secondary)] transition hover:bg-white/10 hover:text-[var(--text-primary)]"
                        title="Projetar local no Spotlight da mesa"
                      >
                        Spotlight
                      </button>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        (isStoryteller || selectedPin.createdBy === user?.uid) &&
                        pinDescDraft !== selectedPin.description
                      ) {
                        void updateMapPin(campaign.id, selectedPin.id, {
                          description: pinDescDraft,
                        });
                      }
                      clearSelections();
                    }}
                    className="rounded-[var(--radius-control)] bg-[var(--map-control)] px-3 py-1.5 text-[10px] font-semibold text-[var(--map-control-ink)] hover:bg-[var(--map-control-hover)]"
                  >
                    Concluído
                  </button>
                </div>
              </>
            ) : selectedZone ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--map-emphasis)]" />
                    Região / Território
                  </span>
                  <button
                    type="button"
                    onClick={clearSelections}
                    aria-label="Fechar inspetor"
                    title="Fechar"
                    className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] text-[var(--text-muted)] hover:text-white sm:h-8 sm:w-8"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <input
                  key={`zone-title-${selectedZone.id}`}
                  ref={(el) => {
                    if (el && justCreatedItemId === selectedZone.id) {
                      requestAnimationFrame(() => {
                        if (document.activeElement !== el) {
                          el.focus();
                          el.select();
                        }
                      });
                    }
                  }}
                  defaultValue={selectedZone.name}
                  disabled={!canEditCurrentMap}
                  onFocus={() => {
                    if (justCreatedItemId === selectedZone.id) setJustCreatedItemId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                  }}
                  onBlur={(e) => {
                    const next = e.target.value.trim();
                    if (next && next !== selectedZone.name) {
                      void updateMapZone(campaign.id, selectedZone.id, { name: next });
                    }
                  }}
                  className="font-display w-full bg-transparent text-base font-medium text-[var(--text-primary)] focus:outline-none"
                />

                {canEditCurrentMap ? (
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
                                "ring-2 ring-[var(--map-emphasis)] ring-offset-1 ring-offset-[#141617]"
                            )}
                          />
                        )
                      )}
                      <input
                        type="color"
                        value={selectedZone.color}
                        onChange={(e) =>
                          void updateMapZone(campaign.id, selectedZone.id, {
                            color: e.target.value,
                          })
                        }
                        aria-label="Cor personalizada"
                        className="h-6 w-7 cursor-pointer rounded-md border border-white/15 bg-transparent"
                      />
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
                      <div className="space-y-1.5">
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
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setRedrawingZoneId(selectedZone.id);
                              setDraftPolygonPoints([]);
                              setPlacingMode("polygon");
                            }}
                            className="rounded-lg border border-amber-500/35 bg-amber-950/40 px-2 py-1 text-[10px] font-medium text-amber-200 hover:bg-amber-900/50"
                          >
                            Redesenhar cantos
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void updateMapZone(campaign.id, selectedZone.id, {
                                shape: "circle",
                                points: [],
                              })
                            }
                            className="rounded-lg border border-[var(--border)] px-2 py-1 text-[10px] text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
                          >
                            Virar círculo
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-[var(--text-muted)]">
                            Raio ({config.mode === "geo" ? "m" : "unid."})
                          </span>
                          <input
                            key={`zone-radius-${selectedZone.id}`}
                            type="number"
                            min={10}
                            max={5000000}
                            defaultValue={selectedZone.radius}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") e.currentTarget.blur();
                            }}
                            onBlur={(e) => {
                              const next = Number(e.target.value) || 500;
                              if (next !== selectedZone.radius) {
                                void updateMapZone(campaign.id, selectedZone.id, { radius: next });
                              }
                            }}
                            className="input-dark font-mono-num w-24 rounded-md px-2 py-1 text-right text-[11px]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setRedrawingZoneId(selectedZone.id);
                            setDraftPolygonPoints([]);
                            setPlacingMode("polygon");
                          }}
                          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-950/40 px-2.5 py-1.5 text-[11px] font-medium text-amber-200 hover:bg-amber-900/50"
                        >
                          <Pencil className="h-3 w-3" />
                          Desenhar polígono
                        </button>
                      </div>
                    )}

                    {isStoryteller ? (
                      <details className="rounded-lg border border-[var(--border)] bg-black/20 p-2 text-[11px]">
                        <summary className="font-medium text-[var(--text-secondary)]">
                          Trilha sonora do território
                        </summary>
                        <div className="mt-2 space-y-1.5">
                          <input
                            type="text"
                            key={`zone-audio-label-${selectedZone.id}`}
                            defaultValue={selectedZone.ambientAudioLabel ?? ""}
                            maxLength={80}
                            placeholder="Nome da trilha"
                            onBlur={(e) => {
                              const next = e.target.value.trim() || null;
                              if (next !== (selectedZone.ambientAudioLabel ?? null)) {
                                void updateMapZone(campaign.id, selectedZone.id, {
                                  ambientAudioLabel: next,
                                });
                              }
                            }}
                            className="input-dark w-full rounded-md px-2 py-1 text-[11px]"
                          />
                          <input
                            type="text"
                            key={`zone-audio-url-${selectedZone.id}`}
                            defaultValue={selectedZone.ambientAudioUrl ?? ""}
                            maxLength={1500}
                            placeholder="https://... ou /audio/..."
                            onBlur={(e) => {
                              const next = e.target.value.trim() || null;
                              if (next !== (selectedZone.ambientAudioUrl ?? null)) {
                                void updateMapZone(campaign.id, selectedZone.id, {
                                  ambientAudioUrl: next,
                                });
                              }
                            }}
                            className="input-dark w-full rounded-md px-2 py-1 text-[11px]"
                          />
                        </div>
                      </details>
                    ) : null}

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <span className="block text-[10px] text-[var(--text-muted)]">Facção</span>
                        <select
                          value={selectedZone.factionId ?? ""}
                          onChange={(e) =>
                            void updateMapZone(campaign.id, selectedZone.id, {
                              factionId: e.target.value || null,
                            })
                          }
                          className="input-dark w-full rounded-md px-2 py-1 text-[11px]"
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
                        <span className="block text-[10px] text-[var(--text-muted)]">Camada</span>
                        <select
                          value={normalizeMapLayer(selectedZone.layer, "general")}
                          onChange={(e) =>
                            void updateMapZone(campaign.id, selectedZone.id, {
                              layer: e.target.value as MapLayerId,
                            })
                          }
                          className="input-dark w-full rounded-md px-2 py-1 text-[11px]"
                        >
                          {MAP_LAYERS.map((layer) => (
                            <option key={layer.id} value={layer.id}>
                              {layer.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <textarea
                      key={`zone-notes-${selectedZone.id}`}
                      rows={2}
                      defaultValue={selectedZone.notes}
                      placeholder="Notas sobre este território..."
                      onBlur={(e) => {
                        if (e.target.value !== selectedZone.notes) {
                          void updateMapZone(campaign.id, selectedZone.id, {
                            notes: e.target.value,
                          });
                        }
                      }}
                      className="w-full resize-none rounded-lg border border-[var(--border)] bg-black/35 p-2 text-[11px] text-[var(--text-secondary)] focus:outline-none"
                    />

                    <label className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                      <span>Visível para os jogadores</span>
                      <input
                        type="checkbox"
                        checked={selectedZone.isVisible}
                        onChange={(e) =>
                          void updateMapZone(campaign.id, selectedZone.id, {
                            isVisible: e.target.checked,
                          })
                        }
                        className="h-3.5 w-3.5 accent-[var(--map-control-hover)]"
                      />
                    </label>
                  </>
                ) : selectedZone.notes ? (
                  <p className="text-xs text-[var(--text-secondary)]">{selectedZone.notes}</p>
                ) : null}

                    {canEditCurrentMap ? (
                      <div className="space-y-1">
                        <span className="block text-[9px] font-semibold text-[var(--text-muted)] uppercase">
                          Certeza
                        </span>
                        <div className="grid grid-cols-2 gap-1">
                          {(
                            [
                              { id: "confirmed", label: "Confirmado" },
                              { id: "rumor", label: "Rumor ?" },
                            ] as const
                          ).map((opt) => {
                            const currentCertainty = selectedZone.certainty ?? "confirmed";
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  void updateMapZone(campaign.id, selectedZone.id, {
                                    certainty: opt.id,
                                  })
                                }
                                className={cn(
                                  "rounded-md border py-1 text-[10px] font-semibold transition",
                                  currentCertainty === opt.id
                                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                                    : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-white/5"
                                )}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
                  <div className="flex flex-wrap items-center gap-1">
                    {canDeleteOnCurrentMap(selectedZone.createdBy) ? (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Remover "${selectedZone.name}"?`)) return;
                          await deleteMapZone(campaign.id, selectedZone.id);
                          clearSelections();
                        }}
                        aria-label="Excluir zona"
                        className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--accent-muted)] sm:h-8 sm:w-8"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                    {isStoryteller && !isPlayerMapView ? (
                      <button
                        type="button"
                        onClick={() => void handleSendZoneToPlayerMap(selectedZone)}
                        className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-200 transition hover:bg-amber-500/20"
                        title="Copiar território para o Mapa dos Jogadores"
                      >
                        Enviar p/ Jogadores
                      </button>
                    ) : null}
                    {isStoryteller ? (
                      <button
                        type="button"
                        onClick={() =>
                          void handleProjectToSpotlight(
                            selectedZone.name,
                            "Território",
                            selectedZone.notes
                          )
                        }
                        className="rounded-lg border border-[var(--border)] bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-[var(--text-secondary)] transition hover:bg-white/10 hover:text-[var(--text-primary)]"
                        title="Projetar território no Spotlight da mesa"
                      >
                        Spotlight
                      </button>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={clearSelections}
                    className="rounded-[var(--radius-control)] bg-[var(--map-control)] px-3 py-1.5 text-[10px] font-semibold text-[var(--map-control-ink)] hover:bg-[var(--map-control-hover)]"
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
                    aria-label="Fechar inspetor"
                    title="Fechar"
                    className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] text-[var(--text-muted)] hover:text-white sm:h-8 sm:w-8"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <input
                  key={`route-title-${selectedRoute.id}`}
                  ref={(el) => {
                    if (el && justCreatedItemId === selectedRoute.id) {
                      requestAnimationFrame(() => {
                        if (document.activeElement !== el) {
                          el.focus();
                          el.select();
                        }
                      });
                    }
                  }}
                  defaultValue={selectedRoute.name}
                  disabled={!canEditCurrentMap}
                  onFocus={() => {
                    if (justCreatedItemId === selectedRoute.id) setJustCreatedItemId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                  }}
                  onBlur={(e) => {
                    const next = e.target.value.trim();
                    if (next && next !== selectedRoute.name) {
                      void updateMapRoute(campaign.id, selectedRoute.id, { name: next });
                    }
                  }}
                  className="font-display w-full bg-transparent text-base font-medium text-[var(--text-primary)] focus:outline-none"
                />

                <div className="space-y-2 rounded-lg border border-[var(--border)] bg-black/30 px-2.5 py-2 text-[11px]">
                  <span className="block text-[9px] text-[var(--text-muted)] uppercase">
                    Extensão &amp; Tempo de Viagem
                  </span>
                  <strong className="font-mono-num block text-amber-300">
                    {(() => {
                      const meters = computeRouteLengthMeters(
                        selectedRoute.points,
                        config.mode === "image" && Boolean(config.imageUrl),
                        config.pixelsPerMeter
                      );
                      const travel = summarizeRouteTravel(
                        meters,
                        selectedRoute.travelMode,
                        selectedRoute.terrainFactor
                      );
                      return `${travel.distanceLabel} · ~${travel.durationLabel} (${travel.modeLabel})`;
                    })()}
                  </strong>
                  {canEditCurrentMap ? (
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <select
                        aria-label="Meio de transporte"
                        value={selectedRoute.travelMode ?? "walk"}
                        onChange={(e) =>
                          void updateMapRoute(campaign.id, selectedRoute.id, {
                            travelMode: e.target.value as MapTravelMode,
                          })
                        }
                        className="input-dark rounded-md px-2 py-1 text-[11px]"
                      >
                        {(Object.keys(MAP_TRAVEL_MODES) as MapTravelMode[]).map((mode) => (
                          <option key={mode} value={mode}>
                            {MAP_TRAVEL_MODES[mode].label}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Terreno da rota"
                        value={String(selectedRoute.terrainFactor ?? 1)}
                        onChange={(e) =>
                          void updateMapRoute(campaign.id, selectedRoute.id, {
                            terrainFactor: Number(e.target.value) || 1,
                          })
                        }
                        className="input-dark rounded-md px-2 py-1 text-[11px]"
                      >
                        {MAP_TERRAIN_PRESETS.map((preset) => (
                          <option key={preset.factor} value={String(preset.factor)}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}
                </div>

                {canEditCurrentMap ? (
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
                                "ring-2 ring-[var(--map-emphasis)] ring-offset-1 ring-offset-[#141617]"
                            )}
                          />
                        )
                      )}
                      <input
                        type="color"
                        value={selectedRoute.color}
                        onChange={(e) =>
                          void updateMapRoute(campaign.id, selectedRoute.id, {
                            color: e.target.value,
                          })
                        }
                        aria-label="Cor personalizada"
                        className="h-6 w-7 cursor-pointer rounded-md border border-white/15 bg-transparent"
                      />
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

                    <div className="space-y-1 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[var(--text-muted)]">Espessura</span>
                        <span className="font-mono-num text-[var(--text-secondary)]">
                          {selectedRoute.weight}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={selectedRoute.weight}
                        onChange={(e) =>
                          void updateMapRoute(campaign.id, selectedRoute.id, {
                            weight: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[var(--map-control-hover)]"
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[var(--text-muted)]">Camada</span>
                      <select
                        value={normalizeMapLayer(selectedRoute.layer, "general")}
                        onChange={(e) =>
                          void updateMapRoute(campaign.id, selectedRoute.id, {
                            layer: e.target.value as MapLayerId,
                          })
                        }
                        className="input-dark max-w-[175px] rounded-md px-2 py-1 text-[11px]"
                      >
                        {MAP_LAYERS.map((layer) => (
                          <option key={layer.id} value={layer.id}>
                            {layer.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                        <span>Setas direcionais (→ investigação)</span>
                        <input
                          type="checkbox"
                          checked={Boolean(selectedRoute.directional)}
                          onChange={(e) =>
                            void updateMapRoute(campaign.id, selectedRoute.id, {
                              directional: e.target.checked,
                            })
                          }
                          className="h-3.5 w-3.5 accent-[var(--map-control-hover)]"
                        />
                      </label>
                      <label className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                        <span>Visível para os jogadores</span>
                        <input
                          type="checkbox"
                          checked={selectedRoute.isVisible}
                          onChange={(e) =>
                            void updateMapRoute(campaign.id, selectedRoute.id, {
                              isVisible: e.target.checked,
                            })
                          }
                          className="h-3.5 w-3.5 accent-[var(--map-control-hover)]"
                        />
                      </label>
                    </div>

                    <textarea
                      key={`route-notes-${selectedRoute.id}`}
                      rows={2}
                      defaultValue={selectedRoute.notes}
                      placeholder="Notas sobre esta rota..."
                      onBlur={(e) => {
                        if (e.target.value !== selectedRoute.notes) {
                          void updateMapRoute(campaign.id, selectedRoute.id, {
                            notes: e.target.value,
                          });
                        }
                      }}
                      className="w-full resize-none rounded-lg border border-[var(--border)] bg-black/35 p-2 text-[11px] text-[var(--text-secondary)] focus:outline-none"
                    />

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
                ) : selectedRoute.notes ? (
                  <p className="text-xs text-[var(--text-secondary)]">{selectedRoute.notes}</p>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
                  <div className="flex flex-wrap items-center gap-1">
                    {canDeleteOnCurrentMap(selectedRoute.createdBy) ? (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Remover "${selectedRoute.name}"?`)) return;
                          await deleteMapRoute(campaign.id, selectedRoute.id);
                          clearSelections();
                        }}
                        aria-label="Excluir zona"
                        className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--accent-muted)] sm:h-8 sm:w-8"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                    {isStoryteller && !isPlayerMapView ? (
                      <button
                        type="button"
                        onClick={() => void handleSendRouteToPlayerMap(selectedRoute)}
                        className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-200 transition hover:bg-amber-500/20"
                        title="Copiar rota para o Mapa dos Jogadores"
                      >
                        Enviar p/ Jogadores
                      </button>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={clearSelections}
                    className="rounded-[var(--radius-control)] bg-[var(--map-control)] px-3 py-1.5 text-[10px] font-semibold text-[var(--map-control-ink)] hover:bg-[var(--map-control-hover)]"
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
                    aria-label="Fechar inspetor"
                    title="Fechar"
                    className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] text-[var(--text-muted)] hover:text-white sm:h-8 sm:w-8"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <input
                  key={`lbl-text-${selectedLabel.id}`}
                  ref={(el) => {
                    if (el && justCreatedItemId === selectedLabel.id) {
                      requestAnimationFrame(() => {
                        if (document.activeElement !== el) {
                          el.focus();
                          el.select();
                        }
                      });
                    }
                  }}
                  defaultValue={selectedLabel.text}
                  disabled={!canEditCurrentMap}
                  onFocus={() => {
                    if (justCreatedItemId === selectedLabel.id) setJustCreatedItemId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                  }}
                  onBlur={(e) => {
                    const next = e.target.value.trim();
                    if (next && next !== selectedLabel.text) {
                      void updateMapLabel(campaign.id, selectedLabel.id, { text: next });
                    }
                  }}
                  className="font-display w-full bg-transparent text-base font-medium text-[var(--text-primary)] focus:outline-none"
                />

                {canEditCurrentMap ? (
                  <>
                    <div className="flex items-center gap-1.5 border-y border-[var(--border)] py-2.5">
                      {["#eee9e2", "#cf5268", "#c99a62", "#8f7bd9", "#5fa6a0", "#6e93c5"].map(
                        (swatch) => (
                          <button
                            key={swatch}
                            type="button"
                            onClick={() =>
                              void updateMapLabel(campaign.id, selectedLabel.id, { color: swatch })
                            }
                            style={{ backgroundColor: swatch }}
                            className={cn(
                              "h-6 w-6 rounded-md border border-white/15",
                              selectedLabel.color.toLowerCase() === swatch.toLowerCase() &&
                                "ring-2 ring-[var(--map-emphasis)] ring-offset-1 ring-offset-[#141617]"
                            )}
                          />
                        )
                      )}
                      <input
                        type="color"
                        value={selectedLabel.color}
                        onChange={(e) =>
                          void updateMapLabel(campaign.id, selectedLabel.id, {
                            color: e.target.value,
                          })
                        }
                        aria-label="Cor personalizada"
                        className="h-6 w-7 cursor-pointer rounded-md border border-white/15 bg-transparent"
                      />
                    </div>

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
                              ? "border-[var(--map-emphasis)] bg-[var(--map-control)] text-[var(--map-control-ink)]"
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
                              ? "border-[var(--map-emphasis)] bg-[var(--map-control)] text-[var(--map-control-ink)]"
                              : "border-[var(--border)] text-[var(--text-secondary)]"
                          )}
                        >
                          {ft}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1.5">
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
                          className="h-3.5 w-3.5 accent-[var(--map-control-hover)]"
                        />
                      </label>
                      <label className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                        <span>Visível para os jogadores</span>
                        <input
                          type="checkbox"
                          checked={selectedLabel.isVisible}
                          onChange={(e) =>
                            void updateMapLabel(campaign.id, selectedLabel.id, {
                              isVisible: e.target.checked,
                            })
                          }
                          className="h-3.5 w-3.5 accent-[var(--map-control-hover)]"
                        />
                      </label>
                    </div>
                  </>
                ) : null}

                <div className="flex items-center justify-between gap-1.5 pt-1">
                  {canDeleteOnCurrentMap(selectedLabel.createdBy) ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteMapLabel(campaign.id, selectedLabel.id);
                        clearSelections();
                      }}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--accent-muted)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={clearSelections}
                    className="rounded-[var(--radius-control)] bg-[var(--map-control)] px-3 py-1.5 text-[10px] font-semibold text-[var(--map-control-ink)] hover:bg-[var(--map-control-hover)]"
                  >
                    Concluído
                  </button>
                </div>
              </>
            ) : null}
          </aside>
        ) : null}
      </div>


      {editingGrid && !pickingHex && (
        <MapHexSettings
          config={hexDraft ? { ...config, hexOverlay: hexDraft } : config}
          center={{
            lat: Number((currentViewport?.lat ?? config.centerLat).toFixed(6)),
            lng: Number((currentViewport?.lng ?? config.centerLng).toFixed(6)),
          }}
          pick={grid => {
            clearSelections();
            setRadialMenu(null);
            setListOpen(false);
            setFogPanelOpen(false);
            setCityPopoverOpen(false);
            setHexDraft(grid);
            setPlacingMode("hex-origin");
          }}
          close={() => {
            setHexSettings(null);
            setHexDraft(null);
          }}
          save={async grid => {
            await saveMapHexOverlay(campaign.id, activeMapId, grid);
            setHexView(activeMapId);
          }}
        />
      )}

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
            {isStoryteller && !isPlayerMapView && currentMapLoaded && (
              <button type="button" className="btn-ghost-glass flex min-h-11 w-full items-center gap-2 px-3 text-left text-sm"
                onClick={() => {
                  setConfigOpen(false);
                  setHexDraft(null);
                  setHexSettings(activeMapId);
                }}>
                <Hexagon size={17} aria-hidden />
                <span className="flex-1">Configurar grade hexagonal</span>
                {config.hexOverlay && <span className="font-mono-num">{config.hexOverlay.spacingMeters} m</span>}
                <ChevronRight size={16} aria-hidden />
              </button>
            )}
            <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-base)]/75 p-3">
              <label className="flex cursor-pointer items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Modo Exploração (Mapa dos Jogadores)
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    Oculta o Mapa Real dos jogadores e libera um caderno em branco colaborativo para eles desenharem o que exploram. Você continua vendo as duas visões.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isPlayerCartographyOnly}
                  disabled={togglingCartography}
                  onChange={(e) => void handleTogglePlayerCartographyMode(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
                />
              </label>
            </div>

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
                  <label htmlFor="map-city-query" className="text-xs font-medium text-[var(--accent-muted)]">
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
                      id="map-city-query"
                      placeholder="Ex.: São Paulo, Londres, Nova Orleans..."
                      className="input-dark min-h-11 min-w-0 flex-1 rounded-lg px-2.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={citySearching || cityQuery.trim().length < 2}
                      onClick={() => void handleCitySearch()}
                      className="btn-ghost-glass min-h-11 rounded-lg px-3 text-xs font-semibold disabled:opacity-50"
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
                {campaign.system === "beyonders" && <div className="flex flex-wrap gap-2">
                  {BEYONDERS_MAPS.map(map => <button key={map.id} type="button" className="btn-ghost-glass px-3 py-2"
                    onClick={() => { setCfgImageUrl(map.src); setCfgImgW(map.width); setCfgImgH(map.height); }}>{map.name}</button>)}
                </div>}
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

      {playerMapAttachOpen ? (
        <Modal
          open={playerMapAttachOpen}
          onClose={() => setPlayerMapAttachOpen(false)}
          title="Anexar Mapa Encontrado"
          subtitle="Entregue uma imagem de mapa/fragmento encontrado pelos jogadores para que eles desenhem em cima."
          maxWidthClass="max-w-lg"
          footer={
            <div className="flex items-center justify-between gap-2">
              {config.imageUrl ? (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await savePlayerMapAttachment(campaign.id, null);
                      pushToast({ title: "Mapa anexo removido", variant: "info" });
                      setPlayerMapAttachOpen(false);
                    } catch (err) {
                      reportWriteError("Erro ao remover mapa anexo", err);
                    }
                  }}
                  className="btn-danger rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  Remover Anexo
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => setPlayerMapAttachOpen(false)}
                className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
              >
                Fechar
              </button>
            </div>
          }
        >
          <div className="space-y-3">
            <ImageUpload
              label="Imagem do mapa encontrado"
              value={config.imageUrl}
              onChange={async (url) => {
                try {
                  await savePlayerMapAttachment(campaign.id, url);
                  pushToast({
                    title: url ? "Mapa encontrado anexado!" : "Mapa anexo removido",
                    variant: "success",
                  });
                } catch (err) {
                  reportWriteError("Erro ao anexar mapa encontrado", err);
                }
              }}
              aspect="free"
              showPreview
            />
          </div>
        </Modal>
      ) : null}

      {pointcrawlOpen && (pointcrawlOrigin || selectedPin) ? (
        <Modal
          open={pointcrawlOpen}
          onClose={() => {
            setPointcrawlOpen(false);
            setPointcrawlOrigin(null);
          }}
          title="Novo Destino (Pointcrawl)"
          subtitle={`A partir de "${pointcrawlOrigin?.label ?? selectedPin?.label ?? ""}"`}
          maxWidthClass="max-w-md"
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPointcrawlOpen(false)}
                className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="pointcrawl-form"
                disabled={pcSubmitting}
                className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {pcSubmitting ? "Criando..." : "Criar & Conectar"}
              </button>
            </div>
          }
        >
          <form
            id="pointcrawl-form"
            onSubmit={(e) => void handleCreatePointcrawlDestination(e)}
            className="space-y-3"
          >
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Nome do local descoberto
              </label>
              <input
                type="text"
                value={pcName}
                onChange={(e) => setPcName(e.target.value)}
                placeholder="Ex.: Posto Abandonado, Nascente, Ruínas..."
                autoFocus
                className="input-dark w-full rounded-lg px-3 py-2 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Categoria
              </label>
              <div className="grid grid-cols-4 gap-1">
                {(["location", "water", "shelter", "danger", "resources", "animals", "note"] as MapPinCategory[]).map(
                  (cat) => {
                    const meta = PIN_CATEGORY_META[cat];
                    const CatIcon = meta.icon;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setPcCategory(cat)}
                        className={cn(
                          "flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[10px] font-medium transition",
                          pcCategory === cat
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                            : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-white/5"
                        )}
                      >
                        <span className="inline-flex" style={{ color: meta.defaultColor }}>
                          <CatIcon className="h-3 w-3" />
                        </span>
                        <span className="truncate">{meta.shortLabel}</span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Direção na bússola
                </label>
                <div className="grid grid-cols-4 gap-1">
                  {(["NO", "N", "NE", "L", "O", "SO", "S", "SE"] as const).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => setPcDirection(dir)}
                      className={cn(
                        "rounded-md border py-1 text-[10px] font-semibold transition",
                        pcDirection === dir
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-white/5"
                      )}
                    >
                      {dir}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Distância
                </label>
                <div className="grid grid-cols-1 gap-1">
                  {(
                    [
                      { id: "near", label: "Perto (~1h)" },
                      { id: "medium", label: "Médio (~3h)" },
                      { id: "far", label: "Longe (~6h+)" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPcDistance(opt.id)}
                      className={cn(
                        "rounded-md border px-2 py-1 text-[10px] font-semibold transition",
                        pcDistance === opt.id
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-white/5"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Nota da trilha / tempo de viagem
              </label>
              <input
                type="text"
                value={pcTravelNote}
                onChange={(e) => setPcTravelNote(e.target.value)}
                placeholder="Ex.: 3h • Mata fechada"
                className="input-dark w-full rounded-lg px-3 py-2 text-xs"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: "confirmed", label: "Confirmado" },
                    { id: "rumor", label: "Rumor ?" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPcCertainty(opt.id)}
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-[10px] font-semibold transition",
                      pcCertainty === opt.id
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-white/5"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={pcMoveParty}
                  onChange={(e) => setPcMoveParty(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--accent)]"
                />
                Mover grupo para lá
              </label>
            </div>
          </form>
        </Modal>
      ) : null}

      {groupSheet ? (
        <QuickExpeditionModal
          open={expeditionModalOpen}
          onClose={() => setExpeditionModalOpen(false)}
          campaignId={campaign.id}
          userId={user?.uid ?? null}
          groupSheet={groupSheet}
          characters={campaignCharacters}
          expeditions={expeditions}
          canEdit={isStoryteller || Boolean(groupSheet.allowPlayerEdit)}
          initialDestination={expeditionInitialDest}
          targetHex={
            selectedHexTarget
              ? hexes.find((h) => hexKey(h.q, h.r) === selectedHexTarget.key) ?? null
              : null
          }
          onMarkTargetHex={handleMarkTargetHexAfterExpedition}
        />
      ) : null}

    </div>
  );
}
