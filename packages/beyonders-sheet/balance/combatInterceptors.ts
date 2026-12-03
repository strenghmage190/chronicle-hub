/**
 * combatInterceptors.ts — Sistema de Interceptors / Event Bus para o Motor de Combate
 *
 * Permite que poderes especiais modifiquem os dados de qualquer ataque
 * ANTES ou DEPOIS da resolução, sem tocar em resolveAttackDetailed().
 *
 * Pipeline:
 *   PRE_ROLL  → modifica pools antes de rolar os dados
 *   POST_ROLL → modifica sucessos após a rolagem
 *   PRE_DAMAGE  → modifica rawDamage antes da absorção
 *   POST_DAMAGE → modifica finalDamage após a absorção
 */

import { type CombatTrait, CombatTrait as CT, hasTrait } from './combatTraits';

// ─── Tipos Centrais ──────────────────────────────────────────────

export type InterceptPhase = 'PRE_ROLL' | 'POST_ROLL' | 'PRE_DAMAGE' | 'POST_DAMAGE';

export interface DiceModifiers {
  successThreshold?: number; // Padrão: 6
  critThreshold?: number;    // Padrão: 10
  forceReroll?: boolean;     // Re-rola falhas
}

/** Contexto mutável que passa pelo pipeline de interceptors */
export interface AttackContext {
  // Inputs (modificáveis em PRE_ROLL)
  attackPool: number;
  defensePool: number;
  absorptionPool: number;
  damageFormula: string;
  bonusDamage: number;
  armorPen: number;
  atkDiceModifiers?: DiceModifiers;
  defDiceModifiers?: DiceModifiers;
  // Preenchidos após rolagem (modificáveis em POST_ROLL)
  atkSuccesses: number;
  defSuccesses: number;
  netSuccesses: number;
  // Preenchidos após cálculo de dano (modificáveis em PRE_DAMAGE e POST_DAMAGE)
  rawDamage: number;
  finalDamage: number;
  // Flags de estado
  isCritical: boolean;    // netSuccesses >= 3
  isCancelled: boolean;   // se true, ataque é cancelado completamente
  // Metadata (read-only dentro dos handlers)
  readonly attackerName: string;
  readonly defenderName: string;
  readonly traits: CombatTrait[];
  readonly isCreatureAttacking: boolean; // true = criatura ataca; false = jogador ataca
}

export interface CombatInterceptor {
  /** ID único — usado para deregistrar */
  id: string;
  /** Fase em que este interceptor atua */
  phase: InterceptPhase;
  /** Maior prioridade = executa primeiro */
  priority: number;
  /** Usos restantes (-1 = ilimitado) */
  uses: number;
  /** Breve descrição para o log de combate */
  description: string;
  /** Handler: recebe contexto e pode modificar suas propriedades */
  handler: (ctx: AttackContext, log: (msg: string) => void) => void;
}

// ─── InterceptorBus ──────────────────────────────────────────────

export class InterceptorBus {
  private registry: CombatInterceptor[] = [];

  register(interceptor: CombatInterceptor): void {
    this.registry.push(interceptor);
    // Ordena por prioridade decrescente
    this.registry.sort((a, b) => b.priority - a.priority);
  }

  unregister(id: string): void {
    this.registry = this.registry.filter(i => i.id !== id);
  }

  run(phase: InterceptPhase, ctx: AttackContext, log: (msg: string) => void): void {
    for (const interceptor of this.registry) {
      if (interceptor.phase !== phase) continue;
      if (interceptor.uses === 0) continue;

      interceptor.handler(ctx, log);

      if (interceptor.uses > 0) {
        interceptor.uses--;
      }

      if (ctx.isCancelled) break;
    }
  }

  reset(): void {
    this.registry = [];
  }

  hasAny(): boolean {
    return this.registry.some(i => i.uses !== 0);
  }
}

// ─── Catálogo de Interceptors por Trait ──────────────────────────

/**
 * Dado um conjunto de traits, retorna a lista de CombatInterceptors pré-construídos.
 * Para adicionar um novo poder de manipulação, adicione apenas aqui.
 */
