import type {
  CampaignMapHex,
  CampaignMapPin,
  CampaignMapPoint,
  MapHexBiome,
  MapHexDanger,
  MapHexResourceKey,
  MapHexResourceStatus,
} from "@/lib/v5/types";

export const HEX_ORIGIN: CampaignMapPoint = { lat: 800, lng: 1200 };
export const HEX_RADIUS = 72;

export interface HexBiomeMeta {
  id: MapHexBiome;
  label: string;
  shortLabel: string;
  fillColor: string;
  borderColor: string;
  accentColor: string;
  svg: string;
}

export const HEX_BIOMES: HexBiomeMeta[] = [
  {
    id: "refuge",
    label: "Refúgio",
    shortLabel: "Refúgio",
    fillColor: "#78350f",
    borderColor: "#f59e0b",
    accentColor: "#fbbf24",
    svg: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18L12 4z"/><path d="M12 4v16"/></svg>`,
  },
  {
    id: "forest",
    label: "Mata / Floresta",
    shortLabel: "Mata",
    fillColor: "#1a2e1a",
    borderColor: "#65a30d",
    accentColor: "#84cc16",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 12h4l-3 6h12l-3-6h4Z"/><path d="M12 18v3"/></svg>`,
  },
  {
    id: "ruins",
    label: "Ruínas / Cidade",
    shortLabel: "Ruínas",
    fillColor: "#272324",
    borderColor: "#a8a29e",
    accentColor: "#d6d3d1",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V9l4-2v14"/><path d="M13 21V5l6 3v13"/></svg>`,
  },
  {
    id: "water",
    label: "Rio / Lago",
    shortLabel: "Água",
    fillColor: "#0c273a",
    borderColor: "#38bdf8",
    accentColor: "#7dd3fc",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 8 0"/><path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 8 0"/></svg>`,
  },
  {
    id: "road",
    label: "Estrada",
    shortLabel: "Estrada",
    fillColor: "#2e241b",
    borderColor: "#d4a359",
    accentColor: "#e6be7a",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20 10 4"/><path d="M18 20 14 4"/><path d="M12 6v3m0 4v3"/></svg>`,
  },
  {
    id: "plains",
    label: "Campo Aberto",
    shortLabel: "Campo",
    fillColor: "#292616",
    borderColor: "#ca8a04",
    accentColor: "#eab308",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18c4-3 8-3 18 0"/><path d="M7 14V8m5 6V6m5 8V9"/></svg>`,
  },
  {
    id: "swamp",
    label: "Pântano",
    shortLabel: "Pântano",
    fillColor: "#142925",
    borderColor: "#2dd4bf",
    accentColor: "#5eead4",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18h16"/><path d="M8 18v-7m0 0-2-3m2 3 2-3"/><path d="M16 18v-5"/></svg>`,
  },
  {
    id: "hills",
    label: "Morro / Pedreira",
    shortLabel: "Morro",
    fillColor: "#262329",
    borderColor: "#94a3b8",
    accentColor: "#cbd5e1",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m3 20 6-11 4 6 3-4 5 9Z"/></svg>`,
  },
  {
    id: "desert",
    label: "Deserto / Árido",
    shortLabel: "Deserto",
    fillColor: "#332214",
    borderColor: "#d97706",
    accentColor: "#fbbf24",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18c4-4 8-4 12 0s6 2 8-1"/><circle cx="17" cy="7" r="3"/></svg>`,
  },
  {
    id: "coast",
    label: "Litoral / Costa",
    shortLabel: "Costa",
    fillColor: "#112a30",
    borderColor: "#06b6d4",
    accentColor: "#67e8f9",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 16c3-2 6-2 9 0s6 2 11 0"/><path d="M3 11c4-3 7-3 10 0"/><path d="M16 6l2 5"/></svg>`,
  },
  {
    id: "cave",
    label: "Subterrâneo / Caverna",
    shortLabel: "Caverna",
    fillColor: "#1c1922",
    borderColor: "#78716c",
    accentColor: "#a8a29e",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20c1-9 4-14 9-14s8 5 9 14"/><path d="M9 20v-5a3 3 0 0 1 6 0v5"/></svg>`,
  },
  {
    id: "tundra",
    label: "Gelo / Tundra",
    shortLabel: "Tundra",
    fillColor: "#162430",
    borderColor: "#93c5fd",
    accentColor: "#bfdbfe",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5 4.2 16.5"/></svg>`,
  },
  {
    id: "assimilated",
    label: "Zona Assimilada",
    shortLabel: "Assimilada",
    fillColor: "#321322",
    borderColor: "#e11d48",
    accentColor: "#fb7185",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 4v3m0 10v3M4 12h3m10 0h3M6.3 6.3l2.2 2.2m7 7 2.2 2.2M17.7 6.3l-2.2 2.2m-7 7-2.2 2.2"/></svg>`,
  },
];

