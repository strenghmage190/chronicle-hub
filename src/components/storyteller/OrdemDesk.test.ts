import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import OrdemDesk from "./OrdemDesk";

// O React do App Router no Next 15 não exporta Activity.
vi.mock("react", async original => ({
  ...await original<typeof import("react")>(),
  Activity: undefined,
}));

function render(combat: boolean) {
  return renderToStaticMarkup(createElement(OrdemDesk, {
    cid: "campanha", uid: "mestre", characters: [], combat,
    onAdjustOrdem() {}, onOpenForge() {},
    investigation: () => "Mural do caso", initiative: "Fila compartilhada",
  }));
}

it("mantém a equipe e mostra apenas as operações da cena escolhida", () => {
  const investigation = render(false);
  const combat = render(true);
  for (const html of [investigation, combat]) {
    expect(html).toContain("Equipe em campo");
    expect(html).toContain("Consulta rápida");
  }
  expect(investigation).toContain("Mural do caso");
  expect(investigation).toContain("Urgência");
  expect(investigation).not.toContain("Fila compartilhada");
  expect(combat).toContain("Fila compartilhada");
  expect(combat).toContain("Forja de ameaças");
  expect(combat).not.toContain("Mural do caso");
  expect(combat).not.toContain("Urgência");
});
