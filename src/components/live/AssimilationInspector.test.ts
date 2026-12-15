import React, { createElement } from "react";
import { afterAll, beforeAll, vi, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AssimilationInspector } from "./AssimilationInspector";
import { normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import { mutationByCode } from "@/lib/compendium/assimilacao";

function panel(tab: string, fields: Record<string, unknown>) {
  return renderToStaticMarkup(
    createElement(AssimilationInspector, {
      char: { id: "test", name: "Clara" },
      data: normalizeAssimilacaoData(fields),
      tab,
    }),
  );
}

describe("Minificha do Escudo de Assimilação", () => {
  beforeAll(() => {
    vi.stubGlobal("React", React);
  });
  afterAll(() => {
    vi.unstubAllGlobals();
  });
  it("prioriza itens no corpo, respeita zeros e lê perfis anteriores do Arsenal", () => {
    const html = panel("Combate", {
      equipment: [
        {
          id: "a",
          name: "Relíquia",
          quality: "Intacto",
          perfilArsenal: { arma: { formula: "3d12" } },
          uses: 0,
        },
        { id: "b", name: "Proteção leve", category: "Proteção", notes: "Corpo · Legado" },
        { id: "c", name: "Caderno", category: "Equipamento" },
      ],
    });
    expect(html).toContain("Proteção leve");
    expect(html.indexOf("Proteção leve")).toBeLessThan(html.indexOf("Relíquia"));
    expect(html).toContain("3d12");
    expect(html).toContain("0/6 usos");
    expect(html.match(/disabled=""/g)).toHaveLength(2);
    expect(html).not.toContain("Caderno");
  });

  it("mostra seis instintos, doze aptidões e a parada favorita", () => {
    const html = panel("Atributos", {
      favoriteRolls: [{ instinct: "sagacidade", aptitude: "medicina" }],
      instincts: { sagacidade: 4 },
      knowledges: { medicina: 0 },
    });
    expect(html.match(/aria-pressed=/g)).toHaveLength(18);
    expect(html).toContain("Sagacidade + Medicina");
    expect(html).toContain("4d6 + 0d10");
  });

  it("exibe só os efeitos adquiridos, inclusive em cartas não sequenciais", () => {
    const card = mutationByCode.get("7♥")!;
    const html = panel("Poderes / Rituais", {
      mutations: [{ ...card, rank: 3, acquiredLevels: [3], pressures: 2 }],
    });
    expect(html).toContain(card.levels[2].name);
    expect(html).not.toContain(card.levels[1].name);
    expect(html).toContain("Pressões 2/10");
  });

  it("preserva o texto de mutações personalizadas com código reaproveitado", () => {
    const html = panel("Poderes / Rituais", {
      mutations: [
        { id: "x", name: "Eco", description: "Texto da mesa", cardCode: "7♥", category: "singular", rank: 3 },
      ],
    });
    expect(html).toContain("Texto da mesa");
    expect(html).not.toContain("Perfeccionista");
  });
});
