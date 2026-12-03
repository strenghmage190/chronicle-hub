import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BEYONDERS_ART_GALLERY, BEYONDERS_MAPS, BEYONDERS_PATHWAY_SYMBOLS,
  BEYONDERS_TAROT_DECK, drawTarot, getCrestMedallion, getPathwaySymbolSrc, getPathwayTarotCard } from "./beyondersAssets";

import { AFFILIATIONS } from "../../../packages/beyonders-sheet/data/affiliations-data";
import { BLOODLINES } from "../../../packages/beyonders-sheet/data/bloodlines-data";

describe("catálogo visual de Beyonders", () => {
  it("resolve todos os arquivos públicos e associa um arcano a cada caminho", () => {
    expect(BEYONDERS_PATHWAY_SYMBOLS).toHaveLength(22);
    expect(BEYONDERS_TAROT_DECK).toHaveLength(78);
    expect(new Set(BEYONDERS_TAROT_DECK.map(card => card.id)).size).toBe(78);
    for (const item of [...BEYONDERS_PATHWAY_SYMBOLS, ...BEYONDERS_TAROT_DECK, ...BEYONDERS_ART_GALLERY, ...BEYONDERS_MAPS]) {
      expect(item.src).toMatch(/^\/images\/beyonders\//);
      expect(existsSync(resolve("public", "." + item.src)), item.src).toBe(true);
    }
    for (const symbol of BEYONDERS_PATHWAY_SYMBOLS) {
      for (const alias of symbol.aliases) {
        expect(getPathwayTarotCard(alias)?.pathwayKey).toBe(symbol.key);
      }
    }
    expect(getPathwaySymbolSrc("CAMINHO DAS TREVAS")).toEqual(getPathwaySymbolSrc("Darkness"));
  });

  it("encontra um medalhão local para cada afiliação e linhagem selecionável", () => {
    for (const [kind, entries] of [["faction", AFFILIATIONS], ["bloodline", BLOODLINES]] as const) {
      const paths = entries.filter(entry => entry.id !== "none").map(entry => {
        const src = getCrestMedallion(kind, entry.id);
        expect(src, entry.name).toMatch(/\/pathways\/.+_Symbol2\.webp$/);
        expect(existsSync(resolve("public", "." + src)), entry.name).toBe(true);
        return src;
      });
      if (kind === "faction") expect(new Set(paths).size).toBe(12);
    }
    for (const id of ["tudor", "medici", "sauron"]) {
      expect(getCrestMedallion("bloodline", id)).toBe(getPathwaySymbolSrc("Red Priest"));
    }
  });

  it("sorteia sem reposição e respeita o filtro de arcanos", () => {
    for (const count of [1, 3] as const) {
      for (const majorsOnly of [true, false]) {
        const cards = drawTarot(count, majorsOnly);
        expect(new Set(cards.map(card => card.id)).size).toBe(count);
        for (const draw of cards) {
          const card = BEYONDERS_TAROT_DECK.find(item => item.id === draw.id);
          expect(card).toBeDefined();
          if (majorsOnly) expect(card?.arcana).toBe("major");
          expect(typeof draw.reversed).toBe("boolean");
        }
      }
    }
  });
});
