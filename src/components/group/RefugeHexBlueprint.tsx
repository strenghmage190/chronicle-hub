"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  AlertTriangle,
  Flame,
  Hammer,
  Minus,
  Move,
  Plus,
  Shield,
  Sparkles,
  Sprout,
  Trash2,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { LeafletMapCanvas } from "@/components/map/LeafletMapCanvas";
import { DEFAULT_MAP_CONFIG, DEFAULT_MAP_FOG } from "@/lib/firebase/map";
import { axialToLatLng, hexDistance, hexKey, hexPolygonVertices, latLngToAxial } from "@/lib/map/hexGrid";
import {
  BUILDING_CATEGORIES,
  REFUGIO_RESERVE_TYPE_META,
  calculateRefugioSpentPoints,
  generateRefugeHexCoords,
  refugeEffectiveRadius,
  resolveRefugeHexAssignments,
  type AssimilacaoBuilding,
  type GroupSheetData,
  type RefugioBuildingCategory,
} from "@/lib/systems/groupSheet";
import { REFUGE_TERRAINS, refugeRoadAccess, type RefugeSectors, type RefugeTerrain } from "@/lib/map/refugeMap";
import { REFUGE_HEX_SIZE as HEX_SIZE, RefugeSectorArt } from "./RefugeSectorArt";
import { RefugeOrganicDivider, RefugeReserveIcon, RESERVE_VISUAL } from "./RefugeReserveIcon";
import { refugeAdjacency } from "@/lib/systems/refugeCycle";
import { REFUGE_ROLES, type RefugeWorker } from "@/lib/systems/refugeWorkers";
import { cn } from "@/lib/utils";

interface RefugeHexBlueprintProps {
  sheet: GroupSheetData;
  viewerId?: string;
  canEdit: boolean;
  onAdjustProject: (projectId: string, delta: number) => void;
  onMoveBuildingHex: (buildingId: string, q: number, r: number) => Promise<boolean>;
  onOpenCatalog: (sector: { q: number; r: number }) => void;
  sectors: RefugeSectors;
  paint?: (keys: string[]) => void;
  brushTerrain?: RefugeTerrain;
  showBuildings: boolean;
  onOpenBuildings: () => void;
  onCloseBuildings: () => void;
  residentAvatars: ReadonlyMap<string, string>;
  onAllocate: (building: AssimilacaoBuilding) => void;
  onUnassignWorker?: (worker: RefugeWorker) => Promise<boolean>;
  onRemoveBuilding?: (buildingId: string) => Promise<boolean>;
  onUpgradeBuilding?: (buildingId: string, action: "upgrade" | "downgrade") => Promise<boolean>;
  onRadiusChange?: (nextRadius: number) => Promise<boolean>;
  onTerrainChange: (q: number, r: number, terrain: RefugeTerrain) => void;
  drawLayer?: (bounds: { x: number; y: number; width: number; height: number }) => ReactNode;
  drawing: boolean;
}

const ORIGIN_AXIAL = { q: 0, r: 0 };
const ORIGIN = { lat: 0, lng: 0 };

function splitHexLabel(name: string): [string, string?] {
  const clean = name.trim();
  if (clean.length <= 13) return [clean];
  if (clean.includes("/")) {
    const [head, ...tail] = clean.split("/");
    const first = head.trim();
    const second = tail.join("/").trim();
    if (first && second) {
      return [
        first.length > 14 ? `${first.slice(0, 13)}…` : first,
        second.length > 14 ? `${second.slice(0, 13)}…` : second,
      ];
    }
  }
  const words = clean.split(/\s+/);
  if (words.length < 2) return [`${clean.slice(0, 12)}…`];
  let first = "";
  let restIdx = 0;
  for (let i = 0; i < words.length; i++) {
    const candidate = first ? `${first} ${words[i]}` : words[i];
    if (candidate.length <= 12 || i === 0) {
      first = candidate;
      restIdx = i + 1;
    } else break;
  }
  const second = words.slice(restIdx).join(" ");
  if (!second) return [first.length > 13 ? `${first.slice(0, 12)}…` : first];
  return [first, second.length > 13 ? `${second.slice(0, 12)}…` : second];
}

const CATEGORY_STYLE: Record<
  RefugioBuildingCategory,
  { fill: string; stroke: string; accent: string; icon: typeof Wrench }
> = {
  recursos: {
    fill: "#1b281c",
    stroke: "#84cc16",
    accent: "#bef264",
    icon: Sprout,
  },
  infraestrutura: {
    fill: "#26211c",
    stroke: "#d4a359",
    accent: "#fbbf24",
    icon: Wrench,
  },
  defesa: {
    fill: "#2a1b1f",
    stroke: "#e11d48",
    accent: "#fb7185",
    icon: Shield,
  },
  social: {
    fill: "#1a2430",
    stroke: "#38bdf8",
    accent: "#7dd3fc",
    icon: Users,
  },
  especial: {
    fill: "#261b2e",
    stroke: "#c084fc",
    accent: "#e9d5ff",
    icon: Sparkles,
  },
};

