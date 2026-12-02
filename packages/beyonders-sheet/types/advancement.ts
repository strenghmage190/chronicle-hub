/**
 * types/advancement.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Tipos TypeScript para o Sistema de Mecânica de Avanço de Sequência Beyonders.
 * Cobre: Digestão, Rito Mortal, Embate Primordial, Forma Mítica, Progressão.
 * Zero dependências de React — utilizável em qualquer camada.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ═══════════════════════════════════════════════════════════════════════════
// DIGESTÃO
// ═══════════════════════════════════════════════════════════════════════════

/** Estágio de digestão da poção atual baseado na % de PA atingidos. */
export type DigestaoStage =
  | 'severe'    // 0–49%   — Indigestão Severa
  | 'partial'   // 50–89%  — Digestão Parcial
  | 'advanced'  // 90–99%  — Digestão Avançada
  | 'perfect';  // 100%    — Digestão Perfeita

export interface DigestaoModifiers {
  /** Dados removidos da parada base (negativo = penalidade). */
  dicePenalty: number;
  /** Adicionado à DT base do teste de avanço. */
  dtBonus: number;
  /** Sucessos automáticos concedidos antes do lançamento (Digestão Perfeita). */
  autoBonusSuccesses: number;
  /** Se true, jogador não pode gastar Sorte/Vontade para rerrolar falhas. */
  lockLuckAndWill: boolean;
}

export interface DigestaoStatus {
  stage: DigestaoStage;
  percentage: number;
  currentPA: number;
  requiredPA: number;
  modifiers: DigestaoModifiers;
  /** PA necessários para atingir próximo estágio (null se já no topo). */
  nextStageAt: number | null;
  nextStageName: string | null;
}

// ═══════════════════════════════════════════════════════════════════════════
// VEREDITOS
// ═══════════════════════════════════════════════════════════════════════════

/** Todos os possíveis resultados de um teste de avanço. */
export type AdvancementVerdict =
  // Rito Mortal (Seq 6–8)
  | 'sovereign'       // Sucesso Soberano — avança perfeitamente
  | 'tainted'         // Sucesso Maculado — avança com Anomalia Permanente
  | 'fail'            // Falha — não avança, perde a poção, sofre dano físico
  | 'critical_fail'   // Falha Crítica — torna-se Rampager
  // Embate Primordial (Seq 1–5)
  | 'divine'          // Sucesso Divino — ascensão perfeita
  | 'tainted_survival'// Sobrevivência Maculada — avança com Perturbação Mental
  | 'the_fall';       // A Queda — torna-se Rampager Mítico

// ═══════════════════════════════════════════════════════════════════════════
// RITO MORTAL (Sequências 6, 7, 8)
// ═══════════════════════════════════════════════════════════════════════════

export interface MortalRiteConfig {
  /** Sequência alvo do avanço. */
  targetSequence: 6 | 7 | 8;
  /** Dados de Vigor (d6) na parada base. */
  vigorDice: number;
  /** Dados de Autocontrole (d10) na parada base. */
  autocontroleDice: number;
  /** Dados Arcanos (d12) opcionais — rolam com risco de Corrupção. */
  arcaneDice: number;
  /** DT final após aplicar modificadores de Digestão. */
  finalDT: number;
}

export interface MortalRiteResult {
  /** Sucessos totais obtidos (incluindo bônus de Digestão Perfeita). */
  totalSuccesses: number;
  /** Resultados de Corrupção [C] mantidos dos dados Arcanos. */
  corruptionKept: number;
  /** Veredito final. */
  verdict: Extract<AdvancementVerdict, 'sovereign' | 'tainted' | 'fail' | 'critical_fail'>;
  /** Dano em Vitalidade sofrido em caso de Falha (1d6). */
  physicalDamage?: number;
  /** Descrição narrativa da anomalia em caso de Sucesso Maculado. */
  anomalyDescription?: string;
}

// ═══════════════════════════════════════════════════════════════════════════
// EMBATE PRIMORDIAL (Sequências 1–5)
// ═══════════════════════════════════════════════════════════════════════════

