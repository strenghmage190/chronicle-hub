import { expect, it } from "vitest";
import { wikiStyle } from "@/lib/wiki/wikiStyle";
import { wikiPageProps } from "./WikiAppearancePage";

it("separa capa de conteúdo, corrige contraste e conserva transparência zero", () => {
  const style = wikiStyle({
    palette: { paper: "#ffffff", ink: "#cccccc" },
    texture: "paper",
    finish: {
      headerTexture: "theme",
      title: "#ffffcc",
      subtitle: "#221100",
      contrast: true,
      opacity: 0,
      separator: "none",
      document: "letter",
    },
  });
  const page = wikiPageProps(style);
  expect(page).toMatchObject({
    "data-wiki-texture": "paper",
    "data-wiki-document": "letter",
    "data-wiki-separator": "none",
    style: {
      color: "#000000",
      "--wiki-title": "#000000",
      "--wiki-subtitle": "#221100",
      backgroundColor: "color-mix(in srgb, #ffffff 0%, transparent)",
    },
  });
  expect(wikiPageProps(style, true)["data-wiki-texture"]).toBe("theme");
});
it("herda a textura antiga e respeita contraste desativado", () => {
  const style = wikiStyle({
    texture: "archive",
    palette: { paper: "#ffffff", ink: "#cccccc" },
    finish: { contrast: false },
  });
  expect(wikiPageProps(style, true)).toMatchObject({
    "data-wiki-texture": "archive",
    style: { color: "#cccccc" },
  });
});
