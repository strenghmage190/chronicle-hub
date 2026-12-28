import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { OrdemSigil, sigilFor } from "./OrdemSigil";

it("mantém a família das artes e reconhece poderes e itens específicos", () => {
  expect(sigilFor("Ritual", "Cicatrização")).toBe("ritual");
  expect(sigilFor("Habilidade de trilha", "NEX 20% - Dar uma Pista")).toBe("pista");
  expect(sigilFor("Poder", "Surto Temporal")).toBe("temporal");
  expect(sigilFor("Poder de origem", "Estudo")).toBe("origem");
  expect(sigilFor("Poder de classe", "Estudo")).toBe("classe");
  expect(sigilFor("Item amaldiçoado", "Sangue")).toBe("reliquia");
  expect(sigilFor("Habilidade de trilha", "Estudo")).toBe("trilha");
});

it.each([
  ["Sangue", "#ef4444"],
  ["Morte", "#e4e4e7"],
  ["Conhecimento", "#eab308"],
  ["Energia", "#a855f7"],
  ["Medo", "#f8fafc"],
])("usa a cor de %s no selo", (element, color) => {
  const html = renderToStaticMarkup(createElement(OrdemSigil, { kind: "Ritual", name: "Teste", element }));
  expect(html).toContain(`--ordem-element-color:${color}`);
});
