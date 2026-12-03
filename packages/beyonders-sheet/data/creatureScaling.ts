/**
 * creatureScaling.ts — Dados estruturados de escalonamento de ameaças
 * 
 * Hierarquia de Sequências de Lord of the Mysteries aplicada ao balanceamento de criaturas.
 * Todas as tabelas derivam das decisões do game designer (ver CONTEXT.md).
 */

// ─── Tipos ──────────────────────────────────────────────────────

export type SequenceLevel = 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 | 1;

export type EncounterType = 'lacaio' | 'soldado' | 'elite' | 'chefe';

export type BalanceRating = 'lacaio' | 'padrao' | 'elite' | 'boss' | 'injusto';

export interface SequenceStats {
  hp: number;
  atkPool: number;
  dmg: string;
  def: number;
  abs: number;
  abilities: string;
  /** Descrição da tier para exibição */
  tierLabel: string;
}

export interface EncounterMultiplier {
  hpMult: number;
  poolMult: number;
  defBonus: number;
  absBonus: number;
  extraAbilities: number;
  legendaryActions: number;
  label: string;
  description: string;
}

export interface PlayerCountScaling {
  hpMult: number;
  poolBonus: number;
  absBonus: number;
}

export interface OptimizedPlayerArchetype {
  attackPool: number;
  damageFormula: string;
  defensePool: number;
  absorptionPool: number;
  healthPoints: number;
  /** Label para exibição */
  label: string;
}

/** Perfil de sinergia de um caminho para bosses */
export interface PathwaySynergyProfile {
  focusLabel: string;
  suggestedAbilityTypes: string[];
  legendaryActionTemplates: LegendaryActionTemplate[];
}

export interface LegendaryActionTemplate {
  name: string;
  type: 'action' | 'reaction' | 'passive' | 'aura';
  description: string;
  /** Impacto na simulação: dano extra, debuff, heal, etc. */
  simEffect: 'damage' | 'debuff' | 'heal' | 'control' | 'summon';
  /** Multiplicador de dano da ação (1.0 = dano base da criatura) */
  damageMult?: number;
}

// ─── Tabela de Escalonamento por Sequência ──────────────────────

// Valores baseados na tabela oficial do Manual de Criação.
// PV = ponto médio do range. Defesa (Guarda) convertida de Sucessos para pool (~×1.7).
// Absorção em dados (pool direto).
export const SEQUENCE_SCALING: Record<SequenceLevel, SequenceStats> = {
  9: { hp: 30,   atkPool: 6,  dmg: '1d6',     def: 4,  abs: 3,  abilities: '0–1 passiva',              tierLabel: 'Novato' },
  8: { hp: 48,   atkPool: 8,  dmg: '1d8',     def: 5,  abs: 4,  abilities: '1 passiva + 1 ativa',      tierLabel: 'Adepto Menor' },
  7: { hp: 70,   atkPool: 10, dmg: '1d10',    def: 7,  abs: 6,  abilities: '2 ativas',                 tierLabel: 'Adepto Maior' },
  6: { hp: 105,  atkPool: 12, dmg: '2d6',     def: 8,  abs: 8,  abilities: '2–3 ativas',               tierLabel: 'Mestre Menor' },
  5: { hp: 155,  atkPool: 14, dmg: '2d8',     def: 10, abs: 10, abilities: '3+ ativas',                tierLabel: 'Mestre Maior' },
  4: { hp: 250,  atkPool: 16, dmg: '2d10',    def: 12, abs: 12, abilities: '4+ ativas (domínio)',      tierLabel: 'Semideus' },
  3: { hp: 425,  atkPool: 18, dmg: '2d10+6',  def: 14, abs: 15, abilities: '5+ (quase-divino)',        tierLabel: 'Anjo Menor' },
  2: { hp: 700,  atkPool: 20, dmg: '2d10+12', def: 16, abs: 18, abilities: '6+ (Anjo)',                tierLabel: 'Anjo' },
  1: { hp: 1100, atkPool: 22, dmg: '3d10+15', def: 18, abs: 21, abilities: '7+ (Arcanjo)',             tierLabel: 'Arcanjo' },
};

// ─── Multiplicadores por Tipo de Encontro ───────────────────────

export const ENCOUNTER_MULTIPLIERS: Record<EncounterType, EncounterMultiplier> = {
  lacaio: {
    hpMult: 0.5, poolMult: 0.5, defBonus: 0, absBonus: 0,
    extraAbilities: 0, legendaryActions: 0,
    label: 'Lacaio',
    description: 'Bucha de canhão. Morre rápido, serve para atrapalhar movimentação e flanquear.',
  },
  soldado: {
    hpMult: 1.0, poolMult: 1.0, defBonus: 0, absBonus: 0,
    extraAbilities: 0, legendaryActions: 0,
    label: 'Soldado',
    description: 'Ameaça padrão. Stats da tabela de sequência sem modificações.',
  },
  elite: {
    hpMult: 1.5, poolMult: 1.5, defBonus: 1, absBonus: 1,
    extraAbilities: 1, legendaryActions: 0,
    label: 'Elite',
    description: 'Sub-chefe. Exige recursos significativos para derrotar. Combate exaustivo.',
  },
  chefe: {
    hpMult: 2.5, poolMult: 2.0, defBonus: 3, absBonus: 2,
    extraAbilities: 3, legendaryActions: 2,
    label: 'Chefe',
    description: 'Boss letal. PV massivo, ações legendárias temáticas do Caminho, pode causar TPK.',
  },
};

// ─── Escalonamento por Número de Jogadores (1–4) ────────────────

export const PLAYER_COUNT_SCALING: Record<number, PlayerCountScaling> = {
  1: { hpMult: 1.0,  poolBonus: 0, absBonus: 0 },
  2: { hpMult: 1.0,  poolBonus: 0, absBonus: 0 },
  3: { hpMult: 1.25, poolBonus: 1, absBonus: 0 },
  4: { hpMult: 1.5,  poolBonus: 2, absBonus: 1 },
  5: { hpMult: 1.75, poolBonus: 3, absBonus: 2 },
  6: { hpMult: 2.0,  poolBonus: 4, absBonus: 2 },
};

/**
 * Ficha completa de jogador para simulação.
 * Valores derivados das regras reais do sistema:
 * - PV: pvBase + vigor×3 + levelsAdvanced × (pvPorAvanço + vigor)
 * - Defesa: raciocínio + esquiva (perícia)
 * - Absorção: vigor + armorBonus
 * - Pool ataque: atributo principal + perícia de combate
 * - Dano: baseado na arma da sequência
 *
 * Build base: Gigante do Crepúsculo (combatente forte, pvBase=15, pvPorAvanço=5).
 * PA disponível por sequência: 9=120, 8=150, 7=180, 6=220, 5=260, 4=300, 3=350.
 * Custo atributo: 5 PA por ponto acima de 1 (base=1 em todos).
 * Custo perícia: 3 PA por ponto.
 */

