/**
 * lib/advancementLogic.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Funções puras de lógica de jogo para o Sistema de Avanço de Sequência.
 * Zero dependência de React. Testável isoladamente.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import {
  DigestaoStage,
  DigestaoModifiers,
  DigestaoStatus,
  AdvancementType,
  AdvancementContext,
  MortalRiteConfig,
  PrimordialBattleState,
  ReversionTestConfig,
  ReversionResult,
  SpiritualTorpor,
  MythicFormMaintenanceCost,
  MythicFormTier,
  MythicFormActivationRules,
  SequenceNumber,
  SequenceReward,
  MasteryLevel,
  SanityRisk,
  AdvancementVerdict,
} from '../types/advancement';

import { paRequirementsBySequence } from '../constants';

// ═══════════════════════════════════════════════════════════════════════════
// DIGESTÃO
// ═══════════════════════════════════════════════════════════════════════════

/** Calcula o percentual de PA atingido na sequência atual. */
export function getDigestaoPercentage(currentPA: number, requiredPA: number): number {
  if (requiredPA <= 0) return 100;
  return Math.min(100, (currentPA / requiredPA) * 100);
}

/** Retorna o estágio de digestão baseado na porcentagem de PA. */
export function getDigestaoStage(currentPA: number, requiredPA: number): DigestaoStage {
  const pct = getDigestaoPercentage(currentPA, requiredPA);
  if (pct >= 100) return 'perfect';
  if (pct >= 90) return 'advanced';
  if (pct >= 50) return 'partial';
  return 'severe';
}

/** Retorna os modificadores mecânicos do estágio de digestão. */
export function getDigestaoModifiers(stage: DigestaoStage): DigestaoModifiers {
  switch (stage) {
    case 'severe':
      return { dicePenalty: -3, dtBonus: 4, autoBonusSuccesses: 0, lockLuckAndWill: false };
    case 'partial':
      return { dicePenalty: -1, dtBonus: 2, autoBonusSuccesses: 0, lockLuckAndWill: false };
    case 'advanced':
      return { dicePenalty: 0, dtBonus: 0, autoBonusSuccesses: 0, lockLuckAndWill: true };
    case 'perfect':
      return { dicePenalty: 0, dtBonus: 0, autoBonusSuccesses: 2, lockLuckAndWill: false };
  }
}

/** Monta o status completo de digestão com thresholds de próximo estágio. */
export function getDigestaoStatus(currentPA: number, requiredPA: number): DigestaoStatus {
  const pct = getDigestaoPercentage(currentPA, requiredPA);
  const stage = getDigestaoStage(currentPA, requiredPA);
  const modifiers = getDigestaoModifiers(stage);

  let nextStageAt: number | null = null;
  let nextStageName: string | null = null;

  if (stage === 'severe') {
    nextStageAt = Math.ceil(requiredPA * 0.5);
    nextStageName = 'Digestão Parcial';
  } else if (stage === 'partial') {
    nextStageAt = Math.ceil(requiredPA * 0.9);
    nextStageName = 'Digestão Avançada';
  } else if (stage === 'advanced') {
    nextStageAt = requiredPA;
    nextStageName = 'Digestão Perfeita';
  }

  return { stage, percentage: pct, currentPA, requiredPA, modifiers, nextStageAt, nextStageName };
}

// ═══════════════════════════════════════════════════════════════════════════
// DTs DE AVANÇO
// ═══════════════════════════════════════════════════════════════════════════

/** DT base do Rito Mortal (Sequências 6, 7, 8). */
export function getMortalRiteDT(targetSequence: 6 | 7 | 8): number {
  const table: Record<number, number> = { 8: 2, 7: 3, 6: 4 };
  return table[targetSequence];
}

/** DT acumulada do Embate Primordial (Sequências 1–5, somada em 3 turnos). */
export function getPrimordialDT(targetSequence: 1 | 2 | 3 | 4 | 5): number {
  if (targetSequence === 5) return 6;
  if (targetSequence === 4 || targetSequence === 3) return 8;
  return 12; // Seq 2 e 1
}

/** Define se o avanço usa Rito Mortal ou Embate Primordial. */
export function getAdvancementType(targetSequence: SequenceNumber): AdvancementType {
  return targetSequence >= 6 ? 'mortal_rite' : 'primordial_battle';
}

/**
 * Monta o contexto completo de avanço com DTs finais calculadas.
 * Aplica automaticamente os modificadores de Digestão sobre a DT base.
 */
