import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { buildOrdemOfficialItems } from "@/lib/compendium/systems/ordem";
import { OrdemRitualDescription } from "./OrdemRitualDescription";
import { fromCatalog } from "./ordemAcervo";

it("exibe Discente e Verdadeiro no acervo e na descrição salva, com os efeitos originais", () => {
  const item = buildOrdemOfficialItems().find(entry => entry.nome === "Corpo Adaptado" && entry.alcance === "Toque");
  if (!item) throw new Error("Ritual Corpo Adaptado indisponível");
  for (const text of [item.descricao, fromCatalog(item).text]) {
    const html = renderToStaticMarkup(createElement(OrdemRitualDescription, { text }));
    expect(html).toMatch(/<h4[^>]*>Discente/);
    expect(html).toMatch(/<h4[^>]*>Verdadeiro/);
    expect(html).toContain(">+2 PE<");
    expect(html).toContain(">+5 PE<");
    expect(html).toContain("muda a duração para 1 dia");
    expect(html).toContain("pessoas ou animais escolhidos");
  }
});

it("preserva o requisito e o efeito de um ritual que só tem versão Verdadeira", () => {
  const text = "Efeito base.\n\n**Verdadeira (+4 PE):** Recupera 2d8 PV. Requer afinidade.";
  const html = renderToStaticMarkup(createElement(OrdemRitualDescription, { text }));
  expect(html).toMatch(/<h4[^>]*>Verdadeira/);
  expect(html).toContain(">2d8 PV<");
  expect(html).toContain("Requer afinidade.");
});