export interface FullPlayerSheet {
  label: string;
  sequence: SequenceLevel;
  pathway: string;
  attributes: {
    forca: number;
    destreza: number;
    vigor: number;
    raciocinio: number;
    percepcao: number;
    autocontrole: number;
    espiritualidade: number;
    carisma: number;
    manipulacao: number;
    inteligencia: number;
  };
  skills: {
    armasBrancas: number;
    esquiva: number;
    atletismo: number;
    briga: number;
    prontidao: number;
    intimidacao: number;
  };
  armorBonus: number;
  weaponDamage: string;
  healthPoints: number;
  attackPool: number;
  defensePool: number;
  absorptionPool: number;
  /** Habilidades Beyonder com nome e efeito mecânico */
  abilities: PlayerAbilityEffect[];
  /** Modificadores de combate derivados das habilidades */
  combatModifiers: CombatModifiers;
  paSpent: number;
  paAvailable: number;
}

/** Efeito mecânico de uma habilidade Beyonder do jogador */
export interface PlayerAbilityEffect {
  name: string;
  /** Tipo da ação */
  actionType: 'passive' | 'action' | 'reaction' | 'bonus';
  /** Descrição curta do efeito */
  effect: string;
  /** Tipo de efeito na simulação */
  simEffect: 'atkBonus' | 'defBonus' | 'absBonus' | 'extraAttack' | 'armorPen' | 'bonusDamage' | 'heal' | 'control' | 'riposte';
  /** Valor numérico do efeito */
  value: number;
  /** Chance de ativar por turno (0-1, default 1.0 para passivas) */
  triggerChance?: number;
}

/** Modificadores de combate agregados (soma de todas as habilidades) */
export interface CombatModifiers {
  /** Dados de ataque extras por turno */
  bonusAttackDice: number;
  /** Dados de defesa extras */
  bonusDefenseDice: number;
  /** Absorção extra */
  bonusAbsorption: number;
  /** Chance de ataque extra por turno (0-1, ex: 0.5 = 50% de chance) */
  extraAttackChance: number;
  /** Pontos de armadura ignorados (penetração) */
  armorPenetration: number;
  /** Dano bônus fixo por ataque */
  bonusDamageFlat: number;
  /** Cura por turno (PV) */
  healPerTurn: number;
  /** Chance de contra-ataque por turno (0-1) */
  riposteChance: number;
  /** Dano do contra-ataque */
  riposteDamage: string;
  // --- Modificadores do Abismo (Árvore de Anatomia) ---
  freezingCombustion?: boolean;
  corrosiveMist?: boolean;
  sulfuricMarks?: boolean;
  sanityIncineration?: boolean;
  toxinGlands?: boolean;
  redundantOrgans?: boolean;
  basaltCarapace?: boolean;
  hasMasterPremonition?: boolean;
  masterPremonitionUsed?: boolean;
  stagnantDeath?: boolean;
  falseDesireReign?: boolean;
  traitorBloodCurse?: boolean;
  dissonanceWhisper?: boolean;
  absoluteLiquefaction?: boolean;
}

// ── Seq 9 — Guerreiro (PA: 120) ──────────────────────────────────
// Atributos: Força 4(+15), Vigor 4(+15), Destreza 3(+10), Raciocínio 3(+10), 
//   Percepção 2(+5), Autocontrole 2(+5), Espiritualidade 1(+0) = 60 PA em atributos
// Perícias: Armas Brancas 4(12), Esquiva 3(9), Atletismo 2(6), Briga 2(6),
//   Prontidão 2(6), Intimidação 1(3) = 42 PA em perícias
// Habilidades: Postura Ofensiva(15) + Fúria Crescente(10) = 25 PA → Total 127... ajustado
// Sem armadura pesada (noob), leve=1
const seq9Sheet: FullPlayerSheet = {
  label: 'Guerreiro Seq 9 — Build Otimizada',
  sequence: 9,
  pathway: 'CAMINHO DO GIGANTE DO CREPÚSCULO',
  attributes: {
    forca: 4, destreza: 3, vigor: 4,
    raciocinio: 3, percepcao: 2, autocontrole: 2,
    espiritualidade: 1, carisma: 1, manipulacao: 1, inteligencia: 1,
  },
  skills: { armasBrancas: 3, esquiva: 2, atletismo: 2, briga: 2, prontidao: 1, intimidacao: 1 },
  armorBonus: 1,
  weaponDamage: '1d6',
  healthPoints: 27,
  attackPool: 7,
  defensePool: 5,
  absorptionPool: 5,
  abilities: [
    { name: 'Postura Ofensiva', actionType: 'bonus', effect: '+2 dados ataque (1 PE, -1 Def)', simEffect: 'atkBonus', value: 2, triggerChance: 0.7 },
  ],
  combatModifiers: {
    bonusAttackDice: 1.4,     // Postura Ofensiva: +2 × 70% ativação
    bonusDefenseDice: 0,
    bonusAbsorption: 0,
    extraAttackChance: 0,
    armorPenetration: 0,
    bonusDamageFlat: 0,
    healPerTurn: 0,
    riposteChance: 0,
    riposteDamage: '1d6',
  },
  paSpent: 118, // Atributos 60 + Perícias 33 + Habilidades 25
  paAvailable: 120,
};

// ── Seq 8 — Pugilista (PA total: 120+150=270 acumulado) ──────────
// levelsAdvanced = 1
const seq8Sheet: FullPlayerSheet = {
  label: 'Pugilista Seq 8 — Build Otimizada',
  sequence: 8,
  pathway: 'CAMINHO DO GIGANTE DO CREPÚSCULO',
  attributes: {
    forca: 5, destreza: 3, vigor: 5,
    raciocinio: 3, percepcao: 2, autocontrole: 3,
    espiritualidade: 1, carisma: 1, manipulacao: 1, inteligencia: 1,
  },
  skills: { armasBrancas: 4, esquiva: 3, atletismo: 2, briga: 3, prontidao: 2, intimidacao: 2 },
  armorBonus: 2,
  weaponDamage: '1d8',
  healthPoints: 40,
  attackPool: 9,
  defensePool: 6,
  absorptionPool: 7,
  abilities: [
    { name: 'Postura Ofensiva', actionType: 'bonus', effect: '+2 dados ataque', simEffect: 'atkBonus', value: 2, triggerChance: 0.6 },
    { name: 'Combo de Demolição', actionType: 'action', effect: '2 ataques desarmados +1 dado (2 PE)', simEffect: 'extraAttack', value: 1, triggerChance: 0.5 },
    { name: 'Resistência Sobrenatural', actionType: 'reaction', effect: 'Vigor+Briga no lugar de Defesa (2 PE)', simEffect: 'defBonus', value: 2, triggerChance: 0.4 },
    { name: 'Postura Gladiador', actionType: 'bonus', effect: '+2 Defesa, ataques oportunidade', simEffect: 'defBonus', value: 2, triggerChance: 0.3 },
    { name: 'Aparar e Ripostar', actionType: 'reaction', effect: 'Contra-ataque quando inimigo erra', simEffect: 'riposte', value: 1, triggerChance: 0.35 },
  ],
  combatModifiers: {
    bonusAttackDice: 1.2,       // Postura Ofensiva 60%
    bonusDefenseDice: 1.4,      // Resistência 40% × 2 + Gladiador 30% × 2
    bonusAbsorption: 0,
    extraAttackChance: 0.5,     // Combo de Demolição
    armorPenetration: 0,
    bonusDamageFlat: 0,
    healPerTurn: 0,
    riposteChance: 0.35,
    riposteDamage: '1d8',
  },
  paSpent: 263, // Atributos 75 + Perícias 48 + Habilidades 140
  paAvailable: 270,
};

