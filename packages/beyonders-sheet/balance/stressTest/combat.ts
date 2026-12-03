/**
 * stressTestEngine.ts - Motor de Teste de Estresse (Monte Carlo)
 * 
 * Simula combates completos entre uma criatura e N jogadores otimizados.
 * Usa o sistema de dados real do Beyonders (d10 pool, sucesso =6, 10=2 sucessos).
 * Todas as funcoes sao puras e testaveis.
 */

import type { CombatModifiers } from "../../data/creatureScaling";
import { type CombatTrait, hasTrait, CombatTrait as CT } from "../combatTraits";
import { InterceptorBus, createAttackContext, type AttackContext, type DiceModifiers } from "../combatInterceptors";
import { rollPool, rollDamageFormula } from "./dice";
import { createPlayerState, createPlayerStateFromReal, createCreatureState } from "./profiles";
import { selectTarget } from "./tactics";
import type { SimulationConfig, CombatResult, CombatEvent, PlayerState, CreatureState, Minion } from "./types";
function resolveAttackDetailed(
  attackPool: number,
  defensePool: number,
  absorptionPool: number,
  damageFormula: string,
  bonusDamage: number = 0,
  armorPen: number = 0,
  isD12: boolean = false,
  state?: { corruption: number },
  guardState?: { currentGuard: number },
  bus?: InterceptorBus,
  attackerName?: string,
  defenderName?: string,
  traits?: CombatTrait[],
  isCreatureAttacking?: boolean,
  log?: (msg: string) => void
): {
  finalDamage: number;
  rawDamage: number;
  hit: boolean;
  atkSuccesses: number;
  corrosiveMistApplied?: boolean;
  peDrained?: number;
  reflectedDamage?: number;
  acidDamage?: number;
  redundantOrgansTriggered?: boolean;
} {
  const logging = log || (() => {});
  let ctx: AttackContext | null = null;

  if (bus) {
    ctx = createAttackContext({
      attackPool,
      defensePool,
      absorptionPool,
      damageFormula,
      bonusDamage,
      armorPen,
      attackerName: attackerName || 'Atacante',
      defenderName: defenderName || 'Defensor',
      traits: traits || [],
      isCreatureAttacking: !!isCreatureAttacking,
    });

    // 1. Fase PRE_ROLL
    bus.run('PRE_ROLL', ctx, logging);
    if (ctx.isCancelled) {
      return { finalDamage: 0, rawDamage: 0, hit: false, atkSuccesses: 0 };
    }
  }

  const activeAtkPool = ctx ? ctx.attackPool : attackPool;
  const activeDefPool = ctx ? ctx.defensePool : defensePool;
  const activeAbsPool = ctx ? ctx.absorptionPool : absorptionPool;
  const activeDmgFormula = ctx ? ctx.damageFormula : damageFormula;
  const activeBonusDmg = ctx ? ctx.bonusDamage : bonusDamage;
  const activeArmorPen = ctx ? ctx.armorPen : armorPen;

  const atkSuccesses = rollPool(activeAtkPool, isD12, state, ctx?.atkDiceModifiers);
  let defSuccesses = 0;

  if (guardState) {
    if (atkSuccesses <= guardState.currentGuard) {
      guardState.currentGuard -= atkSuccesses;
      if (ctx) {
        ctx.atkSuccesses = atkSuccesses;
        ctx.defSuccesses = defSuccesses;
        ctx.netSuccesses = 0;
      }
      return { finalDamage: 0, rawDamage: 0, hit: false, atkSuccesses };
    } else {
      defSuccesses = guardState.currentGuard;
      guardState.currentGuard = 0;
    }
  } else {
    defSuccesses = rollPool(activeDefPool, false, undefined, ctx?.defDiceModifiers);
  }

  const netSuccesses = Math.max(0, atkSuccesses - defSuccesses);

  if (ctx) {
    ctx.atkSuccesses = atkSuccesses;
    ctx.defSuccesses = defSuccesses;
    ctx.netSuccesses = netSuccesses;
    ctx.isCritical = netSuccesses >= 3;

    // 2. Fase POST_ROLL
    bus?.run('POST_ROLL', ctx, logging);
    if (ctx.isCancelled) {
      return { finalDamage: 0, rawDamage: 0, hit: false, atkSuccesses };
    }
  }

  const activeNetSuccesses = ctx ? ctx.netSuccesses : netSuccesses;
  if (activeNetSuccesses === 0) return { finalDamage: 0, rawDamage: 0, hit: false, atkSuccesses };

  const baseDamage = rollDamageFormula(activeDmgFormula);
  const rawDamage = baseDamage + activeNetSuccesses + activeBonusDmg;

  if (ctx) {
    ctx.rawDamage = rawDamage;

    // 3. Fase PRE_DAMAGE
    bus?.run('PRE_DAMAGE', ctx, logging);
    if (ctx.isCancelled) {
      return { finalDamage: 0, rawDamage: 0, hit: false, atkSuccesses };
    }
  }

  const activeRawDamage = ctx ? ctx.rawDamage : rawDamage;
  const finalAbsPool = Math.max(0, activeAbsPool - activeArmorPen);
  const absSuccesses = rollPool(finalAbsPool);
  const finalDamage = Math.max(0, activeRawDamage - absSuccesses);

  if (ctx) {
    ctx.finalDamage = finalDamage;

    // 4. Fase POST_DAMAGE
    bus?.run('POST_DAMAGE', ctx, logging);
  }

  const activeFinalDamage = ctx ? ctx.finalDamage : finalDamage;

  return {
    finalDamage: activeFinalDamage,
    rawDamage: activeRawDamage,
    hit: true,
    atkSuccesses,
    corrosiveMistApplied: ctx ? (ctx as any).corrosiveMistApplied : false,
    peDrained: ctx ? (ctx as any).peDrained : 0,
    reflectedDamage: ctx ? (ctx as any).reflectedDamage : 0,
    acidDamage: ctx ? (ctx as any).acidDamage : 0,
    redundantOrgansTriggered: ctx ? (ctx as any).redundantOrgansTriggered : false,
  };
}

function formatAbilityLog(baseText: string, ability: any): string {
  if (ability && (ability.description || ability.desc)) {
    return `${baseText} | *"${ability.description || ability.desc}"*`;
  }
  return baseText;
}

function applyDefenseAbility(defender: any, logEvent?: (evt: any) => void): number {
  if (defender.pe <= 0) return 0;
  
  const defAbility = defender.abilities?.find((ab: any) => ab.type === 'buff_def');
  if (!defAbility) return 0;
  
  const peCost = defAbility.peCost || 0;
  const psCost = defAbility.customResourceCost || 0;
  const hpCost = defAbility.hpCost || 0;

  const hasPe = defender.pe >= peCost;
  const hasPs = !psCost || (defender.uniqueResource && defender.uniqueResource.current >= psCost);
  const hasHp = !hpCost || defender.hp > hpCost;

  if (hasPe && hasPs && hasHp) {
    defender.pe -= peCost;
    if (psCost && defender.uniqueResource) {
      defender.uniqueResource.current -= psCost;
    }
    if (hpCost) {
      defender.hp = Math.max(1, defender.hp - hpCost);
    }
    
    if (logEvent) {
      logEvent({
        type: 'buff',
        actor: defender.label || defender.name,
        details: formatAbilityLog(`${defender.label || defender.name} ativou ${defAbility.name} (+${defAbility.value} dados de Defesa/Esquiva)!`, defAbility)
      });
    }
    
    return Number(defAbility.value);
  }
  
  return 0;
}

/** Processa ações legendárias do boss */
function processLegendaryActions(
  creature: CreatureState,
  players: PlayerState[],
): { extraDamage: number; healAmount: number; controlledPlayers: number } {
  let extraDamage = 0;
  let healAmount = 0;
  let controlledPlayers = 0;
  
  const alivePlayers = players.filter(p => p.alive);
  if (alivePlayers.length === 0) return { extraDamage, healAmount, controlledPlayers };
  
  const actionsToUse = Math.min(creature.legendaryActionsPerTurn, creature.legendaryActions.length);
  
  for (let i = 0; i < actionsToUse; i++) {
    const action = creature.legendaryActions[i % creature.legendaryActions.length];
    const damageMult = action.damageMult ?? 1.0;
    const baseDmg = rollDamageFormula(creature.damageFormula);
    
    switch (action.simEffect) {
      case 'damage': {
        // Dano a um alvo aleatório
        const dmg = Math.round(baseDmg * damageMult);
        const target = alivePlayers[Math.floor(Math.random() * alivePlayers.length)];
        target.hp -= dmg;
        extraDamage += dmg;
        if (target.hp <= 0) {
          target.alive = false;
          target.hp = 0;
        }
        break;
      }
      case 'heal': {
        const heal = Math.round(creature.maxHp * 0.1);
        creature.hp = Math.min(creature.maxHp, creature.hp + heal);
        healAmount += heal;
        break;
      }
      case 'control': {
        // Controle: um jogador aleatório perde sua próxima ação (simulado como skip)
        controlledPlayers++;
        break;
      }
      case 'debuff': {
        // Debuff: reduz pool de todos os jogadores vivos por 1 turno (simulado como -2 pool)
        for (const p of alivePlayers) {
          p.attackPool = Math.max(1, p.attackPool - 1);
        }
        break;
      }
    }
  }
  return { extraDamage, healAmount, controlledPlayers };
}

