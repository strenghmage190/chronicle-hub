import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { OrdemGrimoire } from "./OrdemGrimoire";
import { sampleMeters } from "./OrdemMeters";

it("abre só rituais nas abas do Legado e preserva o grimório compartilhado", () => {
  const render = (chapters?: Record<string, string>) => renderToStaticMarkup(createElement(OrdemGrimoire, {
    edition: "legado", host: null, skin: {}, stats: sampleMeters("legado", false, false, false),
    update() {}, startScene() {}, value: () => 1, chapters,
  }));
  const book = render({ Origem: "Investigador", Trilha: "Aniquilador" });
  expect(book).toMatch(/Rituais<.*Poderes<.*Origem<.*Trilha</);
  expect(book.match(/role="tab"/g)).toHaveLength(4);
  expect(book).toMatch(/aria-selected="true"[^>]*>Rituais</);
  expect(book).toContain('role="tabpanel"');
  expect(book).toMatch(/Translocação Sanguínea.*Movimento · Curto/);
  expect(book).toMatch(/Cicatrização.*Padrão · Toque/);
  expect(book).not.toMatch(/Surto Temporal|Golpes Amaldiçoados|Investigador|Aniquilador/);
  expect(render()).toMatch(/Cicatrização.*Surto Temporal.*Golpes Amaldiçoados/);
});
