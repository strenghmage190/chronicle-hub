// Regras e helpers para Forja Menor (Amuletos) e Engenharia Arcana (Rituais Pesados)
// Refs: "A Forja Menor" e "A Engenharia Arcana" do sistema Beyonders

// ─── Tipos de Metal Condutor ──────────────────────────────────────────────────

export type MetalCondutor =
  | 'ouro'
  | 'prata'
  | 'latao'
  | 'cobre'
  | 'chumbo'
  | 'osso'
  | 'madeira'
  | 'cristal'
  | 'sangue'
  | 'joia'
  | 'restos';

// Tier do metal: simples → nobre → espiritual
export type TierMetal = 'simples' | 'nobre' | 'espiritual';

// ─── Mapeamentos de Metal ─────────────────────────────────────────────────────

/** Características/domínios que cada metal conduz melhor */
export const METAL_CARACTERISTICA: Record<MetalCondutor, string[]> = {
  ouro:    ['Fogo', 'Luz', 'Sol', 'Divino'],
  prata:   ['Ilusão', 'Espaço', 'Escuridão', 'Lua', 'Reflexo'],
  latao:   ['Mente', 'Conhecimento', 'Razão'],
  cobre:   ['Mente', 'Conhecimento', 'Sorte'],
  chumbo:  ['Corrupção', 'Morte', 'Destruição', 'Veneno'],
  osso:    ['Morte', 'Espírito', 'Osso'],
  madeira: ['Natureza', 'Crescimento', 'Ilusão'],
  cristal:   ['Luz', 'Prisma', 'Cristal', 'Espaço'],
  sangue:    ['Vida', 'Morte', 'Sangue', 'Monstro'],
  joia:      ['Tempo', 'Espaço', 'Alma', 'Destino'],
  restos:    ['Corrupção', 'Morte', 'Monstro', 'Caos'],
};

/** Tier de cada metal (define capacidade máxima de DT suportada) */
export const METAL_TIER: Record<MetalCondutor, TierMetal> = {
  latao:   'simples',
  cobre:   'simples',
  osso:    'simples',
  madeira: 'simples',
  prata:   'nobre',
  ouro:    'nobre',
  chumbo:  'nobre',
  cristal: 'nobre',
  sangue:  'espiritual',
  joia:    'espiritual',
  restos:  'espiritual',
};

/** DT máximo que cada tier suporta sem penalidade */
export const TIER_DT_MAX: Record<TierMetal, number> = {
  simples:    2,
  nobre:      4,
  espiritual: 99,
};

/** Cor/tema visual para cada tier */
export const TIER_COLOR: Record<TierMetal, string> = {
  simples:    '#a16207',  // âmbar
  nobre:      '#7c3aed',  // violeta
  espiritual: '#dc2626',  // vermelho sangue
};

// ─── Amuleto e Forja ─────────────────────────────────────────────────────────

export interface Amuleto {
  id: string;
  frase: string;               // Ex: "Im + Ivi + Ig"
  particulas?: string[];       // Ex: ['Im', 'Ivi', 'Ig']
  metal: MetalCondutor;
  nivel: number;               // = número de partículas (1-5+)
  criador: string;             // id do personagem
  sequenciaCriador?: number;   // sequência do criador para calcular bonusMaestria
  bonusMaestria: number;
  danoBas?: number;            // nivel + bonusMaestria (antes dos sucessos)
  validade: number;            // timestamp de expiração (2-3 semanas)
  falhaInerente?: string;      // se houve corrupção na forja
  corrupcaoForja?: number;     // pontos de corrupção gastos
}

export interface ResultadoForja {
  tipo: 'sucesso' | 'sucesso-corrupcao' | 'falha-critica';
  amuleto?: Amuleto;
  corrupcao?: number;
  backlash?: string;       // dano/efeito do estouro (falha crítica)
}

// ─── Ritual Pesado ────────────────────────────────────────────────────────────

export interface RitualPesado {
  id: string;
  frase: string;
  nomeHonorifico: string;
  dominio: string;
  criador: string;
  dtBase: number;
  ressonancia: number;       // reduz DT final (1 por sucesso em ações de prep)
  penalidadeHeresia: number; // +2 ou +3 se o domínio não pertence ao caminho
  resultado?: ResultadoRitual;
}

