import { expect, it } from "vitest";
import { DEFAULT_MAP_CONFIG, DEFAULT_MAP_FOG } from "@/lib/firebase/map";
import type { CampaignMapPin } from "@/lib/v5/types";
import { tablePins } from "./tablePins";

const pin: CampaignMapPin = {
  id: "a", campaignId: "one", label: "Praça", subtitle: "", description: "",
  lat: 0, lng: 0, color: "#fff", category: "city", isVisible: true,
  locationId: null, factionId: null, npcId: null,
};
const clear = { ...DEFAULT_MAP_FOG, enabled: false };

it("accepts legacy public pins only after the background and fog arrive", () => {
  expect(tablePins([pin], "one", "main", undefined, clear)).toEqual([]);
  expect(tablePins([pin], "one", "main", DEFAULT_MAP_CONFIG, undefined)).toEqual([]);
  expect(tablePins([pin], "one", "main", DEFAULT_MAP_CONFIG, clear)).toEqual([pin]);
});

it("keeps other campaigns, maps, hidden layers and private pins off the shared display", () => {
  const variants: Partial<CampaignMapPin>[] = [
    { campaignId: "two" }, { mapId: "player_map" }, { layer: "political" },
    { isSecret: true }, { visibilityMode: "hidden" }, { isVisible: false },
  ];
  const pins = variants.map(fields => ({ ...pin, ...fields }));
  expect(tablePins(pins, "one", "main", { ...DEFAULT_MAP_CONFIG, hiddenLayers: ["political"] }, clear)).toEqual([]);
});

it("applies the most recent fog stroke and honors always-visible pins", () => {
  const fog = { ...clear, enabled: true, strokes: [
    { id: "a", lat: 0, lng: 0, radius: 10, mode: "reveal" as const },
    { id: "b", lat: 0, lng: 0, radius: 5, mode: "hide" as const },
  ] };
  const beacon = { ...pin, id: "b", visibilityMode: "always_visible" as const };
  const outer = { ...pin, id: "c", lng: 7 };
  expect(tablePins([pin, beacon, outer], "one", "main", { ...DEFAULT_MAP_CONFIG, mode: "image" }, fog)).toEqual([beacon, outer]);
});
