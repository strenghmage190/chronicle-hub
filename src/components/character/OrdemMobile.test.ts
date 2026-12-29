import { expect, it } from "vitest";
import { mobileOptions } from "./OrdemMobile";

it("só restaura Segredos para o Mestre", () => {
  const saved = JSON.stringify({ start: "secret", hold: "favorites", left: true });
  expect(mobileOptions(saved, false)).toMatchObject({ start: "", hold: "favorites", left: true });
  expect(mobileOptions(saved, true).start).toBe("secret");
});

it("ignora preferências inválidas sem perder valores desligados", () => {
  expect(mobileOptions("{", false)).toEqual(mobileOptions(null, false));
  expect(mobileOptions(JSON.stringify({
    left: "true", focus: false, hold: "constructor", favoriteArts: ["Cicatrização", 4], start: "removed",
  }), true)).toMatchObject({
    left: false, focus: false, hold: "shortcuts", favoriteArts: ["Cicatrização"], start: "",
  });
});

it("abre em preto por padrão e respeita a escolha de papel manila", () => {
  for (const master of [false, true]) {
    expect(mobileOptions(null, master).paper).toBe("slate");
    expect(mobileOptions('{"paper":"inválido"}', master).paper).toBe("slate");
    expect(mobileOptions('{"paper":"manila"}', master).paper).toBe("manila");
  }
});

it("restaura Ajustes apenas na Vigília", () => {
  const raw = JSON.stringify({ start: "adjustments" });
  expect(mobileOptions(raw, false, true).start).toBe("adjustments");
  expect(mobileOptions(raw, false).start).toBe("");
  expect(mobileOptions(raw, true).start).toBe("");
});