export interface PrimordialTurnInput {
  turnNumber: 1 | 2 | 3;
  /** Descrição narrativa de como a psique combate a alucinação. */
  narrativeDescription: string;
  /** Atributos e habilidades escolhidos pelo jogador para este turno. */
  chosenAttributes: AttributeRollPair[];
  /** Se o ritual de avanço foi cumprido (falta de ritual = +3 DT). */
  ritualFulfilled: boolean;
}

export interface AttributeRollPair {
  attribute: string;
  skill?: string;
  diceType: 'd6' | 'd10' | 'd12';
  diceCount: number;
}

export interface PrimordialTurnResult {
  turnNumber: 1 | 2 | 3;
  successesThisTurn: number;
  /** Se 0 sucessos no turno — a alucinação ganha força. */
  alucinacaoGanhaForca: boolean;
  /** Narrativa de aberração física visível ao grupo (se turno falhou). */
  aberracaoNarrativa?: string;
}

export interface PrimordialBattleState {
  /** Sequência alvo do avanço. */
  targetSequence: 1 | 2 | 3 | 4 | 5;
  /** DT acumulada total necessária para vitória. */
  totalDT: number;
  /** DT final após aplicar modificadores (ritual, digestão). */
  finalDT: number;
  /** Turno atual (1, 2 ou 3). */
  currentTurn: 1 | 2 | 3;
  /** Sucessos acumulados em todos os turnos até agora. */
  accumulatedSuccesses: number;
  /** Resultados de cada turno concluído. */
  turnResults: PrimordialTurnResult[];
  /** Âncoras usadas no combate (cada âncora gasta 1 PV e fornece dados extras). */
  anchorsUsed: number;
  /** Pontos de Vontade gastos nas âncoras. */
  willPointsSpentOnAnchors: number;
  /** Se o ritual foi cumprido. */
  ritualFulfilled: boolean;
}

export interface PrimordialBattleResult {
  /** Sucessos totais somados dos 3 turnos. */
  totalSuccesses: number;
  /** Veredito final. */
  verdict: Extract<AdvancementVerdict, 'divine' | 'tainted_survival' | 'the_fall'>;
  /** Se sobreviveu graças às âncoras. */
  savedByAnchors: boolean;
  /** Perturbação Mental permanente em caso de Sobrevivência Maculada. */
  mentalDisturbance?: string;
}

// ═══════════════════════════════════════════════════════════════════════════
// FORMA MÍTICA
// ═══════════════════════════════════════════════════════════════════════════

export type MythicFormTier =
  | 'incomplete'      // Seq 4–3 — Forma incompleta do Semideus
  | 'true'            // Seq 2   — Verdadeira Forma Mítica do Anjo
  | 'king';           // Seq 1   — Forma do Rei dos Anjos

export interface MythicFormActivationRules {
  /** Requer Ação Completa para ativar. */
  requiresFullAction: true;
  /** Se true, dados d6 e d10 de Habilidades do Caminho viram d12 automaticamente. */
  convertsToCosmic: true;
  /** Corrupção dos d12 NÃO pode ser mitigada por PA neste nível. */
  canMitigateCorruption: boolean;
}

export interface MythicFormMaintenanceCost {
  /** Pontos de Vontade por turno; 0 para Anjos (Seq 2–1). */
  willPerTurn: number;
  /** Se true, o personagem é imune ao custo de manutenção. */
  immune: boolean;
}

export interface ReversionTestConfig {
  /** Humanidade atual do personagem. */
  currentHumanity: number;
  /** Número de rodadas que permaneceu na Forma Mítica. */
  turnsTransformed: number;
  /** DT do teste = turnsTransformed (mas fixo em 3 para Seq 2–1). */
  effectiveDT: number;
  /** Âncoras invocadas (cada uma + dados extras + 1 PV gasto). */
  anchorsInvoked: Anchor[];
  /** Pontos de Vontade gastos para rolar âncoras. */
  willPointsSpent: number;
}

export interface Anchor {
  conviction: string;
  symbol: string;
}