export const HEX_BIOME_MAP: Record<MapHexBiome, HexBiomeMeta> = Object.fromEntries(
  HEX_BIOMES.map((b) => [b.id, b])
) as Record<MapHexBiome, HexBiomeMeta>;

export const HEX_DANGER_META: Record<
  MapHexDanger,
  { id: MapHexDanger; label: string; color: string }
> = {
  safe: { id: "safe", label: "Seguro", color: "#4ade80" },
  caution: { id: "caution", label: "Cautela", color: "#fbbf24" },
  dangerous: { id: "dangerous", label: "Perigoso", color: "#f97316" },
  deadly: { id: "deadly", label: "Mortal", color: "#ef4444" },
};

export const HEX_RESOURCE_STATUS_META: Record<
  MapHexResourceStatus,
  { id: MapHexResourceStatus; label: string; shortLabel: string; color: string }
> = {
  available: { id: "available", label: "Disponível", shortLabel: "Disp.", color: "#4ade80" },
  scarce: { id: "scarce", label: "Escasso", shortLabel: "Escasso", color: "#fbbf24" },
  depleted: { id: "depleted", label: "Esgotado", shortLabel: "Esgot.", color: "#71717a" },
};

export const HEX_RESERVE_KEYS: MapHexResourceKey[] = [
  "water",
  "plants",
  "animals",
  "wood",
  "minerals",
  "biomass",
];

export const HEX_RESERVE_META: Record<
  MapHexResourceKey,
  { key: MapHexResourceKey; label: string; color: string }
> = {
  water: { key: "water", label: "Água", color: "#38bdf8" },
  plants: { key: "plants", label: "Plantas", color: "#84cc16" },
  animals: { key: "animals", label: "Animais", color: "#f59e0b" },
  wood: { key: "wood", label: "Madeira", color: "#b45309" },
  minerals: { key: "minerals", label: "Minerais", color: "#94a3b8" },
  biomass: { key: "biomass", label: "Biomassa", color: "#f43f5e" },
};

export function hexKey(q: number, r: number): string {
  return `${Math.trunc(q)}_${Math.trunc(r)}`;
}

export function parseHexKey(key: string): { q: number; r: number } | null {
  const m = /^(-?\d+)_(-?\d+)$/.exec(key.trim());
  if (!m) return null;
  const q = Number(m[1]);
  const r = Number(m[2]);
  if (!Number.isInteger(q) || !Number.isInteger(r)) return null;
  return { q, r };
}

export function axialToLatLng(
  q: number,
  r: number,
  radius = HEX_RADIUS,
  origin: CampaignMapPoint = HEX_ORIGIN
): CampaignMapPoint {
  const x = radius * Math.sqrt(3) * (q + r / 2);
  const y = radius * 1.5 * r;
  return {
    lat: Number((origin.lat - y).toFixed(4)),
    lng: Number((origin.lng + x).toFixed(4)),
  };
}

function cubeRound(qf: number, rf: number): { q: number; r: number } {
  const sf = -qf - rf;
  let rq = Math.round(qf);
  let rr = Math.round(rf);
  const rs = Math.round(sf);

  const qDiff = Math.abs(rq - qf);
  const rDiff = Math.abs(rr - rf);
  const sDiff = Math.abs(rs - sf);

  if (qDiff > rDiff && qDiff > sDiff) {
    rq = -rr - rs;
  } else if (rDiff > sDiff) {
    rr = -rq - rs;
  }
  return { q: rq === 0 ? 0 : rq, r: rr === 0 ? 0 : rr };
}

export function latLngToAxial(
  lat: number,
  lng: number,
  radius = HEX_RADIUS,
  origin: CampaignMapPoint = HEX_ORIGIN
): { q: number; r: number } {
  const x = lng - origin.lng;
  const y = origin.lat - lat;
  const qf = ((Math.sqrt(3) / 3) * x - (1 / 3) * y) / radius;
  const rf = ((2 / 3) * y) / radius;
  return cubeRound(qf, rf);
}

export function hexPolygonVertices(
  q: number,
  r: number,
  radius = HEX_RADIUS,
  origin: CampaignMapPoint = HEX_ORIGIN,
  scale = 1
): CampaignMapPoint[] {
  const center = axialToLatLng(q, r, radius, origin);
  const effectiveRadius = radius * scale;
  const vertices: CampaignMapPoint[] = [];
  for (let i = 0; i < 6; i++) {
    const angleRad = ((60 * i + 30) * Math.PI) / 180;
    vertices.push({
      lat: Number((center.lat + effectiveRadius * Math.sin(angleRad)).toFixed(4)),
      lng: Number((center.lng + effectiveRadius * Math.cos(angleRad)).toFixed(4)),
    });
  }
  return vertices;
}

