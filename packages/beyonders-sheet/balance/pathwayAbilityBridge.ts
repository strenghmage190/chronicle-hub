/**
 * pathwayAbilityBridge.ts — Ponte entre Skill Trees e o Motor de Simulação
 * 
 * Lê os dados estruturados das árvores de habilidades (SkillNode[]) em
 * data/pathways/*.tsx e converte para PlayerAbilityEffect[] que o
 * stressTestEngine.ts consegue usar.
 * 
 * NENHUM arquivo em data/pathways/ é modificado — apenas lido.
 */
import type { SkillNode } from '../styles/css/skiltreepa/skillTreeData';
import type { PlayerAbilityEffect, CombatModifiers, SequenceLevel } from '../data/creatureScaling';
import { PATHS_BY_NAME } from '../data/pathways/path-index';

// ─── Tipos internos ──────────────────────────────────────────────

export interface ParsedAbility {
  id?: string;
  name: string;
  peCost: number;
  customCost?: number;
  customResourceCost?: number;
  hpCost?: number;
  simEffect: PlayerAbilityEffect['simEffect'] | 'debuff_def' | 'debuff_atk' | 'armor_pen' | 'status_effect' | 'interceptor' | 'summon';
  value: number | string;
  actionType: PlayerAbilityEffect['actionType'];
  effect: string;
  triggerChance: number;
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
}

export interface PathwayAbilitiesResult {
  abilities: ParsedAbility[];
  combatModifiers: Partial<CombatModifiers>;
}