// ── Seq 7 — Mestre de Armas (PA total: 270+180=450) ─────────────
// levelsAdvanced = 2
const seq7Sheet: FullPlayerSheet = {
  label: 'Mestre de Armas Seq 7 — Build Otimizada',
  sequence: 7,
  pathway: 'CAMINHO DO GIGANTE DO CREPÚSCULO',
  attributes: {
    forca: 6, destreza: 4, vigor: 5,
    raciocinio: 4, percepcao: 3, autocontrole: 3,
    espiritualidade: 2, carisma: 1, manipulacao: 1, inteligencia: 1,
  },
  skills: { armasBrancas: 5, esquiva: 4, atletismo: 3, briga: 3, prontidao: 3, intimidacao: 2 },
  armorBonus: 3,
  weaponDamage: '1d10',
  healthPoints: 50,
  attackPool: 11,
  defensePool: 8,
  absorptionPool: 8,
  abilities: [
    { name: 'Postura Ofensiva', actionType: 'bonus', effect: '+2 dados ataque', simEffect: 'atkBonus', value: 2, triggerChance: 0.6 },
    { name: 'Postura Duelo Perfeito', actionType: 'bonus', effect: 'Usa Destreza no dano, +3 Def aparar (2 PE)', simEffect: 'defBonus', value: 3, triggerChance: 0.5 },
    { name: 'Carga Relâmpago', actionType: 'action', effect: 'Ignora Armadura totalmente (1 FI)', simEffect: 'armorPen', value: 99, triggerChance: 0.3 },
    { name: 'Combo de Demolição', actionType: 'action', effect: '2 ataques desarmados (2 PE)', simEffect: 'extraAttack', value: 1, triggerChance: 0.4 },
    { name: 'Quebrar Lâmina', actionType: 'reaction', effect: 'Destrói arma inimiga (2 FI)', simEffect: 'control', value: 2, triggerChance: 0.2 },
  ],
  combatModifiers: {
    bonusAttackDice: 1.2,
    bonusDefenseDice: 1.5,    // Duelo Perfeito
    bonusAbsorption: 0,
    extraAttackChance: 0.4,
    armorPenetration: 1,      // Carga Relâmpago parcial
    bonusDamageFlat: 1,
    healPerTurn: 0,
    riposteChance: 0.25,
    riposteDamage: '1d10',
  },
  paSpent: 440, // Atributos 100 + Perícias 60 + Habilidades 280
  paAvailable: 450,
};

// ── Seq 6 — Paladino (PA total: 450+220=670) ────────────────────
// levelsAdvanced = 3
const seq6Sheet: FullPlayerSheet = {
  label: 'Paladino Seq 6 — Build Otimizada',
  sequence: 6,
  pathway: 'CAMINHO DO GIGANTE DO CREPÚSCULO',
  attributes: {
    forca: 7, destreza: 4, vigor: 6,
    raciocinio: 4, percepcao: 3, autocontrole: 4,
    espiritualidade: 3, carisma: 2, manipulacao: 1, inteligencia: 2,
  },
  skills: { armasBrancas: 5, esquiva: 4, atletismo: 3, briga: 4, prontidao: 3, intimidacao: 3 },
  armorBonus: 4,
  weaponDamage: '2d6',
  healthPoints: 66,
  attackPool: 12,
  defensePool: 8,
  absorptionPool: 10,
  abilities: [
    { name: 'Postura Ofensiva', actionType: 'bonus', effect: '+2 dados ataque', simEffect: 'atkBonus', value: 2, triggerChance: 0.6 },
    { name: 'Postura Duelo Perfeito', actionType: 'bonus', effect: '+3 Def aparar (2 PE)', simEffect: 'defBonus', value: 3, triggerChance: 0.5 },
    { name: 'Carga Relâmpago', actionType: 'action', effect: 'Ignora Armadura (1 FI)', simEffect: 'armorPen', value: 99, triggerChance: 0.3 },
    { name: 'Combo de Demolição', actionType: 'action', effect: '2 ataques (2 PE)', simEffect: 'extraAttack', value: 1, triggerChance: 0.45 },
    { name: 'Resistência Sobrenatural', actionType: 'reaction', effect: 'Vigor+Briga vs feitiços (2 PE)', simEffect: 'defBonus', value: 2, triggerChance: 0.4 },
    { name: 'Aura de Luz Crepuscular', actionType: 'passive', effect: 'Dissipa invis/sombras 5m', simEffect: 'atkBonus', value: 1, triggerChance: 1.0 },
  ],
  combatModifiers: {
    bonusAttackDice: 2.2,     // Postura + Aura
    bonusDefenseDice: 2.3,
    bonusAbsorption: 0,
    extraAttackChance: 0.45,
    armorPenetration: 1,
    bonusDamageFlat: 2,
    healPerTurn: 0,
    riposteChance: 0.3,
    riposteDamage: '2d6',
  },
  paSpent: 631, // Atributos 130 + Perícias 66 + Habilidades 435
  paAvailable: 670,
};

