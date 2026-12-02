import { getPathwayDomainVocabulary } from '../data/pathway-domain-vocabulary';

// ─── Tipos públicos do sistema de Rituais Pesados ─────────────────────────────

export type TipoDestinatario = 'divindade' | 'espirito' | 'si-mesmo';

export type ResultadoRitual =
  | 'resposta-dos-justos'        // sucesso limpo (sucessos >= DT, sem corrupção)
  | 'pacto-sombrio'              // sucesso com corrupção (>= DT mas corrupcoes > 0)
  | 'convergencia-dos-exilados'; // falha crítica (corrupcoes > sucessos, ou falha na DT)

export interface HeavyRitualRollConfig {
  actionName: string;
  skillName?: string;
  attrPool: number;
  skillPool: number;
  bonusPool?: number;
  onRollComplete: (sucessos: number, corrupcoes: number, atuacoes: number) => void;
}

// ─── Cálculo de Penalidade de Heresia ─────────────────────────────────────────

/**
 * Retorna a penalidade de DT por Heresia com base na frase do ritual e no Caminho.
 * - 0  → sem heresia (frase alinhada ao domínio)
 * - +2 → heresia parcial (frase não alinhada ao domínio)
 *
 * @param phraseWords - Palavras mágicas selecionadas (ex: ['Thanatos', 'Locus'])
 * @param pathwayName - Nome do Caminho principal (ex: 'CAMINHO DO TOLO')
 */
export function computeHeresyPenalty(
  phraseWords: string[],
  pathwayName: string,
): number {
  if (!pathwayName || phraseWords.length === 0) return 0;

  const domainParticles = getPathwayDomainVocabulary(pathwayName);
  if (domainParticles.length === 0) return 0; // Caminho desconhecido — sem penalidade

  // Todas as traduções e nomes do domínio (lowercased para comparação)
  const domainSet = new Set<string>();
  domainParticles.forEach(p => {
    domainSet.add(p.name.toLowerCase());
    domainSet.add(p.translation.toLowerCase());
  });

  // Se ao menos uma palavra da frase pertence ao domínio → sem heresia
  const hasAlignment = phraseWords.some(word =>
    domainSet.has(word.toLowerCase())
  );

  return hasAlignment ? 0 : 2; // +2 DT de Heresia se nenhuma palavra bate
}

// ─── Cálculo da DT Ajustada ───────────────────────────────────────────────────

/**
 * Calcula a DT final após penalidade de Heresia e redução por Pontos de Ressonância.
 * DT mínima = 1.
 */
export function computeAdjustedDT(
  baseDT: number,
  heresyPenalty: number,
  resonancePoints: number,
): number {
  const raw = baseDT + heresyPenalty - resonancePoints;
  return Math.max(1, raw);
}

// ─── Classificação do Resultado ───────────────────────────────────────────────

/**
 * Classifica o resultado final do ritual após a rolagem arcana.
 *
 * - Convergência dos Exilados: corrupcoes > sucessos OU sucessos < DT ajustada
 * - Resposta dos Justos: sucessos >= DT ajustada E sem corrupção
 * - Pacto Sombrio: sucessos >= DT ajustada MAS corrupcoes > 0
 */
export function classifyRitualOutcome(
  sucessos: number,
  corrupcoes: number,
  adjustedDT: number,
): ResultadoRitual {
  // Falha crítica explícita: corrupção domina
  if (corrupcoes > sucessos) return 'convergencia-dos-exilados';

  const atingiu = sucessos >= adjustedDT;

  if (!atingiu) return 'convergencia-dos-exilados'; // falha simples → sempre catastrófica

  if (corrupcoes > 0) return 'pacto-sombrio';
  return 'resposta-dos-justos';
}

// ─── Validação do Nome Honorífico ─────────────────────────────────────────────

/**
 * Valida o Nome Honorífico conforme o tipo de destinatário.
 * - Divindade/Si Mesmo: exatamente 3 linhas (epítetos)
 * - Espírito/Entidade: mínimo 5 linhas
 */
export function validateNomeHonorifico(
  text: string,
  tipo: TipoDestinatario,
): { valid: boolean; message: string } {
  const lines = text.split('\n').filter(l => l.trim().length > 0);
  const count = lines.length;

  if (tipo === 'divindade' || tipo === 'si-mesmo') {
    if (count === 3) return { valid: true, message: '' };
    if (count < 3) return {
      valid: false,
      message: `Faltam ${3 - count} linha(s). Divindades exigem exatamente 3 epítetos.`,
    };
    return {
      valid: false,
      message: `${count} linhas detectadas. Divindades aceitam exatamente 3 epítetos.`,
    };
  }

  if (tipo === 'espirito') {
    if (count >= 5) return { valid: true, message: '' };
    return {
      valid: false,
      message: `${count} linha(s) detectada(s). Espíritos exigem ao menos 5 linhas para precisão cósmica.`,
    };
  }

  return { valid: false, message: 'Tipo de destinatário inválido.' };
}

// ─── Custo de PE por DT base ──────────────────────────────────────────────────

/** Custo em PE para o ritual com base na DT base escolhida */
export function getCustoPERitual(baseDT: number): number {
  // DT 1-2: 3 PE | DT 3-4: 6 PE | DT 5: 9 PE | DT 6+: 12 PE
  if (baseDT <= 2) return 3;
  if (baseDT <= 4) return 6;
  if (baseDT === 5) return 9;
  return 12;
}
