import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WOD_DICE_FACES } from "@/lib/v5/wodAssets";
import { DiceFace } from "../DiceFace";
import { V5PoolPreview } from "./V5Die";

describe("Dados oficiais V5", () => {
  it.each([
    [1, false, "regularFailure"], [5, false, "regularFailure"],
    [6, false, "regularSuccess"], [10, false, "regularCritical"],
    [1, true, "hungerBestialFailure"], [2, true, "hungerFailure"],
    [9, true, "hungerSuccess"], [10, true, "hungerMessyCritical"],
  ] as const)("face %i com Fome %s", (value, hunger, face) => {
    const html = renderToStaticMarkup(createElement(DiceFace, { value, kind: hunger ? "v5-hunger" : "v5-normal" }));
    expect(html).toContain('src="' + WOD_DICE_FACES[face] + '"');
    expect(html).toContain(">" + value + "</span>");
  });

  it("permite selecionar apenas dados normais para rerrolar", () => {
    const props = { value: 5, selectable: true, selected: true, onToggleSelect: () => {} };
    expect(renderToStaticMarkup(createElement(DiceFace, { ...props, kind: "v5-normal" }))).toContain('aria-pressed="true"');
    const locked = renderToStaticMarkup(createElement(DiceFace, { ...props, kind: "v5-hunger" }));
    expect(locked).not.toContain("<button");
    expect(locked).toContain("Não pode rerrolar");
  });

  it("mostra a Fome dentro do total da parada", () => {
    const html = renderToStaticMarkup(createElement(V5PoolPreview, { total: 5, hunger: 2 }));
    expect(html.match(/<img /g)).toHaveLength(5);
    expect(html.match(/src="[^"]*hunger-failure.webp"/g)).toHaveLength(2);
  });
});
