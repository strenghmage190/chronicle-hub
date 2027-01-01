import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { LegadoPath, LegadoKnownPowers } from "./LegadoPath";
import { LEGADO_ORIGINS, LEGADO_TRAILS, secondaryPowers } from "./legadoPlaytest";

it("mostra os dez NEX de cada trilha mesmo quando só há cinco trocas na Multi-Trilha", () => {
  for (const current of LEGADO_TRAILS) {
    for (const kind of ["trilha", "trilha secundária"] as const) {
      const html = renderToStaticMarkup(createElement(LegadoPath, {
        kind, current, nex: 65, training: () => 5, onPick() {},
        acquired: secondaryPowers(current, 65, [15, 55]),
      }));
      const labels = Array.from(html.matchAll(/class="font-mono-num">(\d+%)</g), match => match[1]);
      expect(labels, current.name).toEqual(["10%", "20%", "30%", "40%", "50%", "60%", "70%", "80%", "90%", "99%"]);
      expect(html.match(/data-unlocked="true"/g)).toHaveLength(kind === "trilha" ? 6 : 2);
    }
  }
});

it("separa os poderes adquiridos das prévias e identifica o NEX da troca", () => {
  const [trail, other] = LEGADO_TRAILS;
  const render = (nex: number) => renderToStaticMarkup(createElement(LegadoKnownPowers, {
    origin: LEGADO_ORIGINS[0], trail, other, nex, choices: [35, 55],
  }));
  expect(render(0)).not.toContain("Investigador");
  expect(render(5)).toContain("Faro para Pistas");
  expect(render(5)).not.toContain("Aniquilador");
  expect(render(30)).toContain("Grau de Treinamento");
  expect(render(30)).not.toContain("Técnica Secreta");
  expect(render(30)).not.toContain("Comandante de Campo");
  expect(render(35)).toContain("Inspirar Confiança");
  expect(render(35)).toContain("35%");
  expect(render(35)).not.toContain("Inspirar Potencial");
  expect(render(55)).toContain("Inspirar Potencial");
  expect(render(99)).not.toContain("Estrategista");
});
