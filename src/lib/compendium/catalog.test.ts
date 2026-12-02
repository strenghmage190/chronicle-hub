import { describe, expect, it } from "vitest";
import { getOfficialCompendiumItems } from "./officialCatalog";
import { filterCompendiumItems, mergeCompendiumItems } from "./merge";
import { cloneItemAsHomebrew } from "./schema";

describe("Unified Official + Homebrew Catalog", () => {
  it("loads official items for vtm_v5, vtm_v20, ordem_paranormal, assimilacao, and generic", () => {
    const v5 = getOfficialCompendiumItems("vtm_v5");
    const v20 = getOfficialCompendiumItems("vtm_v20");
    const ordem = getOfficialCompendiumItems("ordem_paranormal");
    const assim = getOfficialCompendiumItems("assimilacao");
    const gen = getOfficialCompendiumItems("generic");

    expect(v5.length).toBeGreaterThan(200);
    expect(v20.length).toBeGreaterThan(15);
    expect(ordem.length).toBeGreaterThan(50);
    expect(assim.length).toBeGreaterThan(5);
    expect(Array.isArray(gen)).toBe(true);
    expect(v5.every((i) => i.origem === "oficial")).toBe(true);
  });

  it("merges and filters Oficial vs Homebrew without mutating official items", () => {
    const official = getOfficialCompendiumItems("vtm_v5").slice(0, 5);
    const cloned = cloneItemAsHomebrew(official[0]);
    const merged = mergeCompendiumItems(official, [cloned]);

    expect(filterCompendiumItems(merged, { origin: "todos" })).toHaveLength(6);
    expect(filterCompendiumItems(merged, { origin: "oficial" })).toHaveLength(5);
    expect(filterCompendiumItems(merged, { origin: "homebrew" })).toHaveLength(1);
    expect(official[0].origem).toBe("oficial");
  });
});

it("separa regras de cartas e conserva códigos e requisitos no catálogo da ficha", () => {
  const catalog = getOfficialCompendiumItems("assimilacao");
  const cards = catalog.filter(item => item.categoria.startsWith("Assimilação "));
  expect(cards).toHaveLength(52);
  expect(new Set(cards.map(item => item.subcategoria)).size).toBe(52);
  expect(catalog.filter(item => item.categoria === "Característica").length).toBeGreaterThan(30);
  expect(catalog.find(item => item.nome === "Perda Definitiva")?.categoria).toBe("Regra Oficial");
});
