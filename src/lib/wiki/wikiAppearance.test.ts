import { expect, it } from "vitest";
import {
  wikiStyle,
  copyAppearance,
  readableWikiInk,
  sectionVisible,
  appearanceOf,
  applyAppearance,
  resetAppearance,
} from "./wikiStyle";
const condition = { field: "Estado", equals: "0" };
const style = wikiStyle({
  palette: { paper: "#ffffff", ink: "#222222" },
  frame: "medallion",
  intensity: 0,
  font: "mono",
  fontSize: 100,
  leading: 5,
  templateId: "abc",
  templateVersion: 2,
  portraitX: 7,
  fields: [
    { label: "Estado", value: "0", width: 5, icon: "!", groupIcon: "?" },
  ],
  sections: { appearance: { icon: "!", when: condition } },
});
it("limita a aparência, mantém intensidade zero e ignora estilos arbitrários", () => {
  expect(style).toMatchObject({
    intensity: 0,
    frame: "medallion",
    fontSize: 24,
    leading: 120,
    fields: [{ width: 3, icon: "!", groupIcon: "?" }],
  });
  expect(
    wikiStyle({ font: "url(s)", palette: { paper: "url(x)", ink: "#123456" } })
      .palette,
  ).toBeUndefined();
});
it("oculta seções condicionais sem uma fonte única ou com outro valor", () => {
  expect(sectionVisible(style, "appearance")).toBe(true);
  expect(sectionVisible({ ...style, fields: [] }, "appearance")).toBe(false);
  expect(
    sectionVisible(
      { ...style, fields: [...style.fields, ...style.fields] },
      "appearance",
    ),
  ).toBe(false);
  expect(
    sectionVisible(
      { ...style, fields: [{ label: "Estado", value: "1" }] },
      "appearance",
    ),
  ).toBe(false);
});
it("transporta só a apresentação e mantém recortes, condições e conteúdo do destino", () => {
  const design = appearanceOf(style);
  expect(JSON.stringify(design)).not.toMatch(
    /Estado|portraitX|templateId|value|equals/,
  );
  const target = wikiStyle({
    portraitX: 0,
    fields: [{ label: "Idade", value: "0", required: true }],
    sections: { publicBio: { when: condition } },
  });
  const applied = applyAppearance(target, design, { id: "new", version: 3 });
  expect(applied).toMatchObject({
    portraitX: 0,
    templateId: "new",
    templateVersion: 3,
    sections: { publicBio: { when: condition } },
    fields: [{ ...target.fields[0], width: 3, icon: "!" }],
  });
  expect(resetAppearance(applied)).toEqual(
    wikiStyle({ fields: target.fields }),
  );
  expect(target.fields[0]).not.toHaveProperty("icon");
});

it("limita acabamento e espaçamento e descarta CSS arbitrário", () => {
  const result = wikiStyle({
    finish: {
      header: "npc",
      border: "url(x)",
      title: "#abcdef",
      subtitle: "red",
      opacity: 0,
      contrast: false,
    },
    sections: { appearance: { spacing: 0 }, publicBio: { spacing: 200 } },
  });
  expect(result.finish).toEqual({
    header: "npc",
    title: "#abcdef",
    opacity: 0,
    contrast: false,
  });
  expect(appearanceOf(result).sections).toEqual({
    appearance: { spacing: 0 },
    publicBio: { spacing: 64 },
  });
});
it("isola layouts de campos, condições e outros layouts", () => {
  const design = {
    ...appearanceOf(style),
    layouts: [{}],
    fields: style.fields,
    sections: style.sections,
  };
  const saved = wikiStyle({
    ...style,
    layouts: [null, ...Array(8).fill({ title: "Mapa", design })],
  });
  expect(saved.layouts).toHaveLength(4);
  expect(JSON.stringify(saved.layouts)).not.toMatch(
    /Estado|layouts|when|fields/,
  );
  expect(applyAppearance(saved, appearanceOf(style)).layouts).toEqual(
    saved.layouts,
  );
  expect(appearanceOf(saved)).not.toHaveProperty("layouts");
});
it("copia só as propriedades marcadas sem perder condições ou zeros", () => {
  const source = appearanceOf({
    frame: "circle",
    sections: { appearance: { spacing: 0 } },
  });
  const result = copyAppearance(style, source, ["sections"]);
  expect(result).toEqual({
    ...style,
    sections: { appearance: { spacing: 0, when: condition } },
  });
});
it("corrige o contraste baixo e mantém tintas já legíveis", () => {
  expect(readableWikiInk("#dddddd", "#ffffff")).toBe("#000000");
  expect(readableWikiInk("#777777", "#777777")).toBe("#000000");
  expect(readableWikiInk("#222222", "#111111")).toBe("#ffffff");
  expect(readableWikiInk("#eeeeee", "#111111")).toBe("#eeeeee");
});
it("copia uma cor de título sem substituir outros acabamentos do destino", () => {
  const target = wikiStyle({ finish: { header: "npc", opacity: 0 } });
  const source = appearanceOf({
    finish: { title: "#ffffee", header: "location" },
  });
  expect(copyAppearance(target, source, ["title"]).finish).toEqual({
    title: "#ffffee",
    header: "npc",
    opacity: 0,
  });
});
