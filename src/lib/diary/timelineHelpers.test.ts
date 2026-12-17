import { describe, expect, it } from "vitest";
import type { DiscoveredDocument, SessionEntry } from "@/lib/v5/types";
import {
  buildLastSessionRecap,
  classifyTimelineNode,
  findRelatedDocumentsForTimeline,
} from "./timelineHelpers";

function makeSession(overrides: Partial<SessionEntry> = {}): SessionEntry {
  return {
    id: "s1",
    campaignId: "c1",
    sessionNumber: 1,
    title: "O Pacto na Ponte",
    realDate: "2026-12-01",
    inGameDate: "12 de Outubro",
    summary:
      "O grupo negociou passagem com os guardas. O contrabandista plantou suprimentos na mochila. A ponte ruiu ao amanhecer.",
    activeQuests: [
      { id: "q1", text: "Descobrir quem contratou os Carcarás", completed: false },
      { id: "q2", text: "Cruzar o rio", completed: true },
    ],
    isPublished: true,
    ...overrides,
  };
}

function makeDoc(overrides: Partial<DiscoveredDocument> = {}): DiscoveredDocument {
  return {
    id: "d1",
    campaignId: "c1",
    title: "Bilhete do Contrabandista",
    description: "Recado encontrado na ponte.",
    imageUrl: null,
    tags: ["sessao-04"],
    source: "hub",
    sourceCardId: null,
    submittedBy: "u1",
    submittedByName: "Mestre",
    isVisible: true,
    ...overrides,
  };
}

describe("classifyTimelineNode", () => {
  it("classifica sessão, marco e evento oculto do Mestre", () => {
    expect(classifyTimelineNode("session", true)).toEqual({
      variant: "session",
      badgeLabel: "Sessão Jogada",
    });
    expect(classifyTimelineNode("event", true)).toEqual({
      variant: "milestone",
      badgeLabel: "Marco Histórico",
    });
    expect(classifyTimelineNode("session", false)).toEqual({
      variant: "secret",
      badgeLabel: "Só Mestre",
    });
    expect(classifyTimelineNode("event", false)).toEqual({
      variant: "secret",
      badgeLabel: "Só Mestre",
    });
  });
});

describe("buildLastSessionRecap", () => {
  it("retorna null quando não há sessões disponíveis", () => {
    expect(buildLastSessionRecap([], true)).toBeNull();
    expect(buildLastSessionRecap([makeSession({ isPublished: false })], false)).toBeNull();
  });

  it("prioriza a sessão publicada mais recente e extrai bullets e ganchos abertos", () => {
    const draft = makeSession({ id: "s5", sessionNumber: 5, isPublished: false });
    const s4 = makeSession({ id: "s4", sessionNumber: 4, isPublished: true });
    const s2 = makeSession({ id: "s2", sessionNumber: 2, isPublished: true });

    const playerRecap = buildLastSessionRecap([s2, s4, draft], false);
    expect(playerRecap?.session.id).toBe("s4");
    expect(playerRecap?.bullets).toHaveLength(3);
    expect(playerRecap?.openHooks).toHaveLength(1);
    expect(playerRecap?.completedHooksCount).toBe(1);

    const gmRecap = buildLastSessionRecap([s2, s4, draft], true);
    expect(gmRecap?.session.id).toBe("s4");
  });
});

describe("findRelatedDocumentsForTimeline", () => {
  it("relaciona documentos por título no texto ou por tag e respeita privacidade", () => {
    const visibleByTitle = makeDoc({ id: "d1", title: "Diário da Estação", tags: [] });
    const visibleByTag = makeDoc({ id: "d2", title: "Mapa Rasgado", tags: ["sessao-04"] });
    const hiddenDoc = makeDoc({
      id: "d3",
      title: "Lista dos Traidores",
      isVisible: false,
      tags: ["sessao-04"],
    });

    const playerMatches = findRelatedDocumentsForTimeline(
      "Encontramos o Diário da Estação perto dos trilhos.",
      ["sessao-04"],
      [visibleByTitle, visibleByTag, hiddenDoc],
      false
    );
    expect(playerMatches.map((d) => d.id)).toEqual(["d1", "d2"]);

    const gmMatches = findRelatedDocumentsForTimeline(
      "Encontramos o Diário da Estação perto dos trilhos.",
      ["sessao-04"],
      [visibleByTitle, visibleByTag, hiddenDoc],
      true
    );
    expect(gmMatches.map((d) => d.id)).toEqual(["d1", "d2", "d3"]);
  });
});
