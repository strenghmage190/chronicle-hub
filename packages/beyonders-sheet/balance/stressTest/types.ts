/**
 * stressTestEngine.ts — Motor de Teste de Estresse (Monte Carlo)
 * 
 * Simula combates completos entre uma criatura e N jogadores otimizados.
 * Usa o sistema de dados real do Beyonders (d10 pool, sucesso ≥6, 10=2 sucessos).
 * Todas as funções são puras e testáveis.
 */

import type {
  SequenceLevel,
  EncounterType,
  BalanceThreshold,
  LegendaryActionTemplate,
  CombatModifiers,
} from '../../data/creatureScaling';
import type { Enemy } from '../../types';
import type { CombatTrait } from '../combatTraits';
import type { CombatInterceptor } from '../combatInterceptors';

// ─── Types ──────────────────────────────────────────────────────

export interface SimulationConfig {
  /** Criatura a ser testada */
  creature: Enemy;
  /** Lista de criaturas a serem testadas (se fornecida, substitui ou complementa) */
  creatures?: Enemy[];
  /** Número de jogadores (1–4) */
  playerCount: number;
  /** Sequência dos jogadores (9–3) */
  playerSequence: SequenceLevel;
  /** Número de combates a simular (default 1000) */
  iterations: number;
  /** Caminho do boss (para ações legendárias) */
  creaturePathway?: string | null;
  /** Tipo de encontro (para ações legendárias) */
  encounterType?: EncounterType;
  /** Personagens reais selecionados da campanha */
  realPlayers?: any[];
  /** Terreno da simulação */
  terrain?: 'default' | 'water' | 'darkness' | 'spirit' | 'closed';
  /** Se possui ações de covil */
  hasLairActions?: boolean;
  /** Zonas customizadas para os jogadores */
  playerZones?: Record<string, 'melee' | 'ranged' | 'sniper'>;
}

export interface SimulationResult {
  ttk: TTKStats;
  hitRate: {
    playerVsCreature: number;
    creatureVsPlayer: number;
  };
  tpkRate: number;
  avgDamagePerRound: {
    playersTotal: number;
    creature: number;
  };
  survivorRate: number;
  balance: BalanceThreshold;
  ttkDistribution: TTKDistributionBucket[];
  /** Dados brutos por iteração */
  iterations: number;
  /** Diagnóstico detalhado do combate */
  diagnosis: CombatDiagnosis;
  /** Logs das iterações para Registro de Batalha (eventos estruturados) */
  medianCombatLog?: CombatEvent[];
  bestCombatLog?: CombatEvent[];
  worstCombatLog?: CombatEvent[];
  deathCauseStats?: Record<string, number>;
}

