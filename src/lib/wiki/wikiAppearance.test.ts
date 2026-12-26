import { expect, it } from "vitest";
import {
  wikiStyle,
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
