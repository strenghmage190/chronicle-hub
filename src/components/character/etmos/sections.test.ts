import { expect, it } from "vitest";
import {
  boardLayout,
  editSections,
  keys,
  editorFor,
  mobilePages,
  quickSections,
  panelOrder,
} from "./sections";

it("abre a ficha nova no mural e separa Conceito nos três menus", () => {
  expect(boardLayout(null)).toEqual({ order: keys, tabs: false, folded: [], light: false });
  for (const menu of [keys, editSections, quickSections])
    expect(menu.slice(0, 2)).toEqual(["speaker", "concept"]);
});

it("preserva mural, blocos recolhidos e ordem personalizada ao incluir Conceito", () => {
  const old = {
    order: ["notes", "speaker", "year", "magic", "skills", "attributes"],
    tabs: false,
    folded: ["notes"],
    light: true,
  };
  const migrated = boardLayout(old);
  expect(migrated).toEqual({
    ...old,
    order: ["notes", "speaker", "concept", "year", "magic", "skills", "attributes", "school"],
  });
  expect(boardLayout(migrated)).toEqual(migrated);
});

it("mantém Conceito onde o jogador o colocou e remove duplicatas", () => {
  const order = ["concept", ...keys];
  expect(boardLayout({ order }).order).toEqual([...new Set(order)]);
});

it("abre três painéis independentes sem repetir nem perder seções", () => {
  const panels = panelOrder(keys);
  expect(panels.map((p) => p.id)).toEqual(["speaker", "magic", "attributes"]);
  expect(panels.flatMap((p) => p.pages).sort()).toEqual([...keys].sort());
  expect(boardLayout({ tabs: true }).tabs).toBe(true);
  expect(panelOrder(boardLayout({ order: ["year", "notes", "speaker"] }).order).map((p) => p.id)).toEqual([
    "attributes",
    "magic",
    "speaker",
  ]);
});

it("mantém as três colunas do mural anterior e os atalhos de edição", () => {
  const saved = boardLayout({ order: keys.filter((k) => k !== "school"), tabs: false, light: true });
  expect(panelOrder(saved.order).map((p) => p.id)).toEqual(["speaker", "magic", "attributes"]);
  expect(saved.light).toBe(true);
  expect(mobilePages.map(editorFor)).toEqual(["speaker", "magic", "skills", "notes"]);
  expect(editorFor("skills")).toBe("roots");
});