// ── Seq 5 — Guardião (PA total: 670+260=930) ────────────────────
// levelsAdvanced = 4
const seq5Sheet: FullPlayerSheet = {
  label: 'Guardião Seq 5 — Build Otimizada',
  sequence: 5,
  pathway: 'CAMINHO DO GIGANTE DO CREPÚSCULO',
  attributes: {
    forca: 8, destreza: 5, vigor: 8,
    raciocinio: 5, percepcao: 4, autocontrole: 5,
    espiritualidade: 4, carisma: 3, manipulacao: 2, inteligencia: 3,
  },
  skills: { armasBrancas: 7, esquiva: 6, atletismo: 5, briga: 5, prontidao: 5, intimidacao: 4 },
  armorBonus: 5,
  weaponDamage: '2d8',
  healthPoints: 84,
  attackPool: 14,
  defensePool: 11,
  absorptionPool: 13,
  abilities: [
    { name: 'Postura Ofensiva', actionType: 'bonus', effect: '+2 dados ataque', simEffect: 'atkBonus', value: 2, triggerChance: 0.6 },
    { name: 'Guarda Absoluta', actionType: 'reaction', effect: 'Anula 1 ataque completamente (1×/combate)', simEffect: 'defBonus', value: 5, triggerChance: 0.15 },
    { name: 'Postura Duelo Perfeito', actionType: 'bonus', effect: '+3 Def aparar', simEffect: 'defBonus', value: 3, triggerChance: 0.5 },
    { name: 'Carga Relâmpago', actionType: 'action', effect: 'Ignora Armadura (1 FI)', simEffect: 'armorPen', value: 99, triggerChance: 0.3 },
    { name: 'Combo de Demolição', actionType: 'action', effect: '2 ataques (2 PE)', simEffect: 'extraAttack', value: 1, triggerChance: 0.45 },
    { name: 'Postura de Ferro', actionType: 'bonus', effect: '+2 Def +2 Armadura, sem mover', simEffect: 'absBonus', value: 2, triggerChance: 0.3 },
    { name: 'Resistência Sobrenatural', actionType: 'reaction', effect: 'Vigor+Briga vs feitiços', simEffect: 'defBonus', value: 2, triggerChance: 0.4 },
  ],
  combatModifiers: {
    bonusAttackDice: 1.2,
    bonusDefenseDice: 3.05,    // Guarda + Duelo + Resistência
    bonusAbsorption: 0.6,      // Postura de Ferro
    extraAttackChance: 0.45,
    armorPenetration: 1,
    bonusDamageFlat: 2,
    healPerTurn: 0,
    riposteChance: 0.3,
    riposteDamage: '2d8',
  },
  paSpent: 871, // Atributos 185 + Perícias 96 + Habilidades 590
  paAvailable: 930,
};

// ── Seq 4 — Caçador de Demônios (PA total: 930+300=1230) ────────
// levelsAdvanced = 5
const seq4Sheet: FullPlayerSheet = {
  label: 'Caçador de Demônios Seq 4 — Build Otimizada',
  sequence: 4,
  pathway: 'CAMINHO DO GIGANTE DO CREPÚSCULO',
  attributes: {
    forca: 9, destreza: 6, vigor: 9,
    raciocinio: 6, percepcao: 5, autocontrole: 6,
    espiritualidade: 5, carisma: 3, manipulacao: 3, inteligencia: 3,
  },
  skills: { armasBrancas: 8, esquiva: 7, atletismo: 6, briga: 6, prontidao: 6, intimidacao: 5 },
  armorBonus: 6,
  weaponDamage: '2d10',
  healthPoints: 104,
  attackPool: 16,
  defensePool: 13,
  absorptionPool: 15,
  abilities: [
    { name: 'Forma Mítica (Ciclope)', actionType: 'action', effect: '+3 Força e Vigor, RD 25 (ativação)', simEffect: 'atkBonus', value: 3, triggerChance: 0.2 },
    { name: 'Postura Ofensiva', actionType: 'bonus', effect: '+2 dados ataque', simEffect: 'atkBonus', value: 2, triggerChance: 0.6 },
    { name: 'Guarda Absoluta', actionType: 'reaction', effect: 'Anula 1 ataque (1×/combate)', simEffect: 'defBonus', value: 5, triggerChance: 0.15 },
    { name: 'Postura Duelo Perfeito', actionType: 'bonus', effect: '+3 Def', simEffect: 'defBonus', value: 3, triggerChance: 0.5 },
    { name: 'Carga Relâmpago', actionType: 'action', effect: 'Ignora Armadura', simEffect: 'armorPen', value: 99, triggerChance: 0.35 },
    { name: 'Combo de Demolição', actionType: 'action', effect: '2 ataques (2 PE)', simEffect: 'extraAttack', value: 1, triggerChance: 0.5 },
    { name: 'Caça Marcada', actionType: 'passive', effect: 'Dano +1d8 contra alvo marcado', simEffect: 'bonusDamage', value: 4, triggerChance: 0.7 },
  ],
  combatModifiers: {
    bonusAttackDice: 1.8,
    bonusDefenseDice: 2.25,
    bonusAbsorption: 0.6,
    extraAttackChance: 0.5,
    armorPenetration: 2,
    bonusDamageFlat: 3,
    healPerTurn: 0,
    riposteChance: 0.3,
    riposteDamage: '2d10',
  },
  paSpent: 1184, // Atributos 225 + Perícias 114 + Habilidades 845
  paAvailable: 1230,
};

// ── Seq 3 — Cavaleiro de Prata (PA total: 1230+350=1580) ────────
// levelsAdvanced = 6
const seq3Sheet: FullPlayerSheet = {
  label: 'Cavaleiro de Prata Seq 3 — Build Otimizada',
  sequence: 3,
  pathway: 'CAMINHO DO GIGANTE DO CREPÚSCULO',
  attributes: {
    forca: 10, destreza: 7, vigor: 10,
    raciocinio: 7, percepcao: 6, autocontrole: 6,
    espiritualidade: 6, carisma: 4, manipulacao: 3, inteligencia: 4,
  },
  skills: { armasBrancas: 9, esquiva: 8, atletismo: 6, briga: 7, prontidao: 6, intimidacao: 6 },
  armorBonus: 8,
  weaponDamage: '2d10+6',
  healthPoints: 126,
  attackPool: 18,
  defensePool: 15,
  absorptionPool: 18,
  abilities: [
    { name: 'Absorção Metálica', actionType: 'passive', effect: 'Absorve metais, +3 armadura natural', simEffect: 'absBonus', value: 3, triggerChance: 1.0 },
    { name: 'Forma Mítica (Ciclope)', actionType: 'action', effect: '+5 Força e Vigor', simEffect: 'atkBonus', value: 5, triggerChance: 0.25 },
    { name: 'Guarda Absoluta', actionType: 'reaction', effect: 'Anula 1 ataque (1×/combate)', simEffect: 'defBonus', value: 5, triggerChance: 0.15 },
    { name: 'Postura Duelo Perfeito', actionType: 'bonus', effect: '+3 Def', simEffect: 'defBonus', value: 3, triggerChance: 0.5 },
    { name: 'Carga Relâmpago', actionType: 'action', effect: 'Ignora Armadura', simEffect: 'armorPen', value: 99, triggerChance: 0.35 },
    { name: 'Combo de Demolição', actionType: 'action', effect: '2 ataques (2 PE)', simEffect: 'extraAttack', value: 1, triggerChance: 0.5 },
    { name: 'Postura de Ferro', actionType: 'bonus', effect: '+2 Def +2 Armadura', simEffect: 'absBonus', value: 2, triggerChance: 0.3 },
  ],
  combatModifiers: {
    bonusAttackDice: 2.45,
    bonusDefenseDice: 2.25,
    bonusAbsorption: 3.6,      // Absorção Metálica + Postura de Ferro
    extraAttackChance: 0.5,
    armorPenetration: 3,
    bonusDamageFlat: 4,
    healPerTurn: 0,
    riposteChance: 0.35,
    riposteDamage: '2d10+6',
  },
  paSpent: 1576, // Atributos 265 + Perícias 126 + Habilidades 1185
  paAvailable: 1580,
};

