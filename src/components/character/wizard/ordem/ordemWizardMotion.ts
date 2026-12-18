import type { OrdemAttributeKey } from "@/lib/systems/ordem";

export type OrdemNexExposureTier = "clean" | "strained" | "high";

/**
 * Classifica o grau de reação da Membrana ao NEX escolhido no dossiê.
 */
export function getOrdemNexExposureTier(nex: number): OrdemNexExposureTier {
  if (nex >= 50) return "high";
  if (nex >= 20) return "strained";
  return "clean";
}

export interface PentagramPoint {
  key: OrdemAttributeKey;
  x: number;
  y: number;
  ratio: number;
}

export const ORDEM_PENTAGRAM_CENTER = { x: 180, y: 176 } as const;

export const ORDEM_PENTAGRAM_VERTICES: ReadonlyArray<{
  key: OrdemAttributeKey;
  short: string;
  label: string;
  x: number;
  y: number;
}> = [
  { key: "agi", short: "AGI", label: "Agilidade", x: 180, y: 38 },
  { key: "int", short: "INT", label: "Intelecto", x: 316, y: 136 },
  { key: "vig", short: "VIG", label: "Vigor", x: 264, y: 292 },
  { key: "pre", short: "PRE", label: "Presença", x: 96, y: 292 },
  { key: "for", short: "FOR", label: "Força", x: 44, y: 136 },
];

const MIN_RATIO = 0.18;
const MAX_RATIO = 0.92;

/**
 * Mapeia o valor de um atributo (0..maxAttr) para um raio normalizado [0.18, 0.92],
 * evitando colapso a zero quando o atributo está zerado.
 */
export function computeOrdemPentagramRatio(value: number, maxAttr = 3): number {
  const scaleMax = Math.max(3, maxAttr);
  const clamped = Math.min(scaleMax, Math.max(0, Number.isFinite(value) ? value : 0));
  return MIN_RATIO + (clamped / scaleMax) * (MAX_RATIO - MIN_RATIO);
}

/**
 * Calcula os 5 vértices do polígono de radar no espaço do SVG (360x330).
 */
export function computeOrdemPentagramPoints(
  attributes: Record<OrdemAttributeKey, number>,
  maxAttr = 3
): PentagramPoint[] {
  return ORDEM_PENTAGRAM_VERTICES.map((vertex) => {
    const ratio = computeOrdemPentagramRatio(attributes[vertex.key] ?? 0, maxAttr);
    return {
      key: vertex.key,
      ratio,
      x: ORDEM_PENTAGRAM_CENTER.x + (vertex.x - ORDEM_PENTAGRAM_CENTER.x) * ratio,
      y: ORDEM_PENTAGRAM_CENTER.y + (vertex.y - ORDEM_PENTAGRAM_CENTER.y) * ratio,
    };
  });
}

/**
 * Formata pontos de polígono SVG com 1 casa decimal.
 */
export function formatPentagramPointsAttr(points: ReadonlyArray<{ x: number; y: number }>): string {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
}
