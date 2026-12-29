import { describe, expect, it } from "vitest";
import { sharedChronicle, type SharedRows } from "@/lib/export/sharedChronicle";
import type { CampaignMapZone } from "@/lib/v5/types";
import { mergeCampaignMapZones } from "./campaigns";

function makeZone(id: string, name: string): CampaignMapZone {
  return {
    id,
    campaignId: "camp-1",
    name,
    factionId: null,
    color: "#8b1e24",
    lat: -23.55,
    lng: -46.63,
    radius: 500,
    notes: "",
    isVisible: true,
  };
}

describe("mergeCampaignMapZones", () => {
  it("prioritizes territories on duplicate ids, appends unique legacy zones in order, and does not mutate inputs", () => {
    const territoryA = makeZone("z-1", "Território Atualizado");
    const territoryB = makeZone("z-2", "Domínio Novo");
    const legacyA = makeZone("z-1", "Zona Legada Sobrescrita");
    const legacyC = makeZone("z-3", "Zona Legada Exclusiva");
    const legacyD = makeZone("z-4", "Outra Zona Legada");

    const territories = [territoryA, territoryB];
    const legacyZones = [legacyA, legacyC, legacyD];

    const merged = mergeCampaignMapZones(legacyZones, territories);

    expect(merged).toEqual([territoryA, territoryB, legacyC, legacyD]);
    expect(territories).toEqual([territoryA, territoryB]);
    expect(legacyZones).toEqual([legacyA, legacyC, legacyD]);
    expect(merged).not.toBe(territories);
    expect(merged).not.toBe(legacyZones);
  });

  it("handles empty legacyZones or empty territories", () => {
    const z1 = makeZone("z-1", "Zona 1");
    const z2 = makeZone("z-2", "Zona 2");

    expect(mergeCampaignMapZones([], [z1, z2])).toEqual([z1, z2]);
    expect(mergeCampaignMapZones([z1, z2], [])).toEqual([z1, z2]);
    expect(mergeCampaignMapZones([], [])).toEqual([]);
  });
});

describe("sharedChronicle map privacy policy", () => {
  it("returns empty mapZones and mapTerritories even when zones and territories are passed in input", () => {
    const rows = {
      characters: [],
      npcs: [],
      factions: [],
      locations: [],
      sessions: [],
      timelineEvents: [],
      documents: [],
      mapPins: [],
      familyTrees: [],
      homebrewItems: [],
      mapZones: [makeZone("z-legacy", "Zona Visível")],
      mapTerritories: [makeZone("z-terr", "Território Visível")],
    } as unknown as SharedRows;

    const result = sharedChronicle({ id: "camp-1", name: "Crônica" }, rows);

    expect(result.mapZones).toEqual([]);
    expect(result.mapTerritories).toEqual([]);
  });
});
