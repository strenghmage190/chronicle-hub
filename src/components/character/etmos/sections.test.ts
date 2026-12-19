import { expect, it } from "vitest";
import { boardLayout, editSections, keys, quickSections } from "./sections";

it("abre a ficha nova em abas e separa Conceito nos três menus", () => {
  expect(boardLayout(null)).toEqual({ order: keys, tabs: true, folded: [], light: false });
  for (const menu of [keys, editSections, quickSections])
    expect(menu.slice(0, 2)).toEqual(["speaker", "concept"]);
});

it("preserva mural, blocos recolhidos e ordem personalizada ao incluir Conceito", () => {
  const old = { order: ["notes", "speaker", "year", "magic", "skills", "attributes"], tabs: false, folded: ["notes"], light: true };
  const migrated = boardLayout(old);
  expect(migrated).toEqual({ ...old, order: ["notes", "speaker", "concept", "year", "magic", "skills", "attributes"] });
  expect(boardLayout(migrated)).toEqual(migrated);
});

it("mantém Conceito onde o jogador o colocou e remove duplicatas", () => {
  const order = ["concept", ...keys];
  expect(boardLayout({ order }).order).toEqual([...new Set(order)]);
});
