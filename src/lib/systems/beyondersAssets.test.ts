import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BEYONDERS_ART_GALLERY, BEYONDERS_MAPS, BEYONDERS_PATHWAY_SYMBOLS,
  BEYONDERS_TAROT_DECK, drawTarot, getPathwaySymbolSrc, getPathwayTarotCard } from "./beyondersAssets";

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
