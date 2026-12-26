import { expect, it } from "vitest";
import { wikiStyle } from "./wikiStyle";
it("preserva zeros, campos personalizados e opções desligadas", () => {
  const style = wikiStyle({
    x: 0,
    y: 0,
    hideEmpty: false,
    fields: [{ label: "Voz", value: "0" }],
  });
  expect(style).toMatchObject({
    x: 0,
    y: 0,
    hideEmpty: false,
    fields: [{ label: "Voz", value: "0" }],
  });
});
it("limita tamanho, descarta chaves extras e trata registros antigos", () => {
  const style = wikiStyle({
    secret: "não salvar",
    color: "url(x)",
    zoom: 999,
    fields: [null, ...Array(40).fill({ label: "a", value: "b", gm: true })],
  });
  expect(style.fields).toHaveLength(30);
  expect(style.fields[0]).toEqual({ label: "a", value: "b" });
  expect(style).not.toHaveProperty("secret");
  expect(style.color).toBe("");
  expect(style.zoom).toBe(200);
  expect(wikiStyle(undefined).hideEmpty).toBe(true);
});
