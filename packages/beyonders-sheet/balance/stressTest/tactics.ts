// ─── selectTarget — IA de Alvo por Perfil Tático ─────────────────

import { TacticProfile, type PlayerState, type CreatureState } from './types';

type PlayerStatMap = Record<string, { damageDealt: number; healed: number; peSpent: number }>;

function selectTarget(
  players: PlayerState[],
  creature: CreatureState,
  statsMap: PlayerStatMap,
): PlayerState {
  const alive = players.filter(p => p.alive && p.hp > 0);
  if (alive.length === 0) return players[0];

  // Filtros de Exílio (Porta) e Furtividade (Trevas)
  let targetable = alive.filter(p => !p.conditions.exiled);
  if (targetable.length === 0) targetable = alive; // Fallback se todos estiverem exilados

  const nonStealth = targetable.filter(p => !p.conditions.stealth);
  if (nonStealth.length > 0) {
    targetable = nonStealth;
  }

  // 1. CHECAGEM DE TAUNT (Provação)
  if (creature.statusEffects?.tauntedBy) {
    const taunter = targetable.find(p => p.label === creature.statusEffects.tauntedBy);
    if (taunter) return taunter;
  }

  // 2. CHECAGEM DE CHARM (Charm / Suborno)
  let validTargets = targetable;
  if (creature.statusEffects?.cannotTarget && creature.statusEffects.cannotTarget.length > 0) {
    validTargets = targetable.filter(p => !creature.statusEffects.cannotTarget!.includes(p.label));
    if (validTargets.length === 0) validTargets = targetable;
  }

  if (validTargets.length === 1) return validTargets[0];

  // Priorização por proximidade de zonas
  let candidates = validTargets;
  const sameZone = validTargets.filter(p => p.zone === creature.zone);
  if (sameZone.length > 0) {
    candidates = sameZone;
  } else {
    const meleeGroup = validTargets.filter(p => p.zone === 'melee');
    const rangedGroup = validTargets.filter(p => p.zone === 'ranged');
    const sniperGroup = validTargets.filter(p => p.zone === 'sniper');
    
    if (creature.zone === 'melee') {
      candidates = meleeGroup.length > 0 ? meleeGroup : (rangedGroup.length > 0 ? rangedGroup : sniperGroup);
    } else if (creature.zone === 'ranged') {
      candidates = rangedGroup.length > 0 ? rangedGroup : (meleeGroup.length > 0 ? meleeGroup : sniperGroup);
    } else {
      candidates = sniperGroup.length > 0 ? sniperGroup : (rangedGroup.length > 0 ? rangedGroup : meleeGroup);
    }
  }

  let target = candidates[0] || validTargets[0];
  let highestScore = -Infinity;

  for (const p of candidates) {
    let score = 0;
    const tracking = statsMap[p.label] || { damageDealt: 0, healed: 0, peSpent: 0 };

    switch (creature.tacticProfile) {
      case TacticProfile.ASSASSINO:
        // Foca o mais fraco — rapidez de abate
        score = (p.maxHp - p.hp) * 2;      // mais ferido = mais pontos
        score -= p.absorptionPool * 3;      // armadura pesada = menos atrativo
        score += Math.floor(Math.random() * 10); // d10 aleatoriedade
        break;

      case TacticProfile.BRUTAMONTES:
        // Foca tank/aggro
        score = p.maxHp;                         // maior tanque = alvo prioritário
        if (p.pathway.toUpperCase().includes('GIGANTE') ||
            p.pathway.toUpperCase().includes('IMPERADOR NEGRO')) {
          score += 50;
        }
        score += tracking.damageDealt * 0.5;     // agente que causou mais dano
        score += Math.floor(Math.random() * 20); // d20 aleatoriedade
        break;

      case TacticProfile.ESTRATEGISTA:
        // Foca curandeiro / jogador com mais PE gasto (recurso crítico)
        score = tracking.peSpent * 3;        // curandeiros gastam mais PE
        score += tracking.healed * 2;        // quem curou é prioridade
        score += tracking.damageDealt * 1;   // alto DPS também é ameaça
        score -= p.hp * 0.5;                 // prefere jogadores feridos como bônus
        score += Math.floor(Math.random() * 15); // d15 aleatoriedade
        break;
    }

    if (score > highestScore) {
      highestScore = score;
      target = p;
    }
  }

  return target;
}

function getCreatureAttackPool(creature: { attacks: { dicePool: number }[]; defense: number }): number {
  if (creature.attacks.length > 0) {
    // Média dos pools ponderada por número de ataques
    const total = creature.attacks.reduce((sum, a) => sum + a.dicePool, 0);
    return Math.round(total / creature.attacks.length);
  }
  return creature.defense; // fallback
}

function getCreatureDamageFormula(creature: { attacks: { damage?: string }[] }): string {
  if (creature.attacks.length > 0) {
    return creature.attacks.map(a => a.damage || '1d6').filter(Boolean).join(' + ') || '1d6';
  }
  return '1d6';
}

export { selectTarget, getCreatureAttackPool, getCreatureDamageFormula };
export type { PlayerStatMap };