const AXIAL_DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];

export function hexNeighbors(
  q: number,
  r: number
): Array<{ q: number; r: number; key: string }> {
  return AXIAL_DIRECTIONS.map(([dq, dr]) => {
    const nq = q + dq;
    const nr = r + dr;
    return { q: nq, r: nr, key: hexKey(nq, nr) };
  });
}

export function hexDistance(
  a: { q: number; r: number },
  b: { q: number; r: number }
): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr));
}

export function computeFrontierHexes(
  exploredKeys: Iterable<string>,
  maxCoord = 25
): Array<{ q: number; r: number; key: string }> {
  const explored = new Set<string>(exploredKeys);
  if (!explored.size) explored.add("0_0");

  const frontierMap = new Map<string, { q: number; r: number; key: string }>();
  for (const key of explored) {
    const parsed = parseHexKey(key);
    if (!parsed) continue;
    for (const neighbor of hexNeighbors(parsed.q, parsed.r)) {
      if (explored.has(neighbor.key)) continue;
      if (Math.abs(neighbor.q) > maxCoord || Math.abs(neighbor.r) > maxCoord) continue;
      if (!frontierMap.has(neighbor.key)) {
        frontierMap.set(neighbor.key, neighbor);
      }
    }
  }

  return Array.from(frontierMap.values()).sort((a, b) => a.q - b.q || a.r - b.r);
}

export function hexHasAvailableResource(
  hex: Pick<CampaignMapHex, "resources" | "looted">,
  resource: MapHexResourceKey
): boolean {
  if (hex.looted) return false;
  const status = hex.resources?.[resource];
  return status === "available" || status === "scarce";
}

export function pinMatchesResource(
  pin: Pick<CampaignMapPin, "category" | "resourceStatus">,
  resource: MapHexResourceKey
): boolean {
  if (pin.resourceStatus === "depleted") return false;
  if (resource === "water") return pin.category === "water";
  if (resource === "animals") return pin.category === "animals" || pin.category === "hunt";
  return pin.category === "resources";
}

function perpendicularDistance(
  pt: CampaignMapPoint,
  lineStart: CampaignMapPoint,
  lineEnd: CampaignMapPoint
): number {
  const dx = lineEnd.lng - lineStart.lng;
  const dy = lineEnd.lat - lineStart.lat;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(pt.lng - lineStart.lng, pt.lat - lineStart.lat);
  const t = Math.max(
    0,
    Math.min(1, ((pt.lng - lineStart.lng) * dx + (pt.lat - lineStart.lat) * dy) / lenSq)
  );
  const projLng = lineStart.lng + t * dx;
  const projLat = lineStart.lat + t * dy;
  return Math.hypot(pt.lng - projLng, pt.lat - projLat);
}

function ramerDouglasPeucker(
  points: CampaignMapPoint[],
  epsilon: number
): CampaignMapPoint[] {
  if (points.length < 3) return points;
  let maxDist = 0;
  let index = 0;
  const end = points.length - 1;
  for (let i = 1; i < end; i++) {
    const dist = perpendicularDistance(points[i], points[0], points[end]);
    if (dist > maxDist) {
      maxDist = dist;
      index = i;
    }
  }
  if (maxDist > epsilon) {
    const left = ramerDouglasPeucker(points.slice(0, index + 1), epsilon);
    const right = ramerDouglasPeucker(points.slice(index), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [points[0], points[end]];
}

function chaikinPass(points: CampaignMapPoint[]): CampaignMapPoint[] {
  if (points.length < 3) return points;
  const out: CampaignMapPoint[] = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    out.push({
      lat: Number((0.75 * p0.lat + 0.25 * p1.lat).toFixed(4)),
      lng: Number((0.75 * p0.lng + 0.25 * p1.lng).toFixed(4)),
    });
    out.push({
      lat: Number((0.25 * p0.lat + 0.75 * p1.lat).toFixed(4)),
      lng: Number((0.25 * p0.lng + 0.75 * p1.lng).toFixed(4)),
    });
  }
  out.push(points[points.length - 1]);
  return out;
}

export function smoothSketchPoints(
  points: CampaignMapPoint[],
  maxPoints = 290
): CampaignMapPoint[] {
  if (points.length < 3) return points;
  const simplified = ramerDouglasPeucker(points, 1.8);
  const smoothed = simplified.length >= 3 ? chaikinPass(simplified) : simplified;

  if (smoothed.length <= maxPoints) return smoothed;
  const cap = Math.max(2, maxPoints);
  const result: CampaignMapPoint[] = [];
  const step = (smoothed.length - 1) / (cap - 1);
  for (let i = 0; i < cap - 1; i++) {
    result.push(smoothed[Math.round(i * step)]);
  }
  result.push(smoothed[smoothed.length - 1]);
  return result;
}
