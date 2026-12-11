import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AssimilacaoPoolSelector, readAptitude } from "./AssimilacaoPoolSelector";
import { AssimTrayStepper } from "./assimilacao/AssimTrayStepper";
import { normalizeAssimilacaoData } from "@/lib/systems/assimilacao";

describe("AssimilacaoPoolSelector", () => {
  const sheet = normalizeAssimilacaoData({
    instincts: { percepcao: 3, potencia: 1, influencia: 2, reacao: 2, resolucao: 1, sagacidade: 2 },
    practices: { sobrevivencia: 2, armas: 0, atletismo: 1, expressao: 0, furtividade: 1, manufaturas: 0 },
    knowledges: { medicina: 1, biologia: 0, erudicao: 0, engenharia: 0, geografia: 0, seguranca: 0 },
  });

  it("lê práticas e conhecimentos com readAptitude", () => {
    expect(readAptitude(sheet, "sobrevivencia")).toEqual({ label: "Sobrevivência", value: 2 });
    expect(readAptitude(sheet, "medicina")).toEqual({ label: "Medicina", value: 1 });
  });

  it("marca o instinto e a prática selecionados e sinaliza 0d10 com data-zero", () => {
    const html = renderToStaticMarkup(
      <AssimilacaoPoolSelector
        sheet={sheet}
        instinct="percepcao"
        aptitude="medicina"
        secondInstinct="reacao"
        onInstinct={vi.fn()}
        onAptitude={vi.fn()}
        onSecondInstinct={vi.fn()}
        onToggleManual={vi.fn()}
      />
    );

    expect(html).toContain('aria-pressed="true" data-role="primary"');
    expect(html).toContain('data-role="second-muted"');
    expect(html).toContain('data-zero="true"');
    expect(html).toContain("Percepção");
    expect(html).toContain("3d6");
    expect(html).toContain("Medicina");
    expect(html).toContain("1d10");
  });

  it("desmarca a seleção principal quando está em modo manual", () => {
    const html = renderToStaticMarkup(
      <AssimilacaoPoolSelector
        sheet={sheet}
        instinct="percepcao"
        aptitude="medicina"
        manual
        onInstinct={vi.fn()}
        onAptitude={vi.fn()}
        onToggleManual={vi.fn()}
      />
    );

    expect(html).toContain('role="switch" aria-checked="true"');
    expect(html).not.toContain('data-role="primary"');
  });
});

describe("AssimTrayStepper", () => {
  it("renderiza os limites e atributos de acessibilidade do contador", () => {
    const htmlAtMin = renderToStaticMarkup(
      <AssimTrayStepper
        label="d6 Instinto"
        die="d6"
        value={0}
        min={0}
        max={15}
        onChange={vi.fn()}
      />
    );

    expect(htmlAtMin).toContain('data-die="d6"');
    expect(htmlAtMin).toContain('aria-label="Diminuir d6 Instinto" disabled=""');
    expect(htmlAtMin).toContain('aria-label="Aumentar d6 Instinto"');
    expect(htmlAtMin).toContain(">0</output>");

    const htmlAtMax = renderToStaticMarkup(
      <AssimTrayStepper
        label="Manter"
        sublabel="(Empenho)"
        die="keep"
        value={4}
        min={1}
        max={4}
        onChange={vi.fn()}
      />
    );

    expect(htmlAtMax).toContain("(Empenho)");
    expect(htmlAtMax).toContain('aria-label="Aumentar Manter" disabled=""');
  });
});