/** Simula um combate completo. Retorna resultado. */
export function simulateCombat(config: SimulationConfig): CombatResult {
  const terrain = config.terrain || 'default';

  const players = (config.realPlayers && config.realPlayers.length > 0)
    ? config.realPlayers.map((p, idx) => {
        const state = createPlayerStateFromReal(p, idx);
        const zone = config.playerZones?.[p.id] ?? config.playerZones?.[state.label];
        if (zone) state.zone = zone;
        return state;
      })
    : Array.from(
        { length: config.playerCount },
        (_, idx) => {
          const state = createPlayerState(config.playerSequence, idx);
          if (config.playerZones && config.playerZones[state.label]) {
            state.zone = config.playerZones[state.label];
          }
          return state;
        },
      );
  
  const startingPe = players.map(p => p.pe);
  const creatures = (config.creatures && config.creatures.length > 0)
    ? config.creatures.map((c) => createCreatureState(
        c,
        c.notes?.toLowerCase().includes('caminho') ? c.notes.split(':')[1]?.trim().split(',')[0]?.split('(')[0]?.trim() : null,
        config.encounterType ?? (c.threatLevel === 'Crítica' ? 'chefe' : c.threatLevel === 'Alta' ? 'elite' : 'soldado')
      ))
    : [createCreatureState(config.creature, config.creaturePathway, config.encounterType)];

  const checkBossPhaseTransition = (c: CreatureState) => {
    if (c.phaseThresholds && c.phaseThresholds.length > 0) {
      for (const pt of c.phaseThresholds) {
        if (c.currentPhase < pt.nextPhase && c.hp <= c.maxHp * pt.hpPercent) {
          c.currentPhase = pt.nextPhase;
          c.combatModifiers.bonusAttackDice += 5; // Fica enfurecido
          c.combatModifiers.bonusAbsorption += 2;
          
          logEvent({
            type: 'narrative',
            actor: c.name,
            details: `🔥 FASE ${c.currentPhase}: ${c.name} revelou sua Forma Mítica Incompleta! Todos testam Sanidade agora!`,
            isCritical: true
          });

          // Ataque em área (2d10) de transformação em todos os jogadores vivos
          for (const p of players) {
            if (p.alive) {
              const transDmg = rollDamageFormula('2d10');
              p.hp = Math.max(0, p.hp - transDmg);
              logEvent({
                type: 'attack',
                actor: c.name,
                target: p.label,
                value: transDmg,
                details: `O choque da transformação mítica de ${c.name} causou ${transDmg} de dano em ${p.label}!`
              });
              if (p.hp <= 0 && p.agonyTurns === 0) {
                p.alive = false;
                p.deathCause = 'DANO_BRUTO';
              }
            }
          }
        }
      }
    }
  };

  const checkCreatureDeath = (c: CreatureState): boolean => {
    if (c.hp > 0) {
      checkBossPhaseTransition(c);
    }
    if (c.hp <= 0) {
      if (hasTrait(c.traits, CT.PREMONICAO_LETAL) && !c.combatModifiers.masterPremonitionUsed) {
        c.combatModifiers.masterPremonitionUsed = true;
        c.hp = Math.max(1, Math.round(c.maxHp * 0.15));
        logEvent({ type: 'narrative', actor: c.name, details: `Premonição Letal: ${c.name} previu sua própria morte e se reposicionou!`, isCritical: true });
        return false;
      }
      
      if (hasTrait(c.traits, CT.LIQUEFACAO_ABISSAL) && c.sequence <= 2 && c.pe >= 5) {
        c.pe -= 5;
        c.hp = 10;
        logEvent({ type: 'heal', actor: c.name, value: 10, details: `${c.name} ativou Liquefação Abissal! Desfez-se em sangue e se reagrupou com 10 PV.`, isCritical: true });
        return false;
      }
      
      if (hasTrait(c.traits, CT.SEMENTE_MALICIA) && c.sequence <= 2 && !c.resurrected) {
        const targetable = players.filter(p => p.alive);
        if (targetable.length > 0) {
          const victim = targetable[Math.floor(Math.random() * targetable.length)];
          c.hp = Math.round(c.maxHp * 0.20);
          c.resurrected = true;
          victim.hp = 0;
          victim.alive = false;
          logEvent({ type: 'death', actor: c.name, target: victim.label, details: `Semente da Malícia: ${c.name} ressuscitou na mente de ${victim.label}, matando-o instantaneamente!`, isCritical: true });
          return false;
        }
      }
      
      c.alive = false;
      c.hp = 0;
      logEvent({ type: 'death', actor: c.name, details: `${c.name} foi derrotado!` });
      return true;
    }
    return false;
  };

  for (const c of creatures) {
    if (hasTrait(c.traits, CT.AURA_DANO_DEGENERACAO)) {
      if (c.sequence === 9) {
        c.combatModifiers.bonusAttackDice += 1;
      } else if (c.sequence === 8) {
        c.combatModifiers.extraAttackChance += 0.2;
      } else if (c.sequence === 7) {
        c.combatModifiers.bonusDamageFlat += 2;
      } else if (c.sequence === 6) {
        c.combatModifiers.bonusAbsorption += 3;
        c.combatModifiers.bonusDamageFlat += 3;
      } else if (c.sequence === 5) {
        c.combatModifiers.bonusAttackDice += 2;
        c.combatModifiers.bonusDamageFlat += 4;
      } else if (c.sequence === 4) {
        c.combatModifiers.bonusAbsorption += 4;
        c.combatModifiers.bonusDamageFlat += 5;
      } else if (c.sequence === 3) {
        c.combatModifiers.bonusAttackDice += 3;
        c.combatModifiers.bonusDamageFlat += 6;
      } else if (c.sequence === 2) {
        c.combatModifiers.bonusAbsorption += 5;
        c.combatModifiers.bonusDamageFlat += 8;
      }
    }
  }
  
  let turn = 0;
  let totalPlayerDamage = 0;
  let totalCreatureDamage = 0;
  let playerAttacks = 0;
  let playerHits = 0;
  let playerRawDamage = 0;
  let creatureAttacks = 0;
  let creatureHits = 0;
  let creatureRawDamage = 0;
  const MAX_TURNS = 30; // Safety cap
  const combatLog: CombatEvent[] = [];
  let activeAuras: { origin: string; type: 'buff_allies' | 'debuff_enemies' | 'terrain_change'; effectId: string; duration: number; value?: number }[] = [];

  // String adapter for resolveAttackDetailed which expects (msg: string) => void
  const logString = (msg: string) => combatLog.push({ turn, actor: '', target: '', type: 'narrative', value: 0, details: msg });

  const logEvent = (overrides: {
    type: CombatEvent['type'];
    actor?: string;
    target?: string;
    value?: number;
    details: string;
    isCritical?: boolean;
  }) => {
    combatLog.push({
      turn,
      actor: overrides.actor || '',
      target: overrides.target || '',
      type: overrides.type,
      value: overrides.value ?? 0,
      details: overrides.details,
      isCritical: overrides.isCritical ?? false,
    });
  };

  logEvent({ type: 'narrative', details: `--- Início do Combate: ${creatures.map(c => c.name).join(' + ')} vs ${players.map(p => p.label).join(', ')} ---` });
  logEvent({ type: 'environment', details: `Ambiente: Terreno ${terrain === 'default' ? 'PADRÃO' : terrain.toUpperCase()}${config.hasLairActions ? ' (Ações de Covil Ativas)' : ''}` });

  const bus = new InterceptorBus();
  for (const c of creatures) {
    for (const i of c.interceptors) {
      const config = { ...i };
      const originalHandler = config.handler;
      config.handler = (ctx: any, log: any) => {
        if (ctx.defenderName === c.name) {
          const isReaction = config.description?.toLowerCase().includes('reação') || config.description?.toLowerCase().includes('reacao');
          if (isReaction && !c.hasReactionAvailable) {
            return;
          }
          if (isReaction) {
            c.hasReactionAvailable = false;
          }
        }
        (originalHandler as any)(ctx, log, c);
      };
      bus.register(config);
    }
  }
  for (const p of players) {
    for (const ab of p.abilities) {
      if (ab.type === 'interceptor' && ab.interceptorConfig) {
        const config = { ...ab.interceptorConfig };
        const originalHandler = config.handler;
        config.handler = (ctx: any, log: any) => {
          if (ctx.defenderName === p.label) {
            const isReaction = ab.actionType === 'reaction' || config.description?.toLowerCase().includes('reação') || config.description?.toLowerCase().includes('reacao');
            if (isReaction && !p.hasReactionAvailable) {
              return;
            }
            
            const peCost = ab.peCost || 0;
            const psCost = ab.customResourceCost || 0;
            const hasPe = p.pe >= peCost;
            const hasPs = !psCost || (p.uniqueResource && p.uniqueResource.current >= psCost);
            
            if (hasPe && hasPs) {
              if (isReaction) {
                p.hasReactionAvailable = false;
              }
              p.pe -= peCost;
              if (psCost && p.uniqueResource) {
                p.uniqueResource.current -= psCost;
              }
              (originalHandler as any)(ctx, log, p);
            }
          }
        };
        bus.register(config);
      }
    }
  }

  const playerStatsMap: Record<string, { damageDealt: number; healed: number; peSpent: number }> = {};
  for (const p of players) {
    playerStatsMap[p.label] = { damageDealt: 0, healed: 0, peSpent: 0 };
  }
  
  while (creatures.some(c => c.alive) && players.some(p => p.alive) && turn < MAX_TURNS) {
    turn++;
    
    // Reset da economia de reações no início da rodada
    for (const p of players) {
      p.hasReactionAvailable = true;
    }
    for (const c of creatures) {
      c.hasReactionAvailable = true;
    }
    
    const playerOriginalPools = players.map(p => p.attackPool);
    const creatureOriginalPools = creatures.map(c => c.attackPool);
    
    for (const player of players) {
      if (player.alive && player.combatModifiers.healPerTurn > 0) {
        const isArcane = player.pathway.toUpperCase().includes('TOLO') || player.pathway.toUpperCase().includes('VISIONÁRIO') || player.pathway.toUpperCase().includes('PORTA');
        const hasCorruptorEnemy = creatures.some(c => c.alive && hasTrait(c.traits, CT.DISSONANCIA_CURA) && c.sequence <= 3);
        
        if (isArcane && hasCorruptorEnemy) {
          const healDmg = player.combatModifiers.healPerTurn;
          player.hp = Math.max(0, player.hp - healDmg);
          logEvent({ type: 'debuff', actor: player.label, value: healDmg, details: `Linguagem da Corrupção: A cura de ${player.label} foi invertida em ${healDmg} de dano!`, isCritical: true });
          if (player.hp <= 0 && player.agonyTurns === 0) {
            player.alive = false;
            player.deathCause = 'AGONIA';
          }
        } else {
          player.hp = Math.min(player.maxHp, player.hp + player.combatModifiers.healPerTurn);
        }
      }
    }
    
    for (const c of creatures) {
      if (c.alive && hasTrait(c.traits, CT.AURA_DANO_DEGENERACAO) && c.sequence <= 4) {
        const miasmaDmg = rollDamageFormula('1d6');
        logEvent({ type: 'debuff', actor: c.name, value: miasmaDmg, details: `Miasma do Abismo de ${c.name} causa ${miasmaDmg} de dano de Degeneração a todos os Beyonders.` });
        for (const p of players) {
          if (p.alive) {
            p.hp = Math.max(0, p.hp - miasmaDmg);
            if (p.hp <= 0 && p.agonyTurns === 0) {
              p.alive = false;
              p.deathCause = 'VENENO_SANGRAMENTO';
              logEvent({ type: 'death', actor: c.name, target: p.label, value: miasmaDmg, details: `${p.label} sucumbiu ao Miasma do Abismo!` });
            }
          }
        }
      }
    }

    for (const c of creatures) {
      if (c.alive && c.combatModifiers.healPerTurn > 0 && c.decadentTurns === 0) {
        c.hp = Math.min(c.maxHp, c.hp + c.combatModifiers.healPerTurn);
      }
      if (c.decadentTurns > 0) {
        c.decadentTurns--;
      }
      if (c.alive && c.prone) {
        c.prone = false;
      }
    }
    
    for (const player of players) {
      if (!player.alive) continue;
      if (player.hp <= 0) {
        if (player.agonyTurns > 0) {
          player.agonyTurns--;
          logEvent({ type: 'narrative', actor: player.label, details: `${player.label} está em Agonia (${player.agonyTurns} turnos restantes).` });
          if (player.agonyTurns === 0) {
            player.alive = false;
            player.deathCause = player.agonyTrigger || 'AGONIA';
            logEvent({ type: 'death', actor: player.label, details: `${player.label} sucumbiu à Agonia!` });
          }
        } else {
          player.alive = false;
          player.deathCause = player.agonyTrigger || 'AGONIA';
        }
      } else {
        player.agonyTurns = Math.max(2, Math.floor(player.absorptionPool / 2)); 
        player.agonyTrigger = undefined; // Se foi curado, sai do perigo de agonia
      }
    }

    const highSeqBosses = creatures.filter(c => c.alive && c.sequence <= 4);
    if (highSeqBosses.length > 0) {
      for (const player of players) {
        if (player.alive) {
          const resist = rollPool(player.defensePool);
          if (resist < 1) {
            player.corruption++;
            logEvent({ type: 'corruption', actor: highSeqBosses[0].name, target: player.label, value: player.corruption, details: `Forma Mítica: ${player.label} contemplou a forma mítica de ${highSeqBosses[0].name} (1 Corrupção, total: ${player.corruption}/5).` });
            if (player.corruption >= 5) {
              player.alive = false;
              player.hp = 0;
              player.deathCause = 'CORRUPCAO_SANIDADE';
              logEvent({ type: 'death', actor: player.label, details: `${player.label} perdeu o controle mental e enlouqueceu completamente ao contemplar a Forma Mítica!`, isCritical: true });
            }
          }
        }
      }
    }

    if (config.hasLairActions && highSeqBosses.length > 0) {
      const eventId = Math.floor(Math.random() * 3);
      if (eventId === 0) {
        logEvent({ type: 'environment', details: '[Ação de Covil] Desabamento de Rocha!' });
        for (const p of players) {
          if (p.alive) {
            const dmg = rollDamageFormula('1d6');
            p.hp = Math.max(0, p.hp - dmg);
            logEvent({ type: 'attack', actor: 'Covil', target: p.label, value: dmg, details: `${p.label} foi atingido por rochas e sofreu ${dmg} de dano.` });
            if (p.hp <= 0 && p.agonyTurns === 0) {
              p.alive = false;
              p.deathCause = 'DANO_BRUTO';
            }
          }
        }
      } else if (eventId === 1) {
        logEvent({ type: 'environment', details: '[Ação de Covil] Névoa sufocante envolve a área (-2 dados de Defesa por 1 rodada).' });
        for (const p of players) {
          if (p.alive) {
            p.defensePool = Math.max(1, p.defensePool - 2);
          }
        }
      } else {
        logEvent({ type: 'environment', details: '[Ação de Covil] Oscilação da Realidade drena energia espiritual!' });
        const alivePlayers = players.filter(p => p.alive);
        if (alivePlayers.length > 0) {
          const target = alivePlayers[Math.floor(Math.random() * alivePlayers.length)];
          target.pe = Math.max(0, target.pe - 1);
          logEvent({ type: 'debuff', actor: 'Covil', target: target.label, value: 1, details: `${target.label} perdeu 1 PE.` });
        }
      }
    }

    logEvent({ type: 'narrative', details: `Rodada ${turn}` });

    const timeline = [
      ...players.filter(p => p.alive).map(p => ({ type: 'player' as const, ref: p })),
      ...creatures.filter(c => c.alive).map(c => ({ type: 'creature' as const, ref: c }))
    ];

    timeline.sort((a, b) => {
      const seqA = a.ref.sequence;
      const seqB = b.ref.sequence;
      if (seqA !== seqB) return seqA - seqB;
      return (a.type === 'player' ? 0 : 1) - (b.type === 'player' ? 0 : 1);
    });

    for (const actor of timeline) {
      if (!actor.ref.alive) continue;
      if (!creatures.some(c => c.alive) || !players.some(p => p.alive)) break;

      // Reseta os buffs temporários e debuffs acumulados no início do turno do ator
      if (actor.ref.baseCombatModifiers) {
        actor.ref.combatModifiers = { ...actor.ref.baseCombatModifiers };
      }

      if (terrain === 'spirit' && actor.type === 'player') {
        const player = actor.ref as PlayerState;
        if (Math.floor(Math.random() * 10) + 1 === 1) {
          player.corruption++;
          logEvent({ type: 'corruption', actor: 'Mundo Espiritual', target: player.label, value: player.corruption, details: `Mundo Espiritual: A mente de ${player.label} foi invadida por espíritos (1 Corrupção, total: ${player.corruption}/5).` });
          if (player.corruption >= 5) {
            player.alive = false;
            player.hp = 0;
            player.deathCause = 'CORRUPCAO_SANIDADE';
            logEvent({ type: 'death', actor: player.label, details: `${player.label} enlouqueceu no Mundo Espiritual!`, isCritical: true });
            continue;
          }
        }
      }

      if (actor.type === 'player') {
        const player = actor.ref as PlayerState;
        const actionTokens = { principal: 1, bonus: 1, free: 99 };

        if (player.conditions.bleeding > 0) {
          player.hp = Math.max(0, player.hp - player.conditions.bleeding);
          logEvent({ type: 'debuff', actor: player.label, value: player.conditions.bleeding, details: `${player.label} sofreu ${player.conditions.bleeding} de sangramento.` });
          if (player.hp <= 0) {
            if (!player.agonyTrigger) player.agonyTrigger = 'VENENO_SANGRAMENTO';
            if (player.agonyTurns === 0) {
              player.alive = false;
              player.deathCause = 'VENENO_SANGRAMENTO';
              logEvent({ type: 'death', actor: player.label, details: `${player.label} sucumbiu ao sangramento!` });
              continue;
            }
          }
        }

        if (player.conditions.poisoned > 0) {
          player.hp = Math.max(0, player.hp - player.conditions.poisoned);
          logEvent({ type: 'debuff', actor: player.label, value: player.conditions.poisoned, details: `${player.label} sofreu ${player.conditions.poisoned} de dano de veneno.` });
          if (player.hp <= 0) {
            if (!player.agonyTrigger) player.agonyTrigger = 'VENENO_SANGRAMENTO';
            if (player.agonyTurns === 0) {
              player.alive = false;
              player.deathCause = 'VENENO_SANGRAMENTO';
              logEvent({ type: 'death', actor: player.label, details: `${player.label} sucumbiu ao veneno!` });
              continue;
            }
          }
        }

        if (player.hp <= 0) {
          logEvent({ type: 'narrative', actor: player.label, details: `${player.label} está incapacitado em Agonia e não pode realizar ações nesta rodada.` });
          continue;
        }

        if (player.conditions.stunned || player.conditions.pacified) {
          logEvent({ type: 'debuff', actor: player.label, details: `${player.label} está impedido de agir (${player.conditions.stunned ? 'Atordoado' : 'Pacificado'}) e perdeu o turno!` });
          player.conditions.stunned = false;
          player.conditions.pacified = false;
          continue;
        }

        const checkCost = (ab: any) => {
          const actType = ab.actionType || 'bonus';
          const tokenAvailable = actType === 'principal' 
            ? actionTokens.principal > 0 
            : (actType === 'bonus' ? actionTokens.bonus > 0 : true);
          const peOk = player.pe >= ab.peCost;
          const psOk = ab.customResourceCost 
            ? (player.uniqueResource && player.uniqueResource.current >= ab.customResourceCost) 
            : true;
          const hpOk = ab.hpCost 
            ? (player.hp > ab.hpCost) 
            : true;
          return tokenAvailable && peOk && psOk && hpOk;
        };

        const consumeCost = (ab: any) => {
          player.pe -= ab.peCost;
          const actType = ab.actionType || 'bonus';
          if (actType === 'principal') actionTokens.principal--;
          else if (actType === 'bonus') actionTokens.bonus--;
          
          if (ab.customResourceCost && player.uniqueResource) {
            player.uniqueResource.current -= ab.customResourceCost;
          }
          if (ab.hpCost) {
            player.hp -= ab.hpCost;
            logEvent({
              type: 'debuff',
              actor: player.label,
              value: ab.hpCost,
              details: `${player.label} sacrificou ${ab.hpCost} PV para ativar ${ab.name}.`
            });
          }
          const tracker = playerStatsMap[player.label];
          if (tracker) {
            tracker.peSpent += ab.peCost;
          }
          if (ab.auraConfig) {
            activeAuras.push({
              origin: player.label,
              type: ab.auraConfig.type,
              effectId: ab.auraConfig.id,
              duration: ab.auraConfig.duration,
              value: ab.auraConfig.value
            });
            logEvent({
              type: 'environment',
              actor: player.label,
              details: ab.auraConfig.description || `Aura de ${ab.name} ativa! (Duração: ${ab.auraConfig.duration} rodadas).`
            });
          }
        };
        
        // --- TOMADA DE DECISÃO DA IA DE ACORDO COM O PAPEL (ROLE) ---
        
        // 1. Ações de Limpeza de DoTs e Curas de Emergência (Prioritárias para SUPPORT)
        if (player.role === 'SUPPORT') {
          // A. Cleanse DoTs (Purgar veneno/sangramento de aliados)
          const dotAlly = players.find(p => p.alive && (p.conditions.poisoned > 3 || p.conditions.bleeding > 3));
          if (dotAlly) {
            const cleanseAbility = player.abilities.find(ab => ab.type === 'status_effect' && (ab.value === 'cleanse' || ab.name.toLowerCase().includes('cura') || ab.name.toLowerCase().includes('purifica')));
            if (cleanseAbility && checkCost(cleanseAbility)) {
              consumeCost(cleanseAbility);
              dotAlly.conditions.poisoned = 0;
              dotAlly.conditions.bleeding = 0;
              logEvent({
                type: 'heal',
                actor: player.label,
                target: dotAlly.label,
                details: `${player.label} usou ${cleanseAbility.name} para purificar todas as condições de ${dotAlly.label}!`
              });
            } else {
              if (player.pe >= 2 && actionTokens.bonus > 0) {
                player.pe -= 2;
                actionTokens.bonus--;
                dotAlly.conditions.poisoned = 0;
                dotAlly.conditions.bleeding = 0;
                logEvent({
                  type: 'heal',
                  actor: player.label,
                  target: dotAlly.label,
                  details: `${player.label} usou uma infusão purificadora em ${dotAlly.label}, removendo condições de dano contínuo!`
                });
              }
            }
          }

          // B. Cura de Emergência / Suporte
          const criticalAlly = players.find(p => p.alive && p.hp < p.maxHp * 0.3) || players.find(p => p.alive && p.hp < p.maxHp * 0.7);
          if (criticalAlly && player.pe > 0) {
            const healAbility = player.abilities.find(ab => ab.type === 'heal');
            if (healAbility && checkCost(healAbility)) {
              consumeCost(healAbility);
              let healVal = typeof healAbility.value === 'string' ? rollDamageFormula(healAbility.value) : Number(healAbility.value);
              
              const hasDissonanceWhisper = creatures.some(c => c.alive && hasTrait(c.traits, CT.DISSONANCIA_CURA));
              const hasStagnantDeath = creatures.some(c => c.alive && hasTrait(c.traits, CT.MORTE_ESTAGNANTE));
              
              if (hasDissonanceWhisper && Math.random() < 0.50) {
                criticalAlly.hp = Math.max(0, criticalAlly.hp - healVal);
                logEvent({ type: 'debuff', actor: player.label, target: criticalAlly.label, value: healVal, details: `Sussurro da Dissonância: A cura de ${player.label} em ${criticalAlly.label} causou curto-circuito e resultou em ${healVal} de dano!`, isCritical: true });
                if (criticalAlly.hp <= 0 && criticalAlly.agonyTurns === 0) {
                  criticalAlly.alive = false;
                  criticalAlly.deathCause = 'AGONIA';
                }
              } else {
                if (hasStagnantDeath) {
                  healVal = Math.floor(healVal / 2);
                  logEvent({ type: 'debuff', actor: player.label, value: healVal, details: `Miasma da Morte Estagnante reduziu a cura de ${player.label} pela metade.` });
                }
                criticalAlly.hp = Math.min(criticalAlly.maxHp, criticalAlly.hp + healVal);
                logEvent({
                  type: 'heal',
                  actor: player.label,
                  target: criticalAlly.label,
                  value: healVal,
                  details: `${player.label} curou ${criticalAlly.label} em ${healVal} PV.`
                });
                const tracker = playerStatsMap[player.label];
                if (tracker) tracker.healed += healVal;
              }
            }
          }
        } else {
          // Autocura comum para DPS/TANK/CONTROLLER
          if (player.hp < player.maxHp * 0.6 && player.pe > 0) {
            const healAbility = player.abilities.find(ab => ab.type === 'heal');
            if (healAbility && checkCost(healAbility)) {
              consumeCost(healAbility);
              let healVal = typeof healAbility.value === 'string' ? rollDamageFormula(healAbility.value) : Number(healAbility.value);
              
              const hasDissonanceWhisper = creatures.some(c => c.alive && hasTrait(c.traits, CT.DISSONANCIA_CURA));
              const hasStagnantDeath = creatures.some(c => c.alive && hasTrait(c.traits, CT.MORTE_ESTAGNANTE));
              
              if (hasDissonanceWhisper && Math.random() < 0.50) {
                player.hp = Math.max(0, player.hp - healVal);
                logEvent({ type: 'debuff', actor: player.label, value: healVal, details: `Sussurro da Dissonância: A cura própria de ${player.label} sofreu curto-circuito e causou ${healVal} de dano!`, isCritical: true });
                if (player.hp <= 0 && player.agonyTurns === 0) {
                  player.alive = false;
                  player.deathCause = 'AGONIA';
                }
              } else {
                if (hasStagnantDeath) {
                  healVal = Math.floor(healVal / 2);
                  logEvent({ type: 'debuff', actor: player.label, value: healVal, details: `Miasma da Morte Estagnante reduziu a cura de ${player.label} pela metade.` });
                }
                player.hp = Math.min(player.maxHp, player.hp + healVal);
                const tracker = playerStatsMap[player.label];
                if (tracker) tracker.healed += healVal;
              }
            }
          }
        }

        // 2. Ações Específicas de TANK
        if (player.role === 'TANK' && player.pe > 0 && actionTokens.bonus > 0) {
          const defAbility = player.abilities.find(ab => ab.type === 'buff_def');
          if (defAbility && checkCost(defAbility)) {
            consumeCost(defAbility);
            player.combatModifiers.bonusDefenseDice += Number(defAbility.value);
            logEvent({
              type: 'buff',
              actor: player.label,
              details: `${player.label} (TANK) ativou postura defensiva ${defAbility.name} (+${defAbility.value} dados de Defesa)!`
            });
          }
        }

        // 3. Ações Específicas de CONTROLLER (genérico via aiConditions)
        if (player.role === 'CONTROLLER' && player.pe > 0) {
          const aliveCreatures = creatures.filter(c => c.alive);
          const targetCreature = aliveCreatures[0];
          
          // Ordenar habilidades por prioridade de IA (maior primeiro)
          const sortedAbilities = [...player.abilities].sort((a, b) =>
            ((b as any).aiConditions?.priority || 10) - ((a as any).aiConditions?.priority || 10)
          );
          
          for (const ab of sortedAbilities) {
            const cond = (ab as any).aiConditions;
            if (!cond || !checkCost(ab)) continue;
            
            const trigger = cond.trigger || 'always';
            const isFirstTurn = turn === 1;
            const hasDotAlly = players.some(p => p.alive && (p.conditions.poisoned > 3 || p.conditions.bleeding > 3));
            
            if (
              trigger === 'always' ||
              (trigger === 'start_combat' && isFirstTurn) ||
              (trigger === 'ally_hurt' && players.some(p => p.alive && p.hp < p.maxHp * 0.5)) ||
              (trigger === 'ally_debuffed' && hasDotAlly)
            ) {
              consumeCost(ab);
              
              if (ab.type === 'summon' && player.minions.filter(m => m.hp > 0).length === 0) {
                const isIllusion = ab.value === 'illusion';
                const minionName = isIllusion ? 'Clone Ilusório' : 'Criatura Invocada';
                player.minions.push({
                  name: `${minionName} de ${player.label}`,
                  hp: isIllusion ? 1 : 15,
                  maxHp: isIllusion ? 1 : 15,
                  attackPool: 6,
                  damageFormula: '1d8',
                  duration: 3,
                  isIllusion
                });
                logEvent({ type: 'buff', actor: player.label, details: `${player.label} invocou ${minionName} via ${ab.name}!` });
              } else if (ab.type === 'status_effect' && targetCreature) {
                const statusVal = String(ab.value).toLowerCase();
                if (statusVal === 'blinded') targetCreature.conditions.blinded = true;
                else if (statusVal === 'pacified') targetCreature.conditions.pacified = true;
                logEvent({ type: 'debuff', actor: player.label, target: targetCreature.name, details: `${player.label} (CONTROLLER) aplicou [${ab.value}] com ${ab.name}!` });
              } else if (ab.type === 'debuff_atk' && targetCreature) {
                targetCreature.combatModifiers.bonusAttackDice -= Number(ab.value);
                logEvent({ type: 'debuff', actor: player.label, target: targetCreature.name, details: `${player.label} debufou ataque de ${targetCreature.name} com ${ab.name}!` });
              }
              break; // Executa apenas a ação mais prioritária no turno
            }
          }
        }

        // 4. Ações Específicas de DPS (genérico via aiConditions)
        if (player.role === 'DPS' && player.pe > 0) {
          const sortedAbilities = [...player.abilities]
            .filter(ab => checkCost(ab) && (ab.type === 'buff_atk' || ab.type === 'armor_pen'))
            .sort((a, b) => (((b as any).aiConditions?.priority || 10) - ((a as any).aiConditions?.priority || 10)));
          
          const atkAbility = sortedAbilities[0];
          if (atkAbility) {
            consumeCost(atkAbility);
            if (atkAbility.type === 'buff_atk') {
              player.combatModifiers.bonusAttackDice += Number(atkAbility.value);
              logEvent({ type: 'buff', actor: player.label, details: `${player.label} (DPS) ativou ${atkAbility.name} (+${atkAbility.value} dados)!` });
            }
          }
        }

        if (!player.alive) continue;

        let numAttacks = 0;
        if (actionTokens.principal > 0) {
          numAttacks = 1;
          if (player.combatModifiers.extraAttackChance > 0 && Math.random() < player.combatModifiers.extraAttackChance) {
            numAttacks++;
          }
          if (player.pe > 0) {
            const extraAtkAbility = player.abilities.find(ab => ab.type === 'extra_attack');
            if (extraAtkAbility && checkCost(extraAtkAbility)) {
              consumeCost(extraAtkAbility);
              numAttacks++;
            }
          }
          if (player.sequence <= 5 && numAttacks < 2) numAttacks = 2; 
          
          actionTokens.principal--; // Consome a ação principal
        }
        
        let movedThisTurn = false;

        for (let a = 0; a < numAttacks; a++) {
          const aliveCreatures = creatures.filter(c => c.alive);
          if (aliveCreatures.length === 0) break;
          
          const targetCreature = aliveCreatures.reduce((lowest, current) => current.hp < lowest.hp ? current : lowest, aliveCreatures[0]);
          
          const isPlayerMelee = player.zone === 'melee';
          if (isPlayerMelee && targetCreature.zone !== 'melee') {
            if (!movedThisTurn) {
              player.zone = targetCreature.zone;
              movedThisTurn = true;
              logEvent({ type: 'move', actor: player.label, target: targetCreature.name, details: `${player.label} se moveu para a zona ${targetCreature.zone.toUpperCase()} para alcançar ${targetCreature.name}.` });
              if (terrain === 'water') {
                logEvent({ type: 'narrative', actor: player.label, details: `A água retardou o movimento de ${player.label} (ação inteira consumida).` });
                break; 
              }
            }
            continue; 
          }

          playerAttacks++;
          
          let armorPen = player.combatModifiers.armorPenetration;
          let bonusAtk = player.combatModifiers.bonusAttackDice;
          let bonusDmg = player.combatModifiers.bonusDamageFlat;

          if (player.conditions.blinded) {
            bonusAtk -= 5;
            logEvent({ type: 'debuff', actor: player.label, details: `${player.label} está Cego e ataca com penalidade severa (-5 dados)!` });
          }

          if (terrain === 'water' && isPlayerMelee) {
            bonusAtk -= 1;
          }
          if (terrain === 'closed' && isPlayerMelee) {
            bonusAtk += 1;
            bonusDmg += 1;
          }
          if (terrain === 'spirit' && player.zone !== 'melee') {
            bonusAtk += 1;
          }
          if (terrain === 'darkness') {
            const pUpper = player.pathway.toUpperCase();
            const isDarkPathway = pUpper.includes('MORTE') || pUpper.includes('DEMONIA') || pUpper.includes('ABISMO') || pUpper.includes('ERRO');
            if (isDarkPathway) {
              bonusAtk += 2;
            } else {
              bonusAtk -= 2;
            }
          }

          if (player.zone !== 'melee') {
            const hasCreatureMeleeLock = creatures.some(c => c.alive && c.zone === player.zone);
            if (hasCreatureMeleeLock) {
              bonusAtk -= 2;
              logEvent({ type: 'debuff', actor: player.label, value: -2, details: `${player.label} está pressionado corpo a corpo (-2 dados de ataque).` });
            }
          }

          if (player.pe > 0) {
            // 1. Buff de Ataque
            const atkAbility = player.abilities.find(ab => ab.type === 'buff_atk');
            if (atkAbility && checkCost(atkAbility)) {
              consumeCost(atkAbility);
              bonusAtk += Number(atkAbility.value);
              logEvent({ type: 'buff', actor: player.label, details: formatAbilityLog(`${player.label} ativou ${atkAbility.name} (+${atkAbility.value} dados de ataque)!`, atkAbility) });
            }
            
            // 2. Dano Extra
            const dmgAbility = player.abilities.find(ab => ab.type === 'dmg');
            if (dmgAbility && checkCost(dmgAbility)) {
              consumeCost(dmgAbility);
              const extraDmgVal = typeof dmgAbility.value === 'string' ? rollDamageFormula(dmgAbility.value) : Number(dmgAbility.value);
              bonusDmg += extraDmgVal;
              logEvent({ type: 'buff', actor: player.label, details: formatAbilityLog(`${player.label} ativou ${dmgAbility.name} (+${extraDmgVal} de dano)!`, dmgAbility) });
            }

            // 3. Penetração de Armadura
            const armorPenAbility = player.abilities.find(ab => ab.type === 'armor_pen');
            if (armorPenAbility && checkCost(armorPenAbility)) {
              consumeCost(armorPenAbility);
              armorPen = Number(armorPenAbility.value);
              if ((armorPenAbility as any).extraDamage) {
                const extraVal = rollDamageFormula((armorPenAbility as any).extraDamage);
                bonusDmg += extraVal;
              }
              logEvent({ type: 'buff', actor: player.label, details: formatAbilityLog(`${player.label} ativou Penetração de Armadura (${armorPenAbility.name})!`, armorPenAbility) });
            }

            // 4. Debuff de Defesa (reduz defesa da criatura)
            const debuffDefAbility = player.abilities.find(ab => ab.type === 'debuff_def');
            if (debuffDefAbility && checkCost(debuffDefAbility)) {
              consumeCost(debuffDefAbility);
              targetCreature.combatModifiers.bonusDefenseDice -= Number(debuffDefAbility.value);
              logEvent({ type: 'debuff', actor: player.label, target: targetCreature.name, details: formatAbilityLog(`${player.label} usou ${debuffDefAbility.name} e reduziu a defesa de ${targetCreature.name}!`, debuffDefAbility) });
            }

            // 5. Debuff de Ataque (reduz ataque da criatura)
            const debuffAtkAbility = player.abilities.find(ab => ab.type === 'debuff_atk');
            if (debuffAtkAbility && checkCost(debuffAtkAbility)) {
              consumeCost(debuffAtkAbility);
              targetCreature.combatModifiers.bonusAttackDice -= Number(debuffAtkAbility.value);
              logEvent({ type: 'debuff', actor: player.label, target: targetCreature.name, details: formatAbilityLog(`${player.label} usou ${debuffAtkAbility.name} e reduziu o ataque de ${targetCreature.name}!`, debuffAtkAbility) });
            }

            // 6. Efeitos de Status (como Caído/Prone, Furtivo, Exilado, Cego, Pacificado)
            const statusAbility = player.abilities.find(ab => ab.type === 'status_effect');
            if (statusAbility && checkCost(statusAbility)) {
              consumeCost(statusAbility);
              const statusVal = String(statusAbility.value).toLowerCase();
              if (statusVal === 'prone' || statusVal.includes('caído')) {
                targetCreature.prone = true;
              } else if (statusVal === 'stealth') {
                player.conditions.stealth = true;
              } else if (statusVal === 'exiled') {
                player.conditions.exiled = true;
              } else if (statusVal === 'blinded') {
                targetCreature.conditions.blinded = true;
              } else if (statusVal === 'pacified') {
                targetCreature.conditions.pacified = true;
              }
              logEvent({ type: 'debuff', actor: player.label, target: targetCreature.name, details: formatAbilityLog(`${player.label} usou ${statusAbility.name} aplicando status [${statusAbility.value}]!`, statusAbility) });
            }

            // 7. Invocações (Minions/Pets/Ilusões)
            const summonAbility = player.abilities.find(ab => ab.type === 'summon');
            if (summonAbility && checkCost(summonAbility)) {
              consumeCost(summonAbility);
              const isIllusion = summonAbility.value === 'illusion';
              const name = isIllusion ? 'Clone Ilusório' : 'Criatura Invocada';
              player.minions.push({
                name: `${name} de ${player.label}`,
                hp: isIllusion ? 1 : 15,
                maxHp: isIllusion ? 1 : 15,
                attackPool: 6,
                damageFormula: '1d8',
                duration: 3,
                isIllusion
              });
              logEvent({
                type: 'buff',
                actor: player.label,
                details: formatAbilityLog(`${player.label} invocou um ${name} para o combate!`, summonAbility)
              });
            }
          }
          
          let isTwilightVerdict = false;
          let isArmorPiercing = false;
          let isLocalEarthquake = false;
          
          if (player.fi >= 3 && player.sequence <= 7) { 
            player.fi -= 3;
            isTwilightVerdict = true;
          } else if (player.fi >= 2 && player.sequence <= 8) { 
            player.fi -= 2;
            isArmorPiercing = true;
            armorPen = 99; 
          } else if (player.fi >= 1 && player.sequence <= 9) { 
            player.fi -= 1;
            isLocalEarthquake = true;
          }
          
          if (targetCreature.prone) {
            bonusAtk += 2;
          }
          
          let effectiveAtkPool = player.attackPool + Math.floor(bonusAtk);
          if (bonusAtk % 1 > 0 && Math.random() < (bonusAtk % 1)) {
            effectiveAtkPool++;
          }
          
          if (targetCreature.alive && targetCreature.combatModifiers.falseDesireReign) {
            effectiveAtkPool = Math.max(1, effectiveAtkPool - 2);
          }
          effectiveAtkPool = Math.max(1, effectiveAtkPool);
          
          let bonusDef = targetCreature.combatModifiers.bonusDefenseDice + applyDefenseAbility(targetCreature, logEvent);
          let effectiveDefPool = targetCreature.defensePool + Math.floor(bonusDef);
          if (bonusDef % 1 > 0 && Math.random() < (bonusDef % 1)) {
            effectiveDefPool++;
          }
          
          let effectiveAbsPool = targetCreature.absorptionPool + Math.floor(targetCreature.combatModifiers.bonusAbsorption);
          if (targetCreature.combatModifiers.bonusAbsorption % 1 > 0 && Math.random() < (targetCreature.combatModifiers.bonusAbsorption % 1)) {
            effectiveAbsPool++;
          }
          
          if (targetCreature.decadentTurns > 0) {
            effectiveAbsPool = Math.max(0, effectiveAbsPool - 2);
          }
          
          const isArcano = player.pathway.toUpperCase().includes('VISIONÁRIO') || player.pathway.toUpperCase().includes('ARCANO');

          const result = resolveAttackDetailed(
            effectiveAtkPool,
            effectiveDefPool,
            effectiveAbsPool,
            player.damageFormula,
            bonusDmg,
            armorPen,
            isArcano,
            player,
            undefined,
            bus,
            player.label,
            targetCreature.name,
            targetCreature.traits,
            false,
            logString
          );

          if (result.hit) {
            playerHits++;
            playerRawDamage += result.rawDamage;
            
            let finalDmg = result.finalDamage;
            if (terrain === 'closed') {
              finalDmg += 1;
            }
            
            // Sistema de Tags: aplica multiplicadores de vulnerabilidade/resistência
            const attackTags: string[] = [];
            for (const ab of player.abilities) {
              if (ab.tags && ab.tags.length > 0) {
                attackTags.push(...ab.tags);
              }
            }
            if (attackTags.length > 0) {
              const vulns: string[] = (targetCreature as any).vulnerabilities || [];
              const resists: string[] = (targetCreature as any).resistances || [];
              if (attackTags.some(t => vulns.includes(t))) {
                finalDmg = Math.floor(finalDmg * 1.5);
                logEvent({ type: 'attack', actor: player.label, target: targetCreature.name, details: `💥 Dano super efetivo! Fraqueza elemental explorada (x1.5).` });
              } else if (attackTags.some(t => resists.includes(t))) {
                finalDmg = Math.floor(finalDmg * 0.5);
                logEvent({ type: 'narrative', actor: targetCreature.name, details: `🛡️ ${targetCreature.name} resistiu ao elemento do ataque (x0.5).` });
              }
            }
            
            targetCreature.hp -= finalDmg;
            totalPlayerDamage += finalDmg;

            const tracker = playerStatsMap[player.label];
            if (tracker) tracker.damageDealt += finalDmg;
            
            player.fi = Math.min(5, player.fi + 1);
            
            if (result.reflectedDamage && result.reflectedDamage > 0) {
              player.hp = Math.max(0, player.hp - result.reflectedDamage);
              if (player.hp <= 0 && player.agonyTurns === 0) {
                player.alive = false;
                player.deathCause = 'DANO_BRUTO';
              }
            }
            
            if (player.alive && result.acidDamage && result.acidDamage > 0) {
              player.hp = Math.max(0, player.hp - result.acidDamage);
              if (player.hp <= 0 && player.agonyTurns === 0) {
                player.alive = false;
                player.deathCause = 'DANO_BRUTO';
              }
            }
            
            if (player.alive) {
              if (isTwilightVerdict) {
                targetCreature.decadentTurns = 3;
                logEvent({ type: 'buff', actor: player.label, target: targetCreature.name, details: `${player.label} usou Veredito do Crepúsculo!`, isCritical: true });
              }
              if (isLocalEarthquake) {
                if (targetCreature.combatModifiers.basaltCarapace) {
                  logEvent({ type: 'narrative', actor: targetCreature.name, details: `${targetCreature.name} anulou a queda com sua Carapaça de Basalto.` });
                } else {
                  const vigorResist = rollPool(targetCreature.combatModifiers.bonusDefenseDice || targetCreature.defensePool);
                  if (vigorResist < 2) {
                    targetCreature.prone = true;
                    logEvent({ type: 'debuff', actor: player.label, target: targetCreature.name, details: `${player.label} derrubou o alvo com Terremoto Local!` });
                  }
                }
              }
              logEvent({ type: 'attack', actor: player.label, target: targetCreature.name, value: finalDmg, details: `${player.label} acertou ${targetCreature.name}: ${finalDmg} de dano! (${result.atkSuccesses} sucessos)` });
            }
            
            if (!targetCreature.legendaryActionsPerTurn && !targetCreature.combatModifiers.hasMasterPremonition && targetCreature.hp > 0 && targetCreature.hp <= targetCreature.maxHp * 0.3) {
              if (!targetCreature.checkedMoral) {
                targetCreature.checkedMoral = true;
                const moralRoll = rollPool(targetCreature.defensePool);
                if (moralRoll < 2) {
                  targetCreature.alive = false;
                  targetCreature.hp = 0;
                  logEvent({ type: 'morale', actor: targetCreature.name, details: `moral: ${targetCreature.name} falhou no teste de moral (sucessos: ${moralRoll}) e fugiu de pânico!` });
                } else {
                  logEvent({ type: 'morale', actor: targetCreature.name, details: `moral: ${targetCreature.name} resistiu ao pânico e continua lutando.` });
                }
              }
            }

          } else {
            logEvent({ type: 'attack', actor: player.label, target: targetCreature.name, details: `${player.label} errou o ataque contra ${targetCreature.name}.` });
          }
          
          if (checkCreatureDeath(targetCreature)) {
            if (creatures.every(c => !c.alive)) {
              break;
            }
          }
        }

        // Turno dos Minions do Player
        if (player.minions && player.minions.length > 0) {
          for (const minion of player.minions) {
            if (minion.isIllusion) continue; // Ilusões não atacam
            
            const aliveCreatures = creatures.filter(c => c.alive);
            if (aliveCreatures.length === 0) break;
            const targetCreature = aliveCreatures[0];
            
            const minionAtkSuccesses = rollPool(minion.attackPool);
            const creatureDefSuccesses = rollPool(targetCreature.defensePool + Math.floor(targetCreature.combatModifiers.bonusDefenseDice));
            const net = Math.max(0, minionAtkSuccesses - creatureDefSuccesses);
            
            if (net > 0) {
              const baseDmg = rollDamageFormula(minion.damageFormula);
              const abs = Math.max(0, targetCreature.absorptionPool + Math.floor(targetCreature.combatModifiers.bonusAbsorption));
              const finalDmg = Math.max(1, baseDmg + net - abs);
              
              targetCreature.hp -= finalDmg;
              logEvent({
                type: 'attack',
                actor: minion.name,
                target: targetCreature.name,
                value: finalDmg,
                details: `[Invocação] ${minion.name} atacou ${targetCreature.name} causando ${finalDmg} de dano! (${targetCreature.hp}/${targetCreature.maxHp} HP)`
              });
              checkCreatureDeath(targetCreature);
            }
          }
        }

        if (player.conditions.blinded) {
          player.conditions.blinded = false;
        }

      } else {
        const c = actor.ref as CreatureState;

        if (c.conditions.stunned || c.conditions.pacified) {
          logEvent({
            type: 'debuff',
            actor: c.name,
            details: `${c.name} está sob controle (${c.conditions.stunned ? 'Atordoado' : 'Pacificado'}) e perdeu a rodada!`
          });
          c.conditions.stunned = false;
          c.conditions.pacified = false;
          continue;
        }

        let currentAttackType = 'ATAQUE_PADRAO';
        if (hasTrait(c.traits, CT.DETONACAO_PECADO, CT.SEMENTE_DO_DESEJO) && c.sequence <= 5 && c.pe >= 2) {
          currentAttackType = 'PECADO_DESEJO';
        }

        // Análise Passiva do Imperador Negro
        const imperador = players.find(p => p.alive && p.pathway.toUpperCase().includes('IMPERADOR NEGRO'));
        if (imperador && imperador.uniqueResource && imperador.uniqueResource.id === 'PS') {
          if (imperador.combatMemory?.lastCreatureActionId === currentAttackType) {
            imperador.uniqueResource.current = Math.min(imperador.uniqueResource.max, imperador.uniqueResource.current + 1);
            logEvent({
              type: 'buff',
              actor: imperador.label,
              details: `Análise Passiva: ${imperador.label} previu o padrão da criatura (${currentAttackType}) e ganhou 1 Ponto de Subversão! (${imperador.uniqueResource.current}/${imperador.uniqueResource.max})`
            });
          }
          imperador.combatMemory = { lastCreatureActionId: currentAttackType };
        }

        if (hasTrait(c.traits, CT.DETONACAO_PECADO, CT.SEMENTE_DO_DESEJO) && c.sequence <= 5 && c.pe >= 2) {
          const activePlayers = players.filter(p => p.alive);
          if (activePlayers.length > 0) {
            const targetPlayer = activePlayers[Math.floor(Math.random() * activePlayers.length)];
            
            if (c.pe >= 4 && Math.random() < 0.5) {
              c.pe -= 4;
              const psiDmg = rollDamageFormula('3d10');
              targetPlayer.hp = Math.max(0, targetPlayer.hp - psiDmg);
              targetPlayer.attackPool = Math.max(1, targetPlayer.attackPool - 2); 
              logEvent({ type: 'attack', actor: c.name, target: targetPlayer.label, value: psiDmg, details: `Detonação do Pecado! ${c.name} causou ${psiDmg} de dano psíquico a ${targetPlayer.label} e o paralisou.`, isCritical: true });
              
              if (targetPlayer.hp <= 0 && targetPlayer.agonyTurns === 0) {
                targetPlayer.alive = false;
              }
            } else {
              c.pe -= 2;
              logEvent({ type: 'debuff', actor: c.name, target: targetPlayer.label, details: `Semente do Desejo! ${c.name} inflama os desejos de ${targetPlayer.label}.` });
              
              const allies = activePlayers.filter(p => p.label !== targetPlayer.label);
              if (allies.length > 0) {
                const allyTarget = allies[Math.floor(Math.random() * allies.length)];
                const backfireDmg = Math.round(rollDamageFormula(targetPlayer.damageFormula) * 0.8);
                allyTarget.hp = Math.max(0, allyTarget.hp - backfireDmg);
                logEvent({ type: 'attack', actor: targetPlayer.label, target: allyTarget.label, value: backfireDmg, details: `Sob controle do desejo, ${targetPlayer.label} atacou seu aliado ${allyTarget.label} causando ${backfireDmg} de dano!`, isCritical: true });
                if (allyTarget.hp <= 0 && allyTarget.agonyTurns === 0) {
                  allyTarget.alive = false;
                }
              } else {
                targetPlayer.attackPool = Math.max(1, targetPlayer.attackPool - 2);
                logEvent({ type: 'debuff', actor: targetPlayer.label, details: `Sem aliados próximos, ${targetPlayer.label} correu em pânico e perdeu eficácia.` });
              }
            }
          }
        }
        
        if (!players.some(p => p.alive)) break;
        
        const target = selectTarget(players, c, playerStatsMap);
        
        const isCreatureMelee = c.zone === 'melee';
        if (isCreatureMelee && target.zone !== 'melee') {
          c.zone = target.zone;
          logEvent({ type: 'move', actor: c.name, target: target.label, details: `[Movimento] ${c.name} se moveu para a zona ${target.zone.toUpperCase()} para perseguir ${target.label}.` });
          if (terrain === 'water') {
            logEvent({ type: 'narrative', actor: c.name, details: `A água retardou o movimento de ${c.name}.` });
            continue; 
          }
        }

        logEvent({ type: 'narrative', actor: c.name, target: target.label, details: `[${c.tacticProfile}] ${c.name} escolheu ${target.label} como alvo.` });
        
        let numCreatureAttacks = 1;
        if (c.combatModifiers.extraAttackChance > 0 && Math.random() < c.combatModifiers.extraAttackChance) {
          numCreatureAttacks++;
        }
        
        let isSwanSong = false;
        if (c.threatLevel === 'Crítica' && c.hp < c.maxHp * 0.15) {
          isSwanSong = true;
          logEvent({ type: 'buff', actor: c.name, details: `${c.name} entra no Canto do Cisne!`, isCritical: true });
          numCreatureAttacks++;
        }
        
        const guardMap = new Map<string, { currentGuard: number }>();

        const creatureAtkOptions = c.attackOptions || [{ name: c.name, dicePool: c.attackPool, damage: c.damageFormula }];

        for (let a = 0; a < numCreatureAttacks; a++) {
          if (!target.alive || !c.alive) break;

          // Escolhe ataque da lista (cíclico ou aleatório)
          const atkIdx = a % creatureAtkOptions.length;
          const atkDef = creatureAtkOptions[atkIdx];
          const currentAtkPool = atkDef.dicePool;
          const currentDmgFormula = atkDef.damage;

          // --- MECÂNICA DE MINIONS / ILUSÕES ---
          let actualTargetLabel = target.label;
          let isAttackRedirectedToMinion = false;
          let targetMinionIndex = -1;

          if (target.minions && target.minions.length > 0) {
            // 1. Ilusões do Tolo/Erro
            const illusionIdx = target.minions.findIndex(m => m.isIllusion);
            if (illusionIdx !== -1 && Math.random() < 0.5) {
              const illusion = target.minions[illusionIdx];
              target.minions.splice(illusionIdx, 1);
              logEvent({
                type: 'debuff',
                actor: c.name,
                target: target.label,
                details: `[Ilusão] ${c.name} foi enganado e atacou o clone ilusório "${illusion.name}" de ${target.label}, dissipando-o!`
              });
              continue;
            }

            // 2. Pets normais interceptando
            const normalMinionIdx = target.minions.findIndex(m => !m.isIllusion);
            if (normalMinionIdx !== -1 && Math.random() < 0.4) {
              isAttackRedirectedToMinion = true;
              targetMinionIndex = normalMinionIdx;
              actualTargetLabel = target.minions[normalMinionIdx].name;
            }
          }
          
          let bonusAtk = c.combatModifiers.bonusAttackDice;
          let bonusDmg = c.combatModifiers.bonusDamageFlat;

          if (c.conditions.blinded) {
            bonusAtk -= 5;
            logEvent({ type: 'debuff', actor: c.name, details: `${c.name} está Cego e ataca com penalidade severa (-5 dados de ataque)!` });
          }

          const isCivilidadeSuppressed = activeAuras.some(a => a.effectId === 'FIM_DA_CIVILIDADE');
          if (isCivilidadeSuppressed) {
            bonusAtk -= 1;
          }

          if (terrain === 'water' && isCreatureMelee) {
            bonusAtk -= 1;
          }
          if (terrain === 'closed' && isCreatureMelee) {
            bonusAtk += 1;
            bonusDmg += 1;
          }
          if (terrain === 'spirit' && c.zone !== 'melee') {
            bonusAtk += 1;
          }
          if (terrain === 'darkness') {
            const hasDarkTraits = hasTrait(c.traits, CT.CORTE_VENENOSO, CT.GLANDULAS_TOXINA, CT.AURA_DANO_DEGENERACAO, CT.MORTE_ESTAGNANTE);
            if (hasDarkTraits) {
              bonusAtk += 2;
            } else {
              bonusAtk -= 2;
            }
          }

          if (c.zone !== 'melee') {
            const hasPlayerMeleeLock = players.some(p => p.alive && p.zone === c.zone);
            if (hasPlayerMeleeLock) {
              bonusAtk -= 2;
              logEvent({ type: 'debuff', actor: c.name, value: -2, details: `${c.name} está sob pressão corpo a corpo (-2 dados de ataque).` });
            }
          }

          let effectiveAtkPool = currentAtkPool + Math.floor(bonusAtk);
          if (c.combatModifiers.bonusAttackDice % 1 > 0 && Math.random() < (c.combatModifiers.bonusAttackDice % 1)) {
            effectiveAtkPool++;
          }
          effectiveAtkPool = Math.max(1, effectiveAtkPool);
          
          if (!guardMap.has(target.label)) {
            let bonusDef = target.combatModifiers.bonusDefenseDice + applyDefenseAbility(target, logEvent);
            let effectiveDefPool = target.defensePool + Math.floor(bonusDef);
            if (bonusDef % 1 > 0 && Math.random() < (bonusDef % 1)) {
              effectiveDefPool++;
            }
            
            const initialGuard = rollPool(effectiveDefPool);
            guardMap.set(target.label, { currentGuard: initialGuard });
            logEvent({ type: 'buff', actor: target.label, value: initialGuard, details: `${target.label} gerou Guarda: ${initialGuard}` });
          }
          
          let effectiveAbsPool = target.absorptionPool + Math.floor(target.combatModifiers.bonusAbsorption);
          if (target.combatModifiers.bonusAbsorption % 1 > 0 && Math.random() < (target.combatModifiers.bonusAbsorption % 1)) {
            effectiveAbsPool++;
          }
          
          let swanBonus = isSwanSong ? 2 : 0;
          creatureAttacks++;
          
          let armorPen = c.combatModifiers.armorPenetration;
          if (hasTrait(c.traits, CT.COMBUSTAO_CONGELANTE)) {
            armorPen = Math.max(armorPen, Math.floor(effectiveAbsPool / 2));
          }
          const result = resolveAttackDetailed(
            effectiveAtkPool,
            0,
            effectiveAbsPool,
            currentDmgFormula,
            c.combatModifiers.bonusDamageFlat + swanBonus,
            armorPen,
            false,
            undefined,
            guardMap.get(target.label),
            bus,
            c.name,
            actualTargetLabel,
            c.traits,
            true,
            logString
          );
          
          if (result.hit) {
            let finalDmg = result.finalDamage;
            if (terrain === 'closed') {
              finalDmg += 1;
            }

            if (isAttackRedirectedToMinion && target.minions[targetMinionIndex]) {
              const minion = target.minions[targetMinionIndex];
              minion.hp -= finalDmg;
              logEvent({
                type: 'attack',
                actor: c.name,
                target: minion.name,
                value: finalDmg,
                details: `${c.name} acertou o minion "${minion.name}" por ${finalDmg} de dano! (${minion.hp}/${minion.maxHp} HP)`
              });
              if (minion.hp <= 0) {
                logEvent({ type: 'death', actor: minion.name, details: `O minion "${minion.name}" de ${target.label} foi destruído!` });
                target.minions.splice(targetMinionIndex, 1);
              }
            } else {
              logEvent({ type: 'attack', actor: c.name, target: target.label, value: finalDmg, details: `${c.name} acertou ${target.label} por ${finalDmg} de dano! (Guarda restante: ${guardMap.get(target.label)?.currentGuard})` });
              
              if (result.corrosiveMistApplied) {
                target.combatModifiers.bonusAttackDice -= 2;
              }
              
              if (result.peDrained && result.peDrained > 0) {
                target.pe = Math.max(0, target.pe - result.peDrained);
              }
              
              creatureHits++;
              creatureRawDamage += result.rawDamage;
              target.hp -= finalDmg;
              totalCreatureDamage += finalDmg;
              
              if (finalDmg === 0) {
                target.fi = Math.min(5, target.fi + 1);
              }
              
              if (target.hp <= 0) {
                if (!target.agonyTrigger) target.agonyTrigger = 'DANO_BRUTO';
                if (target.agonyTurns === 0) {
                  target.alive = false;
                  target.hp = 0;
                  target.deathCause = 'DANO_BRUTO';
                } else {
                  logEvent({ type: 'narrative', actor: target.label, details: `${target.label} caiu a 0 PV e entrou em Agonia!` });
                }
              }
            }
          } else {
            logEvent({ type: 'narrative', actor: target.label, details: `${target.label} bloqueou o ataque na Guarda!` });
            if (target.alive && target.hasReactionAvailable && target.combatModifiers.riposteChance > 0 && Math.random() < target.combatModifiers.riposteChance) {
              target.hasReactionAvailable = false;
              let ripAtkPool = target.attackPool + Math.floor(target.combatModifiers.bonusAttackDice);
              if (target.combatModifiers.bonusAttackDice % 1 > 0 && Math.random() < (target.combatModifiers.bonusAttackDice % 1)) {
                ripAtkPool++;
              }
              
              let ripDefPool = c.defensePool + Math.floor(c.combatModifiers.bonusDefenseDice);
              if (c.combatModifiers.bonusDefenseDice % 1 > 0 && Math.random() < (c.combatModifiers.bonusDefenseDice % 1)) {
                ripDefPool++;
              }
              
              let ripAbsPool = c.absorptionPool + Math.floor(c.combatModifiers.bonusAbsorption);
              if (c.combatModifiers.bonusAbsorption % 1 > 0 && Math.random() < (c.combatModifiers.bonusAbsorption % 1)) {
                ripAbsPool++;
              }
              
              const isArcano = target.pathway.toUpperCase().includes('VISIONÁRIO') || target.pathway.toUpperCase().includes('ARCANO');
              const ripResult = resolveAttackDetailed(
                ripAtkPool,
                ripDefPool,
                ripAbsPool,
                target.combatModifiers.riposteDamage || target.damageFormula,
                target.combatModifiers.bonusDamageFlat,
                target.combatModifiers.armorPenetration,
                isArcano,
                target,
                undefined,
                bus,
                target.label,
                c.name,
                c.traits,
                false,
                logString
              );
              
              if (ripResult.hit) {
                logEvent({ type: 'attack', actor: target.label, target: c.name, value: ripResult.finalDamage, details: `${target.label} Contra-Atacou por ${ripResult.finalDamage} de dano!` });
                playerAttacks++;
                playerHits++;
                playerRawDamage += ripResult.rawDamage;
                c.hp -= ripResult.finalDamage;
                totalPlayerDamage += ripResult.finalDamage;
                const tracker = playerStatsMap[target.label];
                if (tracker) tracker.damageDealt += ripResult.finalDamage;
                
                target.fi = Math.min(5, target.fi + 1);
                
                if (ripResult.reflectedDamage && ripResult.reflectedDamage > 0) {
                  target.hp = Math.max(0, target.hp - ripResult.reflectedDamage);
                  if (target.hp <= 0) {
                    if (!target.agonyTrigger) target.agonyTrigger = 'DANO_BRUTO';
                    if (target.agonyTurns === 0) {
                      target.alive = false;
                      target.deathCause = 'DANO_BRUTO';
                    }
                  }
                }
                
                if (target.alive && ripResult.acidDamage && ripResult.acidDamage > 0) {
                  target.hp = Math.max(0, target.hp - ripResult.acidDamage);
                  if (target.hp <= 0) {
                    if (!target.agonyTrigger) target.agonyTrigger = 'DANO_BRUTO';
                    if (target.agonyTurns === 0) {
                      target.alive = false;
                      target.deathCause = 'DANO_BRUTO';
                    }
                  }
                }
                
                checkCreatureDeath(c);
              }
            }
          }
        }

        if (c.legendaryActionsPerTurn > 0) {
          const legResult = processLegendaryActions(c, players);
          totalCreatureDamage += legResult.extraDamage;
        }

        if (c.conditions.blinded) {
          c.conditions.blinded = false;
        }
      }
    }
    
    // Ticks de Auras Ativas
    activeAuras = activeAuras.map(a => {
      a.duration--;
      return a;
    }).filter(a => a.duration > 0);

    // Ticks de Minions do Player (reduz duração e remove expirados)
    for (const p of players) {
      if (p.alive && p.minions) {
        p.minions = p.minions.map(m => {
          m.duration--;
          return m;
        }).filter(m => {
          if (m.duration <= 0) {
            logEvent({ type: 'narrative', actor: p.label, details: `A invocação de "${m.name}" expirou e ela desapareceu.` });
            return false;
          }
          return true;
        });
      }
    }

    players.forEach((p, i) => {
      if (p.alive) p.attackPool = playerOriginalPools[i];
    });
    creatures.forEach((c, i) => {
      if (c.alive) c.attackPool = creatureOriginalPools[i];
    });
  }
  
  const playersAlive = players.filter(p => p.alive).length;
  const groupHpRemaining = players.reduce((s, p) => s + Math.max(0, p.hp), 0);
  
  const playerStats = players.map((p, index) => {
    const tracking = playerStatsMap[p.label] || { damageDealt: 0, healed: 0, peSpent: 0 };
    return {
      label: p.label,
      pathway: p.pathway,
      damageDealt: tracking.damageDealt,
      healed: tracking.healed + (p.combatModifiers.healPerTurn * turn),
      fiSpent: p.sequence <= 7 ? 3 : 0, 
      peSpent: Math.max(0, startingPe[index] - p.pe),
      hpRemaining: Math.max(0, p.hp),
      alive: p.alive,
      corruption: p.corruption,
      abilitiesList: p.abilities.map(ab => ab.name),
    };
  });
  
  const deathCauses: Record<string, number> = {
    DANO_BRUTO: 0,
    CORRUPCAO_SANIDADE: 0,
    VENENO_SANGRAMENTO: 0,
    AGONIA: 0,
  };
  for (const p of players) {
    if (!p.alive && p.deathCause) {
      deathCauses[p.deathCause] = (deathCauses[p.deathCause] || 0) + 1;
    }
  }

  return {
    turnsToKill: creatures.some(c => c.alive) ? MAX_TURNS : turn,
    playersAlive,
    totalPlayersStarted: players.length,
    isTPK: playersAlive === 0,
    totalPlayerDamage,
    totalCreatureDamage,
    totalRounds: turn,
    playerAttacks,
    playerHits,
    playerRawDamage,
    creatureAttacks,
    creatureHits,
    creatureRawDamage,
    groupHpRemaining,
    playerStats,
    combatLog,
    deathCauses,
  };
}

