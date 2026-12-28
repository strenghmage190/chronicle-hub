import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { vi } from "vitest";
import type { TimelineEvent } from "@/lib/v5/types";
import { wikiStyle } from "@/lib/wiki/wikiStyle";
import WikiConnections from "./WikiConnections";
import type { WorldData } from "./worldData";
import { expect, test } from "vitest";
import { buildConnections, referencePatch } from "./wikiConnectionsData";
import type { Card } from "./WikiDesk";
import type { Article } from "./worldData";

const make = (id: string, name = id): Article => ({
  id,
  campaignId: "c",
  name,
  isVisible: true,
});
const source = {
  ...make("src"),
  factionId: "old",
  secondaryFactionIds: ["old", "new"],
  publicBio: "@{faction:old} e @Outro",
  visibilityState: "revealed" as const,
};
const articles = {
  npc: [source, make("solo")],
  location: [make("outside")].map((row) => ({ ...row, campaignId: "x" })),
  faction: [make("old", "Óleo"), make("new", "oleo")],
};
const card = {
  type: "alliance",
  id: "1",
  links: ["faction:new", "faction:old", "npc:src"],
  influence: 0,
  reputation: -4,
  title: "Pacto",
} as Card;
const data = buildConnections(
  "c",
  articles,
  [card, { ...card, type: "occupation", deleted: true }],
  [],
);
test("preserva direção, ignora removidos, separa órfãos e duplicados e filtra campanhas", () => {
  expect(data.edges.filter((e) => e.card).map((e) => [e.from, e.to])).toEqual([
    ["faction:new", "faction:old"],
    ["faction:new", "npc:src"],
  ]);
  expect(data.nodes.has("location:outside")).toBe(false);
  expect(data.orphans.map((n) => n.key)).toEqual(["npc:solo"]);
  expect(data.duplicates.map((n) => n.key)).toEqual([
    "faction:old",
    "faction:new",
  ]);
});
test("redireciona sem substituir texto livre, duplicar listas ou apagar a origem", () => {
  const result = referencePatch(data, "npc:src", "faction:old", "faction:new");
  expect(result?.patch).toEqual({
    factionId: "new",
    secondaryFactionIds: ["new"],
    publicBio: "@{faction:new} e @Outro",
  });
  expect(source.factionId).toBe("old");
  expect(referencePatch(data, "npc:src", "faction:old", "npc:solo")).toBeNull();
});
test("recusa alvo oculto, vínculos com o próprio registro e ciclos na árvore", () => {
  const network = buildConnections(
    "c",
    {
      ...articles,
      faction: [make("old"), { ...make("new"), isVisible: false }],
      location: [
        { ...make("l1"), parentLocationId: "l2" },
        make("l2"),
        { ...make("l3"), parentLocationId: "l1" },
      ],
    },
    [],
    [],
  );
  expect(
    referencePatch(network, "npc:src", "faction:old", "faction:new"),
  ).toBeNull();
  expect(
    referencePatch(network, "location:l1", "location:l2", "location:l1"),
  ).toBeNull();
  expect(
    referencePatch(network, "location:l1", "location:l2", "location:l3"),
  ).toBeNull();
});
test("preserva vínculos privados, rejeita alianças conflitantes e não trunca texto legado", () => {
  const faction = {
    ...make("base"),
    alliedFactionIds: ["old"],
    rivalFactionIds: ["new"],
  };
  const network = buildConnections(
    "c",
    {
      ...articles,
      faction: [...articles.faction, faction],
      npc: [{ ...source, publicBio: "@{faction:old}" + "x".repeat(25000) }],
    },
    [],
    [],
  );
  expect(
    referencePatch(network, "faction:base", "faction:old", "faction:new"),
  ).toBeNull();
  expect(
    referencePatch(network, "npc:src", "faction:old", "faction:new"),
  ).toBeNull();
});

const context = { campaign: { id: "c" }, isStoryteller: false };
vi.mock("@/components/providers/CampaignProvider", () => ({
  useCampaign: () => context,
}));
vi.mock("./worldData", () => ({
  names: { npc: "NPC", faction: "Facção", location: "Local" },
}));
test("oculta o painel de jogadores e da campanha anterior", () => {
  const render = () =>
    renderToStaticMarkup(
      createElement(WikiConnections, {
        a: source,
        kind: "npc",
        world: {} as WorldData,
        open: () => {},
        change: () => {},
        cards: [card],
      }),
    );
  expect(render()).toBe("");
  context.isStoryteller = true;
  expect(render()).toContain("Grafo de relações");
  context.campaign.id = "x";
  expect(render()).toBe("");
  context.campaign.id = "c";
  expect(render()).toContain("Grafo de relações");
});

test("ordena marcos por posição, exclui outras campanhas e preserva campos restritos", () => {
  const e = {
    campaignId: "c",
    linkedNpcIds: ["solo"],
    orderIndex: 2,
  } as TimelineEvent;
  const style = wikiStyle({});
  style.fields = [
    {
      type: "relation",
      value: "faction:old",
      label: "Restrito",
      recipients: ["u"],
    },
  ];
  const network = buildConnections(
    "c",
    { ...articles, npc: [{ ...source, wikiStyle: style }, make("solo")] },
    [],
    [e, { ...e, campaignId: "x" }, { ...e, orderIndex: 0 }],
  );
  expect(
    network.history.get("npc:solo")?.map((item) => item.orderIndex),
  ).toEqual([0, 2]);
  expect(network.orphans).toEqual([]);
  expect(
    referencePatch(network, "npc:src", "faction:old", "faction:new")?.patch
      .wikiStyle,
  ).toBeUndefined();
});