// ── Seq 2 — Guerreiro da Glória (PA total: 1580+400=1980) ────────
const seq2Sheet: FullPlayerSheet = {
  label: 'Guerreiro da Glória Seq 2 — Build Otimizada',
  sequence: 2,
  pathway: 'CAMINHO DO GIGANTE DO CREPÚSCULO',
  attributes: {
    forca: 10, destreza: 8, vigor: 10,
    raciocinio: 8, percepcao: 7, autocontrole: 7,
    espiritualidade: 7, carisma: 4, manipulacao: 3, inteligencia: 4,
  },
  skills: { armasBrancas: 10, esquiva: 9, atletismo: 7, briga: 8, prontidao: 7, intimidacao: 7 },
  armorBonus: 10,
  weaponDamage: '2d10+12',
  healthPoints: 160,
  attackPool: 20,
  defensePool: 17,
  absorptionPool: 21,
  abilities: [
    { name: 'Poder da Glória', actionType: 'passive', effect: '+4 armadura natural, cura 15 PV/turno', simEffect: 'absBonus', value: 4, triggerChance: 1.0 },
    { name: 'Forma Mítica (Ciclope)', actionType: 'action', effect: '+6 Força e Vigor', simEffect: 'atkBonus', value: 6, triggerChance: 0.3 },
    { name: 'Guarda Absoluta', actionType: 'reaction', effect: 'Anula 1 ataque', simEffect: 'defBonus', value: 6, triggerChance: 0.2 },
    { name: 'Postura Duelo Perfeito', actionType: 'bonus', effect: '+3 Def', simEffect: 'defBonus', value: 3, triggerChance: 0.5 },
    { name: 'Combo de Demolição', actionType: 'action', effect: '2 ataques', simEffect: 'extraAttack', value: 1, triggerChance: 0.55 },
  ],
  combatModifiers: {
    bonusAttackDice: 2.8,
    bonusDefenseDice: 2.5,
    bonusAbsorption: 4.5,
    extraAttackChance: 0.55,
    armorPenetration: 4,
    bonusDamageFlat: 6,
    healPerTurn: 15,
    riposteChance: 0.4,
    riposteDamage: '2d10+12',
  },
  paSpent: 1970,
  paAvailable: 1980,
};

// ── Seq 1 — Mão de Deus (PA total: 1980+500=2480) ────────
const seq1Sheet: FullPlayerSheet = {
  label: 'Mão de Deus Seq 1 — Build Otimizada',
  sequence: 1,
  pathway: 'CAMINHO DO GIGANTE DO CREPÚSCULO',
  attributes: {
    forca: 10, destreza: 9, vigor: 10,
    raciocinio: 9, percepcao: 8, autocontrole: 8,
    espiritualidade: 8, carisma: 5, manipulacao: 4, inteligencia: 5,
  },
  skills: { armasBrancas: 10, esquiva: 10, atletismo: 8, briga: 9, prontidao: 8, intimidacao: 8 },
  armorBonus: 12,
  weaponDamage: '3d10+15',
  healthPoints: 210,
  attackPool: 22,
  defensePool: 19,
  absorptionPool: 25,
  abilities: [
    { name: 'Autoridade Divina', actionType: 'passive', effect: '+6 armadura, cura 25 PV/turno', simEffect: 'absBonus', value: 6, triggerChance: 1.0 },
    { name: 'Forma Mítica Completa', actionType: 'action', effect: '+8 Força e Vigor', simEffect: 'atkBonus', value: 8, triggerChance: 0.35 },
    { name: 'Guarda Absoluta Divina', actionType: 'reaction', effect: 'Anula 1 ataque', simEffect: 'defBonus', value: 8, triggerChance: 0.25 },
    { name: 'Combo de Demolição Completo', actionType: 'action', effect: '3 ataques', simEffect: 'extraAttack', value: 2, triggerChance: 0.6 },
  ],
  combatModifiers: {
    bonusAttackDice: 3.2,
    bonusDefenseDice: 3.0,
    bonusAbsorption: 5.5,
    extraAttackChance: 0.6,
    armorPenetration: 5,
    bonusDamageFlat: 8,
    healPerTurn: 25,
    riposteChance: 0.45,
    riposteDamage: '3d10+15',
  },
  paSpent: 2470,
  paAvailable: 2480,
};

export const PLAYER_SHEETS: Record<SequenceLevel, FullPlayerSheet> = {
  9: seq9Sheet,
  8: seq8Sheet,
  7: seq7Sheet,
  6: seq6Sheet,
  5: seq5Sheet,
  4: seq4Sheet,
  3: seq3Sheet,
  2: seq2Sheet,
  1: seq1Sheet,
};

// Backward-compatible wrapper para o simulador
export const OPTIMIZED_PLAYER_ARCHETYPES: Record<SequenceLevel, OptimizedPlayerArchetype> = Object.fromEntries(
  ([9, 8, 7, 6, 5, 4, 3, 2, 1] as SequenceLevel[]).map(seq => {
    const s = PLAYER_SHEETS[seq];
    return [seq, {
      attackPool: s.attackPool,
      damageFormula: s.weaponDamage,
      defensePool: s.defensePool,
      absorptionPool: s.absorptionPool,
      healthPoints: s.healthPoints,
      label: s.label,
    }];
  })
) as Record<SequenceLevel, OptimizedPlayerArchetype>;

// ─── Thresholds de Balanceamento (Tático e Cruel) ───────────────

export interface BalanceThreshold {
  minTTK: number;
  maxTTK: number;
  rating: BalanceRating;
  label: string;
  color: string;
  cssClass: string;
  description: string;
}