export function resolveInterceptors(
  traits: CombatTrait[],
  entityName: string,
): CombatInterceptor[] {
  const interceptors: CombatInterceptor[] = [];

  // ── PREMONIÇÃO LETAL ── POST_DAMAGE: anula 1 golpe fatal por combate
  if (hasTrait(traits, CT.PREMONICAO_LETAL)) {
    interceptors.push({
      id: `${entityName}_premonicao`,
      phase: 'POST_DAMAGE',
      priority: 100,
      uses: 1,
      description: 'Premonição Letal',
      handler: (ctx, log) => {
        // Só intercepta quando a CRIATURA está levando dano fatal
        if (!ctx.isCreatureAttacking && ctx.finalDamage > 0) {
          // Simula como se a criatura sobrevivesse com PV mínimo
          // Nota: o HP real é gerido em checkCreatureDeath; este interceptor
          // apenas zera o dano do golpe fatal para que o log reflita a manipulação
          log(`🔮 Premonição Letal interceptou o golpe de ${ctx.attackerName}!`);
          ctx.finalDamage = Math.floor(ctx.finalDamage * 0.3);
          ctx.isCritical = false;
        }
      },
    });
  }

  // ── FALSO DESEJO ── PRE_ROLL: reduz dados de ataque de quem ataca a criatura
  if (hasTrait(traits, CT.FALSO_DESEJO)) {
    interceptors.push({
      id: `${entityName}_falso_desejo`,
      phase: 'PRE_ROLL',
      priority: 80,
      uses: -1,
      description: 'Falso Desejo',
      handler: (ctx, log) => {
        if (!ctx.isCreatureAttacking) {
          ctx.attackPool = Math.max(1, ctx.attackPool - 2);
          log(`🎭 Reino do Falso Desejo: a mente de ${ctx.attackerName} hesita frente à ilusão (-2 dados de ataque).`);
        }
      },
    });
  }

  // ── MALDIÇÃO DO SANGUE ── POST_DAMAGE: reflete parte do dano ao atacante
  if (hasTrait(traits, CT.MALDIÇÃO_SANGUE)) {
    interceptors.push({
      id: `${entityName}_maldição_sangue`,
      phase: 'POST_DAMAGE',
      priority: 60,
      uses: -1,
      description: 'Maldição do Sangue Traidor',
      handler: (ctx, log) => {
        // Quando a criatura leva dano, reflita parte de volta
        if (!ctx.isCreatureAttacking && ctx.finalDamage > 0 && Math.random() < 0.4) {
          const reflect = Math.max(1, Math.floor(ctx.finalDamage * 0.25));
          ctx.rawDamage += reflect; // Aumenta o rawDamage registrado (para estatísticas)
          log(`🩸 Maldição do Sangue: ${ctx.attackerName} sofreu ${reflect} de dano refletido!`);
          // O dano refletido ao atacante é tratado no log; o HP do atacante é gerido pelo caller
          // Armazenamos no contexto para o caller processar
          (ctx as any).reflectedDamage = reflect;
        }
      },
    });
  }

  // ── DISSONÂNCIA DA CURA ── PRE_DAMAGE: inverte cura em dano (só quando jogador cura)
  // Já tratada inline no loop de cura — não precisa de interceptor de ataque

  // ── COMBUSTÃO CONGELANTE ── PRE_ROLL: penetração de armadura aumentada
  if (hasTrait(traits, CT.COMBUSTAO_CONGELANTE)) {
    interceptors.push({
      id: `${entityName}_combustao`,
      phase: 'PRE_ROLL',
      priority: 50,
      uses: -1,
      description: 'Combustão Congelante',
      handler: (ctx, log) => {
        if (ctx.isCreatureAttacking) {
          const extraPen = Math.floor(ctx.absorptionPool / 2);
          if (extraPen > ctx.armorPen) {
            ctx.armorPen = extraPen;
            log(`🧊🔥 Combustão Congelante: penetração de armadura aumentada para ${extraPen}.`);
          }
        }
      },
    });
  }

  // ── INCINERA SANIDADE ── POST_DAMAGE: drena PE do alvo ao acertar
  if (hasTrait(traits, CT.INCINERA_SANIDADE)) {
    interceptors.push({
      id: `${entityName}_incinera_sanidade`,
      phase: 'POST_DAMAGE',
      priority: 40,
      uses: -1,
      description: 'Incineração da Sanidade',
      handler: (ctx, log) => {
        if (ctx.isCreatureAttacking && ctx.finalDamage > 0) {
          const peDrain = Math.floor(Math.random() * 4) + 1; // 1d4
          log(`🧠 Incineração da Sanidade: ${ctx.defenderName} perdeu ${peDrain} PE.`);
          (ctx as any).peDrained = peDrain;
        }
      },
    });
  }

  // ── MARCAS SULFÚRICAS ── POST_DAMAGE: dano adicional ao acertar
  if (hasTrait(traits, CT.MARCAS_SULFURICAS)) {
    interceptors.push({
      id: `${entityName}_marcas_sulfuricas`,
      phase: 'POST_DAMAGE',
      priority: 35,
      uses: -1,
      description: 'Marcas Sulfúricas',
      handler: (ctx, log) => {
        if (ctx.isCreatureAttacking && ctx.finalDamage > 0) {
          const burn = Math.floor(Math.random() * 6) + 1; // 1d6
          ctx.finalDamage += burn;
          log(`🔥 Marcas Sulfúricas: +${burn} de dano de queimadura em ${ctx.defenderName}.`);
        }
      },
    });
  }

  // ── NÉVOA CORROSIVA ── POST_ROLL: reduz dados de ataque do alvo após acerto
  if (hasTrait(traits, CT.NEVOA_CORROSIVA)) {
    interceptors.push({
      id: `${entityName}_nevoa_corrosiva`,
      phase: 'POST_ROLL',
      priority: 30,
      uses: -1,
      description: 'Névoa Corrosiva',
      handler: (ctx, log) => {
        if (ctx.isCreatureAttacking && ctx.netSuccesses > 0) {
          log(`💨 Névoa Corrosiva: ${ctx.defenderName} está envolvido e perderá dados de ataque.`);
          (ctx as any).corrosiveMistApplied = true;
        }
      },
    });
  }

  // ── ÓRGÃOS REDUNDANTES ── POST_DAMAGE: anula 1 golpe fatal (criatura sobrevive)
  if (hasTrait(traits, CT.ORGAOS_REDUNDANTES)) {
    interceptors.push({
      id: `${entityName}_orgaos_redundantes`,
      phase: 'POST_DAMAGE',
      priority: 90,
      uses: 1,
      description: 'Órgãos Redundantes',
      handler: (ctx, log) => {
        if (!ctx.isCreatureAttacking) {
          // Marca para o caller que o golpe fatal deve ser absorvido
          (ctx as any).redundantOrgansTriggered = true;
          log(`🫀 Órgãos Redundantes: ${ctx.defenderName} sobreviveu ao golpe fatal!`);
          ctx.finalDamage = Math.max(0, ctx.finalDamage - 10);
        }
      },
    });

    interceptors.push({
      id: `${entityName}_orgaos_resistencia`,
      phase: 'PRE_DAMAGE',
      priority: 85,
      uses: -1,
      description: 'Órgãos Redundantes (Resistência)',
      handler: (ctx, log) => {
        if (!ctx.isCreatureAttacking && ctx.rawDamage > 12) {
          ctx.rawDamage = Math.round(ctx.rawDamage * 0.7);
          log(`🫀 Órgãos Redundantes reduziram a gravidade do acerto crítico.`);
        }
      }
    });
  }

  // ── LIQUEFAÇÃO ABISSAL ── PRE_DAMAGE: corpo de sangue reduz dano físico pela metade
  if (hasTrait(traits, CT.LIQUEFACAO_ABISSAL)) {
    interceptors.push({
      id: `${entityName}_liquefacao_resistencia`,
      phase: 'PRE_DAMAGE',
      priority: 80,
      uses: -1,
      description: 'Liquefação Abissal (Resistência)',
      handler: (ctx, log) => {
        if (!ctx.isCreatureAttacking) {
          ctx.rawDamage = Math.floor(ctx.rawDamage / 2);
          log(`🩸 Liquefação Abissal dispersou parte do impacto (dano reduzido pela metade).`);
        }
      }
    });
  }

  // ── GLÂNDULAS DE TOXINA ── POST_DAMAGE: espirra sangue ácido no atacante
  if (hasTrait(traits, CT.GLANDULAS_TOXINA)) {
    interceptors.push({
      id: `${entityName}_glandulas_toxina`,
      phase: 'POST_DAMAGE',
      priority: 55,
      uses: -1,
      description: 'Glândulas de Toxina',
      handler: (ctx, log) => {
        if (!ctx.isCreatureAttacking && ctx.finalDamage > 0) {
          const acid = Math.floor(Math.random() * 4) + 1; // 1d4
          log(`🧪 Glândulas de Toxina: espirrou sangue ácido causante de ${acid} de dano em ${ctx.attackerName}!`);
          (ctx as any).acidDamage = acid;
        }
      }
    });
  }

  return interceptors;
}

// ─── createAttackContext ────────────────────────────────────────

export function createAttackContext(params: {
  attackPool: number;
  defensePool: number;
  absorptionPool: number;
  damageFormula: string;
  bonusDamage: number;
  armorPen: number;
  attackerName: string;
  defenderName: string;
  traits: CombatTrait[];
  isCreatureAttacking: boolean;
}): AttackContext {
  return {
    attackPool: params.attackPool,
    defensePool: params.defensePool,
    absorptionPool: params.absorptionPool,
    damageFormula: params.damageFormula,
    bonusDamage: params.bonusDamage,
    armorPen: params.armorPen,
    atkSuccesses: 0,
    defSuccesses: 0,
    netSuccesses: 0,
    rawDamage: 0,
    finalDamage: 0,
    isCritical: false,
    isCancelled: false,
    attackerName: params.attackerName,
    defenderName: params.defenderName,
    traits: params.traits,
    isCreatureAttacking: params.isCreatureAttacking,
    atkDiceModifiers: {},
    defDiceModifiers: {},
  };
}
