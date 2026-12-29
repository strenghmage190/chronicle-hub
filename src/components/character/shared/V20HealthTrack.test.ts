import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { V20HealthTrack } from "./V20HealthTrack";

it("mantém sete linhas e distingue o dano e a penalidade mesmo em leitura", () => {
  const html = renderToStaticMarkup(createElement(V20HealthTrack, {
    boxes: ["aggravated", "lethal", "bashing"], canEdit: false, onCycle: () => {},
  }));
  expect(html.match(/<button/g)).toHaveLength(7);
  expect(html.match(/disabled=""/g)).toHaveLength(7);
  expect(html.match(/data-wounded="true"/g)).toHaveLength(3);
  expect(html).toContain("Incapacitado");
  expect(html).toContain("(-5)");
  expect(html).not.toContain("clique");
});