/** Diagnóstico detalhado para explicar POR QUE o combate está desequilibrado */
export interface CombatDiagnosis {
  /** Ficha do jogador usada na simulação */
  playerSheet: {
    label: string;
    hp: number;
    attackPool: number;
    defensePool: number;
    absorptionPool: number;
    damage: string;
  };
  /** Stats da criatura na simulação */
  creatureSheet: {
    name: string;
    hp: number;
    attackPool: number;
    defensePool: number;
    absorptionPool: number;
    damage: string;
    abilitiesList?: string[];
    attacksList?: string[];
  };
  /** Análise de ofensividade */
  offense: {
    /** % de ataques do jogador que causam >0 dano */
    playerHitRate: number;
    /** Dano médio bruto (antes de absorção) por ataque do jogador */
    playerRawDmgPerHit: number;
    /** Dano médio efetivo (depois de absorção) por ataque do jogador */
    playerEffDmgPerHit: number;
    /** % de dano absorvido pela criatura */
    creatureAbsorptionRate: number;
    /** Dano total necessário para matar a criatura */
    damageToKill: number;
    /** Turnos teóricos pra matar (damageToKill / dano_efetivo_total_por_turno) */
    theoreticalTTK: number;
  };
  /** Análise de defensividade */
  defense: {
    /** % de ataques da criatura que causam >0 dano */
    creatureHitRate: number;
    /** Dano médio bruto da criatura por ataque */
    creatureRawDmgPerHit: number;
    /** Dano médio efetivo da criatura (depois de absorção do jogador) */
    creatureEffDmgPerHit: number;
    /** % de dano absorvido pelos jogadores */
    playerAbsorptionRate: number;
    /** PV médio remanescente do grupo ao final do combate */
    avgGroupHpRemaining: number;
    /** % do PV total do grupo que sobrou */
    avgGroupHpRemainingPct: number;
  };
  /** Recomendações automáticas de ajuste */
  recommendations: string[];
  /** Estatísticas médias de cada jogador do grupo */
  groupSummary?: {
    label: string;
    pathway: string;
    avgDamageDealt: number;
    avgHealed: number;
    avgFiSpent: number;
    avgPeSpent?: number;
    avgHpRemaining: number;
    survivalRate: number;
    avgCorruption: number;
  }[];
  creatureSheets?: {
    name: string;
    hp: number;
    attackPool: number;
    defensePool: number;
    absorptionPool: number;
    damage: string;
    abilitiesList?: string[];
    attacksList?: string[];
  }[];
  /** Desgaste de Recursos — PE e Sanidade */
  resourceDrain: {
    avgPeSpentPct: number;       // % do PE máximo gasto por jogador em média
    avgSanityLostPct: number;    // % corrupção/sanidade média
    peEfficiencyLabel: string;   // 'Leve' | 'Moderado' | 'Pesado' | 'Crítico'
    avgPeAbsolute: number;       // PE médio gasto (valor absoluto)
  };
}

export interface TTKStats {
  mean: number;
  median: number;
  min: number;
  max: number;
  stdDev: number;
}

export interface TTKDistributionBucket {
  label: string;
  count: number;
  percentage: number;
  color: string;
}

// ─── Internal State ─────────────────────────────────────────────

export interface Minion {
  name: string;
  hp: number;
  maxHp: number;
  attackPool: number;
  damageFormula: string;
  duration: number; // Summons somem depois de X turnos
  isIllusion: boolean; // Se for ilusão, morre em 1 hit e anula o dano
}

export interface PlayerState {
  hp: number;
  maxHp: number;
  attackPool: number;
  defensePool: number;
  absorptionPool: number;
  damageFormula: string;
  alive: boolean;
  combatModifiers: CombatModifiers;
  baseCombatModifiers?: CombatModifiers;
  fi: number;
  uniqueResource?: {
    id: string;      // Ex: 'PS', 'SANGUE', 'FÚRIA'
    name: string;    // Ex: 'Pontos de Subversão'
    current: number; 
    max: number;
  };
  combatMemory?: {
    lastCreatureActionId?: string;
  };
  sequence: SequenceLevel;
  pathway: string;
  label: string;
  pe: number;
  maxPe: number;
  abilities: {
    id?: string;
    name: string;
    peCost: number;
    customCost?: number;
    customResourceCost?: number; // Custo em PS, Sangue, etc.
    hpCost?: number; // Custo em HP
    actionType?: 'action' | 'bonus' | 'reaction' | 'passive';
    type: 'heal' | 'buff_atk' | 'buff_def' | 'extra_attack' | 'dmg' | 'debuff_def' | 'debuff_atk' | 'armor_pen' | 'status_effect' | 'interceptor' | 'summon';
    value: number | string;
    duration?: number;
    interceptorConfig?: any;
    tags?: string[];
    auraConfig?: {
      id: string;
      type: 'buff_allies' | 'debuff_enemies' | 'terrain_change';
      duration: number;
      value?: number;
      description?: string;
    };
    aiConditions?: {
      priority: number;
      trigger?: 'start_combat' | 'ally_hurt' | 'ally_debuffed' | 'always';
    };
  }[];
  corruption: number;
  agonyTurns: number;
  conditions: {
    bleeding: number;
    poisoned: number;
    stunned: boolean;
    blinded: boolean;
    stealth?: boolean;
    exiled?: boolean;
    pacified?: boolean;
  };
  zone: 'melee' | 'ranged' | 'sniper';
  minions: Minion[];
  role: 'DPS' | 'SUPPORT' | 'TANK' | 'CONTROLLER';
  hasReactionAvailable: boolean;
  deathCause?: 'DANO_BRUTO' | 'CORRUPCAO_SANIDADE' | 'VENENO_SANGRAMENTO' | 'AGONIA';
  agonyTrigger?: 'DANO_BRUTO' | 'CORRUPCAO_SANIDADE' | 'VENENO_SANGRAMENTO';
}