export const BALANCE_THRESHOLDS: BalanceThreshold[] = [
  { minTTK: 0, maxTTK: 2, rating: 'lacaio', label: 'Lacaio / Bucha de Canhão', color: '#3b82f6', cssClass: 'balance--lacaio', description: 'Morre rápido se o grupo focar. Força uso de AoE.' },
  { minTTK: 3, maxTTK: 4, rating: 'padrao', label: 'Padrão Tenso', color: '#22c55e', cssClass: 'balance--padrao', description: 'Equilíbrio tático ideal. 1 turno posicionar, 2-3 atacar, 4 finalizar.' },
  { minTTK: 5, maxTTK: 6, rating: 'elite', label: 'Elite / Exaustivo', color: '#eab308', cssClass: 'balance--elite', description: 'Combate exaustivo. Gasta quase todos os recursos.' },
  { minTTK: 7, maxTTK: 8, rating: 'boss',  label: 'Boss Letal', color: '#ef4444', cssClass: 'balance--boss', description: 'Ápice da dificuldade. Risco real de TPK.' },
  { minTTK: 9, maxTTK: Infinity, rating: 'injusto', label: 'Injusto / Suicídio', color: '#7f1d1d', cssClass: 'balance--injusto', description: '⚠️ Os jogadores ficarão sem recursos antes de matar o alvo.' },
];

export function classifyByTTK(ttk: number): BalanceThreshold {
  for (const t of BALANCE_THRESHOLDS) {
    if (ttk >= t.minTTK && ttk <= t.maxTTK) return t;
  }
  return BALANCE_THRESHOLDS[BALANCE_THRESHOLDS.length - 1];
}

// ─── Sinergia de Caminhos para Bosses ───────────────────────────
// Perfis temáticos que influenciam as ações legendárias sugeridas.
// A chave é o nome do caminho como aparece em PATHWAYS_DATA.

