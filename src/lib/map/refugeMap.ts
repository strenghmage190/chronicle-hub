import { hexKey, hexNeighbors, parseHexKey } from "./hexGrid";

export const REFUGE_TERRAINS = {
  clear: { label: "Terreno limpo", fill: "var(--bg-surface)" },
  grass: { label: "Gramado / Mato baixo", fill: "#334127" },
  fertile: { label: "Solo fértil / Terra arada", fill: "#4c3627" },
  water: { label: "Água / Lago", fill: "#203c40" },
  woods: { label: "Mata densa", fill: "#263822" },
  mud: { label: "Barro", fill: "#3c3026" },
  stone: { label: "Pedra / Cascalho", fill: "#3f4240" },
  ruin: { label: "Ruínas", fill: "#4b413b" },
  wall: { label: "Muralha", fill: "#4e372e" },
} as const;

export const REFUGE_FORTIFICATIONS = {
  none: "Sem fortificação",
  fence: "Cerca de madeira",
  wall: "Muro de sucata",
  gate: "Portão",
} as const;

export type RefugeTerrain = keyof typeof REFUGE_TERRAINS;
export type RefugeFortification = keyof typeof REFUGE_FORTIFICATIONS;
export type RefugeSector = {
  refugeTerrain: RefugeTerrain;
  hasRoad: boolean;
  hasRiver: boolean;
  fortification: RefugeFortification;
  notes: string;
};
export type RefugeSectors = Record<string, RefugeSector>;

export const EMPTY_REFUGE_SECTOR: RefugeSector = {
  refugeTerrain: "clear",
  hasRoad: false,
  hasRiver: false,
  fortification: "none",
  notes: "",
};

export function normalizeRefugeSector(raw: Partial<RefugeSector> | undefined): RefugeSector {
  const terrain = raw?.refugeTerrain ?? "clear";
  const fort = raw?.fortification ?? (terrain === "wall" ? "wall" : "none");
  return {
    refugeTerrain: Object.hasOwn(REFUGE_TERRAINS, terrain) ? terrain : "clear",
    fortification: Object.hasOwn(REFUGE_FORTIFICATIONS, fort) ? fort : "none",
    hasRoad: raw?.hasRoad === true,
    hasRiver: raw?.hasRiver === true,
    notes: typeof raw?.notes === "string" ? raw.notes.slice(0, 500) : "",
  };
}

export function refugeMapId(sheetId: string) {
  return `refuge_${sheetId}`;
}

export function refugeSheetId(mapId: string | null | undefined) {
  return mapId?.match(/^refuge_([a-zA-Z0-9_-]{1,73})$/)?.[1] ?? null;
}

export function refugeConnections(sectors: RefugeSectors, q: number, r: number, line: "hasRoad" | "hasRiver") {
  const key = hexKey(q, r);
  if (!(sectors[key]?.[line] || (key === "0_0" && line === "hasRoad"))) return [];
  return hexNeighbors(q, r).filter((neighbor) => sectors[neighbor.key]?.[line] ||
    (neighbor.key === "0_0" && line === "hasRoad"));
}

export function refugeRoadAccess(sectors: RefugeSectors): ReadonlySet<string> {
  const connected = new Set(["0_0"]);
  const pending = ["0_0"];
  for (const key of pending) {
    const coords = parseHexKey(key)!;
    for (const neighbor of refugeConnections(sectors, coords.q, coords.r, "hasRoad")) {
      if (connected.has(neighbor.key)) continue;
      connected.add(neighbor.key);
      pending.push(neighbor.key);
    }
  }
  return connected;
}

export function normalizeMapId(value: unknown): string {
  if (typeof value !== "string") return "main";
  const trimmed = value.trim().slice(0, 80);
  if (/^(main|player_map|sub_[a-zA-Z0-9_-]+)$/.test(trimmed) || refugeSheetId(trimmed)) return trimmed;
  return "main";
}
