// Renascimento Legado, pp. 11 e 171. A tabela de conversão da p. 85 é só para Ordem base.
export const ORIGIN_NEX = [5, 25, 45, 75, 95];
export const TRAIL_NEX = [10, 20, 30, 40, 50, 60, 70, 80, 90, 99];
export const TRAINING_NEX = [15, 35, 55, 65, 85];
export const LEGADO_NEX = [...ORIGIN_NEX, ...TRAIL_NEX, ...TRAINING_NEX].sort((a, b) => a - b);

export function legadoLimits(nex: number, vig: number, pre: number) {
  // 99% é o vigésimo marco. NEX zero é uma origem excepcional (p. 12).
  const advances = LEGADO_NEX.indexOf(nex);
  if (advances < 0) return;
  return {
    pvMax: 10 + 2 * vig + advances * (2 + 2 * vig),
    peMax: 2 + 2 * pre + advances * (1 + 2 * pre),
    sanMax: 15 + 3 * advances,
  };
}

export function actionPointsMax(agi: number) {
  return Math.max(3, Number.isFinite(agi) ? Math.floor(agi) : 0);
}
