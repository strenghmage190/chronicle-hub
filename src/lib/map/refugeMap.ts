export const REFUGE_TERRAINS = {
  clear: { label: "Terreno limpo", fill: "var(--bg-surface)" },
  fertile: { label: "Solo fértil", fill: "#3e3221" },
  water: { label: "Água / Córrego", fill: "#203c40" },
  woods: { label: "Mata", fill: "#263822" },
  stone: { label: "Pedra", fill: "#3f4240" },
  wall: { label: "Muralha", fill: "#4e372e" },
} as const;

export type RefugeTerrain = keyof typeof REFUGE_TERRAINS;

export function refugeMapId(sheetId: string) {
  return `refuge_${sheetId}`;
}

export function refugeSheetId(mapId: string | null | undefined) {
  return mapId?.match(/^refuge_([a-zA-Z0-9_-]{1,73})$/)?.[1] ?? null;
}
