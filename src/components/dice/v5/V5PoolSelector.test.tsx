import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { V5PoolSelector } from "./V5PoolSelector";
import { V5TrayStepper } from "./V5TrayStepper";
import type { RollOption } from "@/lib/dice/sheetOptions";

const ATTRS: RollOption[] = [
  { key: "str", label: "Força", value: 3, display: "3" },
  { key: "dex", label: "Destreza", value: 4, display: "4" },
  { key: "sta", label: "Vigor", value: 2, display: "2" },
];

const SKILLS: RollOption[] = [
  ...Array.from({ length: 9 }, (_, i) => ({
    key: `phys_${i}`,
    label: i === 0 ? "Furtividade" : `Física ${i}`,
    value: i === 0 ? 3 : 0,
    display: i === 0 ? "3" : "0",
  })),
  ...Array.from({ length: 9 }, (_, i) => ({
    key: `soc_${i}`,
    label: `Social ${i}`,
    value: 1,
    display: "1",
  })),
  ...Array.from({ length: 9 }, (_, i) => ({
    key: `men_${i}`,
    label: `Mental ${i}`,
    value: 2,
    display: "2",
  })),
];

describe("V5PoolSelector", () => {
  it("marca atributo e perícia selecionados e sinaliza 0 com data-zero", () => {
    const html = renderToStaticMarkup(
      <V5PoolSelector
        attrs={ATTRS}
        skills={SKILLS}
        attributeKey="dex"
        skillKey="phys_0"
        skillCategory="all"
        onSkillCategory={vi.fn()}
        onSelect={vi.fn()}
      />
    );

    expect(html).toContain('aria-pressed="true" data-selected="true"');
    expect(html).toContain('data-zero="true"');
    expect(html).toContain("Destreza");
    expect(html).toContain("Furtividade");
  });

  it("filtra perícias por categoria", () => {
    const html = renderToStaticMarkup(
      <V5PoolSelector
        attrs={ATTRS}
        skills={SKILLS}
        attributeKey="dex"
        skillKey="phys_0"
        skillCategory="social"
        onSkillCategory={vi.fn()}
        onSelect={vi.fn()}
      />
    );

    expect(html).toContain("Social 0");
    expect(html).not.toContain("Furtividade");
    expect(html).not.toContain("Mental 0");
  });
});

describe("V5TrayStepper", () => {
  it("renderiza os limites, tom e estado desabilitado", () => {
    const htmlAtMin = renderToStaticMarkup(
      <V5TrayStepper
        label="Fome (0–5)"
        tone="hunger"
        value={0}
        min={0}
        max={5}
        onChange={vi.fn()}
      />
    );

    expect(htmlAtMin).toContain('data-tone="hunger"');
    expect(htmlAtMin).toContain('aria-label="Diminuir Fome (0–5)" disabled=""');
    expect(htmlAtMin).toContain(">0</output>");

    const htmlDisabled = renderToStaticMarkup(
      <V5TrayStepper
        label="Parada (d10)"
        tone="pool"
        value={5}
        min={1}
        max={25}
        disabled
        emptyDisplay="—"
        onChange={vi.fn()}
      />
    );

    expect(htmlDisabled).toContain('data-disabled="true"');
    expect(htmlDisabled).toContain(">—</output>");
    expect(htmlDisabled).toContain('aria-label="Aumentar Parada (d10)" disabled=""');
  });
});
