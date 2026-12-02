// ─── LAYOUT DO CANVAS (ARPG LINEAR) ───────────────────────────────────────────
// A Árvore agora é estruturada de forma progressiva da Esquerda para a Direita.
// A Árvore agora é estruturada como Constelações de Dispersão no Vácuo.
// Não há mais uma "Espinha Dorsal" única. Cada Sequência é uma ilha em locais variados.
export const SEQ_X =  [800, 3200, 5600, 8000, 10400, 12800, 15200, 17600, 20000];
export const SEQ_CY = [1500, 1000, 1900, 1200, 1700, 1000, 2100, 1400, 1800];

// ─── ESTRUTURA CARTESIANA (Grid) ───────────────────────────────────────────────
//
// Os nós base abandonaram as órbitas "soltas" e foram fixados em um sistema de colunas Y:
// - Ramo Norte (Colunas acima do Core)
// - Ramo Sul (Colunas abaixo do Core)
// - Ramo Leste/Oeste (Avançando/Recuando no eixo de progressão)
//
// ─────────────────────────────────────────────────────────────────────────────

// Distâncias Lógicas do Layout (Grid Units)
const TIER1_Y = 380; // Aumento de 320 -> 380 para separar ramos N/S
const TIER1_X = 340; // Aumento de 240 -> 340 para separar colunas
const HORIZ_X = 480; // Aumento de 380 -> 480 para ramos longitudinais
const HORIZ_Y = 160; // Aumento de 140 -> 160

export const POS = {
  core: { dx: 0, dy: 0 }, // Âncora da Sequência na Espinha Dorsal (Y=1500)

  // ── Ramo Superior (Galhos Norte) ────────────────────────────────────────
  bN:   { dx:         0, dy: -TIER1_Y }, // Exatamente acima da Sequência
  bNW:  { dx:  -TIER1_X, dy: -TIER1_Y }, // Coluna esquerda do ramo N
  bNE:  { dx:   TIER1_X, dy: -TIER1_Y }, // Coluna direita do ramo N

  // ── Ramo Inferior (Galhos Sul) ──────────────────────────────────────────
  bS:   { dx:         0, dy:  TIER1_Y }, // Exatamente abaixo da Sequência
  bSE:  { dx:   TIER1_X, dy:  TIER1_Y }, // Coluna direita do ramo S
  bSW:  { dx:  -TIER1_X, dy:  TIER1_Y }, // Coluna esquerda do ramo S

  // ── Ramos Longitudinais (Eixo de Progressão Esquerda-Direita) ───────────
  bE:   { dx:   HORIZ_X, dy: -HORIZ_Y }, // Avança rumo à Prox Classe, sobe um pouco
  bW:   { dx:  -HORIZ_X, dy:  HORIZ_Y }, // Recua para o passado, desce um pouco

  // ── Suportes (Afastamento dos Satélites) ───────────────────────────
  sN:   { dx:    0, dy: -140 }, // Aumento de 100 -> 140
  sS:   { dx:    0, dy:  140 }, // Galho desce reto
  sE:   { dx:  140, dy:    0 }, // Galho para direita
  sW:   { dx: -140, dy:    0 }, // Galho para esquerda
  sNE:  { dx:  110, dy: -110 }, // Aumento de 75 -> 110
  sSE:  { dx:  110, dy:  110 }, // Baixo-direita
  sSW:  { dx: -110, dy:  110 }, // Baixo-esquerda
  sNW:  { dx: -110, dy: -110 }, // Cima-esquerda
};
