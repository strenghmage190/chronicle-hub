export type CampaignMapSkinId =
  | "ordem_paranormal"
  | "assimilacao"
  | "etmos"
  | "beyonders"
  | "vtm_v5"
  | "vtm_v20"
  | "generic";

const SKIN_META: Record<CampaignMapSkinId, { label: string; hudClass: string }> = {
  ordem_paranormal: {
    label: "Planta Tática · Ordo Realitas",
    hudClass: "map-skin-ordem",
  },
  assimilacao: {
    label: "Cartografia de Campo · Assimilação",
    hudClass: "map-skin-assimilacao",
  },
  etmos: {
    label: "Mapa Urbano · Etmos",
    hudClass: "map-skin-etmos",
  },
  beyonders: {
    label: "Carta Vitoriana · Beyonders",
    hudClass: "map-skin-beyonders",
  },
  vtm_v5: {
    label: "Mapa de Domínios · V5",
    hudClass: "map-skin-vampire",
  },
  vtm_v20: {
    label: "Mapa de Domínios · V20",
    hudClass: "map-skin-vampire",
  },
  generic: {
    label: "Mesa de Cartografia",
    hudClass: "map-skin-generic",
  },
};

export function getCampaignMapSkin(system?: string | null): {
  id: CampaignMapSkinId;
  label: string;
  hudClass: string;
} {
  const key = (system ?? "generic") as CampaignMapSkinId;
  const resolved = key in SKIN_META ? key : "generic";
  return {
    id: resolved,
    ...SKIN_META[resolved],
  };
}

/**
 * Calcula o centroide aritmético de uma zona poligonal para posicionar o rótulo no mapa.
 */
export function computeZoneCentroid(
  points: ReadonlyArray<{ lat: number; lng: number }> | undefined,
  fallbackLat: number,
  fallbackLng: number
): [number, number] {
  if (!Array.isArray(points) || points.length === 0) {
    return [fallbackLat, fallbackLng];
  }
  let sumLat = 0;
  let sumLng = 0;
  let count = 0;
  for (const pt of points) {
    if (Number.isFinite(pt?.lat) && Number.isFinite(pt?.lng)) {
      sumLat += pt.lat;
      sumLng += pt.lng;
      count += 1;
    }
  }
  if (count === 0) return [fallbackLat, fallbackLng];
  return [sumLat / count, sumLng / count];
}