export const PATHWAY_MECHANICS_MAP: Record<string, any> = {
  // --- IMPERADOR NEGRO ---
  // O Veto Físico: 1d10 + Força, ignora escudo
  'imp_8_r1_1': {
    type: 'armor_pen',
    peCost: 2,
    customResourceCost: 1, // 1 PS
    value: 99, // Ignora armadura
    extraDamage: '1d10',
    aiConditions: {
      priority: 95,
      trigger: 'always'
    }
  },
  // Demissão Sumária: Arremessa alvo e aplica Caído
  'imp_8_r1_2': {
    type: 'status_effect',
    peCost: 2,
    value: 'prone', // Deixa a criatura prone (Caído)
    aiConditions: {
      priority: 90,
      trigger: 'always'
    }
  },
  // Fim da Civilidade: Debuff nos inimigos
  'imp_8_r3_1': {
    type: 'debuff_atk',
    peCost: 2,
    value: 1,
    auraConfig: {
      id: 'FIM_DA_CIVILIDADE',
      type: 'debuff_enemies',
      duration: 3,
      value: 1,
      description: 'Aura de Fim da Civilidade ativa! Criaturas sofrem -1 dado de ataque.'
    },
    aiConditions: {
      priority: 70,
      trigger: 'always'
    }
  },
  // Suborno do Destino: +4 Esquiva como Reação
  'imp_7_r3_1': {
    type: 'buff_def',
    peCost: 2,
    customResourceCost: 1, // 1 PS
    value: 4,
    aiConditions: {
      priority: 80,
      trigger: 'always'
    }
  },
  // Distorção de Destino
  'imp_core_4': {
    type: 'interceptor',
    peCost: 0,
    interceptorConfig: {
      id: 'imp_core_4_interceptor',
      phase: 'PRE_ROLL',
      priority: 5,
      uses: -1,
      description: 'Distorce o destino do ataque inimigo',
      handler: (ctx: any, log: any) => {
        if (ctx.isCreatureAttacking && Math.random() < 0.3) {
          ctx.isCancelled = true;
          ctx.reflectedDamage = ctx.rawDamage;
          log(`[Distorção de Destino] Cancelou e refletiu o ataque!`);
        }
      }
    }
  },
  // O Frenesi (Reação): Transforma ataque inimigo em fumaça, pombas ou cura (1d6)
  'imp_3_r2_1': {
    type: 'interceptor',
    peCost: 3,
    customResourceCost: 2, // 2 PS
    interceptorConfig: {
      id: 'imp_3_r2_1_interceptor',
      phase: 'PRE_ROLL',
      priority: 15,
      uses: -1,
      description: 'Transforma o ataque do inimigo em fumaça, pombas ou cura',
      handler: (ctx: any, log: any, player: any) => {
        ctx.isCancelled = true;
        const heal = Math.floor(Math.random() * 6) + 1; // 1d6
        if (player) {
          player.hp = Math.min(player.maxHp, player.hp + heal);
        }
        log(`[O Frenesi] Ataque inimigo cancelado e convertido em ${heal} de cura para o defensor!`);
      }
    }
  },
  // --- IMPERADOR NEGRO (continuação) ---
  // Seq 9 — O Advogado
  'imp_9_r1_1': { type: 'status_effect', peCost: 2, value: 'confused', aiConditions: { priority: 80, trigger: 'always' } },
  'imp_9_r1_1a': { type: 'debuff_atk', peCost: 2, value: 2, aiConditions: { priority: 70, trigger: 'always' } },
  'imp_9_r1_1b': { type: 'debuff_atk', peCost: 1, value: 2, aiConditions: { priority: 60, trigger: 'always' } },
  'imp_9_r1_2': { type: 'buff_def', peCost: 1, value: 2, aiConditions: { priority: 75, trigger: 'always' } },
  'imp_9_r1_2b': { type: 'interceptor', peCost: 1, interceptorConfig: { id: 'imp_9_r1_2b_interceptor', phase: 'PRE_ROLL', priority: 3, uses: -1, description: 'Anula efeito mental/medo em área', handler: (ctx: any, log: any) => { if (ctx.isMentalEffect) { ctx.isCancelled = true; log('[Objeção!] Anulou efeito mental!'); } } } },
  'imp_9_r2_1a': { type: 'debuff_atk', peCost: 0, value: 2, aiConditions: { priority: 65, trigger: 'always' } },
  'imp_9_r2_2': { type: 'armor_pen', peCost: 2, customCost: 1, value: 99, aiConditions: { priority: 85, trigger: 'always' } },
  'imp_9_r2_2a': { type: 'armor_pen', peCost: 1, customCost: 1, value: 99, aiConditions: { priority: 80, trigger: 'always' } },
  'imp_9_r3_1a': { type: 'bonusDamage', peCost: 2, value: 5, aiConditions: { priority: 70, trigger: 'always' } },
  'imp_9_r3_2b': { type: 'interceptor', peCost: 2, interceptorConfig: { id: 'imp_9_r3_2b_interceptor', phase: 'PRE_ROLL', priority: 4, uses: -1, description: 'Suborna physics para ficar ileso', handler: (ctx: any, log: any) => { if (ctx.areaDamage && Math.random() < 0.5) { ctx.isCancelled = true; log('[Suborno do Destino] Ficou ileso!'); } } } },
  // Seq 8 — O Bárbaro (complementos)
  'imp_8_r1_1a': { type: 'control', peCost: 1, value: 1, aiConditions: { priority: 80, trigger: 'always' } },
  'imp_8_r1_1b': { type: 'debuff_def', peCost: 1, value: 2, aiConditions: { priority: 70, trigger: 'always' } },
  'imp_8_r1_2a': { type: 'bonusDamage', peCost: 1, value: 4, aiConditions: { priority: 75, trigger: 'always' } },
  'imp_8_r1_2b': { type: 'interceptor', peCost: 1, interceptorConfig: { id: 'imp_8_r1_2b_interceptor', phase: 'ON_ENGAGE', priority: 5, uses: -1, description: 'Arremessa p/ trás em investida', handler: (ctx: any, log: any) => { if (ctx.isCharge) { ctx.isCancelled = true; log('[Objeção Violenta] Arremessou investida!'); } } } },
  'imp_8_r2_1b': { type: 'atkBonus', peCost: 1, value: 3, aiConditions: { priority: 80, trigger: 'always' } },
  'imp_8_r2_2a': { type: 'debuff_atk', peCost: 1, value: 2, aiConditions: { priority: 70, trigger: 'always' } },
  'imp_8_r3_2': { type: 'control', peCost: 2, value: 1, aiConditions: { priority: 80, trigger: 'always' } },
  'imp_8_r3_2b': { type: 'status_effect', peCost: 1, value: 'taunt', aiConditions: { priority: 75, trigger: 'always' } },
  // Seq 7 — O Subornador
  'imp_7_r1_1': { type: 'debuff_atk', peCost: 2, value: 2, aiConditions: { priority: 80, trigger: 'always' } },
  'imp_7_r1_1a': { type: 'buff_def', peCost: 1, value: 2, aiConditions: { priority: 75, trigger: 'always' } },
  'imp_7_r2_1': { type: 'status_effect', peCost: 3, value: 'charmed', aiConditions: { priority: 85, trigger: 'always' } },
  'imp_7_r3_1a': { type: 'interceptor', peCost: 1, interceptorConfig: { id: 'imp_7_r3_1a_interceptor', phase: 'POST_ROLL', priority: 6, uses: -1, description: 'Reduz dano pela metade', handler: (ctx: any, log: any) => { ctx.rawDamage = Math.floor(ctx.rawDamage / 2); log('[Pagamento Adiado] Dano reduzido pela metade!'); } } },
  'imp_7_r3_1b': { type: 'bonusDamage', peCost: 1, value: 4, aiConditions: { priority: 70, trigger: 'always' } },
  'imp_7_r3_2a': { type: 'interceptor', peCost: 2, interceptorConfig: { id: 'imp_7_r3_2a_interceptor', phase: 'PRE_ROLL', priority: 4, uses: -1, description: 'Cancela e congela buff inimigo', handler: (ctx: any, log: any) => { if (ctx.isBuffCast) { ctx.isCancelled = true; log('[Embargar Efeito] Buff inimigo cancelado!'); } } } },
  'imp_7_r3_2b': { type: 'buff_def', peCost: 2, value: 99, aiConditions: { priority: 75, trigger: 'always' } },
  // Seq 6 — O Barão da Corrupção
  'imp_6_r1_1': { type: 'interceptor', peCost: 3, interceptorConfig: { id: 'imp_6_r1_1_interceptor', phase: 'PRE_ROLL', priority: 7, uses: -1, description: 'Distorce trajetória de projétil/feitiço', handler: (ctx: any, log: any) => { if (ctx.isRangedAttack && Math.random() < 0.4) { ctx.isCancelled = true; log('[Distorcer Trajetória] Projétil desviado!'); } } } },
  'imp_6_r1_3': { type: 'bonusDamage', peCost: 2, value: 99, aiConditions: { priority: 85, trigger: 'always' } },
  'imp_6_r1_3a': { type: 'armor_pen', peCost: 1, value: 99, aiConditions: { priority: 80, trigger: 'always' } },
  'imp_6_r1_4': { type: 'bonusDamage', peCost: 3, value: 5, aiConditions: { priority: 80, trigger: 'always' } },
  'imp_6_r2_3': { type: 'debuff_def', peCost: 3, value: 2, aiConditions: { priority: 75, trigger: 'always' } },
  'imp_6_r2_4': { type: 'buff_def', peCost: 0, value: 99, aiConditions: { priority: 90, trigger: 'always' } },
  'imp_6_r3_2': { type: 'interceptor', peCost: 3, interceptorConfig: { id: 'imp_6_r3_2_interceptor', phase: 'PRE_ROLL', priority: 5, uses: -1, description: 'Rebaixa magia oponente', handler: (ctx: any, log: any) => { if (ctx.isVerbalMagic) { ctx.magicPower = Math.max(0, (ctx.magicPower || 1) - 2); log('[Distorcer a Palavra] Magia rebaixada!'); } } } },
  // Seq 5 — O Mentor da Desordem
  'imp_5_r1_2': { type: 'interceptor', peCost: 4, interceptorConfig: { id: 'imp_5_r1_2_interceptor', phase: 'POST_ROLL', priority: 8, uses: -1, description: 'Divide dano 50/50', handler: (ctx: any, log: any) => { ctx.rawDamage = Math.floor(ctx.rawDamage / 2); log('[Partilha de Conceitos] Dano dividido!'); } } },
  'imp_5_r1_4': { type: 'buff_def', peCost: 6, customCost: 2, value: 99, aiConditions: { priority: 90, trigger: 'always' } },
  'imp_5_r3_4': { type: 'armor_pen', peCost: 3, value: 99, aiConditions: { priority: 85, trigger: 'always' } },
  // Seq 4 — O Conde dos Caídos
  'imp_4_r2_1': { type: 'bonusDamage', peCost: 5, customCost: 2, value: 99, aiConditions: { priority: 90, trigger: 'always' } },
  'imp_4_r2_3': { type: 'interceptor', peCost: 3, interceptorConfig: { id: 'imp_4_r2_3_interceptor', phase: 'POST_ROLL', priority: 9, uses: 1, description: 'Distorce ferimento fatal em arranhão', handler: (ctx: any, log: any) => { if (ctx.wouldBeFatal) { ctx.rawDamage = 1; log('[O Veto da Letra] Ferimento fatal reduzido a arranhão!'); } } } },
  // Seq 3 — O Mago Frenético
  'imp_3_r1_2': { type: 'bonusDamage', peCost: 4, value: 17, aiConditions: { priority: 90, trigger: 'always' } },
  'imp_3_r3_1': { type: 'interceptor', peCost: 4, interceptorConfig: { id: 'imp_3_r3_1_interceptor', phase: 'ON_MOVE', priority: 5, uses: -1, description: 'Alvo colide e cai', handler: (ctx: any, log: any) => { if (ctx.isMoving && Math.random() < 0.3) { ctx.cancelled = true; log('[Intenção Ininterrupta] Alvo colidiu!'); } } } },
  'imp_3_r3_2': { type: 'interceptor', peCost: 3, interceptorConfig: { id: 'imp_3_r3_2_interceptor', phase: 'PRE_ROLL', priority: 6, uses: -1, description: 'Projéteis desviam de você', handler: (ctx: any, log: any) => { if (ctx.isProjectile && Math.random() < 0.5) { ctx.isCancelled = true; log('[Trajetória Escravizada] Projétil desviado!'); } } } },

  // --- OUTROS CAMINHOS (SISTEMAS UNIVERSAIS) ---
  // O Tolo: Clone de Origami (Invocação de Ilusão)
  'fool_7_b1': {
    type: 'summon',
    peCost: 3,
    value: 'illusion',
    aiConditions: {
      priority: 100,
      trigger: 'start_combat'
    }
  },
  // Trevas: Furtividade Umbral
  'trevas_9_r1_2': {
    type: 'status_effect',
    peCost: 2,
    value: 'stealth',
    aiConditions: {
      priority: 60,
      trigger: 'always'
    }
  },
  // Porta: Abertura de Sacrifício (Exílio)
  'door_9_b2': {
    type: 'status_effect',
    peCost: 3,
    value: 'exiled',
    aiConditions: {
      priority: 50,
      trigger: 'always'
    }
  },
  // Enforcado: Ancorar na Dor (Custo de Vida)
  'enf_9_b5': {
    type: 'buff_atk',
    peCost: 0,
    hpCost: 2,
    value: 2,
    aiConditions: {
      priority: 80,
      trigger: 'always'
    }
  },
  // Sol: Flash do Meio-Dia (Cegueira)
  'sol_9_s5': {
    type: 'status_effect',
    peCost: 2,
    value: 'blinded',
    tags: ['holy', 'light'],
    aiConditions: {
      priority: 85,
      trigger: 'always'
    }
  },
  // Visionário: Socorro Psicológico (Pacificação)
  'viz_9_b5': {
    type: 'status_effect',
    peCost: 2,
    value: 'pacified',
    aiConditions: {
      priority: 75,
      trigger: 'always'
    }
  },

  // --- MORTE ---
  // Animação Rudimentar (Invoca cadáver servo)
  'mor_9_b3': {
    type: 'summon',
    peCost: 3,
    value: 'zombie',
    aiConditions: {
      priority: 70,
      trigger: 'start_combat'
    }
  },
  // Lâmina do Sepulcro (imbui arma com dano necrótico)
  'mor_9_b4': {
    type: 'bonusDamage',
    peCost: 1,
    customResourceCost: 1, // 1 Carga Necrótica
    value: 3, // 1d4 avg = 2.5 ≈ 3
    aiConditions: {
      priority: 60,
      trigger: 'always'
    }
  },
  // Olhar Gélido (Frio + Lento)
  'mor_8_b2': {
    type: 'debuff_atk',
    peCost: 3,
    value: 1,
    aiConditions: {
      priority: 65,
      trigger: 'always'
    }
  },
  // Expulsão Anímica (dano espiritual que ignora armadura)
  'mor_6_b1': {
    type: 'bonusDamage',
    peCost: 3,
    customResourceCost: 1, // 1 Carga Necrótica
    value: 11, // 2d10 avg = 11
    tags: ['spiritual', 'necrotic'],
    aiConditions: {
      priority: 85,
      trigger: 'always'
    }
  },
  // Sombra de Gelo (armadura osso + foice de gelo)
  'mor_7_b3': {
    type: 'buff_def',
    peCost: 3,
    value: 4, // +4 RD
    aiConditions: {
      priority: 70,
      trigger: 'always'
    }
  },

  // --- GIGANTE ---
  // Metabolismo Acelerado (dobra Força, recupera PV)
  'gig_8_b6': {
    type: 'heal',
    peCost: 2,
    customResourceCost: 2, // 2 FI
    value: 5, // 1d8 avg = 4.5 ≈ 5
    aiConditions: {
      priority: 75,
      trigger: 'always'
    }
  },
  // Combo de Demolição (dois ataques)
  'gig_8_b3': {
    type: 'extraAttack',
    peCost: 2,
    value: 1, // +1 ataque extra
    aiConditions: {
      priority: 80,
      trigger: 'always'
    }
  },
  // Carga Relâmpago (ignora armadura)
  'gig_7_b2': {
    type: 'armor_pen',
    peCost: 0,
    customResourceCost: 1, // 1 FI
    value: 99,
    aiConditions: {
      priority: 85,
      trigger: 'always'
    }
  },

  // --- TIRANO ---
  // Estado de Ira (Wrath) — +1 Ação de Ataque extra
  'tir_8_b3': {
    type: 'extraAttack',
    peCost: 3,
    value: 1,
    aiConditions: {
      priority: 90,
      trigger: 'always'
    }
  },
  // Maré Crescente (onda massiva de dano)
  'tir_7_b2': {
    type: 'bonusDamage',
    peCost: 4,
    value: 13, // 2d8 + Vigor(5) avg = 9+5 = 14
    aiConditions: {
      priority: 80,
      trigger: 'always'
    }
  },
  // Lâminas de Vento (ataque mágico à distância)
  'tir_6_b1': {
    type: 'bonusDamage',
    peCost: 2,
    value: 9, // 2d8 avg = 9
    tags: ['magical', 'slashing'],
    aiConditions: {
      priority: 75,
      trigger: 'always'
    }
  },
  // Arco da Tempestade (acerto perfeito, 3d10)
  'tir_5_b1': {
    type: 'bonusDamage',
    peCost: 4,
    value: 17, // 3d10 avg = 16.5 ≈ 17
    tags: ['electric', 'holy'],
    aiConditions: {
      priority: 95,
      trigger: 'always'
    }
  },
  // Julgamento Celeste (relâmpago + atordoado)
  'tir_5_b2': {
    type: 'status_effect',
    peCost: 3,
    value: 'stunned',
    aiConditions: {
      priority: 85,
      trigger: 'always'
    }
  },

  // --- JUSTICEIRO ---
  // A Voz do Veredito (Abalado + Marca de Culpa)
  'j9-r1-1': {
    type: 'debuff_def',
    peCost: 2,
    value: 1,
    aiConditions: {
      priority: 60,
      trigger: 'always'
    }
  },
  // Édito de Imobilidade (Imobilizado)
  'j9-r1-2': {
    type: 'control',
    peCost: 3,
    value: 1,
    aiConditions: {
      priority: 70,
      trigger: 'always'
    }
  },
  // Luz da Verificação (anula furtividade de Trevas/Morte/Demônio)
  'j9-r3-2': {
    type: 'status_effect',
    peCost: 2,
    value: 'revealed',
    tags: ['holy', 'light'],
    aiConditions: {
      priority: 50,
      trigger: 'always'
    }
  },
  // O Fio da Lei (rastreador espiritual)
  'j8-r1-1': {
    type: 'atkBonus',
    peCost: 2,
    value: 2,
    tags: ['spiritual'],
    aiConditions: {
      priority: 55,
      trigger: 'always'
    }
  },

  // --- SOL (complementos) ---
  // Disparo Advertência (dano psíquico + abalado)
  'j8-r3-1': {
    type: 'bonusDamage',
    peCost: 1,
    value: 5, // 1d8 avg = 4.5 ≈ 5
    tags: ['psychic'],
    aiConditions: {
      priority: 65,
      trigger: 'always'
    }
  },
  // Chicote da Dor (2d8 dano psíquico)
  'j7-r1-1': {
    type: 'bonusDamage',
    peCost: 3,
    value: 9, // 2d8 avg = 9
    tags: ['psychic'],
    aiConditions: {
      priority: 75,
      trigger: 'always'
    }
  },
  // Perfuração Psíquica (3d6 dano psíquico)
  'j7-r2-1': {
    type: 'bonusDamage',
    peCost: 3,
    value: 11, // 3d6 avg = 10.5 ≈ 11
    tags: ['psychic'],
    aiConditions: {
      priority: 80,
      trigger: 'always'
    }
  },

  // --- LUA ---
  // Água Restauradora (cura)
  'tir_7_b6': {
    type: 'heal',
    peCost: 2,
    value: 10, // 1d10 + Vigor(5) avg ≈ 10
    tags: ['water', 'holy'],
    aiConditions: {
      priority: 70,
      trigger: 'ally_hurt'
    }
  },

  // --- LUA (Sangue) ---
  // Moldar Carnificina é uma reação, mas não tem node id específico na skill tree
  // Os nodes da Lua são principalmente de roleplay/social, não combat-tree
  // Pulando Lua por enquanto — os nodes dela são muito narrativos

  // --- ABISMO --- (se existir)
  // Placeholder para futuros mapeamentos
};

