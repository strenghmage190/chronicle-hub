import { describe, expect, it } from "vitest";
import {
  buildJournalPages,
  clampInkPoint,
  getDefaultJournalCover,
  sanitizeInkStrokes,
  simplifyInkPoints,
  strokePointsToSvgPath,
} from "./inkStrokeSimplify";
import type {
  CampaignFaction,
  CampaignLocation,
  JournalInkStroke,
  NpcComposite,
  SessionEntry,
  TimelineEvent,
} from "@/lib/v5/types";

describe("inkStrokeSimplify", () => {
  it("clamps points into normalized 0..1000 canvas", () => {
    expect(clampInkPoint({ x: -12.34, y: 1200.9 })).toEqual({ x: 0, y: 1000 });
    expect(clampInkPoint({ x: 123.456, y: 456.789 })).toEqual({ x: 123.5, y: 456.8 });
  });

  it("simplifies collinear points while keeping endpoints", () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 25, y: 0.2 },
      { x: 50, y: 0.1 },
      { x: 75, y: -0.1 },
      { x: 100, y: 0 },
    ];
    const simplified = simplifyInkPoints(pts, 2);
    expect(simplified).toEqual([
      { x: 0, y: 0 },
      { x: 100, y: 0 },
    ]);
  });

  it("builds valid SVG path for single and multi-point strokes", () => {
    expect(strokePointsToSvgPath([{ x: 10, y: 20 }])).toBe("M 10 20 L 10.5 20.5");
    const path = strokePointsToSvgPath([
      { x: 10, y: 10 },
      { x: 30, y: 40 },
      { x: 60, y: 20 },
    ]);
    expect(path.startsWith("M 10 10 Q 30 40")).toBe(true);
    expect(path.endsWith("L 60 20")).toBe(true);
  });

  it("caps strokes at 120 items and sanitizes width/tool", () => {
    const raw: JournalInkStroke[] = Array.from({ length: 130 }, (_, idx) => ({
      id: `s-${idx}`,
      tool: idx % 2 === 0 ? "pen" : "highlighter",
      color: "#111",
      width: 99,
      points: [
        { x: 10, y: 10 },
        { x: 20, y: 20 },
      ],
      authorUid: "u1",
      authorName: "Ana",
    }));
    const clean = sanitizeInkStrokes(raw);
    expect(clean).toHaveLength(120);
    expect(clean[0].id).toBe("s-10");
    expect(clean[0].width).toBe(24);
  });

  it("returns distinct system cover presets without V5 crimson on V20", () => {
    const v5 = getDefaultJournalCover("Noite", "vtm_v5");
    const v20 = getDefaultJournalCover("Clássico", "vtm_v20");
    const ordem = getDefaultJournalCover("Caso", "ordem_paranormal");
    expect(v5.trimColor).toBe("#9e1b32");
    expect(v20.trimColor).toBe("#d4af37");
    expect(ordem.material).toBe("manila");
  });

  it("enforces Fog of War in buildJournalPages for players", () => {
    const sessions: SessionEntry[] = [
      {
        id: "s1",
        campaignId: "c1",
        sessionNumber: 1,
        title: "Pública",
        realDate: "2026-01-01",
        inGameDate: "Noite 1",
        summary: "Resumo público",
        activeQuests: [],
        isPublished: true,
      },
      {
        id: "s2",
        campaignId: "c1",
        sessionNumber: 2,
        title: "Secreta",
        realDate: "2026-01-08",
        inGameDate: "Noite 2",
        summary: "Segredo do mestre",
        activeQuests: [],
        isPublished: false,
      },
    ];
    const events: TimelineEvent[] = [
      {
        id: "e1",
        campaignId: "c1",
        era: "Era 1",
        orderIndex: 1,
        inGameDate: "Dia 1",
        title: "Visível",
        eventType: "milestone",
        summary: "Ok",
        linkedNpcIds: [],
        linkedLocationIds: [],
        linkedFactionIds: [],
        isVisible: true,
      },
      {
        id: "e2",
        campaignId: "c1",
        era: "Era 1",
        orderIndex: 2,
        inGameDate: "Dia 2",
        title: "Oculto",
        eventType: "mystery",
        summary: "Não pode vazar",
        linkedNpcIds: [],
        linkedLocationIds: [],
        linkedFactionIds: [],
        isVisible: false,
      },
    ];
    const npcs: NpcComposite[] = [
      {
        id: "n-hidden",
        campaignId: "c1",
        name: "Sombra Oculta",
        avatarUrl: null,
        visibilityState: "hidden",
        status: "alive",
        relationship: "hostile",
        details: {
          campaignId: "c1",
          npcId: "n-hidden",
          roleTitle: "Vilão",
          affiliation: "Sabá",
          factionId: null,
          locationId: null,
          publicBio: "Segredo total",
        },
      },
      {
        id: "n-partial",
        campaignId: "c1",
        name: "Vulto Parcial",
        avatarUrl: null,
        visibilityState: "partial",
        status: "alive",
        relationship: "unknown",
        details: {
          campaignId: "c1",
          npcId: "n-partial",
          roleTitle: "Espião",
          affiliation: "Camarilla",
          factionId: null,
          locationId: null,
          publicBio: "Bio confidencial que não deve aparecer em modo parcial",
        },
      },
    ];
    const factions: CampaignFaction[] = [];
    const locations: CampaignLocation[] = [];

    const playerPages = buildJournalPages({
      campaignName: "Crônica",
      sessions,
      events,
      npcs,
      factions,
      locations,
      isStoryteller: false,
    });

    const keys = playerPages.map((p) => p.pageKey);
    expect(keys).toContain("session-s1");
    expect(keys).not.toContain("session-s2");
    expect(keys).toContain("event-e1");
    expect(keys).not.toContain("event-e2");
    expect(keys).not.toContain("npc-n-hidden");

    const partialPage = playerPages.find((p) => p.pageKey === "npc-n-partial");
    expect(partialPage).toBeDefined();
    expect(partialPage?.body).not.toContain("Bio confidencial");
    expect(partialPage?.meta).toEqual([]);
  });
});
