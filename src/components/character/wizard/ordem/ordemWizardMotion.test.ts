import { describe, expect, it } from "vitest";
import { resolveOrdemWizardPresentation } from "../OrdemWizardSteps";
import {
  computeOrdemPentagramPoints,
  computeOrdemPentagramRatio,
  formatPentagramPointsAttr,
  getOrdemNexExposureTier,
  ORDEM_PENTAGRAM_CENTER,
} from "./ordemWizardMotion";

describe("ordemWizardMotion", () => {
  it("classifica corretamente os níveis de exposição da Membrana por NEX", () => {
    expect(getOrdemNexExposureTier(0)).toBe("clean");
    expect(getOrdemNexExposureTier(5)).toBe("clean");
    expect(getOrdemNexExposureTier(15)).toBe("clean");
    expect(getOrdemNexExposureTier(20)).toBe("strained");
    expect(getOrdemNexExposureTier(45)).toBe("strained");
    expect(getOrdemNexExposureTier(50)).toBe("high");
    expect(getOrdemNexExposureTier(70)).toBe("high");
    expect(getOrdemNexExposureTier(99)).toBe("high");
  });

  it("normaliza o raio do pentagrama com limites e clamp seguro", () => {
    expect(computeOrdemPentagramRatio(-2, 3)).toBeCloseTo(0.18, 5);
    expect(computeOrdemPentagramRatio(0, 3)).toBeCloseTo(0.18, 5);
    expect(computeOrdemPentagramRatio(3, 3)).toBeCloseTo(0.92, 5);
    expect(computeOrdemPentagramRatio(6, 3)).toBeCloseTo(0.92, 5);

    const r0 = computeOrdemPentagramRatio(0, 5);
    const r2 = computeOrdemPentagramRatio(2, 5);
    const r5 = computeOrdemPentagramRatio(5, 5);
    expect(r0).toBeCloseTo(0.18, 5);
    expect(r2).toBeGreaterThan(r0);
    expect(r2).toBeLessThan(r5);
    expect(r5).toBeCloseTo(0.92, 5);
  });

  it("calcula 5 vértices ordenados com distância crescente do centro", () => {
    const pts = computeOrdemPentagramPoints(
      { agi: 0, int: 1, vig: 2, pre: 3, for: 1 },
      3
    );

    expect(pts.map((p) => p.key)).toEqual(["agi", "int", "vig", "pre", "for"]);

    const dist = (p: { x: number; y: number }) =>
      Math.hypot(p.x - ORDEM_PENTAGRAM_CENTER.x, p.y - ORDEM_PENTAGRAM_CENTER.y);

    expect(dist(pts[0])).toBeGreaterThan(0);
    expect(dist(pts[1])).toBeGreaterThan(dist(pts[0]));
    expect(dist(pts[2])).toBeGreaterThan(dist(pts[1]));
    expect(dist(pts[3])).toBeGreaterThan(dist(pts[2]));

    const attr = formatPentagramPointsAttr(pts);
    expect(attr.split(" ")).toHaveLength(5);
    expect(attr).toMatch(/^\d+\.\d,\d+\.\d( \d+\.\d,\d+\.\d){4}$/);
  });

  it("resolve a apresentação do dossiê entre página inteira e diálogo", () => {
    expect(resolveOrdemWizardPresentation("page")).toBe("page");
    expect(resolveOrdemWizardPresentation("dialog")).toBe("dialog");
    expect(resolveOrdemWizardPresentation(undefined)).toBe("dialog");
    expect(getOrdemNexExposureTier(50)).toBe("high");
  });
});