export function buildAdvancementContext(
  currentSequence: SequenceNumber,
  currentPA: number,
  paAvailable: number,
  paSpent: number
): AdvancementContext {
  const targetSequence = (currentSequence - 1) as SequenceNumber;
  const requiredPA = paRequirementsBySequence[currentSequence] ?? 999;
  // PA total = disponível + já gasto nesta sequência
  const totalPA = paAvailable + paSpent;
  const digestao = getDigestaoStatus(totalPA, requiredPA);
  const advancementType = getAdvancementType(targetSequence);

  let baseDT: number;
  if (advancementType === 'mortal_rite') {
    baseDT = getMortalRiteDT(targetSequence as 6 | 7 | 8);
  } else {
    baseDT = getPrimordialDT(targetSequence as 1 | 2 | 3 | 4 | 5);
  }

  const finalDT = Math.max(1, baseDT + digestao.modifiers.dtBonus);

  return {
    currentSequence,
    targetSequence,
    currentPA: totalPA,
    requiredPA,
    digestao,
    advancementType,
    baseDT,
    finalDT,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// VEREDITO DO RITO MORTAL
// ═══════════════════════════════════════════════════════════════════════════

interface MortalRiteRollResult {
  successes: number;
  corruptionKept: number;
}

/**
 * Calcula o veredito do Rito Mortal dado os sucessos, corrupções e DT.
 * Inclui os +2 sucessos automáticos da Digestão Perfeita.
 */
export function calcMortalRiteVerdict(
  rollResult: MortalRiteRollResult,
  finalDT: number,
  digestaoStage: DigestaoStage
): {
  verdict: Extract<AdvancementVerdict, 'sovereign' | 'tainted' | 'fail' | 'critical_fail'>;
  totalSuccesses: number;
  corruptionKept: number;
} {
  const bonusSuccesses = digestaoStage === 'perfect' ? 2 : 0;
  const totalSuccesses = rollResult.successes + bonusSuccesses;
  const { corruptionKept } = rollResult;

  // Falha Crítica: corrupção > sucessos (independente da DT)
  if (corruptionKept > totalSuccesses) {
    return { verdict: 'critical_fail', totalSuccesses, corruptionKept };
  }

  // Sucesso (com ou sem corrupção)
  if (totalSuccesses >= finalDT) {
    const verdict = corruptionKept > 0 ? 'tainted' : 'sovereign';
    return { verdict, totalSuccesses, corruptionKept };
  }

  // Falha simples
  return { verdict: 'fail', totalSuccesses, corruptionKept };
}

/**
 * Dano físico em Vitalidade por Falha no Rito Mortal (1d6).
 * Retorna um valor aleatório entre 1 e 6.
 */
export function rollFailureDamage(): number {
  return Math.ceil(Math.random() * 6);
}

// ═══════════════════════════════════════════════════════════════════════════
// VEREDITO DO EMBATE PRIMORDIAL
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Calcula o veredito final do Embate Primordial após os 3 turnos.
 * Âncoras podem salvar personagens que falharam (Sobrevivência Maculada).
 */
export function calcPrimordialVerdict(
  state: Pick<PrimordialBattleState, 'accumulatedSuccesses' | 'finalDT' | 'anchorsUsed'>
): Extract<AdvancementVerdict, 'divine' | 'tainted_survival' | 'the_fall'> {
  const { accumulatedSuccesses, finalDT, anchorsUsed } = state;

  if (accumulatedSuccesses >= finalDT) {
    return 'divine';
  }

  // Abaixo da DT — âncoras podem salvar
  if (anchorsUsed > 0) {
    return 'tainted_survival';
  }

  return 'the_fall';
}

/**
 * Verifica se um turno do Embate falhou (0 sucessos naquele turno).
 * Falha de turno faz a alucinação ganhar força — narrativa de aberração.
 */
export function didTurnFail(successesThisTurn: number): boolean {
  return successesThisTurn === 0;
}

/**
 * Calcula a DT final do Embate Primordial aplicando penalidade de ritual ausente.
 */
export function calcPrimordialFinalDT(
  targetSequence: 1 | 2 | 3 | 4 | 5,
  ritualFulfilled: boolean,
  digestaoStage: DigestaoStage
): number {
  const baseDT = getPrimordialDT(targetSequence);
  const ritualPenalty = ritualFulfilled ? 0 : 3;
  const digestaoPenalty = getDigestaoModifiers(digestaoStage).dtBonus;
  return Math.max(1, baseDT + ritualPenalty + digestaoPenalty);
}

// ═══════════════════════════════════════════════════════════════════════════
// FORMA MÍTICA
// ═══════════════════════════════════════════════════════════════════════════

/** Retorna o tier da Forma Mítica baseado na sequência. */
export function getMythicFormTier(sequence: SequenceNumber): MythicFormTier | null {
  if (sequence > 4) return null; // Seq 9–5 não têm Forma Mítica
  if (sequence === 4 || sequence === 3) return 'incomplete';
  if (sequence === 2) return 'true';
  return 'king'; // Seq 1
}

/** Regras de ativação da Forma Mítica. */
export function getMythicFormActivationRules(sequence: SequenceNumber): MythicFormActivationRules {
  const isAngel = sequence <= 2;
  return {
    requiresFullAction: true,
    convertsToCosmic: true,
    // Anjos (Seq 2–1) podem usar PA para mitigar Corrupção mesmo na Forma Mítica
    canMitigateCorruption: isAngel,
  };
}

/** Custo de manutenção da Forma Mítica por turno. */
export function getMythicFormMaintenanceCost(sequence: SequenceNumber): MythicFormMaintenanceCost {
  const isAngel = sequence <= 2;
  return {
    willPerTurn: isAngel ? 0 : 1,
    immune: isAngel,
  };
}

/**
 * Duração do Torpor Espiritual após desativar a Forma Mítica.
 * Anjos (Seq 2–1) são imunes ao Torpor.
 */
export function getSpiritualTorporDuration(
  turnsTransformed: number,
  sequence: SequenceNumber
): SpiritualTorpor {
  const immune = sequence <= 2;
  return {
    duration: immune ? 0 : turnsTransformed,
    remaining: immune ? 0 : turnsTransformed,
    immune,
  };
}

/**
 * DT efetiva do Teste de Reversão.
 * Seq 4–3: igual ao número de rodadas transformado.
 * Seq 2–1: sempre fixo em 3.
 */
export function getReversionDT(turnsTransformed: number, sequence: SequenceNumber): number {
  return sequence <= 2 ? 3 : turnsTransformed;
}

/**
 * Calcula o resultado do Teste de Reversão da Forma Mítica.
 * Sucessos obtidos são fornecidos externamente (via NarrativeDiceRoller).
 */
export function calcReversionResult(
  config: ReversionTestConfig,
  successesRolled: number
): ReversionResult {
  // Bônus de âncoras: cada âncora invocada + 1 sucesso (e custa 1 PV)
  const anchorBonus = config.anchorsInvoked.length;
  const totalSuccesses = successesRolled + anchorBonus;

  if (totalSuccesses >= config.effectiveDT) {
    // Sucesso Total — sem perda de humanidade
    return { verdict: 'full_success', humanityLost: 0, divinityGained: 0, sanityLost: 0 };
  }

  // Verifica se é Botch (0 sucessos totais E anchorBonus não ajudou)
  const isBotch = successesRolled === 0 && anchorBonus === 0;

  if (isBotch) {
    return {
      verdict: 'botch',
      humanityLost: 1,
      divinityGained: 1,
      sanityLost: 2, // Falha Crítica: perda normal + 1 extra punitivo
      beyonderTic: 'Tique severo permanente — definido pelo Narrador',
    };
  }

  // Falha simples
  return {
    verdict: 'fail',
    humanityLost: 1,
    divinityGained: 1,
    sanityLost: 1,
    beyonderTic: 'Tique temporário — definido pelo Narrador',
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// PROGRESSÃO DE SEQUÊNCIA
// ═══════════════════════════════════════════════════════════════════════════

/** Número de dados mantidos gratuitamente por nível de maestria. */
export function getMasteryDiceKept(sequence: SequenceNumber): number {
  if (sequence === 1) return 5;
  if (sequence <= 3) return 4;
  if (sequence <= 5) return 3;
  if (sequence <= 7) return 2;
  return 1; // Seq 8–9
}

/** Nome do nível de maestria. */
export function getMasteryLevel(sequence: SequenceNumber): MasteryLevel {
  if (sequence === 1) return 'rei';
  if (sequence <= 3) return 'santo';
  if (sequence <= 5) return 'mestre';
  if (sequence <= 7) return 'adepto';
  return 'novato';
}

/** Retorna as recompensas e custos completos de atingir cada sequência. */
export function getSequenceReward(sequence: SequenceNumber): SequenceReward {
  const masteryDiceKept = getMasteryDiceKept(sequence);
  const masteryLevel = getMasteryLevel(sequence);

  const table: Record<SequenceNumber, Omit<SequenceReward, 'masteryDiceKept' | 'masteryLevel'>> = {
    9: {
      sequenceNumber: 9,
      sequenceName: 'Despertar',
      sequenceDescription: 'O primeiro e mais traumático passo para fora da normalidade.',
      skillGained: 'Primeira habilidade da Sequência 9',
      spiritualityValue: 1,
      pvpeBonusGained: false,
      sanityRisk: 'test',
      unlocksMythicForm: false,
      evolvesMythicForm: false,
      unlocksSupremePower: false,
    },
    8: {
      sequenceNumber: 8,
      sequenceName: 'Novato',
      sequenceDescription: 'Breve período de estabilização — corpo e alma se acostumam com o poder.',
      skillGained: '1 habilidade da Sequência 8',
      spiritualityValue: undefined,
      pvpeBonusGained: true,
      sanityRisk: 'none',
      unlocksMythicForm: false,
      evolvesMythicForm: false,
      unlocksSupremePower: false,
    },
    7: {
      sequenceNumber: 7,
      sequenceName: 'Adepto',
      sequenceDescription: 'Você começa a dominar seu poder, mas as rachaduras na alma se aprofundam.',
      skillGained: '1 habilidade da Sequência 7',
      spiritualityValue: 2,
      pvpeBonusGained: true,
      sanityRisk: 'test',
      unlocksMythicForm: false,
      evolvesMythicForm: false,
      unlocksSupremePower: false,
    },
    6: {
      sequenceNumber: 6,
      sequenceName: 'Mestre',
      sequenceDescription: 'Sua perícia é notável, mas o poder começa a exigir mais.',
      skillGained: '1 habilidade da Sequência 6',
      spiritualityValue: undefined,
      pvpeBonusGained: true,
      sanityRisk: 'test',
      unlocksMythicForm: false,
      evolvesMythicForm: false,
      unlocksSupremePower: false,
    },
    5: {
      sequenceNumber: 5,
      sequenceName: 'Semideus Menor',
      sequenceDescription: 'O primeiro grande salto além da humanidade. Você não é mais mortal aprimorado.',
      skillGained: '1 habilidade da Sequência 5',
      spiritualityValue: 3,
      pvpeBonusGained: true,
      sanityRisk: 'test',
      unlocksMythicForm: false,
      evolvesMythicForm: false,
      unlocksSupremePower: false,
    },
    4: {
      sequenceNumber: 4,
      sequenceName: 'Semideus',
      sequenceDescription: 'Sua forma mortal começa a se desfazer. A divindade o aguarda.',
      skillGained: '1 habilidade da Sequência 4',
      spiritualityValue: undefined,
      pvpeBonusGained: true,
      sanityRisk: 'automatic_1',
      unlocksMythicForm: true,
      evolvesMythicForm: false,
      unlocksSupremePower: false,
    },
    3: {
      sequenceNumber: 3,
      sequenceName: 'Semideus Maior',
      sequenceDescription: 'Você está no limiar do poder divino, uma lenda viva.',
      skillGained: '1 habilidade da Sequência 3',
      spiritualityValue: undefined,
      pvpeBonusGained: true,
      sanityRisk: 'test',
      unlocksMythicForm: false,
      evolvesMythicForm: true,
      unlocksSupremePower: false,
    },
    2: {
      sequenceNumber: 2,
      sequenceName: 'Anjo',
      sequenceDescription: 'A mortalidade é uma memória distante. Você é uma entidade de poder puro.',
      skillGained: '1 habilidade da Sequência 2',
      spiritualityValue: 4,
      pvpeBonusGained: true,
      sanityRisk: 'automatic_2',
      unlocksMythicForm: false,
      evolvesMythicForm: true,
      unlocksSupremePower: false,
    },
    1: {
      sequenceNumber: 1,
      sequenceName: 'Rei dos Anjos',
      sequenceDescription: 'Um dos seres mais poderosos da existência — um pilar da realidade.',
      skillGained: '1 habilidade da Sequência 1',
      spiritualityValue: 5,
      pvpeBonusGained: true,
      sanityRisk: 'automatic_2',
      unlocksMythicForm: false,
      evolvesMythicForm: false,
      unlocksSupremePower: true,
    },
  };

  return { ...table[sequence], masteryDiceKept, masteryLevel };
}

/** Nome legível do estágio de digestão. */
export function getDigestaoStageName(stage: DigestaoStage): string {
  const names: Record<DigestaoStage, string> = {
    severe: 'Indigestão Severa',
    partial: 'Digestão Parcial',
    advanced: 'Digestão Avançada',
    perfect: 'Digestão Perfeita',
  };
  return names[stage];
}

/** Descrição narrativa curta do estágio de digestão. */
export function getDigestaoNarrative(stage: DigestaoStage): string {
  const narratives: Record<DigestaoStage, string> = {
    severe: 'A poção anterior ainda luta ativamente contra a sua mente.',
    partial: 'A fera está acorrentada, mas ainda rosna.',
    advanced: 'Apenas fragmentos microscópicos de loucura restam na sua alma.',
    perfect: 'A mente está cristalina e em perfeita harmonia com o universo.',
  };
  return narratives[stage];
}

/** Cor CSS do estágio de digestão para uso nas barras de progresso. */
export function getDigestaoStageColor(stage: DigestaoStage): string {
  const colors: Record<DigestaoStage, string> = {
    severe: '#7f1d1d',    // Vermelho profundo
    partial: '#d97706',   // Âmbar
    advanced: '#c6a96e',  // Dourado
    perfect: '#10b981',   // Esmeralda
  };
  return colors[stage];
}
