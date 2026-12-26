import { expect, it } from "vitest";
import { defaultWikiLayout, readWikiLayout, wikiLayoutSchema } from "./homeLayout";

const card = { title: "Recado", text: "Lua nova", width: 2, image: "/images/lua.webp", link: "map" };
const layout = { position: "right", blocks: ["search", card, "title", "banner", "catalog"] };

it("preserva a ordem personalizada e abre campanhas antigas com a composição padrão", () => {
  expect(readWikiLayout(layout)).toEqual(layout);
  expect(readWikiLayout(undefined)).toEqual(defaultWikiLayout);
  expect(readWikiLayout({ ...layout, blocks: ["title"] })).toEqual(defaultWikiLayout);
  expect(readWikiLayout({ ...layout, blocks: [...layout.blocks, "title"] })).toEqual(defaultWikiLayout);
});

it("rejeita imagens, links e larguras inválidas", () => {
  for (const patch of [{ link: "javascript:alert(1)" }, { link: "//site" }, { image: "/images/../secret" }, { width: 4 }]) {
    expect(wikiLayoutSchema.safeParse({ ...layout, blocks: [...defaultWikiLayout.blocks, { ...card, ...patch }] }).success).toBe(false);
  }
});

it("separa os modelos e preserva seções ocultas e atalhos vazios", () => {
  const article = { position: "right", blocks: ["info", card, "gallery", "story", "links"], hidden: ["story"] };
  expect(readWikiLayout(article, true)).toEqual(article);
  expect(readWikiLayout(article)).toEqual(defaultWikiLayout);
  expect(readWikiLayout(layout, true).blocks).toContain("story");
  const home = { ...layout, shortcuts: [], columns: 1, hidden: ["banner"] };
  expect(readWikiLayout(home)).toEqual(home);
  expect(readWikiLayout({ ...layout, shortcuts: ["javascript:alert(1)"] })).toEqual(defaultWikiLayout);
});

it("preserva destaques entre blocos, quatro colunas e cartões ocultos", () => {
  const next = { ...layout, position: "top", featuredIndex: 0, columns: 4,
    blocks: [...defaultWikiLayout.blocks, { ...card, hidden: true, heading: true }] };
  expect(readWikiLayout(next)).toEqual(next);
  for (const patch of [{ featuredIndex: -1 }, { featuredIndex: 6 }, { columns: 5 }]) {
    expect(wikiLayoutSchema.safeParse({ ...next, ...patch }).success).toBe(false);
  }
});