export const PATHWAY_SYNERGY: Record<string, PathwaySynergyProfile> = {
  // Lord of Mysteries
  'CAMINHO DO TOLO': {
    focusLabel: 'Controle & Ilusão',
    suggestedAbilityTypes: ['controle mental', 'ilusão', 'teleporte'],
    legendaryActionTemplates: [
      { name: 'Fios do Espírito', type: 'action', description: 'Tenta controlar um jogador por 1 turno (teste disputado de Espiritualidade vs Vontade).', simEffect: 'control' },
      { name: 'Origami Substitutivo', type: 'reaction', description: 'Troca de lugar com uma cópia de papel, evitando o dano de um ataque.', simEffect: 'control' },
    ],
  },
  'CAMINHO DO ERRO': {
    focusLabel: 'Parasitismo & Roubo',
    suggestedAbilityTypes: ['drenagem', 'roubo de poder', 'sabotagem'],
    legendaryActionTemplates: [
      { name: 'Sifonagem Parasitária', type: 'action', description: 'Drena PE de um jogador e recupera vitalidade igual.', simEffect: 'heal', damageMult: 0.5 },
      { name: 'Injetar Falha', type: 'reaction', description: 'Força um jogador a repetir sua ação com -3 dados.', simEffect: 'debuff' },
    ],
  },
  'CAMINHO DA PORTA': {
    focusLabel: 'Teleporte & Espaço',
    suggestedAbilityTypes: ['teleporte', 'portal', 'exílio dimensional'],
    legendaryActionTemplates: [
      { name: 'Exílio Dimensional', type: 'action', description: 'Remove um jogador do combate por 1 turno (teste de Espiritualidade vs Vontade).', simEffect: 'control' },
      { name: 'Lampejo Ofensivo', type: 'reaction', description: 'Teleporta-se atrás de um jogador e ataca com vantagem (+3 dados).', simEffect: 'damage', damageMult: 1.5 },
    ],
  },
  'CAMINHO DO VISIONÁRIO': {
    focusLabel: 'Psiônico & Mental',
    suggestedAbilityTypes: ['ataque mental', 'ilusão', 'controle emocional'],
    legendaryActionTemplates: [
      { name: 'Grito Psíquico', type: 'action', description: 'Ataque em área que causa dano mental a todos os jogadores (teste de Vontade para resistir).', simEffect: 'damage', damageMult: 0.7 },
      { name: 'Pesadelo Induzido', type: 'action', description: 'Um jogador perde sua próxima ação principal, preso em uma ilusão.', simEffect: 'control' },
    ],
  },
  // God Almighty
  'CAMINHO DO EREMITA': {
    focusLabel: 'Conhecimento & Antimagia',
    suggestedAbilityTypes: ['antimagia', 'análise', 'debuff arcano'],
    legendaryActionTemplates: [
      { name: 'Supressão Arcana', type: 'aura', description: 'Aura que aumenta o custo de PE de todos os jogadores em +2 por habilidade.', simEffect: 'debuff' },
      { name: 'Dissecar Fraqueza', type: 'passive', description: 'Após 2 turnos, identifica o jogador mais fraco e ganha +3 dados contra ele.', simEffect: 'damage', damageMult: 1.3 },
    ],
  },
  'CAMINHO DO SOL': {
    focusLabel: 'Fogo & Purificação',
    suggestedAbilityTypes: ['dano em área', 'cura própria', 'aura de fogo'],
    legendaryActionTemplates: [
      { name: 'Nova Solar', type: 'action', description: 'Explosão de fogo em área. Todos os jogadores recebem dano (metade se passarem no teste de Destreza).', simEffect: 'damage', damageMult: 0.6 },
      { name: 'Regeneração Solar', type: 'passive', description: 'Recupera 10% do PV máximo no início de cada turno.', simEffect: 'heal' },
    ],
  },
  'CAMINHO DA MORTE': {
    focusLabel: 'Necromancia & Debilitação',
    suggestedAbilityTypes: ['necromancia', 'drenagem de vida', 'invocação de mortos-vivos'],
    legendaryActionTemplates: [
      { name: 'Toque da Morte', type: 'action', description: 'Ataque corpo a corpo que ignora absorção. Dano direto à vitalidade.', simEffect: 'damage', damageMult: 1.2 },
      { name: 'Levantar Lacaio', type: 'action', description: 'Invoca 2 lacaios mortos-vivos da mesma sequência-2.', simEffect: 'summon' },
    ],
  },
  'CAMINHO DO GIGANTE': {
    focusLabel: 'Força Bruta & Resistência',
    suggestedAbilityTypes: ['ataque devastador', 'resistência', 'imobilização'],
    legendaryActionTemplates: [
      { name: 'Golpe Devastador', type: 'action', description: 'Ataque com dano triplicado contra um único alvo. Requer 1 turno de preparação.', simEffect: 'damage', damageMult: 3.0 },
      { name: 'Terremoto', type: 'action', description: 'Todos os jogadores devem passar em teste de Destreza ou caem (perdem próxima ação de movimento).', simEffect: 'control' },
    ],
  },
  'CAMINHO DAS TREVAS': {
    focusLabel: 'Furtividade & Veneno',
    suggestedAbilityTypes: ['invisibilidade', 'veneno', 'ataque surpresa'],
    legendaryActionTemplates: [
      { name: 'Emboscada das Sombras', type: 'reaction', description: 'Fica invisível por 1 turno. Próximo ataque ganha +5 dados e dano dobrado.', simEffect: 'damage', damageMult: 2.0 },
      { name: 'Nuvem de Veneno', type: 'aura', description: 'Aura de 5m que causa dano por turno a todos dentro. Teste de Vigor para resistir.', simEffect: 'damage', damageMult: 0.3 },
    ],
  },
  'CAMINHO DO TIRANO': {
    focusLabel: 'Dominação & Trovão',
    suggestedAbilityTypes: ['comando', 'raio', 'intimidação'],
    legendaryActionTemplates: [
      { name: 'Decreto do Tirano', type: 'action', description: 'Ordena um jogador a atacar um aliado (teste de Vontade para resistir).', simEffect: 'control' },
      { name: 'Relâmpago Soberano', type: 'action', description: 'Raio que atinge em linha até 3 alvos. Dano reduzido por alvo adicional.', simEffect: 'damage', damageMult: 0.8 },
    ],
  },
  'CAMINHO DO ENFORCADO': {
    focusLabel: 'Destino & Maldição',
    suggestedAbilityTypes: ['maldição', 'manipulação de destino', 'auto-sacrifício'],
    legendaryActionTemplates: [
      { name: 'Transferência de Maldição', type: 'reaction', description: 'Todo dano recebido é transferido para o jogador que atacou (50%).', simEffect: 'damage', damageMult: 0.5 },
      { name: 'Fio do Destino', type: 'action', description: 'Liga o destino de dois jogadores. Dano causado a um é replicado ao outro.', simEffect: 'control' },
    ],
  },
  'CAMINHO DA LUA': {
    focusLabel: 'Transformação & Besta Interior',
    suggestedAbilityTypes: ['transformação', 'regeneração', 'fúria'],
    legendaryActionTemplates: [
      { name: 'Forma Bestial', type: 'passive', description: 'Ao atingir 50% PV, transforma-se. +4 pool ataque, +2 absorção, perde habilidades arcanas.', simEffect: 'damage', damageMult: 1.5 },
      { name: 'Uivo Lunar', type: 'action', description: 'Grito que causa medo. Jogadores devem testar Vontade ou perdem -2 dados por 2 turnos.', simEffect: 'debuff' },
    ],
  },
  'CAMINHO DO DEVORADOR': {
    focusLabel: 'Consumo & Adaptação',
    suggestedAbilityTypes: ['absorção de poder', 'transformação', 'apetite'],
    legendaryActionTemplates: [
      { name: 'Devorar', type: 'action', description: 'Ataque que absorve dano causado como cura. Dano = 1.5× base, cura = 50% do dano.', simEffect: 'heal', damageMult: 1.5 },
      { name: 'Adaptação Predatória', type: 'passive', description: 'A cada 2 turnos, ganha resistência ao último tipo de dano recebido (-3 dados contra esse tipo).', simEffect: 'debuff' },
    ],
  },
  'CAMINHO DO PATRIARCA': {
    focusLabel: 'Proteção & Comando de Grupo',
    suggestedAbilityTypes: ['aura de proteção', 'buff de aliados', 'comando tático'],
    legendaryActionTemplates: [
      { name: 'Escudo do Patriarca', type: 'reaction', description: 'Absorve todo o dano de um lacaio próximo por 1 turno.', simEffect: 'control' },
      { name: 'Ordem de Ataque', type: 'action', description: 'Todos os lacaios na área atacam imediatamente como ação livre.', simEffect: 'summon' },
    ],
  },
  'CAMINHO DO JUSTICEIRO': {
    focusLabel: 'Combate Sagrado & Punição',
    suggestedAbilityTypes: ['dano sagrado', 'retaliação', 'aura de justiça'],
    legendaryActionTemplates: [
      { name: 'Julgamento Divino', type: 'action', description: 'Ataque que causa dano extra baseado nos "pecados" do alvo (dano × 1.5 contra Beyonders de Espiritualidade baixa).', simEffect: 'damage', damageMult: 1.5 },
      { name: 'Retaliação Sagrada', type: 'reaction', description: 'Ao ser atacado, contra-ataca automaticamente com metade do pool.', simEffect: 'damage', damageMult: 0.5 },
    ],
  },
  'CAMINHO DO VÉU': {
    focusLabel: 'Assassinato & Sigilo',
    suggestedAbilityTypes: ['assassinato', 'invisibilidade', 'veneno letal'],
    legendaryActionTemplates: [
      { name: 'Golpe Fatal', type: 'action', description: 'Se invisível, próximo ataque causa dano triplicado. Só funciona 1× por combate.', simEffect: 'damage', damageMult: 3.0 },
      { name: 'Desaparecer', type: 'reaction', description: 'Torna-se invisível por 1 turno ao receber dano. Requer novo teste de Percepção para localizar.', simEffect: 'control' },
    ],
  },
  'CAMINHO DA MÃE': {
    focusLabel: 'Natureza & Cura',
    suggestedAbilityTypes: ['cura', 'invocação de natureza', 'controle de terreno'],
    legendaryActionTemplates: [
      { name: 'Regeneração da Terra', type: 'passive', description: 'Recupera 15% PV por turno enquanto estiver em contato com o chão.', simEffect: 'heal' },
      { name: 'Vinhas Constritoras', type: 'action', description: 'Vinhas prendem todos os jogadores em 10m. Teste de Força para escapar ou ficam imobilizados.', simEffect: 'control' },
    ],
  },
  'CAMINHO DO PADRE VERMELHO': {
    focusLabel: 'Sangue & Sacrifício',
    suggestedAbilityTypes: ['dano de sangue', 'auto-sacrifício', 'vampirismo'],
    legendaryActionTemplates: [
      { name: 'Ritual de Sangue', type: 'action', description: 'Sacrifica 20% do próprio PV para causar dano massivo (×2.5) a um alvo.', simEffect: 'damage', damageMult: 2.5 },
      { name: 'Sanguessuga', type: 'passive', description: 'Todo dano corpo-a-corpo causado recupera 30% como cura.', simEffect: 'heal' },
    ],
  },
  'CAMINHO DA RODA DA FORTUNA': {
    focusLabel: 'Sorte & Caos',
    suggestedAbilityTypes: ['manipulação de sorte', 'efeitos aleatórios', 'destino'],
    legendaryActionTemplates: [
      { name: 'Roda do Destino', type: 'action', description: 'Efeito aleatório: 50% chance de causar dano dobrado OU curar o alvo.', simEffect: 'damage', damageMult: 1.0 },
      { name: 'Azar Absoluto', type: 'reaction', description: 'Força um jogador a re-rolar todos os dados de seu próximo ataque e usar o pior resultado.', simEffect: 'debuff' },
    ],
  },
  'CAMINHO DO ABISMO': {
    focusLabel: 'Loucura & Terror',
    suggestedAbilityTypes: ['dano mental', 'medo', 'corrupção'],
    legendaryActionTemplates: [
      { name: 'Olhar do Abismo', type: 'action', description: 'Todos os jogadores que olharem devem testar Vontade ou perdem 1 ponto de Humanidade.', simEffect: 'debuff' },
      { name: 'Tentáculos Abissais', type: 'action', description: 'Ataque em área que agarra. Jogadores agarrados sofrem dano contínuo.', simEffect: 'damage', damageMult: 0.4 },
    ],
  },
  'CAMINHO DO ACORRENTADO': {
    focusLabel: 'Aprisionamento & Tortura',
    suggestedAbilityTypes: ['aprisionamento', 'tortura', 'imobilização'],
    legendaryActionTemplates: [
      { name: 'Correntes Espirituais', type: 'action', description: 'Prende um jogador em correntes espirituais. Imobilizado até ser libertado (teste de Força DT 4).', simEffect: 'control' },
      { name: 'Agonia Amplificada', type: 'passive', description: 'Jogadores imobilizados sofrem +50% de dano de todas as fontes.', simEffect: 'damage', damageMult: 0.5 },
    ],
  },
  'CAMINHO DO DEMÔNIO': {
    focusLabel: 'Desejo & Corrupção',
    suggestedAbilityTypes: ['tentação', 'charme', 'corrupção'],
    legendaryActionTemplates: [
      { name: 'Tentação Irresistível', type: 'action', description: 'Um jogador deve testar Vontade (DT 5) ou é forçado a atacar o aliado mais próximo.', simEffect: 'control' },
      { name: 'Aura de Desejo', type: 'aura', description: 'Jogadores na área perdem -2 em todos os testes de Vontade.', simEffect: 'debuff' },
    ],
  },
  'CAMINHO DA TORRE BRANCA': {
    focusLabel: 'Magia Pura & Construtos',
    suggestedAbilityTypes: ['magia elemental', 'construtos arcanos', 'barreiras'],
    legendaryActionTemplates: [
      { name: 'Barreira Arcana', type: 'reaction', description: 'Cria escudo que absorve dano igual a 30% do PV máximo. Recarrega a cada 3 turnos.', simEffect: 'control' },
      { name: 'Mísseis Arcanos', type: 'action', description: 'Dispara projéteis que acertam automaticamente todos os jogadores. Dano reduzido mas infalível.', simEffect: 'damage', damageMult: 0.5 },
    ],
  },
  'CAMINHO DO IMPERADOR NEGRO': {
    focusLabel: 'Autoridade & Destruição',
    suggestedAbilityTypes: ['aura de autoridade', 'destruição massiva', 'comando'],
    legendaryActionTemplates: [
      { name: 'Decreto Imperial', type: 'action', description: 'Declara uma "lei" no campo de batalha (ex: "Ninguém pode curar por 2 turnos").', simEffect: 'debuff' },
      { name: 'Raio de Aniquilação', type: 'action', description: 'Raio concentrado em uma linha. Dano massivo ao primeiro alvo, dano reduzido aos subsequentes.', simEffect: 'damage', damageMult: 2.0 },
    ],
  },
  'CAMINHO DO ÉON ETERNO': {
    focusLabel: 'Tempo & Estase',
    suggestedAbilityTypes: ['manipulação temporal', 'estase', 'aceleração'],
    legendaryActionTemplates: [
      { name: 'Pausa Temporal', type: 'action', description: 'Congela um jogador por 1 turno (sem teste de resistência). Uso limitado: 1× por combate.', simEffect: 'control' },
      { name: 'Aceleração', type: 'passive', description: 'Age duas vezes por turno. Segundo ataque tem -2 pool.', simEffect: 'damage', damageMult: 0.8 },
    ],
  },
  'CAMINHO DO PARAGON': {
    focusLabel: 'Conhecimento & Invenção',
    suggestedAbilityTypes: ['análise', 'engenharia', 'construtos mecânicos'],
    legendaryActionTemplates: [
      { name: 'Análise Completa', type: 'passive', description: 'Após 3 turnos, identifica todas as fraquezas do grupo. +2 pool contra todos.', simEffect: 'damage', damageMult: 1.2 },
      { name: 'Construto de Guerra', type: 'action', description: 'Invoca um construto mecânico (stats de Soldado da mesma sequência-1).', simEffect: 'summon' },
    ],
  },
};

