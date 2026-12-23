import { isPointRevealedByFog, normalizeMapId, normalizeMapLayer } from "@/lib/firebase/map";
import type { CampaignMapConfig, CampaignMapFog, CampaignMapPin } from "@/lib/v5/types";

// No owner exception on a shared display. The GM may own hidden markers.
export function tablePins(
  pins: CampaignMapPin[], campaign: string, mapId: "main" | "player_map",
  config: CampaignMapConfig | undefined, fog: CampaignMapFog | undefined,
) {
  if (!config || !fog) return [];
  return pins.filter(pin =>
    pin.campaignId === campaign && normalizeMapId(pin.mapId) === mapId &&
    pin.isVisible === true && !pin.isSecret && pin.visibilityMode !== "hidden" &&
    !config.hiddenLayers?.includes(normalizeMapLayer(pin.layer, "general")) &&
    (pin.visibilityMode === "always_visible" ||
      isPointRevealedByFog(pin.lat, pin.lng, fog, mapId === "player_map" || config.mode === "image")));
}
