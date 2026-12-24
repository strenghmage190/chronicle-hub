import { hexDistance, latLngToAxial } from "./hexGrid";
import type {
  CampaignMapBounds,
  CampaignMapPoint,
  MapHexOverlay,
} from "@/lib/v5/types";

const METERS_PER_DEGREE = (Math.PI * 6371000) / 180;
const MAX_CELLS = 600;

export function normalizeHexOverlay(
  value: unknown,
  mode: "geo" | "image",
): MapHexOverlay | null {
  if (
    (mode !== "geo" && mode !== "image") ||
    !value ||
    typeof value !== "object"
  )
    return null;
  const {
    originLat,
    originLng,
    spacingMeters,
    mode: gridMode,
  } = value as Partial<MapHexOverlay>;
  if (
    gridMode !== mode ||
    typeof originLat !== "number" ||
    !Number.isFinite(originLat) ||
    typeof originLng !== "number" ||
    !Number.isFinite(originLng) ||
    typeof spacingMeters !== "number" ||
    !Number.isFinite(spacingMeters) ||
    spacingMeters < 0.5 ||
    spacingMeters > 100000 ||
    (mode === "geo" &&
      (Math.abs(originLat) > 85 || Math.abs(originLng) > 180)) ||
    (mode === "image" &&
      (originLat < 0 ||
        originLat > 20000 ||
        originLng < 0 ||
        originLng > 20000))
  )
    return null;

  return { mode, originLat, originLng, spacingMeters };
}

function overlayFrame(
  grid: MapHexOverlay,
  longitude: number,
  pixelsPerMeter?: number | null,
) {
  const scale = grid.mode === "geo" ? 1 : pixelsPerMeter;
  if (!scale || !Number.isFinite(scale) || scale <= 0) return null;
  const northScale = grid.mode === "geo" ? METERS_PER_DEGREE : 1 / scale;
  const eastScale =
    grid.mode === "geo"
      ? northScale * Math.cos((grid.originLat * Math.PI) / 180)
      : northScale;
  const originLng =
    grid.mode === "geo"
      ? grid.originLng + 360 * Math.round((longitude - grid.originLng) / 360)
      : grid.originLng;
  return {
    northScale,
    eastScale,
    originLng,
    radius: grid.spacingMeters / Math.sqrt(3),
  };
}

function cellVertices(
  grid: MapHexOverlay,
  frame: NonNullable<ReturnType<typeof overlayFrame>>,
  x: number,
  y: number,
) {
  return Array.from({ length: 6 }, (_, corner) => {
    const angle = Math.PI / 6 + (corner * Math.PI) / 3;
    return {
      lat:
        grid.originLat +
        (y + frame.radius * Math.sin(angle)) / frame.northScale,
      lng:
        frame.originLng +
        (x + frame.radius * Math.cos(angle)) / frame.eastScale,
    };
  });
}

export function hexOverlayCell(
  grid: MapHexOverlay,
  point: CampaignMapPoint,
  pixelsPerMeter?: number | null,
) {
  const frame = overlayFrame(grid, point.lng, pixelsPerMeter);
  if (!frame) return null;
  const { q, r } = latLngToAxial(
    (point.lat - grid.originLat) * frame.northScale,
    (point.lng - frame.originLng) * frame.eastScale,
    frame.radius,
    { lat: 0, lng: 0 },
  );
  return {
    q,
    r,
    vertices: cellVertices(
      grid,
      frame,
      grid.spacingMeters * (q + r / 2),
      -r * 1.5 * frame.radius,
    ),
  };
}

export function hexOverlaySteps(
  grid: MapHexOverlay,
  start: CampaignMapPoint,
  end: CampaignMapPoint,
  pixelsPerMeter?: number | null,
) {
  const first = hexOverlayCell(grid, start, pixelsPerMeter);
  const last = hexOverlayCell(grid, end, pixelsPerMeter);
  return first && last ? hexDistance(first, last) : null;
}

export function hexOverlayCells(
  grid: MapHexOverlay,
  bounds: CampaignMapBounds,
  pixelsPerMeter?: number | null,
): CampaignMapPoint[][] {
  const frame = overlayFrame(
    grid,
    (bounds.west + bounds.east) / 2,
    pixelsPerMeter,
  );
  if (!frame) return [];
  const { northScale, eastScale, originLng, radius } = frame;
  const stepX = grid.spacingMeters;
  const stepY = radius * 1.5;
  const south = (bounds.south - grid.originLat) * northScale;
  const north = (bounds.north - grid.originLat) * northScale;
  const west = (bounds.west - originLng) * eastScale;
  const east = (bounds.east - originLng) * eastScale;
  const firstRow = Math.ceil((south - radius) / stepY);
  const lastRow = Math.floor((north + radius) / stepY);
  const rows = lastRow - firstRow + 1;
  const columns = Math.ceil((east - west) / stepX) + 2;
  if (
    !Number.isFinite(rows * columns) ||
    rows <= 0 ||
    columns <= 0 ||
    rows * columns > MAX_CELLS
  )
    return [];

  const cells: CampaignMapPoint[][] = [];
  for (let row = firstRow; row <= lastRow; row += 1) {
    const offset = (Math.abs(row % 2) * stepX) / 2;
    const firstColumn = Math.ceil((west - offset - stepX / 2) / stepX);
    const lastColumn = Math.floor((east - offset + stepX / 2) / stepX);
    for (let col = firstColumn; col <= lastColumn; col += 1) {
      const x = offset + col * stepX;
      const y = row * stepY;
      cells.push(cellVertices(grid, frame, x, y));
    }
  }
  return cells;
}