// ─── Fallback genérico para caminhos sem Path ────────────────────

const GENERIC_ABILITIES_BY_SEQ: Record<number, ParsedAbility[]> = {
  9: [
    { name: 'Golpe de Energia', peCost: 1, simEffect: 'bonusDamage', value: 3, actionType: 'action', effect: '+3 de dano extra', triggerChance: 1 },
    { name: 'Foco de Combate', peCost: 2, simEffect: 'atkBonus', value: 2, actionType: 'bonus', effect: '+2 dados de ataque', triggerChance: 1 },
  ],
  8: [
    { name: 'Golpe de Energia', peCost: 1, simEffect: 'bonusDamage', value: 4, actionType: 'action', effect: '+4 de dano extra', triggerChance: 1 },
    { name: 'Foco de Combate', peCost: 2, simEffect: 'atkBonus', value: 2, actionType: 'bonus', effect: '+2 dados de ataque', triggerChance: 1 },
  ],
  7: [
    { name: 'Golpe de Energia', peCost: 1, simEffect: 'bonusDamage', value: 5, actionType: 'action', effect: '+5 de dano extra', triggerChance: 1 },
    { name: 'Foco de Combate', peCost: 2, simEffect: 'atkBonus', value: 3, actionType: 'bonus', effect: '+3 dados de ataque', triggerChance: 1 },
  ],
  6: [
    { name: 'Golpe de Energia', peCost: 1, simEffect: 'bonusDamage', value: 6, actionType: 'action', effect: '+6 de dano extra', triggerChance: 1 },
    { name: 'Foco de Combate', peCost: 2, simEffect: 'atkBonus', value: 3, actionType: 'bonus', effect: '+3 dados de ataque', triggerChance: 1 },
  ],
  5: [
    { name: 'Golpe de Energia', peCost: 1, simEffect: 'bonusDamage', value: 8, actionType: 'action', effect: '+8 de dano extra', triggerChance: 1 },
    { name: 'Foco de Combate', peCost: 2, simEffect: 'atkBonus', value: 4, actionType: 'bonus', effect: '+4 dados de ataque', triggerChance: 1 },
  ],
  4: [
    { name: 'Golpe de Energia', peCost: 1, simEffect: 'bonusDamage', value: 10, actionType: 'action', effect: '+10 de dano extra', triggerChance: 1 },
    { name: 'Foco de Combate', peCost: 2, simEffect: 'atkBonus', value: 5, actionType: 'bonus', effect: '+5 dados de ataque', triggerChance: 1 },
  ],
  3: [
    { name: 'Golpe de Energia', peCost: 1, simEffect: 'bonusDamage', value: 14, actionType: 'action', effect: '+14 de dano extra', triggerChance: 1 },
    { name: 'Foco de Combate', peCost: 2, simEffect: 'atkBonus', value: 6, actionType: 'bonus', effect: '+6 dados de ataque', triggerChance: 1 },
  ],
};