// Perfil "Mundano" para criaturas sem caminho Beyonder
export const MUNDANE_SYNERGY: PathwaySynergyProfile = {
  focusLabel: 'Mundano — Sem Poderes Beyonder',
  suggestedAbilityTypes: ['ataque físico', 'tática', 'resistência natural'],
  legendaryActionTemplates: [
    { name: 'Investida Brutal', type: 'action', description: 'Carga que empurra um jogador e causa dano extra baseado em distância.', simEffect: 'damage', damageMult: 1.5 },
    { name: 'Instinto Animal', type: 'reaction', description: 'Ao atingir 25% PV, entra em frenesi. +3 pool ataque, -2 defesa.', simEffect: 'damage', damageMult: 1.3 },
  ],
};

// ─── Helpers ────────────────────────────────────────────────────

/** Calcula os stats finais de uma criatura dado sequência, tipo e nº de jogadores */
export function calculateScaledStats(
  sequence: SequenceLevel,
  encounterType: EncounterType,
  playerCount: number,
): {
  hp: number;
  atkPool: number;
  dmg: string;
  def: number;
  abs: number;
  legendaryActions: number;
} {
  const base = SEQUENCE_SCALING[sequence];
  const enc = ENCOUNTER_MULTIPLIERS[encounterType];
  const ps = PLAYER_COUNT_SCALING[Math.min(6, Math.max(1, playerCount))] ?? PLAYER_COUNT_SCALING[4];

  const hp = Math.round(base.hp * enc.hpMult * ps.hpMult);
  const atkPool = Math.round(base.atkPool * enc.poolMult) + ps.poolBonus;
  const def = base.def + enc.defBonus;
  const abs = base.abs + enc.absBonus + ps.absBonus;

  return { hp, atkPool, dmg: base.dmg, def, abs, legendaryActions: enc.legendaryActions };
}

/** Retorna o perfil de sinergia de um caminho (ou mundano se não encontrado) */
export function getPathwaySynergy(pathwayName: string | null | undefined): PathwaySynergyProfile {
  if (!pathwayName) return MUNDANE_SYNERGY;
  return PATHWAY_SYNERGY[pathwayName.toUpperCase()] ?? MUNDANE_SYNERGY;
}

/** Lista todos os nomes de caminhos disponíveis para dropdown */
export function getAvailablePathways(): string[] {
  return Object.keys(PATHWAY_SYNERGY);
}
