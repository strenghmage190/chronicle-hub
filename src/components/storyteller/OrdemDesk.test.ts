import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { createDefaultCharacterPayload } from "@/lib/v5/rules";
import type { CharacterData } from "@/lib/v5/types";
import OrdemDesk from "./OrdemDesk";

// O React do App Router no Next 15 não exporta Activity.
vi.mock("react", async original => ({
  ...await original<typeof import("react")>(),
  Activity: undefined,
}));

function render(combat: boolean, characters: CharacterData[] = []) {
  return renderToStaticMarkup(createElement(OrdemDesk, {
    cid: "campanha", uid: "mestre", characters, combat,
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

it("mantém uma lista de agentes e coloca os controles na cena correspondente", () => {
  for (const combat of [true, false]) {
    const html = render(combat);
    expect(html.match(/Equipe em campo/g)).toHaveLength(1);
    const scene = html.indexOf(combat ? 'aria-label="Cena de combate"' : 'aria-label="Cena de investigação"');
    expect(scene).toBeGreaterThan(html.indexOf("Equipe em campo"));
    expect(html.indexOf(combat ? "Forja de ameaças" : "Urgência")).toBeGreaterThan(scene);
    expect(html.indexOf("Consulta rápida")).toBeGreaterThan(scene);
  }
});

it("mantém barras zeradas e respeita os recursos de cada agente ao alternar os modos", () => {
  const base = createDefaultCharacterPayload({ campaignId: "campanha", userId: "u", name: "Lia", playerName: "Lia" });
  const agents: CharacterData[] = [
    { ...base, id: "a", systemData: { pvCurrent: 0, pvMax: 15, peCurrent: 0 } },
    { ...base, id: "b", name: "Lu", system: "ordem_paranormal",
      systemData: { optionalRules: { determinationPoints: true }, pdCurrent: 2, pdMax: 8 } },
    { ...base, id: "c", name: "Outro sistema", system: "generic" },
  ];
  for (const combat of [false, true, false]) {
    const html = render(combat, agents);
    expect(html).toContain('aria-label="PE de Lia"');
    expect(html).toContain('aria-label="PD de Lu"');
    expect(html).not.toContain('aria-label="SAN de Lu"');
    expect(html).not.toContain("Outro sistema");
    expect(html).toMatch(/aria-label="Remover 1 PV de Lia"[^>]*><svg/);
    expect(html).toMatch(/aria-label="Adicionar 1 PD de Lu"[^>]*><svg/);
    expect(html).toContain("0/15");
    expect(html).toContain("width:0%");
    expect(html).toContain("width:25%");
  }
});