// ─── Parser de descrições ────────────────────────────────────────

function parsePeCost(desc: string): number {
  const patterns = [
    /Custo:\s*(\d+)\s*PE/i,
    /Custo:\s*(\d+)\s*PE\b/i,
    /\((\d+)\s*PE\)/i,
    /Custo:\s*(\d+)\s*(?:FI|Sucata|EM)/i,
  ];
  for (const p of patterns) {
    const m = desc.match(p);
    if (m) return parseInt(m[1], 10);
  }
  return 0;
}

function parseActionType(desc: string): PlayerAbilityEffect['actionType'] {
  if (/Reação|Reaction/i.test(desc)) return 'reaction';
  if (/Ação Livre|Ação Bônus|Bônus|Livre/i.test(desc)) return 'bonus';
  if (/Passivo|Passiva|Passive/i.test(desc)) return 'passive';
  return 'action';
}

function parseSimEffect(desc: string, label: string): { simEffect: PlayerAbilityEffect['simEffect']; value: number } {
  const low = (label + ' ' + desc).toLowerCase();

  // 1. Cura / Heal
  const healMatch = low.match(/(?:recupera|regenera|cura|restaura)\s*(\d+)\s*(?:pv|hp|vitalidade)/i);
  if (healMatch) return { simEffect: 'heal', value: parseInt(healMatch[1], 10) };

  // 2. Ataque Extra
  if (/dois ataques|ataque extra|ataques extras|duplo ataque|combo de/i.test(low)) {
    const extraMatch = desc.match(/(\d+)\s*(?:ataques?|golpes?)/i);
    return { simEffect: 'extraAttack', value: extraMatch ? parseInt(extraMatch[1], 10) - 1 : 1 };
  }

  // 3. Bônus de Defesa
  const defMatch = low.match(/(?:\+|ganha|concede)\s*(\d+)\s*(?:dados?)?\s*(?:de\s*)?defesa/i);
  if (defMatch) return { simEffect: 'defBonus', value: parseInt(defMatch[1], 10) };

  // 4. Bônus de Absorção
  const absMatch = low.match(/(?:\+|ganha|concede)\s*(\d+)\s*(?:dados?)?\s*(?:de\s*)?(?:armadura|absorção|rd)/i);
  if (absMatch) return { simEffect: 'absBonus', value: parseInt(absMatch[1], 10) };

  // 5. Penetração de Armadura
  if (/ignora\s*(?:totalmente\s*)?armadura|penetra(?:nte)?\s*(?:total)?/i.test(low)) {
    const penMatch = desc.match(/ignora\s*(\d+)\s*(?:pontos?)?\s*(?:de\s*)?armadura/i);
    return { simEffect: 'armorPen', value: penMatch ? parseInt(penMatch[1], 10) : 99 };
  }

  // 6. Bônus de Ataque — genérico (+X dados vs/bonus) antes do específico
  const anyDiceMatch = low.match(/(?:\+|ganha|concede|recebe)\s*(\d+)\s*(?:dados?)(?:\s|$|,|\.|;|vs|contra|p\/)/i);
  if (anyDiceMatch) return { simEffect: 'atkBonus', value: parseInt(anyDiceMatch[1], 10) };

  // 6b. Bônus de Ataque específico (dados de ataque/acerto/briga/arma)
  const atkMatch = low.match(/(?:\+|ganha|concede|recebe)\s*(\d+)\s*(?:dados?)?\s*(?:de\s*)?(?:ataque|acerto|briga|armas?)/i);
  if (atkMatch) return { simEffect: 'atkBonus', value: parseInt(atkMatch[1], 10) };

  // 7. Dano extra (flat ou dice)
  const diceDmgMatch = low.match(/\+(\d+)d(\d+)/i);
  if (diceDmgMatch) {
    const avg = (parseInt(diceDmgMatch[1], 10) * (parseInt(diceDmgMatch[2], 10) + 1)) / 2;
    return { simEffect: 'bonusDamage', value: Math.round(avg) };
  }
  const flatDmgMatch = low.match(/(?:\+(\d+)\s*(?:de\s*)?dano|dano\s*(?:bônus|extra)\s*(?::|de)\s*\+?(\d+))/i);
  if (flatDmgMatch) {
    const v = parseInt(flatDmgMatch[1] || flatDmgMatch[2], 10);
    if (!isNaN(v)) return { simEffect: 'bonusDamage', value: v };
  }

  // 8. Controle (Cego, Confuso, Lento, Atordoado, etc)
  if (/cego|confuso|lento|atordoado|caído|amedrontado|enraizado|imobilizado|paralisado|derrubado|irracional|abalado/i.test(low)) {
    return { simEffect: 'control', value: 1 };
  }

  // 9. Riposta / Contra-ataque
  if (/riposta|contra.ataque|aparar|aparar e ripostar/i.test(low)) {
    const ripDmgMatch = low.match(/(\d+)d(\d+)/);
    return { simEffect: 'riposte', value: ripDmgMatch ? Math.round(parseInt(ripDmgMatch[1], 10) * (parseInt(ripDmgMatch[2], 10) + 1) / 2) : 4 };
  }

  // 10. Fallback: se falar em dano, vira bonusDamage baixo
  if (/dano/i.test(low)) return { simEffect: 'bonusDamage', value: 2 };
  if (/bônus|bonus/i.test(low)) return { simEffect: 'atkBonus', value: 1 };

  return { simEffect: 'atkBonus', value: 1 };
}