// ─── Tactic Profiles ────────────────────────────────────────────

export const TacticProfile = {
  /** Foca o alvo com menor HP (abate rapido) */
  ASSASSINO:    'ASSASSINO',
  /** Foca o tank/jogador com maior MaxHp ou maior ameaça acumulada */
  BRUTAMONTES:  'BRUTAMONTES',
  /** Foca curandeiros (maior PE gasto) ou jogadores com maior DPS */
  ESTRATEGISTA: 'ESTRATEGISTA',
} as const;
export type TacticProfile = (typeof TacticProfile)[keyof typeof TacticProfile];

export interface CreatureState {
  hp: number;
  maxHp: number;
  attackPool: number;
  attackOptions?: { name: string; dicePool: number; damage: string }[];
  defensePool: number;
  absorptionPool: number;
  damageFormula: string;
  legendaryActions: LegendaryActionTemplate[];
  legendaryActionsPerTurn: number;
  alive: boolean;
  combatModifiers: CombatModifiers;
  baseCombatModifiers?: CombatModifiers;
  decadentTurns: number;
  prone: boolean;
  pe: number;
  maxPe: number;
  pathways: string[];
  traits: CombatTrait[];
  tacticProfile: TacticProfile;
  interceptors: CombatInterceptor[];
  sequence: number;
  resurrected: boolean;
  name: string;
  threatLevel: string;
  zone: 'melee' | 'ranged' | 'sniper';
  checkedMoral?: boolean;
  statusEffects: {
    tauntedBy?: string;
    cannotTarget?: string[];
  };
  conditions: {
    stunned: boolean;
    blinded: boolean;
    pacified?: boolean;
  };
  minions: Minion[];
  hasReactionAvailable: boolean;
  currentPhase: number;
  phaseThresholds: { hpPercent: number; nextPhase: number }[];
}

export interface CombatEvent {
  turn: number;
  actor: string;
  target: string;
  type: 'attack' | 'heal' | 'buff' | 'debuff' | 'death' | 'narrative' | 'move' | 'morale' | 'corruption' | 'environment';
  value: number;
  details: string;
  isCritical?: boolean;
}

export interface CombatResult {
  turnsToKill: number;
  playersAlive: number;
  totalPlayersStarted: number;
  isTPK: boolean;
  totalPlayerDamage: number;
  totalCreatureDamage: number;
  totalRounds: number;
  /** Novos campos para diagnóstico */
  playerAttacks: number;
  playerHits: number;
  playerRawDamage: number;
  creatureAttacks: number;
  creatureHits: number;
  creatureRawDamage: number;
  groupHpRemaining: number;
  /** Estatísticas de performance por jogador neste combate */
  playerStats: {
    label: string;
    pathway: string;
    damageDealt: number;
    healed: number;
    fiSpent: number;
    hpRemaining: number;
    alive: boolean;
    corruption: number;
  }[];
  combatLog: CombatEvent[];
  deathCauses?: Record<string, number>;
}

// ─── Perfis de combate por caminho ──────────────────────────────────

export interface PathwayProfile {
  labelPrefix: string;
  hpMult: number;
  defBonus: number;
  absAdjust: number | '=1';
  damageFormula: string;
  zone: 'melee' | 'ranged';
  role: 'DPS' | 'SUPPORT' | 'TANK' | 'CONTROLLER';
  uniqueResourceConfig?: {
    id: string;
    name: string;
    baseMax: number;
  };
}
