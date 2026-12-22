import type { MapTravelMode } from "@/lib/v5/types";

export const MAP_TRAVEL_MODES: Record<
  MapTravelMode,
  { label: string; speedMetersPerMin: number }
> = {
  walk: { label: "A pé", speedMetersPerMin: 75 }, // 4.5 km/h
  stealth: { label: "Furtivo / Busca", speedMetersPerMin: 36.67 }, // 2.2 km/h
  horse: { label: "Montaria / Bici", speedMetersPerMin: 200 }, // 12 km/h
  car: { label: "Veículo", speedMetersPerMin: 750 }, // 45 km/h
  boat: { label: "Embarcação", speedMetersPerMin: 300 }, // 18 km/h
};

export const MAP_TERRAIN_PRESETS: { factor: number; label: string }[] = [
  { factor: 0.7, label: "Estrada livre (0,7×)" },
  { factor: 1, label: "Urbano / Padrão (1,0×)" },
  { factor: 1.5, label: "Mata / Escombros (1,5×)" },
  { factor: 2.2, label: "Terreno hostil (2,2×)" },
];

export function clampTerrainFactor(value?: number | null): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 1;
  return Math.max(0.25, Math.min(4, Math.round(value * 100) / 100));
}

export function normalizeTravelMode(mode?: string | null): MapTravelMode {
  if (
    mode === "walk" ||
    mode === "stealth" ||
    mode === "horse" ||
    mode === "car" ||
    mode === "boat"
  ) {
    return mode;
  }
  return "walk";
}

export function estimateTravelTimeMinutes(
  meters: number,
  mode?: MapTravelMode | null,
  terrainFactor?: number | null
): number {
  if (!Number.isFinite(meters) || meters <= 0) return 0;
  const resolvedMode = normalizeTravelMode(mode);
  const speed = MAP_TRAVEL_MODES[resolvedMode].speedMetersPerMin;
  const factor = clampTerrainFactor(terrainFactor);
  return Math.max(0, Math.round((meters / speed) * factor));
}

export function formatDistanceMeters(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return "0 m";
  if (meters < 1000) return `${Math.round(meters)} m`;
  const km = (meters / 1000).toFixed(2).replace(".", ",");
  return `${km} km`;
}

export function formatTravelDuration(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return "< 1 min";
  const rounded = Math.round(minutes);
  if (rounded < 60) return `${rounded} min`;
  const hours = Math.floor(rounded / 60);
  const remMin = rounded % 60;
  if (hours < 24) {
    return remMin > 0 ? `${hours}h ${remMin}min` : `${hours}h`;
  }
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
}

export function summarizeRouteTravel(
  meters: number,
  mode?: MapTravelMode | null,
  terrainFactor?: number | null
): {
  distanceLabel: string;
  durationLabel: string;
  minutes: number;
  mode: MapTravelMode;
  modeLabel: string;
  terrainFactor: number;
} {
  const resolvedMode = normalizeTravelMode(mode);
  const factor = clampTerrainFactor(terrainFactor);
  const minutes = estimateTravelTimeMinutes(meters, resolvedMode, factor);
  return {
    distanceLabel: formatDistanceMeters(meters),
    durationLabel: formatTravelDuration(minutes),
    minutes,
    mode: resolvedMode,
    modeLabel: MAP_TRAVEL_MODES[resolvedMode].label,
    terrainFactor: factor,
  };
}