// ─── Node → ParsedAbility ───────────────────────────────────────

function nodeToAbility(node: SkillNode): ParsedAbility {
  const override = PATHWAY_MECHANICS_MAP[node.id];
  if (override) {
    return {
      id: node.id,
      name: node.label,
      peCost: node.book?.peCost ?? override.peCost ?? parsePeCost(node.description),
      customCost: override.customCost,
      customResourceCost: override.customResourceCost ?? override.customCost,
      hpCost: override.hpCost,
      simEffect: override.type,
      value: override.value ?? 0,
      actionType: override.actionType ?? parseActionType(node.description),
      effect: node.description,
      triggerChance: override.triggerChance ?? 1,
      interceptorConfig: override.interceptorConfig,
      tags: override.tags,
      auraConfig: override.auraConfig,
      aiConditions: override.aiConditions,
    };
  }

  const { simEffect, value } = parseSimEffect(node.description, node.label);
  const peCost = node.book?.peCost ?? parsePeCost(node.description);
  const actionType = parseActionType(node.description);
  const triggerChance = actionType === 'passive' || simEffect === 'riposte' ? 0.5 : 1;

  return {
    id: node.id,
    name: node.label,
    peCost,
    simEffect,
    value,
    actionType,
    effect: node.description,
    triggerChance,
  };
}

