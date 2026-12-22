import { describe, expect, it } from "vitest";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
  TimelineEvent,
} from "@/lib/v5/types";
import { buildWorldGraph, getConnectedNeighborhood } from "./worldGraph";

const baseFaction: CampaignFaction = {
  id: "fac-1",
  campaignId: "c-1",
  name: "Camarilla",
  crestUrl: null,
  philosophy: "",
  leaderName: "Príncipe",
  territories: "",
  isVisible: true,
};

const hiddenLocation: CampaignLocation = {
  id: "loc-secret",
  campaignId: "c-1",
  name: "Cripta Oculta",
  district: "",
  imageUrl: null,
  factionId: "fac-1",
  controllerNpcId: null,
  rules: "",
  description: "",
  isVisible: false,
};

const partialNpc: NpcComposite = {
  id: "npc-partial",
  campaignId: "c-1",
  name: "Vulto",
  avatarUrl: null,
  visibilityState: "partial",
  status: "alive",
  relationship: "unknown",
  details: {
    campaignId: "c-1",
    npcId: "npc-partial",
    roleTitle: "Espião Secreto",
    affiliation: "Sabbat",
    factionId: "fac-1",
    locationId: "loc-secret",
    publicBio: "",
  },
};

const publicEvent: TimelineEvent = {
  id: "ev-1",
  campaignId: "c-1",
  era: "Noites Modernas",
  orderIndex: 10,
  inGameDate: "",
  title: "Reunião no Elísio",
  eventType: "political",
  summary: "",
  linkedNpcIds: ["npc-partial"],
  linkedLocationIds: ["loc-secret"],
  linkedFactionIds: ["fac-1"],
  isVisible: true,
};

describe("worldGraph", () => {
  it("respeita Névoa de Guerra para jogadores (sem vazar detalhes parciais ou nós ocultos)", () => {
    const graph = buildWorldGraph({
      campaignId: "c-1",
      npcs: [partialNpc],
      factions: [baseFaction],
      locations: [hiddenLocation],
      events: [publicEvent],
      isStoryteller: false,
    });

    expect(graph.nodes.map((n) => n.id)).toEqual(["faction:fac-1", "npc:npc-partial", "event:ev-1"]);
    const partialNode = graph.nodes.find((n) => n.id === "npc:npc-partial");
    expect(partialNode?.subtitle).toBe("Em investigação");
    // Jogador NÃO recebe arestas derivadas de details do NPC partial nem para loc-secret
    expect(graph.edges.some((e) => e.from === "npc:npc-partial")).toBe(false);
    expect(graph.edges.some((e) => e.to === "location:loc-secret")).toBe(false);
  });

  it("inclui todos os nós e conexões para o Mestre e calcula vizinhança de 1 salto", () => {
    const graph = buildWorldGraph({
      campaignId: "c-1",
      npcs: [partialNpc],
      factions: [baseFaction],
      locations: [hiddenLocation],
      events: [publicEvent],
      isStoryteller: true,
    });

    expect(graph.nodes).toHaveLength(4);
    expect(graph.edges.some((e) => e.from === "npc:npc-partial" && e.to === "faction:fac-1")).toBe(true);

    const hood = getConnectedNeighborhood("faction:fac-1", graph.edges);
    expect(hood.nodeIds.has("npc:npc-partial")).toBe(true);
    expect(hood.nodeIds.has("location:loc-secret")).toBe(true);
  });
});
