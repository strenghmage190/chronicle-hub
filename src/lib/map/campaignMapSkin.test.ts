import { describe, expect, it } from "vitest";
import { computeZoneCentroid, getCampaignMapSkin } from "./campaignMapSkin";

describe("campaignMapSkin", () => {
  it("mapeia todos os sistemas para suas skins de cartografia e usa fallback seguro", () => {
    expect(getCampaignMapSkin("ordem_paranormal").id).toBe("ordem_paranormal");
    expect(getCampaignMapSkin("assimilacao").hudClass).toBe("map-skin-assimilacao");
    expect(getCampaignMapSkin("etmos").label).toContain("Etmos");
    expect(getCampaignMapSkin("beyonders").hudClass).toBe("map-skin-beyonders");
    expect(getCampaignMapSkin("vtm_v5").hudClass).toBe("map-skin-vampire");
    expect(getCampaignMapSkin("vtm_v20").hudClass).toBe("map-skin-vampire");
    expect(getCampaignMapSkin("desconhecido").id).toBe("generic");
    expect(getCampaignMapSkin(undefined).id).toBe("generic");
  });

  it("calcula centroide aritmético de polígonos com fallback para círculos/vazios", () => {
    expect(computeZoneCentroid([], 10, 20)).toEqual([10, 20]);
    expect(computeZoneCentroid(undefined, -5, -40)).toEqual([-5, -40]);
    expect(
      computeZoneCentroid(
        [
          { lat: 0, lng: 0 },
          { lat: 10, lng: 0 },
          { lat: 10, lng: 10 },
          { lat: 0, lng: 10 },
        ],
        99,
        99
      )
    ).toEqual([5, 5]);
  });
});