export interface ReversionResult {
  /** Veredito da reversão. */
  verdict: 'full_success' | 'fail' | 'botch';
  /** Humanidade perdida permanentemente. */
  humanityLost: number;
  /** Divindade ganha permanentemente. */
  divinityGained: number;
  /** Degradação de Sanidade permanente. */
  sanityLost: number;
  /** Tique Beyonder adquirido (se houver). */
  beyonderTic?: string;
}

export interface SpiritualTorpor {
  /** Número de rodadas/minutos em Torpor. */
  duration: number;
  /** Rodadas restantes de Torpor. */
  remaining: number;
  /** Se true, imune ao Torpor (Seq 2–1). */
  immune: boolean;
}

export interface MythicFormState {
  /** Se a Forma Mítica está atualmente ativa. */
  active: boolean;
  /** Tier da forma baseado na sequência. */
  tier: MythicFormTier | null;
  /** Turnos ativos desde a ativação. */
  turnsActive: number;
  /** Pontos de Vontade restantes do personagem. */
  willRemaining: number;
  /** Se está em Torpor Espiritual. */
  inTorpor: boolean;
  /** Informações do Torpor atual. */
  torpor: SpiritualTorpor | null;
}

// ═══════════════════════════════════════════════════════════════════════════
// PROGRESSÃO DE SEQUÊNCIA
// ═══════════════════════════════════════════════════════════════════════════

export type SequenceNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type MasteryLevel =
  | 'novato'    // Seq 9–8 — 1 dado mantido
  | 'adepto'    // Seq 7–6 — 2 dados mantidos
  | 'mestre'    // Seq 5–4 — 3 dados mantidos
  | 'santo'     // Seq 3–2 — 4 dados mantidos
  | 'rei';      // Seq 1   — 5 dados mantidos

export type SanityRisk =
  | 'none'           // Seq 8 — único avanço sem perda automática
  | 'test'           // Testa controle; se falhar perde 1 nível de Sanidade
  | 'automatic_1'    // Perde 1 nível de Sanidade automaticamente
  | 'automatic_2';   // Perde 2 níveis de Sanidade automaticamente (Seq 2 e 1)

export interface SequenceReward {
  sequenceNumber: SequenceNumber;
  /** Nome do nível de sequência. */
  sequenceName: string;
  /** Descrição resumida do nível. */
  sequenceDescription: string;
  /** Habilidade aprendida neste nível. */
  skillGained: string;
  /** Novo valor de Espiritualidade (se muda neste nível; undefined = não muda). */
  spiritualityValue?: number;
  /** Se ganha Bônus de Arquétipo em PV e PE neste avanço. */
  pvpeBonusGained: boolean;
  /** Risco de Sanidade deste avanço. */
  sanityRisk: SanityRisk;
  /** Se desbloqueia a Forma Mítica neste avanço (Seq 4). */
  unlocksMythicForm: boolean;
  /** Se a Forma Mítica evolui neste avanço (Seq 3 e 2). */
  evolvesMythicForm: boolean;
  /** Se desbloqueia o Poder Supremo do Caminho (Seq 1). */
  unlocksSupremePower: boolean;
  /** Número de dados mantidos gratuitamente nesta sequência. */
  masteryDiceKept: number;
  /** Nível de maestria. */
  masteryLevel: MasteryLevel;
}

// ═══════════════════════════════════════════════════════════════════════════
// TIPO DE AVANÇO (roteamento)
// ═══════════════════════════════════════════════════════════════════════════

/** Qual mecânica de avanço usar, baseada na Sequência alvo. */
export type AdvancementType = 'mortal_rite' | 'primordial_battle';

export interface AdvancementContext {
  /** Sequência atual do personagem. */
  currentSequence: SequenceNumber;
  /** Sequência para a qual está tentando avançar. */
  targetSequence: SequenceNumber;
  /** PA atualmente acumulados (disponível + gasto nesta sequência). */
  currentPA: number;
  /** PA necessários para a sequência atual. */
  requiredPA: number;
  /** Status de Digestão calculado. */
  digestao: DigestaoStatus;
  /** Tipo de mecânica de avanço a usar. */
  advancementType: AdvancementType;
  /** DT base do teste (antes de modificadores de Digestão). */
  baseDT: number;
  /** DT final do teste (após modificadores). */
  finalDT: number;
}