/**
 * Retorna as habilidades de combate extraídas da skill tree de um caminho.
 * @param pathwayName Nome do caminho (ex: "CAMINHO DO GIGANTE DO CREPÚSCULO")
 * @param sequence Nível da sequência (9-3)
 * @returns Habilidades parseadas + modificadores de combate computados
 */
export function getPathwayAbilities(
  pathwayName: string,
  sequence: SequenceLevel,
): PathwayAbilitiesResult {
  const pUpper = pathwayName.toUpperCase().trim();
  const path = PATHS_BY_NAME[pUpper];

  if (!path) {
    const fallback = GENERIC_ABILITIES_BY_SEQ[sequence] || GENERIC_ABILITIES_BY_SEQ[9];
    return {
      abilities: fallback || [],
      combatModifiers: computeCombatModifiers(fallback || []),
    };
  }

  const seq = path.sequences.find(s => s.seqNum === sequence);
  if (!seq || !seq.nodes || seq.nodes.length === 0) {
    const fallback = GENERIC_ABILITIES_BY_SEQ[sequence] || GENERIC_ABILITIES_BY_SEQ[9];
    return {
      abilities: fallback || [],
      combatModifiers: computeCombatModifiers(fallback || []),
    };
  }

  // Pega nodes base + support (exclui o core que é poder inato)
  const combatNodes = seq.nodes.filter(n => n.tier !== 'core');
  const abilities = combatNodes.map(nodeToAbility);

  return {
    abilities,
    combatModifiers: computeCombatModifiers(abilities),
  };
}

