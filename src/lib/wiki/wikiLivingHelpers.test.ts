import { describe, expect, it } from "vitest";
import type { CampaignMapPin, NpcComposite } from "@/lib/v5/types";
import {
  buildLocationMapHref,
  wikiShelf,
  extractStandingFromTags,
  getNpcImpression,
  preserveInternalStandingTag,
  resolveFactionStanding,
  stripInternalWikiTags,
  withFactionStandingTag,
} from "./wikiLivingHelpers";

function makeNpc(id: string, relationship: NpcComposite["relationship"], factionId: string): NpcComposite {
  return {
    id,
    campaignId: "c1",
    name: `NPC ${id}`,
    avatarUrl: null,
    visibilityState: "revealed",
    status: "alive",
    relationship,
    details: {
      campaignId: "c1",
      npcId: id,
      roleTitle: "",
      affiliation: "",
      factionId,
      locationId: null,
      publicBio: "",
    },
  };
}

describe("wikiLivingHelpers — standing de facção e tags internas", () => {
  it("extrai, atualiza e oculta tags rel:* mantendo tags visíveis intactas", () => {
    expect(extractStandingFromTags(["Sindicato", "rel:tensa"])).toBe("tense");
    expect(withFactionStandingTag(["Sindicato", "rel:aliada"], "hostile")).toEqual([
      "rel:hostil",
      "Sindicato",
    ]);
    expect(stripInternalWikiTags(["rel:hostil", "Sindicato"])).toEqual(["Sindicato"]);
    expect(preserveInternalStandingTag(["rel:tensa", "Antiga"], ["Nova"])).toEqual([
      "rel:tensa",
      "Nova",
    ]);
  });

  it("infere relação da facção pelos NPCs membros quando não há tag explícita", () => {
    expect(
      resolveFactionStanding(
        { id: "f1", tags: [] },
        [makeNpc("n1", "ally", "f1"), makeNpc("n2", "hostile", "f1")]
      )
    ).toBe("tense");

    expect(
      resolveFactionStanding({ id: "f1", tags: [] }, [makeNpc("n1", "hostile", "f1")])
    ).toBe("hostile");

    expect(
      resolveFactionStanding({ id: "f1", tags: ["rel:aliada"] }, [makeNpc("n1", "hostile", "f1")])
    ).toBe("ally");
  });
});

describe("getNpcImpression & buildLocationMapHref", () => {
  it("retorna frase curta de impressão do NPC", () => {
    expect(
      getNpcImpression({
        quote: "Voz rouca, sempre cheirando a ervas secas.",
        roleTitle: "Boticária",
      })
    ).toBe("Voz rouca, sempre cheirando a ervas secas.");
  });

  it("monta link direto para o mapa usando mapId quando há pin vinculado", () => {
    const pins: CampaignMapPin[] = [
      {
        id: "p1",
        campaignId: "c1",
        mapId: "porto",
        lat: 0,
        lng: 0,
        label: "Docas",
        subtitle: "",
        description: "",
        category: "shelter",
        color: "#c89b54",
        locationId: "loc-1",
        factionId: null,
        npcId: null,
        isVisible: true,
      },
    ];
    expect(buildLocationMapHref("c1", "loc-1", pins)).toBe(
      "/c/c1/map?map=porto&location=loc-1"
    );
    expect(buildLocationMapHref("c1", "loc-2", pins)).toBe("/c/c1/map?location=loc-2");
  });
});

it("ordena o acervo pessoal sem ressuscitar itens fora da lista autorizada", () => {
  const items = [{id:"a"},{id:"b"}];
  expect(wikiShelf(items,["b","oculto","a","b"])).toEqual([items[1],items[0]]);
  expect(wikiShelf(items,[])).toEqual([]);
});
