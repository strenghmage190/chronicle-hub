import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DiceChoiceTile } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/DiceChoiceTile";
import type { DadoRolado } from "../../../packages/beyonders-sheet/utils/narrativeDiceSystem";

function render(overrides: Partial<DadoRolado>) {
  const die: DadoRolado = { id: "d1", valorNumerico: 5, simbolos: ["A", "C"], tipo: "d6", selecionado: false, custoCorrupcao: false, ...overrides };
  return renderToStaticMarkup(createElement(DiceChoiceTile, { die, select() {} }));
}

describe("Escolha de dados Beyonders", () => {
  it("mostra os dois resultados de uma face mista antes da seleção", () => {
    const tile = render({});
    for (const text of ["Atuação", "Corrupção", "d6", ">5<", 'aria-pressed="false"']) expect(tile).toContain(text);
  });
  it("distingue uma seleção gratuita de uma seleção paga", () => {
    expect(render({ selecionado: true })).toContain("Grátis");
    expect(render({ selecionado: true, custoCorrupcao: true })).toContain("Custa Corrupção");
  });
  it("identifica um dado vazio mesmo sem símbolos", () => {
    expect(render({ simbolos: [] })).toContain("Vazio");
  });
});
