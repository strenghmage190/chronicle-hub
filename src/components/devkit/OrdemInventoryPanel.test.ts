import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { OrdemInventory } from "./OrdemInventoryPanel";
import { initialBag, inventorySummary } from "./ordemInventory";

const bag = initialBag("arquivo");
function render(studyElement?: string, items = bag) {
  return renderToStaticMarkup(createElement(OrdemInventory, {
    studyElement, edition: "arquivo", bag: items, load: inventorySummary("arquivo", items, 2),
    skin: {}, host: null, extra: 0, missing: 4, heal() {}, update() {},
  }));
}

it("separa os itens equipados e guardados da bancada e identifica cada gravura", () => {
  for (const element of ["Sangue", "Morte", "Conhecimento", "Energia", "Medo"]) {
    const html = render(element);
    expect(html).toContain('data-inventory="' + element + '"');
    expect(html.match(/class="op1-traces"/g)).toHaveLength(6);
    expect(html).toMatch(/Equipados.*Revólver.*Machete.*Na mochila.*Cicatrizante.*Lanterna tática/);
    expect(html).toContain("2 doses");
    expect(html).toContain("6/12");
  }
});

it("orienta a mochila vazia e preserva o inventário compartilhado sem afinidade", () => {
  expect(render("Medo", {})).toContain("Abra o Compêndio");
  expect(render()).not.toMatch(/data-inventory|op1-traces/);
  expect(render()).toContain("Consumíveis");
});

it("mostra uso, espaços e doses nas cartas do Legado sem repetir títulos de grupo", () => {
  const items = initialBag("legado");
  const html = renderToStaticMarkup(createElement(OrdemInventory, {
    cardLayout: true, edition: "legado", bag: items, load: inventorySummary("legado", items, 1),
    skin: {}, host: null, extra: 0, missing: 4, heal() {}, update() {},
  }));
  expect(html).not.toContain("omob-category");
  expect(html).toContain("Em uso");
  expect(html.replace(/<[^>]*>/g, "")).toContain("Arma · 1 espaço");
  expect(html).toContain("2 doses");
  expect(html).toContain("+2 de carga");
  expect(html).toContain("1 espaço livre");
  expect(html).toMatch(/Pistola.*Guardar.*Lanterna tática.*Mãos cheias.*Cicatrizante.*Usar dose/);
  expect(html).not.toMatch(/×1|×2/);
});