/**
 * Retorna habilidades de TODAS as sequências do caminho (9 até a atual).
 * Usado para personagens reais que podem ter habilidades de seqs anteriores (mais altas).
 */
export function getPathwayAbilitiesAllSeqs(
  pathwayName: string,
  currentSequence: SequenceLevel,
): PathwayAbilitiesResult {
  const pUpper = pathwayName.toUpperCase().trim();
  const path = PATHS_BY_NAME[pUpper];

  if (!path) {
    const fallback = GENERIC_ABILITIES_BY_SEQ[currentSequence] || GENERIC_ABILITIES_BY_SEQ[9];
    return { abilities: fallback || [], combatModifiers: computeCombatModifiers(fallback || []) };
  }

  // Pega nodes de todas as sequências do caminho (9, 8, 7... até a atual)
  const allNodes: ParsedAbility[] = [];
  for (const seq of path.sequences) {
    if (seq.seqNum < currentSequence) continue; // mais baixas que a atual = ainda não desbloqueadas
    const combatNodes = (seq.nodes || []).filter(n => n.tier !== 'core');
    allNodes.push(...combatNodes.map(nodeToAbility));
  }

  if (allNodes.length === 0) {
    const fallback = GENERIC_ABILITIES_BY_SEQ[currentSequence] || GENERIC_ABILITIES_BY_SEQ[9];
    return { abilities: fallback || [], combatModifiers: computeCombatModifiers(fallback || []) };
  }

  return { abilities: allNodes, combatModifiers: computeCombatModifiers(allNodes) };
}

/**
 * Converte uma lista de ParsedAbility em CombatModifiers agregados.
 * Soma efeitos do mesmo tipo para produzir um modificador composto.
 */
export function computeCombatModifiers(
  abilities: ParsedAbility[],
): Partial<CombatModifiers> {
  const mods: Partial<CombatModifiers> = {
    bonusAttackDice: 0,
    bonusDefenseDice: 0,
    bonusAbsorption: 0,
    extraAttackChance: 0,
    armorPenetration: 0,
    bonusDamageFlat: 0,
    healPerTurn: 0,
    riposteChance: 0,
    riposteDamage: '1d6',
  };

  for (const ab of abilities) {
    const val = typeof ab.value === 'number' ? ab.value : parseFloat(ab.value) || 0;
    switch (ab.simEffect) {
      case 'atkBonus':
        mods.bonusAttackDice = (mods.bonusAttackDice || 0) + val * ab.triggerChance;
        break;
      case 'defBonus':
        mods.bonusDefenseDice = (mods.bonusDefenseDice || 0) + val * ab.triggerChance;
        break;
      case 'absBonus':
        mods.bonusAbsorption = (mods.bonusAbsorption || 0) + val * ab.triggerChance;
        break;
      case 'extraAttack':
        mods.extraAttackChance = Math.max(mods.extraAttackChance || 0, ab.triggerChance);
        break;
      case 'armorPen':
        mods.armorPenetration = (mods.armorPenetration || 0) + val;
        break;
      case 'bonusDamage':
        mods.bonusDamageFlat = (mods.bonusDamageFlat || 0) + val * ab.triggerChance;
        break;
      case 'heal':
        mods.healPerTurn = (mods.healPerTurn || 0) + val * ab.triggerChance;
        break;
      case 'riposte':
        mods.riposteChance = Math.max(mods.riposteChance || 0, ab.triggerChance);
        break;
    }
  }

  return mods;
}

/**
 * Versão simplificada para o stressTestEngine — retorna habilidades no
 * formato que ele já espera ({ name, peCost, type, value }).
 */
