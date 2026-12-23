import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { rollV5Pool } from "@/lib/dice/engine";
import { V5Judgment } from "./V5Judgment";

function render(faces: number[], free = false) {
  let index = 0;
  const result = rollV5Pool(faces.length, 2, 2, () => (faces[index++] - 0.5) / 10);
  return renderToStaticMarkup(
    <V5Judgment result={result} free={free} selecting={false} selected={[]} onToggle={() => {}} />,
  );
}

describe("Julgamento V5", () => {
  it("distingue pares normais e pares com Fome", () => {
    const critical = render([10, 10, 4, 2]);
    expect(critical).toContain('data-stamp="critical"');
    expect(critical).toContain('data-pair="brass"');
    expect(critical).toContain("+2 sucessos já incluídos");
    const messy = render([10, 10, 10, 10]);
    expect(messy).toContain('data-stamp="messy_critical"');
    expect(messy).toContain('data-pair="blood"');
    expect(messy).toContain("+4 sucessos já incluídos");
    expect(messy.match(/data-decisive=/g)).toHaveLength(2);
  });

  it("destaca o 1 de Fome somente quando a falha é bestial", () => {
    expect(render([2, 4, 1, 2])).toContain('data-stamp="bestial_failure"');
    expect(render([2, 4, 1, 2])).toContain("data-decisive");
    expect(render([7, 8, 1, 2])).not.toContain("data-decisive");
    expect(render([1, 1, 2, 2])).toContain('data-stamp="failure"');
  });

  it("preserva a contagem sem declarar vitória ou falha na dificuldade livre", () => {
    const free = render([10, 4, 10, 1], true);
    expect(free).toContain('data-stamp="free"');
    expect(free).toContain("4 sucessos");
    expect(free).not.toMatch(/data-decisive|Margem|Crítico bestial|Falha bestial/i);
  });
});