export interface ResultadoRitual {
  tipo: 'sucesso' | 'sucesso-juro-divino' | 'falha-critica';
  juroDivino?: string;
  convergenciaIndesejada?: string;
}

// ─── Fórmulas de Regra ───────────────────────────────────────────────────────

/**
 * DT do Teste de Forja = número de partículas usadas na Frase Mágica.
 * Se o metal for insuficiente (tier < DT), a DT aumenta +2.
 */
export function getDTForja(numParticulas: number, metal: MetalCondutor): number {
  const dtBase = numParticulas; // DT = nº de partículas (regra)
  const tierMax = TIER_DT_MAX[METAL_TIER[metal]];
  if (dtBase > tierMax) return dtBase + 2; // penalidade por metal fraco
  return dtBase;
}

/**
 * Custo em PE para forjar = número de partículas.
 */
export function getCustoPEForja(numParticulas: number): number {
  return numParticulas;
}

/**
 * Bônus de Maestria baseado na Sequência do criador.
 * Novato  (9-8): +2
 * Adepto  (7-6): +4
 * Mestre  (5-4): +7
 * Santo   (3+) : +10
 */
export function calcularBonusMaestria(sequence: number): number {
  if (sequence <= 3) return 10;
  if (sequence <= 5) return 7;
  if (sequence <= 7) return 4;
  return 2; // 8-9 (Novato)
}

/**
 * Dano base de um amuleto = Nível + BônusMaestria do criador.
 * Dano total em combate = danoBas + Potência Líquida (sucessos mantidos - defesa)
 */
export function calcularDanoBaseAmuleto(nivel: number, sequenciaCriador: number): number {
  return nivel + calcularBonusMaestria(sequenciaCriador);
}

/**
 * O metal aceita a característica/domínio do feitiço?
 * Retorna true se compatível, false se há risco de heresia de material.
 */
export function metalAceitaCaracteristica(metal: MetalCondutor, caracteristica: string): boolean {
  const area = caracteristica.trim();
  return METAL_CARACTERISTICA[metal]?.some(
    c => c.toLowerCase() === area.toLowerCase()
  ) ?? false;
}

/**
 * Penalidade de Heresia para Rituais Pesados.
 * Se o domínio não pertence ao caminho do conjurador: +2 a +3 DT.
 */
export function penalidadeHeresia(dominio: string, caminho: string): number {
  return dominio.toLowerCase() !== caminho.toLowerCase() ? 3 : 0;
}

/**
 * Validade padrão de um amuleto em milissegundos (2 semanas).
 */
export const VALIDADE_PADRAO_MS = 14 * 24 * 60 * 60 * 1000;

/**
 * Retorna o nome legível do tier de um metal.
 */
export function getTierLabel(metal: MetalCondutor): string {
  const tier = METAL_TIER[metal];
  const labels: Record<TierMetal, string> = {
    simples:    'Simples (DT ≤ 2)',
    nobre:      'Nobre (DT ≤ 4)',
    espiritual: 'Espiritual (DT 5+)',
  };
  return labels[tier];
}

/**
 * Simula a rolagem do Teste de Forja (Inteligência d6 + Ocultismo d12).
 * Retorna { sucessos, corrupcao, dados }.
 * d6: 5-6 = Sucesso, 1-2 = Corrupção
 * d12: 10-12 = Sucesso, 1-2 = Corrupção
 */
export function simularTesteForja(poolOcultismo: number): {
  dados: number[];
  sucessos: number;
  corrupcao: number;
} {
  const resultados: number[] = [];

  // d6 de Instinto Mental (Inteligência)
  const d6 = Math.floor(Math.random() * 6) + 1;
  resultados.push(d6);

  // d12s por nível de Ocultismo
  for (let i = 0; i < Math.max(1, poolOcultismo); i++) {
    resultados.push(Math.floor(Math.random() * 12) + 1);
  }

  let sucessos = 0;
  let corrupcao = 0;

  for (const r of resultados) {
    const sides = r > 6 ? 12 : 6; // determina se é d6 ou d12
    if (sides === 6) {
      if (r >= 5) sucessos++;
      if (r <= 2) corrupcao++;
    } else {
      if (r >= 10) sucessos++;
      if (r <= 2) corrupcao++;
    }
  }

  return { dados: resultados, sucessos, corrupcao };
}
