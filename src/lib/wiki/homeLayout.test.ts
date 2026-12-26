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
