import { expect, it } from "vitest";
import {
  hexOverlayCell,
  hexOverlayCells,
  hexOverlaySteps,
  normalizeHexOverlay,
} from "./hexOverlay";

const imageGrid = {
  mode: "image" as const,
  originLat: 40,
  originLng: 100,
  spacingMeters: 4,
};
const bounds = { south: 0, west: 60, north: 85, east: 170 };

function centers(cells: ReturnType<typeof hexOverlayCells>) {
  return cells.map((cell) => ({
    lat: cell.reduce((sum, point) => sum + point.lat, 0) / 6,
    lng: cell.reduce((sum, point) => sum + point.lng, 0) / 6,
  }));
}

it("aplica a calibração da imagem e ancora o centro sem deslocamento", () => {
  const points = centers(hexOverlayCells(imageGrid, bounds, 10));
  const origin = points.find(
    (point) =>
      Math.abs(point.lat - 40) < 0.001 && Math.abs(point.lng - 100) < 0.001,
  );
  const neighbor = points.find(
    (point) =>
      Math.abs(point.lat - 40) < 0.001 && Math.abs(point.lng - 140) < 0.001,
  );
  expect(origin).toBeDefined();
  expect(neighbor).toBeDefined();
  expect(hexOverlayCells(imageGrid, bounds)).toEqual([]);
});

it("conserva o tamanho métrico no centro de uma grade geográfica e limita o custo ao afastar", () => {
  const grid = {
    mode: "geo" as const,
    originLat: -23,
    originLng: -46,
    spacingMeters: 250,
  };
  const points = centers(
    hexOverlayCells(grid, {
      south: -23.004,
      north: -22.996,
      west: -46.006,
      east: -45.994,
    }),
  );
  const row = points
    .filter((point) => Math.abs(point.lat + 23) < 0.00001)
    .sort((a, b) => a.lng - b.lng);
  expect(row).toHaveLength(5);
  const meters =
    (((row[1].lng - row[0].lng) * Math.PI) / 180) *
    6371000 *
    Math.cos((23 * Math.PI) / 180);
  expect(meters).toBeCloseTo(250);
  expect(
    hexOverlayCells(grid, { south: -70, north: 70, west: -150, east: 150 }),
  ).toEqual([]);
});

it("aceita coordenadas zero e evita misturar coordenadas geográficas e de imagem", () => {
  expect(
    normalizeHexOverlay({ ...imageGrid, originLat: 0, originLng: 0 }, "image"),
  ).toMatchObject({ originLat: 0, originLng: 0 });
  expect(normalizeHexOverlay(imageGrid, "geo")).toBeNull();
  expect(
    normalizeHexOverlay({ ...imageGrid, spacingMeters: NaN }, "image"),
  ).toBeNull();
  expect(normalizeHexOverlay(undefined, "image")).toBeNull();
});

it("identifica a célula do grupo e conta passos sem arredondar a distância métrica", () => {
  const start = { lat: 40, lng: 100 };
  const end = { lat: 40, lng: 205 };
  expect(hexOverlayCell(imageGrid, start, 10)).toMatchObject({ q: 0, r: 0 });
  expect(hexOverlaySteps(imageGrid, start, end, 10)).toBe(3);
  expect(hexOverlaySteps(imageGrid, start, { lat: 41, lng: 104 }, 10)).toBe(0);
  expect(hexOverlaySteps(imageGrid, start, end)).toBeNull();
});

it("mantém o grupo na mesma célula nas cópias de longitude do mapa", () => {
  const grid = {
    mode: "geo" as const,
    originLat: -23,
    originLng: -46,
    spacingMeters: 250,
  };
  const center = { lat: -23, lng: -46 };
  expect(hexOverlayCell(grid, center)).toMatchObject({ q: 0, r: 0 });
  expect(hexOverlaySteps(grid, center, { ...center, lng: 314 })).toBe(0);
});
