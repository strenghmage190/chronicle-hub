import { describe, expect, it } from "vitest";
import { buildEditorialPdfBytes, parseHexToRgb, sanitizePdfWinAnsi } from "./editorialPdf";
import { sharedChronicle } from "./sharedChronicle";

describe("editorialPdf", () => {
  it("sanitizes typography into WinAnsi-safe text", () => {
    expect(sanitizePdfWinAnsi("“Noite” — Eterna…")).toBe('"Noite" - Eterna...');
  });

  it("parses hex colors with fallback", () => {
    expect(parseHexToRgb("#ffffff", { r: 0, g: 0, b: 0 })).toEqual({ r: 1, g: 1, b: 1 });
    expect(parseHexToRgb("invalid", { r: 0.2, g: 0.3, b: 0.4 })).toEqual({ r: 0.2, g: 0.3, b: 0.4 });
  });

  it("generates valid PDF bytes from sharedChronicle without leaking hidden items", async () => {
    const chronicle = sharedChronicle(
      { id: "c1", name: "Noites de Sangue", description: "Crônica teste", system: "vtm_v5" },
      {
        characters: [{ id: "pc1", name: "Lúcia", clan: "Toreador", playerName: "Ana", concept: "Artista", isPrivate: false }],
        npcs: [
          { id: "n1", visibilityState: "revealed", name: "Príncipe", status: "alive", relationship: "neutral" },
          { id: "n2", visibilityState: "hidden", name: "Traidor Oculto", status: "alive", relationship: "hostile" },
        ],
        factions: [],
        locations: [],
        sessions: [
          { id: "s1", isPublished: true, title: "Abertura", sessionNumber: 1, realDate: "2026-01-01", inGameDate: "Noite 1", summary: "Resumo público", activeQuests: [] },
        ],
        timelineEvents: [],
        documents: [],
        mapPins: [],
        familyTrees: [],
        homebrewItems: [],
      }
    );

    expect(chronicle.npcs.map((n) => n.name)).toEqual(["Príncipe"]);
    const bytes = await buildEditorialPdfBytes(chronicle, {
      material: "leather",
      color: "#180d12",
      trimColor: "#9e1b32",
      title: "Noites de Sangue",
      subtitle: "Edição de Crônica",
      clasp: "wax",
    });

    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe("%PDF-");
    expect(bytes.byteLength).toBeGreaterThan(1000);
  });
});