export function RefugeHexBlueprint({
  sheet,
  viewerId,
  canEdit,
  onAdjustProject,
  onMoveBuildingHex,
  onOpenCatalog,
  sectors,
  paint,
  brushTerrain,
  showBuildings,
  onOpenBuildings,
  onCloseBuildings,
  residentAvatars,
  onAllocate,
  onUnassignWorker,
  onRemoveBuilding,
  onUpgradeBuilding,
  onRadiusChange,
  onTerrainChange,
  drawLayer,
  drawing,
}: RefugeHexBlueprintProps) {
  const assim = sheet.assimilacao;
  const ringRadius = refugeEffectiveRadius(assim);
  const coords = useMemo(() => generateRefugeHexCoords(ringRadius), [ringRadius]);
  const assignments = useMemo(
    () => resolveRefugeHexAssignments(assim.buildings, coords),
    [assim.buildings, coords]
  );

  const storageKey = viewerId && `refuge-sector:${sheet.campaignId}:${sheet.id}:${viewerId}`;
  const [selection, setSelection] = useState("0_0");
  useEffect(() => {
    try { setSelection((storageKey && localStorage.getItem(storageKey)) || "0_0"); }
    catch { setSelection("0_0"); }
  }, [storageKey]);

  function setSelectedKey(key: string) {
    setSelection(key);
    try { if (storageKey) localStorage.setItem(storageKey, key); }
    catch { /* Selection remains available for this visit. */ }
  }
  const selectedKey = coords.some((sector) => sector.key === selection) ? selection : "0_0";
  const [inspecting, setInspecting] = useState(false);
  const [zoomCommand, setZoomCommand] = useState<{ delta: number; seq: number } | null>(null);
  const [movingBuildingId, setMovingBuildingId] = useState<string | null>(null);
  const [savingMove, setSavingMove] = useState(false);
  const [confirmDemolishId, setConfirmDemolishId] = useState<string | null>(null);
  const [demolishing, setDemolishing] = useState(false);
  const [savingRadius, setSavingRadius] = useState(false);
  const strokeRef = useRef<{ keys: Set<string>; x: number; y: number } | null>(null);
  const [painted, setPainted] = useState<ReadonlySet<string>>(() => new Set());

  function samplePaint(event: PointerEvent<SVGSVGElement>) {
    const stroke = strokeRef.current;
    const matrix = event.currentTarget.getScreenCTM();
    if (!stroke || !matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const lastX = Number.isFinite(stroke.x) ? stroke.x : point.x;
    const lastY = Number.isFinite(stroke.y) ? stroke.y : point.y;
    const count = Math.min(200, Math.ceil(Math.hypot(point.x - lastX, point.y - lastY) / (HEX_SIZE / 4)) || 1);
    for (let index = 1; index <= count; index++) {
      const x = lastX + (point.x - lastX) * index / count;
      const y = lastY + (point.y - lastY) * index / count;
      const cell = latLngToAxial(-y, x, HEX_SIZE, ORIGIN);
      const distance = hexDistance(ORIGIN_AXIAL, cell);
      if (distance > 0 && distance <= ringRadius) stroke.keys.add(hexKey(cell.q, cell.r));
    }
    stroke.x = point.x;
    stroke.y = point.y;
    setPainted(new Set(stroke.keys));
  }

  const waterLow = (assim.reserveBreakdown.water ?? 0) <= 0;
  const foodLow =
    (assim.reserveBreakdown.plants ?? 0) + (assim.reserveBreakdown.animals ?? 0) <= 0;
  const hasScarcity = waterLow || foodLow;
  const defenseLevel = assim.stats.defense.current;

  const placedIds = new Set([...assignments.values()].map((building) => building.id));
  const unplaced = assim.buildings.filter((building) => !placedIds.has(building.id));
  const inShortage = (building: AssimilacaoBuilding) =>
    hasScarcity && (building.category === "recursos" || /dormitório|alojamento|moradia/i.test(building.name));

  const padding = HEX_SIZE * 1.35;
  const svgPoints = coords.map((c) => {
    const pt = axialToLatLng(c.q, c.r, HEX_SIZE, ORIGIN);
    return { ...c, x: pt.lng, y: -pt.lat };
  });

  const minX = Math.min(...svgPoints.map((p) => p.x)) - padding;
  const maxX = Math.max(...svgPoints.map((p) => p.x)) + padding;
  const minY = Math.min(...svgPoints.map((p) => p.y)) - padding;
  const maxY = Math.max(...svgPoints.map((p) => p.y)) + padding;
  const bounds = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  const viewBox = `${minX} ${minY} ${maxX - minX} ${maxY - minY}`;

  const selectedBuilding: AssimilacaoBuilding | null =
    selectedKey === "0_0" ? null : assignments.get(selectedKey) ?? null;
  const workers = assim.workers ?? [];
  const selectedWorkers = selectedBuilding ? workers.filter((worker) => worker.buildingId === selectedBuilding.id) : [];
  const roadAccess = useMemo(() => refugeRoadAccess(sectors), [sectors]);
  const getAdjacentTags = (building: AssimilacaoBuilding) => refugeAdjacency(building, sectors, assim.buildings, roadAccess, ringRadius);
  const selectedProject = selectedBuilding
    ? assim.projects.find((p) => p.id === selectedBuilding.id) ?? null
    : null;
  const selectedCoords = coords.find((c) => c.key === selectedKey) ?? { q: 0, r: 0, key: "0_0" };

  const handleHexClick = async (q: number, r: number, key: string) => {
    if (savingMove || drawing) return;
    if (paint) {
      if (key !== "0_0") paint([key]);
      return;
    }
    if (movingBuildingId && canEdit) {
      if (key === "0_0" || assignments.has(key)) return;
      setSavingMove(true);
      try {
        if (await onMoveBuildingHex(movingBuildingId, q, r)) {
          setSelectedKey(key);
          setMovingBuildingId(null);
        }
      } finally {
        setSavingMove(false);
      }
      return;
    }
    setSelectedKey(key);
    setInspecting(true);
  };

  const blueprint = (
    <svg
      x={minX} y={minY} width={bounds.width} height={bounds.height}
      viewBox={viewBox}
      className={cn("select-none focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]", paint && "touch-none cursor-crosshair")}
      onPointerDown={paint ? (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        strokeRef.current = { keys: new Set(), x: NaN, y: NaN };
        samplePaint(event);
      } : undefined}
      onPointerMove={paint ? (event) => { if (event.isPrimary) samplePaint(event); } : undefined}
      onPointerCancel={() => { strokeRef.current = null; setPainted(new Set()); }}
      onPointerUp={paint ? (event) => {
        if (!event.isPrimary || !strokeRef.current) return;
        samplePaint(event);
        const keys = [...strokeRef.current.keys];
        strokeRef.current = null;
        setPainted(new Set());
        if (keys.length) paint(keys);
      } : undefined}
      onLostPointerCapture={() => {
        strokeRef.current = null;
        setPainted(new Set());
      }}
      role="group"
      aria-label="Planta hexagonal do Refúgio"
    >
      <defs>
        <radialGradient id="refuge-lantern">
          <stop stopColor="#ffdf92" stopOpacity=".95" />
          <stop offset="26%" stopColor="#f5a637" stopOpacity=".46" />
          <stop offset="100%" stopColor="#cd7121" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="refuge-hearth-grad" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#4c2c13" />
          <stop offset="100%" stopColor="#21150c" />
        </radialGradient>
        <radialGradient id="refuge-scarcity-grad" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#521622" />
          <stop offset="100%" stopColor="#260c12" />
        </radialGradient>
        <radialGradient id="refuge-aura-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={hasScarcity ? "rgba(244, 63, 94, 0.14)" : "rgba(245, 158, 11, 0.12)"} />
          <stop offset="65%" stopColor="rgba(132, 204, 22, 0.04)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      <circle
        cx={0}
        cy={0}
        r={HEX_SIZE * (ringRadius + 1.15) * 1.75}
        fill="url(#refuge-aura-grad)"
        stroke="rgba(255, 255, 255, 0.05)"
        strokeWidth={1}
        strokeDasharray="4 6"
        pointerEvents="none"
      />
      {svgPoints.map((pt) => {
        const isCenter = pt.key === "0_0";
        const bld = isCenter ? null : assignments.get(pt.key) ?? null;
        const proj = bld ? assim.projects.find((p) => p.id === bld.id) : null;
        const isSelected = selectedKey === pt.key;
        const isMoveTarget = Boolean(canEdit && movingBuildingId && !isCenter && !bld);
        const verts = hexPolygonVertices(pt.q, pt.r, HEX_SIZE, ORIGIN, 0.94);
        const pointsAttr = verts.map((v) => `${v.lng},${-v.lat}`).join(" ");
        const innerPointsAttr = (isCenter || bld)
          ? hexPolygonVertices(pt.q, pt.r, HEX_SIZE, ORIGIN, 0.83).map((v) => `${v.lng},${-v.lat}`).join(" ")
          : null;
        const haloPointsAttr = isSelected
          ? hexPolygonVertices(pt.q, pt.r, HEX_SIZE, ORIGIN, 0.99).map((v) => `${v.lng},${-v.lat}`).join(" ")
          : null;

        const catStyle = bld ? CATEGORY_STYLE[bld.category] : null;
        const fill = painted.has(pt.key) && brushTerrain ? REFUGE_TERRAINS[brushTerrain].fill : isCenter
          ? hasScarcity
            ? "url(#refuge-scarcity-grad)"
            : "url(#refuge-hearth-grad)"
          : sectors[pt.key]?.refugeTerrain && sectors[pt.key].refugeTerrain !== "clear"
            ? REFUGE_TERRAINS[sectors[pt.key].refugeTerrain].fill
            : catStyle?.fill ?? REFUGE_TERRAINS.clear.fill;
        const stroke = painted.has(pt.key)
          ? "var(--text-primary)"
          : isSelected
            ? "var(--accent)"
            : isMoveTarget
              ? "#fbbf24"
              : isCenter
                ? hasScarcity
                  ? "#f43f5e"
                  : "#f59e0b"
                : bld && catStyle
                  ? catStyle.stroke
                  : "rgba(255,255,255,0.14)";

        const Icon = bld && catStyle ? catStyle.icon : null;
        const labelLines = bld ? splitHexLabel(bld.name) : [];
        const progressPct =
          proj && proj.max > 0 ? Math.min(100, Math.round((proj.current / proj.max) * 100)) : 0;

        const staff = bld ? workers.filter((worker) => worker.buildingId === bld.id && !worker.expeditionId) : [];
        const tags = bld ? getAdjacentTags(bld) : [];
        return (
          <g
            key={pt.key}
            role="button"
            tabIndex={drawing ? -1 : 0}
            aria-label={isCenter ? "Pátio central" : `Setor (${pt.q}, ${pt.r}) · ${bld?.name ?? REFUGE_TERRAINS[sectors[pt.key]?.refugeTerrain ?? "clear"].label}`}
            aria-pressed={isSelected}
            aria-disabled={drawing || savingMove || Boolean(movingBuildingId && !isMoveTarget)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              void handleHexClick(pt.q, pt.r, pt.key);
            }}
            onClick={paint ? undefined : () => void handleHexClick(pt.q, pt.r, pt.key)}
            className={cn(
              "refuge-hex-cell cursor-pointer focus-visible:outline focus-visible:outline-[var(--accent)]",
              isCenter && (hasScarcity ? "refuge-hex-scarcity-glow" : "refuge-hex-hearth-glow"),
              savingMove && "pointer-events-none opacity-60"
            )}
          >
            {haloPointsAttr && (
              <polygon
                points={haloPointsAttr}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={1.6}
                strokeOpacity={0.85}
                className="refuge-hex-selected-halo"
                pointerEvents="none"
              />
            )}
            <polygon
              className="refuge-hex-poly"
              points={pointsAttr}
              fill={fill}
              fillOpacity={isCenter || bld ? 0.96 : 0.88}
              stroke={stroke}
              strokeWidth={isSelected ? 2.2 : isMoveTarget ? 2 : isCenter || bld ? 1.6 : 1.2}
              strokeDasharray={
                bld && !bld.built ? "5 3" : !bld && !isCenter && !isSelected ? "3 4" : undefined
              }
            />
            {innerPointsAttr && (
              <polygon
                points={innerPointsAttr}
                fill="none"
                stroke={isCenter ? (hasScarcity ? "rgba(244,63,94,0.28)" : "rgba(245,158,11,0.26)") : "rgba(255,255,255,0.08)"}
                strokeWidth={0.8}
                pointerEvents="none"
              />
            )}

            <RefugeSectorArt q={pt.q} r={pt.r} sectorKey={pt.key} sectors={sectors} radius={ringRadius} />
            {isCenter ? (
              <g transform={`translate(${pt.x}, ${pt.y})`}>
                <circle cx={0} cy={-5} r={13} fill={hasScarcity ? "rgba(244,63,94,0.14)" : "rgba(245,158,11,0.14)"} pointerEvents="none" />
                <Flame
                  x={-9}
                  y={-15}
                  width={18}
                  height={18}
                  color={hasScarcity ? "#fb7185" : "#fbbf24"}
                />
                <text
                  x={0}
                  y={15}
                  textAnchor="middle"
                  fill="#f4f4f5"
                  fontSize={7.8}
                  fontWeight={700}
                  letterSpacing={0.6}
                >
                  FOGUEIRA
                </text>
              </g>
            ) : bld && catStyle && Icon ? (
              <g transform={`translate(${pt.x}, ${pt.y})`}>
                {bld.built && bld.name === "Torre de Vigia & Sinais" && (
                  <circle className="refuge-lantern" cy={-13} r={22} fill="url(#refuge-lantern)" pointerEvents="none" />
                )}
                <Icon x={-7.5} y={-20} width={15} height={15} color={catStyle.accent} />
                <text
                  x={0}
                  y={labelLines.length > 1 ? 1 : 4}
                  textAnchor="middle"
                  fill="#f4f4f5"
                  fontSize={7.1}
                  fontWeight={600}
                >
                  <tspan x={0} dy={0}>{labelLines[0]}</tspan>
                  {labelLines[1] && <tspan x={0} dy={8.5}>{labelLines[1]}</tspan>}
                </text>
                {inShortage(bld) && (
                  <g>
                    <title>Reservas insuficientes</title>
                    <AlertTriangle x={13} y={-19} width={12} height={12} color="#fbbf24" />
                  </g>
                )}
                {bld.built ? (
                  <text
                    x={0}
                    y={labelLines.length > 1 ? 21 : 18}
                    textAnchor="middle"
                    fill={catStyle.accent}
                    fontSize={6.8}
                    fontWeight={700}
                  >
                    Nv.{bld.level}
                  </text>
                ) : proj ? (
                  <g transform="translate(-18, 13)">
                    <text x={18} y={15} textAnchor="middle" fill="#fbbf24" fontSize={7}>{proj.current}/{proj.max}</text>
                    <rect
                      width={36}
                      height={5}
                      rx={2.5}
                      fill="rgba(0,0,0,0.6)"
                      stroke="rgba(255,255,255,0.2)"
                      strokeWidth={0.5}
                    />
                    <rect
                      width={(36 * progressPct) / 100}
                      height={5}
                      rx={2.5}
                      fill="#fbbf24"
                    />
                  </g>
                ) : (
                  <text
                    x={0}
                    y={19}
                    textAnchor="middle"
                    fill="#fbbf24"
                    fontSize={7}
                    fontWeight={700}
                  >
                    OBRA
                  </text>
                )}
              </g>
            ) : (
              <text
                x={pt.x}
                y={pt.y + 3.5}
                textAnchor="middle"
                fill="rgba(255,255,255,0.55)"
                fontSize={12}
                fontWeight={500}
                className="refuge-hex-plus"
              >
                +
              </text>
            )}
            {tags.length > 0 && <circle cx={pt.x - 20} cy={pt.y - 15} r={3} fill="#b5ca83"><title>{tags.join(" · ")}</title></circle>}
            {staff.slice(0, 3).map((worker, index) => {
              const avatar = worker.npcId ? residentAvatars.get(worker.npcId) : undefined;
              const x = pt.x + (index - 1) * 13;
              const y = pt.y - 29;
              const clipId = `refuge-worker-${worker.id}`;
              return (
                <g key={worker.id} pointerEvents="none">
                  <title>{worker.name} · {REFUGE_ROLES[worker.role]}</title>
                  <circle cx={x} cy={y} r={6} fill="var(--bg-base)" stroke="var(--accent)" />
                  {avatar ? <>
                    <clipPath id={clipId}><circle cx={x} cy={y} r={5} /></clipPath>
                    <image x={x - 5} y={y - 5} width={10} height={10} href={avatar} clipPath={`url(#${clipId})`} preserveAspectRatio="xMidYMid slice" />
                  </> : <text textAnchor="middle" x={x} y={y + 2.4} fontSize={6.5} fill="var(--text-primary)">{worker.name.charAt(0).toUpperCase()}</text>}
                </g>
              );
            })}
          </g>
        );
      })}
      <g fill="none" pointerEvents="none" strokeLinejoin="round">
        {[1, ...(defenseLevel >= 4 ? [1.1] : [])].map((scale) => (
          <path
            key={scale}
            d={coords.flatMap(({ q, r }) => {
              if (hexDistance(ORIGIN_AXIAL, { q, r }) !== ringRadius) return [];
              const vertices = hexPolygonVertices(q, r, HEX_SIZE, ORIGIN);
              const center = axialToLatLng(q, r, HEX_SIZE, ORIGIN);
              return vertices.flatMap((a, index) => {
                const b = vertices[(index + 1) % vertices.length];
                const adjacent = latLngToAxial(a.lat + b.lat - center.lat, a.lng + b.lng - center.lng, HEX_SIZE, ORIGIN);
                if (hexDistance(ORIGIN_AXIAL, adjacent) <= ringRadius) return [];
                return [`M ${a.lng * scale} ${-a.lat * scale} L ${b.lng * scale} ${-b.lat * scale}`];
              });
            }).join(" ")}
            stroke={defenseLevel >= 2 ? "var(--accent)" : "var(--text-muted)"}
            strokeWidth={defenseLevel >= 4 ? 2.5 : 2}
            strokeDasharray={defenseLevel < 2 ? "6 5" : undefined}
          />
        ))}
      </g>
      {drawLayer?.(bounds)}
    </svg>
  );

  return (
    <>
      <LeafletMapCanvas
        config={DEFAULT_MAP_CONFIG} fog={DEFAULT_MAP_FOG} pins={[]} zones={[]}
        selectedPinId={null} focusTarget={null} currentUserId={viewerId ?? null} isStoryteller={false}
        placingMode="none" brushRadius={0} blankCanvas zoomCommand={zoomCommand}
        viewportKey={viewerId && `refuge-view:${sheet.campaignId}:${sheet.id}:${viewerId}`}
        blueprint={{ width: bounds.width, height: bounds.height, editing: Boolean(paint || drawing), content: blueprint }}
        onSelectPin={() => {}} onSelectZone={() => {}} onPinMove={() => {}} onMapClick={() => {}}
      />
      <div className="refuge-map-zoom refuge-map-panel">
        {[-1, 1].map((delta, index) => (
          <div key={delta} className="flex items-center gap-1">
            {index > 0 && <span className="h-4 w-px bg-[var(--border)]" aria-hidden />}
            <button
              type="button"
              className="refuge-btn min-w-9 px-0"
              aria-label={delta > 0 ? "Aproximar mapa" : "Afastar mapa"}
              onClick={() => setZoomCommand((last) => ({ delta, seq: (last?.seq ?? 0) + 1 }))}
            >
              {delta > 0 ? <Plus size={14} aria-hidden /> : <Minus size={14} aria-hidden />}
            </button>
          </div>
        ))}
      </div>
      {((inspecting || showBuildings) && !paint && !drawing && !movingBuildingId) && (
        <aside aria-label="Inspetor do setor" className="refuge-map-inspector refuge-map-panel chronicle-scroll">
          <div className="sticky top-0 z-10 -mx-3.5 -mt-3.5 mb-1 flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg-surface)]/95 px-3.5 py-2.5 backdrop-blur-md">
            <strong className="font-mono-num text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
              Setor ({selectedCoords.q}, {selectedCoords.r})
            </strong>
            <button
              type="button"
              className="refuge-btn min-w-9 px-0"
              aria-label="Fechar"
              onClick={() => { setInspecting(false); onCloseBuildings(); }}
            >
              <X size={14} aria-hidden />
            </button>
          </div>
          {selectedKey === "0_0" ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-400" />
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {sheet.name || "Núcleo do Refúgio"}
                </h3>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Praça central e abrigo inicial. O anel cresce automaticamente conforme a população
                ou o número de instalações aumenta.
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-2">
                  <span className="text-[10px] text-[var(--text-muted)]">Defesa</span>
                  <p className="font-mono-num font-bold text-[var(--text-primary)]">
                    {defenseLevel} / {assim.stats.defense.max}
                  </p>
                </div>
                <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-2">
                  <span className="text-[10px] text-[var(--text-muted)]">Instalações</span>
                  <p className="font-mono-num font-bold text-[var(--text-primary)]">
                    {assim.buildings.filter((b) => b.built).length} prontas
                  </p>
                </div>
              </div>
              {canEdit && onRadiusChange && (
                <div className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/70 px-3 py-2 text-xs">
                  <div>
                    <span className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">Espaço da planta</span>
                    <p className="font-mono-num font-semibold text-[var(--text-primary)]">
                      Raio {ringRadius} · {coords.length} setores
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Reduzir anel do Refúgio"
                      disabled={savingRadius || (assim.refugeRadius ?? ringRadius) <= 2}
                      onClick={async () => {
                        setSavingRadius(true);
                        try { await onRadiusChange(Math.max(2, (assim.refugeRadius ?? ringRadius) - 1)); }
                        finally { setSavingRadius(false); }
                      }}
                      className="grid h-8 w-8 max-sm:h-11 max-sm:w-11 place-items-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:border-[var(--assim-moss,#52b788)] disabled:opacity-40"
                    >
                      <Minus size={13} aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label="Expandir anel do Refúgio"
                      disabled={savingRadius || ringRadius >= 8}
                      onClick={async () => {
                        setSavingRadius(true);
                        try { await onRadiusChange(Math.min(8, ringRadius + 1)); }
                        finally { setSavingRadius(false); }
                      }}
                      className="grid h-8 w-8 max-sm:h-11 max-sm:w-11 place-items-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:border-[var(--assim-moss,#52b788)] disabled:opacity-40"
                    >
                      <Plus size={13} aria-hidden />
                    </button>
                  </div>
                </div>
              )}
              {hasScarcity ? (
                <div className="rounded-[var(--radius-control)] border border-[var(--accent)]/40 bg-[var(--bg-surface-elevated)]/35 p-2.5 text-xs text-[var(--accent-muted)]">
                  Alerta de sobrevivência: reabasteça{" "}
                  {waterLow && foodLow
                    ? "Água e Plantas/Animais"
                    : waterLow
                      ? "Água"
                      : "Plantas ou Animais"}{" "}
                  para evitar desgaste no próximo ciclo.
                </div>
              ) : null}
            </div>
          ) : selectedBuilding ? (
            <div className="space-y-3">
              <div>
                <span className="text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
                  {BUILDING_CATEGORIES[selectedBuilding.category]} · Setor ({selectedCoords.q},{" "}
                  {selectedCoords.r})
                </span>
                <h3 className="font-display mt-0.5 text-base font-bold text-[var(--text-primary)]">
                  {selectedBuilding.name}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {selectedBuilding.effect || "Sem efeito mecânico registrado."}
                </p>
              </div>

              {getAdjacentTags(selectedBuilding).length > 0 && <ul className="flex flex-wrap gap-1">
                {getAdjacentTags(selectedBuilding).map((tag) => <li key={tag} className="rounded-[var(--radius-badge)] border border-[var(--border)] px-2 py-1 text-xs text-amber-200">{tag}</li>)}
              </ul>}
              {selectedWorkers.length > 0 && <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                {selectedWorkers.map((worker) => (
                  <li key={worker.id} className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 px-2.5 py-1.5">
                    <span className="min-w-0 truncate">
                      <strong className="text-[var(--text-primary)]">{worker.name}</strong> · {worker.expeditionId ? "Em expedição" : REFUGE_ROLES[worker.role]}
                    </span>
                    {canEdit && !worker.expeditionId && onUnassignWorker && (
                      <button
                        type="button"
                        aria-label={`Desalocar ${worker.name}`}
                        title="Desalocar desta construção"
                        onClick={() => void onUnassignWorker(worker)}
                        className="grid h-6 w-6 max-sm:h-11 max-sm:w-11 shrink-0 place-items-center rounded border border-[var(--border)] text-[var(--text-muted)] transition hover:border-[var(--accent)]/50 hover:text-[var(--accent-muted)]"
                      >
                        <X size={12} aria-hidden />
                      </button>
                    )}
                  </li>
                ))}
              </ul>}
              {canEdit && <button type="button" className="btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3 text-sm"
                onClick={() => onAllocate(selectedBuilding)}>+ Alocar morador</button>}

              {inShortage(selectedBuilding) && (
                <p className="text-xs text-amber-300">Reservas insuficientes para esta construção.</p>
              )}

              {!selectedBuilding.built && selectedProject ? (
                <div className="space-y-2 rounded-[var(--radius-control)] border border-amber-500/35 bg-amber-500/10 p-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-amber-200">Em construção</span>
                    <span className="font-mono-num font-bold text-amber-200">
                      {selectedProject.current} / {selectedProject.max}
                    </span>
                  </div>
                  <div
                    className="chronicle-progress"
                    role="progressbar"
                    aria-label="Progresso da obra"
                    aria-valuenow={selectedProject.current}
                    aria-valuemax={selectedProject.max}
                  >
                    <span className="chronicle-progress-fill" style={{ width: `${100 * selectedProject.current / selectedProject.max}%` }} />
                  </div>
                  {canEdit ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={selectedProject.current <= 0}
                        onClick={() => onAdjustProject(selectedProject.id, -1)}
                        className="btn-ghost-glass inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-[var(--radius-control)] py-1 text-xs disabled:opacity-40"
                      >
                        <Minus className="h-3 w-3" /> Recuar
                      </button>
                      <button
                        type="button"
                        onClick={() => onAdjustProject(selectedProject.id, 1)}
                        className="btn-ghost-glass inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-[var(--radius-control)] py-1 text-xs font-semibold"
                      >
                        <Plus className="h-3 w-3" /> Avançar
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
                  <span className="text-[var(--text-secondary)]">Nível atual</span>
                  <div className="flex items-center gap-1.5">
                    {canEdit && onUpgradeBuilding && (
                      <button
                        type="button"
                        aria-label="Diminuir nível"
                        disabled={selectedBuilding.level <= 1}
                        onClick={() => void onUpgradeBuilding(selectedBuilding.id, "downgrade")}
                        className="grid h-7 w-7 max-sm:h-11 max-sm:w-11 place-items-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-primary)] transition hover:border-[var(--assim-amber,#d99b26)] disabled:opacity-40"
                      >
                        <Minus size={12} aria-hidden />
                      </button>
                    )}
                    <span className="font-mono-num min-w-10 text-center font-bold text-[var(--text-primary)]">
                      Nv. {selectedBuilding.level}
                    </span>
                    {canEdit && onUpgradeBuilding && (
                      <button
                        type="button"
                        aria-label="Aumentar nível"
                        disabled={selectedBuilding.level >= 10}
                        onClick={() => void onUpgradeBuilding(selectedBuilding.id, "upgrade")}
                        className="grid h-7 w-7 max-sm:h-11 max-sm:w-11 place-items-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-primary)] transition hover:border-[var(--assim-moss,#52b788)] disabled:opacity-40"
                      >
                        <Plus size={12} aria-hidden />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {canEdit ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => { setMovingBuildingId(selectedBuilding.id); onOpenBuildings(); }}
                    className="btn-ghost-glass inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium"
                  >
                    <Move className="h-3.5 w-3.5 text-amber-300" />
                    Mover
                  </button>
                  {onRemoveBuilding && (
                    <button
                      type="button"
                      disabled={demolishing}
                      onClick={async () => {
                        if (confirmDemolishId !== selectedBuilding.id) {
                          setConfirmDemolishId(selectedBuilding.id);
                          return;
                        }
                        setDemolishing(true);
                        try {
                          if (await onRemoveBuilding(selectedBuilding.id)) {
                            setConfirmDemolishId(null);
                          }
                        } finally {
                          setDemolishing(false);
                        }
                      }}
                      className={cn(
                        "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] border px-3 py-1.5 text-xs font-semibold transition",
                        confirmDemolishId === selectedBuilding.id
                          ? "btn-danger"
                          : "border-[var(--border)] text-[var(--accent-muted)] hover:border-[var(--accent)]/50 hover:bg-[var(--bg-surface-elevated)]/30"
                      )}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      {demolishing
                        ? "…"
                        : confirmDemolishId === selectedBuilding.id
                          ? "Confirmar"
                          : selectedBuilding.built ? "Demolir" : "Cancelar obra"}
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-badge)] border border-[var(--assim-moss,#52b788)]/40 bg-[var(--assim-moss,#52b788)]/10 px-2 py-0.5 font-mono-num text-[10px] font-semibold tracking-wider text-[var(--assim-moss,#52b788)] uppercase">
                  <Sprout className="h-3 w-3" aria-hidden />
                  Setor disponível
                </span>
                <h3 className="font-display mt-1.5 text-base font-bold text-[var(--text-primary)]">
                  Terreno Livre no Refúgio
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Espaço pronto para erguer uma nova instalação ou realocar uma estrutura existente.
                </p>
              </div>
              <RefugeOrganicDivider />
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Terreno do setor
                </span>
                <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Terreno">
                  {Object.entries(REFUGE_TERRAINS).map(([id, item]) => {
                    const active = (sectors[selectedKey]?.refugeTerrain ?? "clear") === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        title={item.label}
                        disabled={!canEdit}
                        aria-pressed={active}
                        onClick={() => onTerrainChange(selectedCoords.q, selectedCoords.r, id as RefugeTerrain)}
                        className={cn(
                          "flex min-h-9 items-center gap-2 rounded-[var(--radius-control)] border px-2.5 py-1.5 text-left text-[11px] transition",
                          active
                            ? "border-[var(--assim-moss,#52b788)] bg-[var(--assim-moss,#52b788)]/15 font-semibold text-[var(--text-primary)]"
                            : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
                          !canEdit && "cursor-not-allowed opacity-50"
                        )}
                      >
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/20"
                          style={{ backgroundColor: item.fill }}
                          aria-hidden
                        />
                        <span className="min-w-0 truncate">{item.label.split(" / ")[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/70 p-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold tracking-wider text-[var(--text-muted)] uppercase">Reservas</span>
                  <span className="font-mono-num font-bold text-[var(--assim-amber,#d99b26)]">
                    {assim.creationPointsTotal - calculateRefugioSpentPoints(assim)} pts
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-[11px]">
                  {REFUGIO_RESERVE_TYPE_META.map(({ key }) => (
                    <div
                      key={key}
                      title={RESERVE_VISUAL[key].short}
                      className="flex items-center justify-between gap-1 rounded border border-[var(--border)]/70 bg-[var(--bg-surface)]/70 px-1.5 py-1"
                    >
                      <RefugeReserveIcon reserve={key} size={12} />
                      <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                        {assim.reserveBreakdown[key] ?? 0}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              {canEdit ? (
                <button
                  type="button"
                  onClick={() => onOpenCatalog(selectedCoords)}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] border border-[var(--assim-moss,#52b788)]/70 bg-[var(--assim-moss,#52b788)]/20 px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--assim-moss,#52b788)]/30"
                >
                  <Hammer className="h-4 w-4 text-[var(--assim-moss,#52b788)]" aria-hidden />
                  Construir aqui
                </button>
              ) : null}
            </div>
          )}

          {!drawing && (
            <details className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 p-2">
              <summary className="flex min-h-9 cursor-pointer list-none items-center justify-between gap-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                <span className="inline-flex items-center gap-2">
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                    <polygon
                      points="8,1 14.5,4.5 14.5,11.5 8,15 1.5,11.5 1.5,4.5"
                      fill="none"
                      stroke="var(--assim-moss, #52b788)"
                      strokeWidth="1.5"
                    />
                  </svg>
                  Selecionar setor
                </span>
                <span className="font-mono-num text-[11px] text-[var(--assim-amber,#d99b26)]">
                  {selectedKey === "0_0" ? "Pátio central" : `(${selectedCoords.q}, ${selectedCoords.r})`}
                </span>
              </summary>
              <div className="chronicle-scroll mt-2 grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
                {coords.map(({ q, r, key }) => {
                  const bld = key === "0_0" ? null : assignments.get(key) ?? null;
                  const active = selectedKey === key;
                  const disabled = Boolean(movingBuildingId && canEdit && (key === "0_0" || assignments.has(key)));
                  const hexStroke = key === "0_0"
                    ? "#f59e0b"
                    : bld
                      ? CATEGORY_STYLE[bld.category].stroke
                      : "rgba(255,255,255,0.3)";
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={disabled}
                      aria-pressed={active}
                      onClick={() => void handleHexClick(q, r, key)}
                      className={cn(
                        "flex min-h-9 items-center gap-1.5 rounded-[var(--radius-control)] border px-2 py-1 text-left text-[11px] transition",
                        active
                          ? "border-[var(--assim-moss,#52b788)] bg-[var(--assim-moss,#52b788)]/15 font-semibold text-[var(--text-primary)]"
                          : "border-[var(--border)] bg-[var(--bg-surface)]/70 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
                        disabled && "cursor-not-allowed opacity-40"
                      )}
                    >
                      <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0" aria-hidden="true">
                        <polygon
                          points="8,1.5 14,4.7 14,11.3 8,14.5 2,11.3 2,4.7"
                          fill={bld || key === "0_0" ? hexStroke : "none"}
                          fillOpacity={bld || key === "0_0" ? 0.25 : 0}
                          stroke={hexStroke}
                          strokeWidth="1.4"
                          strokeDasharray={!bld && key !== "0_0" ? "2 1.5" : undefined}
                        />
                      </svg>
                      <span className="min-w-0 truncate">
                        {key === "0_0" ? "Pátio" : bld ? bld.name : `(${q}, ${r})`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </details>
          )}
          {showBuildings && <section aria-labelledby="refuge-unplaced" className="space-y-2">
            <h3 id="refuge-unplaced" className="font-display font-semibold">Construções para posicionar</h3>
            {unplaced.length === 0 ? <p className="text-sm text-[var(--text-secondary)]">Nenhuma construção sem local.</p> : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {unplaced.map((building) => (
                  <li key={building.id}>
                    <button
                      type="button"
                      className="btn-ghost-glass flex min-h-11 w-full items-center justify-between gap-2 rounded-[var(--radius-control)] px-3 py-2 text-left text-sm"
                      disabled={!canEdit || savingMove || drawing}
                      aria-pressed={movingBuildingId === building.id}
                      onClick={() => setMovingBuildingId(building.id)}
                    >
                      <span className="min-w-0 break-words">{building.name}</span>
                      <span className="shrink-0 text-xs text-amber-300">Sem local</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>}
        </aside>
      )}
      {movingBuildingId && canEdit && (
        <button type="button" className="btn-ghost-glass absolute top-20 left-3 z-[460] px-3 py-2" onClick={() => setMovingBuildingId(null)}>
          Selecione um setor livre · Cancelar
        </button>
      )}
    </>
  );
}