export function getStressTestAbilities(
  pathwayName: string,
  sequence: SequenceLevel,
): { id?: string; name: string; peCost: number; customCost?: number; customResourceCost?: number; hpCost?: number; actionType?: 'action' | 'bonus' | 'reaction' | 'passive'; type: 'heal' | 'buff_atk' | 'buff_def' | 'extra_attack' | 'dmg' | 'debuff_def' | 'debuff_atk' | 'armor_pen' | 'status_effect' | 'interceptor' | 'summon'; value: number | string; duration?: number; interceptorConfig?: any; tags?: string[]; auraConfig?: { id: string; type: 'buff_allies' | 'debuff_enemies' | 'terrain_change'; duration: number; value?: number; description?: string; }; aiConditions?: { priority: number; trigger?: 'start_combat' | 'ally_hurt' | 'ally_debuffed' | 'always'; }; }[] {
  const result = getPathwayAbilities(pathwayName, sequence);

  const mapped = result.abilities.flatMap(ab => {
    const out: { id?: string; name: string; peCost: number; customCost?: number; customResourceCost?: number; hpCost?: number; actionType?: 'action' | 'bonus' | 'reaction' | 'passive'; type: 'heal' | 'buff_atk' | 'buff_def' | 'extra_attack' | 'dmg' | 'debuff_def' | 'debuff_atk' | 'armor_pen' | 'status_effect' | 'interceptor' | 'summon'; value: number | string; duration?: number; interceptorConfig?: any; tags?: string[]; auraConfig?: { id: string; type: 'buff_allies' | 'debuff_enemies' | 'terrain_change'; duration: number; value?: number; description?: string; }; aiConditions?: { priority: number; trigger?: 'start_combat' | 'ally_hurt' | 'ally_debuffed' | 'always'; }; }[] = [];

    switch (ab.simEffect) {
      case 'heal':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customCost, hpCost: (ab as any).hpCost, actionType: ab.actionType as any, type: 'heal', value: ab.value });
        break;
      case 'atkBonus':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customCost, hpCost: (ab as any).hpCost, actionType: ab.actionType as any, type: 'buff_atk', value: ab.value });
        break;
      case 'defBonus':
      case 'absBonus':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customCost, hpCost: (ab as any).hpCost, actionType: ab.actionType as any, type: 'buff_def', value: ab.value });
        break;
      case 'extraAttack':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customCost, hpCost: (ab as any).hpCost, actionType: ab.actionType as any, type: 'extra_attack', value: ab.value });
        break;
      case 'bonusDamage':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customCost, hpCost: (ab as any).hpCost, actionType: ab.actionType as any, type: 'dmg', value: ab.value });
        break;
      case 'armor_pen':
      case 'armorPen':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customCost, hpCost: (ab as any).hpCost, actionType: ab.actionType as any, type: 'armor_pen', value: ab.value });
        break;
      case 'debuff_def':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customCost, hpCost: (ab as any).hpCost, actionType: ab.actionType as any, type: 'debuff_def', value: ab.value });
        break;
      case 'debuff_atk':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customCost, hpCost: (ab as any).hpCost, actionType: ab.actionType as any, type: 'debuff_atk', value: ab.value });
        break;
      case 'status_effect':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customCost, hpCost: (ab as any).hpCost, actionType: ab.actionType as any, type: 'status_effect', value: ab.value });
        break;
      case 'interceptor':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customCost, hpCost: (ab as any).hpCost, actionType: ab.actionType as any, type: 'interceptor', value: ab.value, interceptorConfig: ab.interceptorConfig });
        break;
      case 'summon':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customCost, hpCost: (ab as any).hpCost, actionType: ab.actionType as any, type: 'summon', value: ab.value });
        break;
      case 'control':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customCost, actionType: ab.actionType as any, type: 'dmg', value: 0 });
        break;
    }

    for (const item of out) {
      if (ab.tags) item.tags = ab.tags;
      if (ab.auraConfig) item.auraConfig = ab.auraConfig;
      if (ab.aiConditions) item.aiConditions = ab.aiConditions;
    }
    return out;
  });

  // Fallback: se não veio nada útil, injeta 2 habilidades genéricas
  if (mapped.length === 0) {
    const seqPower = Math.max(1, 9 - sequence + 1);
    mapped.push({ name: 'Golpe de Energia', peCost: 1, type: 'dmg', value: seqPower * 2 });
    mapped.push({ name: 'Foco de Combate', peCost: 2, type: 'buff_atk', value: 2 });
  }

  return mapped;
}

/**
 * Verifica se um caminho tem skill tree disponível para consulta.
 */
export function hasPathwayTree(pathwayName: string): boolean {
  const pUpper = pathwayName.toUpperCase().trim();
  return !!PATHS_BY_NAME[pUpper];
}

/**
 * Versão AllSeqs — coleta nodes de TODAS as sequências disponíveis (9 até currentSequence).
 * Usado para personagens reais que podem ter adquirido habilidades de sequências anteriores.
 */
export function getStressTestAbilitiesAllSeqs(
  pathwayName: string,
  currentSequence: SequenceLevel,
): ReturnType<typeof getStressTestAbilities> {
  const result = getPathwayAbilitiesAllSeqs(pathwayName, currentSequence);

  const mapped = result.abilities.flatMap(ab => {
    const out: ReturnType<typeof getStressTestAbilities> = [];

    switch (ab.simEffect) {
      case 'heal':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customResourceCost, hpCost: ab.hpCost, actionType: ab.actionType as any, type: 'heal', value: ab.value });
        break;
      case 'atkBonus':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customResourceCost, hpCost: ab.hpCost, actionType: ab.actionType as any, type: 'buff_atk', value: ab.value });
        break;
      case 'defBonus':
      case 'absBonus':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customResourceCost, hpCost: ab.hpCost, actionType: ab.actionType as any, type: 'buff_def', value: ab.value });
        break;
      case 'extraAttack':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customResourceCost, hpCost: ab.hpCost, actionType: ab.actionType as any, type: 'extra_attack', value: ab.value });
        break;
      case 'bonusDamage':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customResourceCost, hpCost: ab.hpCost, actionType: ab.actionType as any, type: 'dmg', value: ab.value });
        break;
      case 'armor_pen':
      case 'armorPen':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customResourceCost, hpCost: ab.hpCost, actionType: ab.actionType as any, type: 'armor_pen', value: ab.value });
        break;
      case 'debuff_def':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customResourceCost, hpCost: ab.hpCost, actionType: ab.actionType as any, type: 'debuff_def', value: ab.value });
        break;
      case 'debuff_atk':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customResourceCost, hpCost: ab.hpCost, actionType: ab.actionType as any, type: 'debuff_atk', value: ab.value });
        break;
      case 'status_effect':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customResourceCost, hpCost: ab.hpCost, actionType: ab.actionType as any, type: 'status_effect', value: ab.value });
        break;
      case 'interceptor':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customResourceCost, hpCost: ab.hpCost, actionType: ab.actionType as any, type: 'interceptor', value: ab.value, interceptorConfig: ab.interceptorConfig });
        break;
      case 'summon':
        out.push({ id: ab.id, name: ab.name, peCost: ab.peCost, customCost: ab.customCost, customResourceCost: ab.customResourceCost, hpCost: ab.hpCost, actionType: ab.actionType as any, type: 'summon', value: ab.value });
        break;
    }

    for (const item of out) {
      if (ab.tags) item.tags = ab.tags;
      if (ab.auraConfig) item.auraConfig = ab.auraConfig;
      if (ab.aiConditions) item.aiConditions = ab.aiConditions;
    }
    return out;
  });

  return mapped;
}
