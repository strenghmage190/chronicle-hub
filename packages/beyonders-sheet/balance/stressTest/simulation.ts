import type { SequenceLevel, EncounterType } from "../../data/creatureScaling";
import { OPTIMIZED_PLAYER_ARCHETYPES, classifyByTTK, PLAYER_SHEETS } from "../../data/creatureScaling";
import { getDefense, getAbsorptionPool } from "../../utils/calculations";
import type { Enemy } from "../../types";
import { simulateCombat } from "./combat";
import { getCreatureAttackPool, getCreatureDamageFormula } from "./tactics";
import type { SimulationConfig, CombatResult, SimulationResult, CombatDiagnosis, TTKStats, TTKDistributionBucket, CombatEvent } from "./types";
export function runSimulation(
  config: SimulationConfig,
  onProgress?: (completed: number) => void
): SimulationResult {
  const iterations = Math.max(10, Math.min(10000, config.iterations || 1000));
  const results: CombatResult[] = [];
  
  for (let i = 0; i < iterations; i++) {
    results.push(simulateCombat(config));
    if (onProgress && ((i + 1) % 100 === 0 || i === iterations - 1)) {
      onProgress(i + 1);
    }
  }
  
  return summarizeCombats(config, results);
}

/** Usa as mesmas amostras para percentis, diagnósticos e registros nos dois ambientes. */
export function summarizeCombats(config: SimulationConfig, results: CombatResult[]): SimulationResult {
  const iterations = results.length;
  // --- TTK Stats ---
  const ttks = results.map(r => r.turnsToKill).sort((a, b) => a - b);
  const mean = ttks.reduce((s, v) => s + v, 0) / ttks.length;
  const median = ttks.length % 2 === 0
    ? (ttks[ttks.length / 2 - 1] + ttks[ttks.length / 2]) / 2
    : ttks[Math.floor(ttks.length / 2)];
  const min = ttks[0];
  const max = ttks[ttks.length - 1];
  const variance = ttks.reduce((s, v) => s + (v - mean) ** 2, 0) / ttks.length;
  const stdDev = Math.sqrt(variance);
  
  // --- Hit Rates (REAIS, não aproximados) ---
  const totalPlayerAtks = results.reduce((s, r) => s + r.playerAttacks, 0);
  const totalPlayerHits = results.reduce((s, r) => s + r.playerHits, 0);
  const totalPlayerRawDmg = results.reduce((s, r) => s + r.playerRawDamage, 0);
  const totalCreatureAtks = results.reduce((s, r) => s + r.creatureAttacks, 0);
  const totalCreatureHits = results.reduce((s, r) => s + r.creatureHits, 0);
  const totalCreatureRawDmg = results.reduce((s, r) => s + r.creatureRawDamage, 0);
  const totalGroupHpRemaining = results.reduce((s, r) => s + r.groupHpRemaining, 0);
  
  const realPlayerHitRate = totalPlayerAtks > 0 ? (totalPlayerHits / totalPlayerAtks) * 100 : 0;
  const realCreatureHitRate = totalCreatureAtks > 0 ? (totalCreatureHits / totalCreatureAtks) * 100 : 0;
  
  // --- TPK Rate ---
  const tpks = results.filter(r => r.isTPK).length;
  const tpkRate = (tpks / iterations) * 100;
  
  // --- Survivor Rate ---
  const totalSurvivors = results.reduce((s, r) => s + r.playersAlive, 0);
  const realPlayers = config.realPlayers ?? [];
  const actualPlayerCount = realPlayers.length > 0
    ? realPlayers.length
    : config.playerCount;
  const survivorRate = (totalSurvivors / (iterations * actualPlayerCount)) * 100;
  
  // --- Average Damage Per Round ---
  const totalRounds = results.reduce((s, r) => s + r.totalRounds, 0);
  const totalPlayerEffDmg = results.reduce((s, r) => s + r.totalPlayerDamage, 0);
  const totalCreatureEffDmg = results.reduce((s, r) => s + r.totalCreatureDamage, 0);
  const avgPlayersDmg = totalPlayerEffDmg / totalRounds;
  const avgCreatureDmg = totalCreatureEffDmg / totalRounds;
  
  // --- TTK Distribution ---
  const distribution = buildTTKDistribution(ttks, iterations);
  
  // --- Balance Classification ---
  const balance = classifyByTTK(Math.round(mean));
  
  // --- Diagnóstico Detalhado ---
  const arch = OPTIMIZED_PLAYER_ARCHETYPES[config.playerSequence];
  const primaryCreature = config.creature || (config.creatures && config.creatures[0]);
  if (!primaryCreature) {
    throw new Error("Nenhuma criatura fornecida para a simulação.");
  }
  const creatureAtkPool = getCreatureAttackPool(primaryCreature);
  const creatureDmgFormula = getCreatureDamageFormula(primaryCreature);
  
  const playerRawDmgPerHit = totalPlayerHits > 0 ? totalPlayerRawDmg / totalPlayerHits : 0;
  const playerEffDmgPerHit = totalPlayerHits > 0 ? totalPlayerEffDmg / totalPlayerHits : 0;
  const creatureAbsorptionRate = totalPlayerRawDmg > 0 
    ? ((totalPlayerRawDmg - totalPlayerEffDmg) / totalPlayerRawDmg) * 100 : 0;
    
  const creatureRawDmgPerHit = totalCreatureHits > 0 ? totalCreatureRawDmg / totalCreatureHits : 0;
  const creatureEffDmgPerHit = totalCreatureHits > 0 ? totalCreatureEffDmg / totalCreatureHits : 0;
  const playerAbsorptionRate = totalCreatureRawDmg > 0
    ? ((totalCreatureRawDmg - totalCreatureEffDmg) / totalCreatureRawDmg) * 100 : 0;
    
  const isReal = realPlayers.length > 0;
  
  const groupMaxHp = isReal
    ? realPlayers.reduce((sum, p) => {
        const ag = p.agents?.data || p.agents || p.data || p;
        return sum + Number(ag?.character?.maxVitality || ag?.character?.vitality || 15);
      }, 0)
    : arch.healthPoints * config.playerCount;
  const avgGroupHpRemaining = totalGroupHpRemaining / iterations;
  const avgGroupHpRemainingPct = groupMaxHp > 0 ? (avgGroupHpRemaining / groupMaxHp) * 100 : 0;
  
  const totalCreatureHp = (config.creatures && config.creatures.length > 0)
    ? config.creatures.reduce((sum, c) => sum + c.healthPoints, 0)
    : primaryCreature.healthPoints;

  const theoreticalTTK = avgPlayersDmg > 0 ? totalCreatureHp / avgPlayersDmg : 999;
  
  // --- Recomendações ---
  const recommendations: string[] = [];
  
  if (mean <= 2) {
    recommendations.push('⬆️ PV muito baixo. Aumente o PV da criatura em 50–100%.');
    if (creatureAbsorptionRate < 30) recommendations.push('⬆️ Absorção baixa. Aumente absorção para a criatura sobreviver mais.');
  }
  if (mean >= 3 && mean <= 4) {
    recommendations.push('✅ Dificuldade ideal para encontro padrão.');
  }
  if (mean > 6 && mean <= 8) {
    recommendations.push('⚠️ Combate longo. Considere reduzir PV ou absorção se não for um Boss.');
  }
  if (mean > 8) {
    recommendations.push('🔴 INJUSTO. Jogadores ficarão sem recursos. Reduza PV e/ou absorção drasticamente.');
  }
  if (tpkRate > 50) {
    recommendations.push('💀 TPK > 50%. Reduza o pool de ataque ou dano da criatura.');
  }
  if (tpkRate === 0 && mean <= 3) {
    recommendations.push('💤 Sem risco de TPK e morre rápido. Se for lacaio está ok, senão aumente poder.');
  }
  if (creatureAbsorptionRate > 60) {
    recommendations.push('🛡️ Criatura absorve >60% do dano. Jogadores vão sentir que não causam efeito. Reduza absorção.');
  }
  if (playerAbsorptionRate > 60) {
    recommendations.push('🛡️ Jogadores absorvem >60% do dano da criatura. Aumente o pool de ataque ou dano.');
  }
  if (realPlayerHitRate < 40) {
    recommendations.push('🎯 Jogadores acertam <40%. Defesa da criatura pode estar muito alta.');
  }
  if (realCreatureHitRate < 30) {
    recommendations.push('🎯 Criatura acerta <30%. Pool de ataque muito baixo contra jogadores dessa sequência.');
  }
  if (avgGroupHpRemainingPct > 80 && mean <= 3) {
    recommendations.push('😴 Jogadores terminam com >80% HP. Encontro trivial demais.');
  }
  
  // Agrega as estatísticas individuais de cada jogador do grupo ao longo das iterações
  const groupStatsSum = Array.from({ length: actualPlayerCount }, (_, idx) => {
    const firstResult = results[0].playerStats[idx];
    return {
      label: firstResult ? firstResult.label : `Jogador ${idx + 1}`,
      pathway: firstResult ? firstResult.pathway : 'Mundano',
      totalDamageDealt: 0,
      totalHealed: 0,
      totalFiSpent: 0,
      totalPeSpent: 0,
      totalHpRemaining: 0,
      survivalCount: 0,
      totalCorruption: 0,
      abilitiesList: firstResult ? (firstResult as any).abilitiesList || [] : [],
    };
  });
 
  for (const r of results) {
    r.playerStats.forEach((pStat, idx) => {
      if (groupStatsSum[idx]) {
        groupStatsSum[idx].totalDamageDealt += pStat.damageDealt;
        groupStatsSum[idx].totalHealed += pStat.healed;
        groupStatsSum[idx].totalFiSpent += pStat.fiSpent;
        groupStatsSum[idx].totalPeSpent += (pStat as any).peSpent || 0;
        groupStatsSum[idx].totalHpRemaining += pStat.hpRemaining;
        groupStatsSum[idx].totalCorruption += pStat.corruption;
        if (pStat.alive) {
          groupStatsSum[idx].survivalCount++;
        }
      }
    });
  }
 
  const groupSummary = groupStatsSum.map(sum => ({
    label: sum.label,
    pathway: sum.pathway,
    avgDamageDealt: Math.round((sum.totalDamageDealt / iterations) * 10) / 10,
    avgHealed: Math.round((sum.totalHealed / iterations) * 10) / 10,
    avgFiSpent: Math.round((sum.totalFiSpent / iterations) * 10) / 10,
    avgPeSpent: Math.round((sum.totalPeSpent / iterations) * 10) / 10,
    avgHpRemaining: Math.round(sum.totalHpRemaining / iterations),
    survivalRate: Math.round((sum.survivalCount / iterations) * 1000) / 10,
    avgCorruption: Math.round((sum.totalCorruption / iterations) * 10) / 10,
    abilitiesList: sum.abilitiesList,
  }));
 
  const diagnosis: CombatDiagnosis = {
    playerSheet: {
      label: isReal ? 'Grupo Real (Média)' : arch.label,
      hp: isReal ? Math.round(groupMaxHp / actualPlayerCount) : arch.healthPoints,
      attackPool: isReal 
        ? Math.round(results.reduce((s, r) => s + r.playerAttacks, 0) / Math.max(1, results.reduce((s, r) => s + r.totalRounds, 0) * actualPlayerCount)) 
        : arch.attackPool,
      defensePool: isReal
        ? Math.round(realPlayers.reduce((sum, p) => {
            const ag = p.agents?.data || p.agents || p.data || p;
            let def = 3;
            try { def = getDefense(ag); } catch (e) {}
            return sum + def;
          }, 0) / actualPlayerCount)
        : arch.defensePool,
      absorptionPool: isReal
        ? Math.round(realPlayers.reduce((sum, p) => {
            const ag = p.agents?.data || p.agents || p.data || p;
            let abs = 3;
            try { abs = getAbsorptionPool(ag); } catch (e) {}
            return sum + abs;
          }, 0) / actualPlayerCount)
        : arch.absorptionPool,
      damage: isReal ? 'Arma Equipada' : arch.damageFormula,
    },
    creatureSheet: {
      name: (config.creatures && config.creatures.length > 0)
        ? config.creatures.map(c => c.name).join(' + ')
        : (primaryCreature.name || 'Criatura'),
      hp: totalCreatureHp,
      attackPool: (config.creatures && config.creatures.length > 0)
        ? Math.round(config.creatures.reduce((sum, c) => sum + getCreatureAttackPool(c), 0) / config.creatures.length)
        : creatureAtkPool,
      defensePool: (config.creatures && config.creatures.length > 0)
        ? Math.round(config.creatures.reduce((sum, c) => sum + c.defense, 0) / config.creatures.length)
        : primaryCreature.defense,
      absorptionPool: (config.creatures && config.creatures.length > 0)
        ? Math.round(config.creatures.reduce((sum, c) => sum + c.absorption, 0) / config.creatures.length)
        : primaryCreature.absorption,
      damage: (config.creatures && config.creatures.length > 0)
        ? config.creatures.map(c => getCreatureDamageFormula(c)).join(' / ')
        : creatureDmgFormula,
      abilitiesList: (primaryCreature.abilities || []).map((ab: any) => ab.name || ab.titulo || ''),
      attacksList: (primaryCreature.attacks || []).map((atk: any) => `${atk.name || 'Ataque'} (${atk.dicePool}d / ${atk.damage || '1d6'})`),
    },
    creatureSheets: (config.creatures && config.creatures.length > 0)
      ? config.creatures.map(c => ({
          name: c.name,
          hp: c.healthPoints,
          attackPool: getCreatureAttackPool(c),
          defensePool: c.defense,
          absorptionPool: c.absorption,
          damage: getCreatureDamageFormula(c),
          abilitiesList: (c.abilities || []).map((ab: any) => ab.name || ab.titulo || ''),
          attacksList: (c.attacks || []).map((atk: any) => `${atk.name || 'Ataque'} (${atk.dicePool}d / ${atk.damage || '1d6'})`),
        }))
      : [{
          name: primaryCreature.name || 'Criatura',
          hp: primaryCreature.healthPoints,
          attackPool: creatureAtkPool,
          defensePool: primaryCreature.defense,
          absorptionPool: primaryCreature.absorption,
          damage: creatureDmgFormula,
          abilitiesList: (primaryCreature.abilities || []).map((ab: any) => ab.name || ab.titulo || ''),
          attacksList: (primaryCreature.attacks || []).map((atk: any) => `${atk.name || 'Ataque'} (${atk.dicePool}d / ${atk.damage || '1d6'})`),
        }],
    offense: {
      playerHitRate: Math.round(realPlayerHitRate * 10) / 10,
      playerRawDmgPerHit: Math.round(playerRawDmgPerHit * 10) / 10,
      playerEffDmgPerHit: Math.round(playerEffDmgPerHit * 10) / 10,
      creatureAbsorptionRate: Math.round(creatureAbsorptionRate * 10) / 10,
      damageToKill: totalCreatureHp,
      theoreticalTTK: Math.round(theoreticalTTK * 10) / 10,
    },
    defense: {
      creatureHitRate: Math.round(realCreatureHitRate * 10) / 10,
      creatureRawDmgPerHit: Math.round(creatureRawDmgPerHit * 10) / 10,
      creatureEffDmgPerHit: Math.round(creatureEffDmgPerHit * 10) / 10,
      playerAbsorptionRate: Math.round(playerAbsorptionRate * 10) / 10,
      avgGroupHpRemaining: Math.round(avgGroupHpRemaining),
      avgGroupHpRemainingPct: Math.round(avgGroupHpRemainingPct * 10) / 10,
    },
    recommendations,
    groupSummary,
    resourceDrain: {
      avgPeSpentPct: 0,
      avgSanityLostPct: 0,
      peEfficiencyLabel: 'Leve',
      avgPeAbsolute: 0,
    },
  };

  // --- Resource Drain (Desgaste de Recursos) ---
  // Calculado diretamente: soma dos peSpent de todos jogadores em todas iterações
  const totalPeSpentAllIterations = results.reduce((sum, r) => {
    return sum + r.playerStats.reduce((ps, stat) => ps + ((stat as any).peSpent || 0), 0);
  }, 0);
  const totalCorruptionAllIterations = results.reduce((sum, r) => {
    return sum + r.playerStats.reduce((ps, stat) => ps + (stat.corruption || 0), 0);
  }, 0);

  // PE máximo por iteração: soma dos PE máximos de cada jogador
  const avgPeSpentPerPlayer = actualPlayerCount > 0
    ? (totalPeSpentAllIterations / iterations) / actualPlayerCount
    : 0;

  // Estimar PE máximo médio por jogador a partir dos groupSummary
  const avgPeSpentAbsolute = Math.round(avgPeSpentPerPlayer * 10) / 10;

  // Para obter o PE máximo do grupo, estimamos via sequence do config
  const peMaxBySeq: Record<number, number> = { 9: 4, 8: 6, 7: 8, 6: 12, 5: 16, 4: 20, 3: 30, 2: 40, 1: 50 };
  const playerPeMax = isReal
    ? realPlayers.reduce((sum, player) => sum + Number(player.character?.maxSpirituality ?? peMaxBySeq[config.playerSequence] ?? 6), 0) / actualPlayerCount
    : (peMaxBySeq[config.playerSequence] || 6);
  const avgPeSpentPct = playerPeMax > 0
    ? Math.min(100, Math.round((avgPeSpentPerPlayer / playerPeMax) * 1000) / 10)
    : 0;

  const avgSanityLostPct = actualPlayerCount > 0 && iterations > 0
    ? Math.round((totalCorruptionAllIterations / (iterations * actualPlayerCount)) * 10) / 10
    : 0;

  let peEfficiencyLabel: string;
  if (avgPeSpentPct < 20) {
    peEfficiencyLabel = 'Leve';
    recommendations.push('💧 Desgaste de PE leve. Encontro pode ser encadeado com mais combates seguros.');
  } else if (avgPeSpentPct < 50) {
    peEfficiencyLabel = 'Moderado';
    recommendations.push('⚗️ Desgaste de PE moderado. Ideal para masmorras com 3–4 encontros.');
  } else if (avgPeSpentPct < 80) {
    peEfficiencyLabel = 'Pesado';
    recommendations.push('🔥 Desgaste de PE pesado. Jogadores precisarão de descanso após este encontro.');
  } else {
    peEfficiencyLabel = 'Crítico';
    recommendations.push('💀 Desgaste de PE crítico (>80%). Este encontro esgota completamente os recursos do grupo.');
  }

  // Agrega causas de morte de todas as iterações
  const deathCauseStats: Record<string, number> = {
    DANO_BRUTO: 0,
    CORRUPCAO_SANIDADE: 0,
    VENENO_SANGRAMENTO: 0,
    AGONIA: 0,
  };
  for (const r of results) {
    if (r.deathCauses) {
      deathCauseStats.DANO_BRUTO += r.deathCauses.DANO_BRUTO || 0;
      deathCauseStats.CORRUPCAO_SANIDADE += r.deathCauses.CORRUPCAO_SANIDADE || 0;
      deathCauseStats.VENENO_SANGRAMENTO += r.deathCauses.VENENO_SANGRAMENTO || 0;
      deathCauseStats.AGONIA += r.deathCauses.AGONIA || 0;
    }
  }

  if (tpkRate > 20) {
    const totalDeaths = deathCauseStats.DANO_BRUTO + deathCauseStats.CORRUPCAO_SANIDADE + deathCauseStats.VENENO_SANGRAMENTO + deathCauseStats.AGONIA;
    if (totalDeaths > 0) {
      const pDmg = (deathCauseStats.DANO_BRUTO / totalDeaths) * 100;
      const pSanity = (deathCauseStats.CORRUPCAO_SANIDADE / totalDeaths) * 100;
      const pPoison = (deathCauseStats.VENENO_SANGRAMENTO / totalDeaths) * 100;
      const pAgony = (deathCauseStats.AGONIA / totalDeaths) * 100;

      if (pSanity > 40) {
        recommendations.push('🧠 O grupo morre por Insanidade/Corrupção. Reduza o nível de sequência do boss ou abaixe a frequência de testes de Forma Mítica.');
      }
      if (pPoison > 40) {
        recommendations.push('🧪 O grupo morre por DoTs (Veneno/Sangramento). Reduza os valores de dano contínuo nos nodes ou garanta que os suportes tenham mais cura.');
      }
      if (pAgony > 40) {
        recommendations.push('⏳ O grupo morre por Agonia (falha ao se curar no HP crítico). Considere aumentar os multiplicadores de cura ou diminuir o dano burst do inimigo.');
      }
      if (pDmg > 50) {
        recommendations.push('💥 O grupo morre por Dano Bruto. Aumente a absorção de armadura dos jogadores ou reduza os dados de ataque da criatura.');
      }
    }
  }

  diagnosis.resourceDrain = {
    avgPeSpentPct,
    avgSanityLostPct,
    peEfficiencyLabel,
    avgPeAbsolute: avgPeSpentAbsolute,
  };
  
  return {
    ttk: { mean, median, min, max, stdDev },
    hitRate: {
      playerVsCreature: Math.round(realPlayerHitRate),
      creatureVsPlayer: Math.round(realCreatureHitRate),
    },
    tpkRate: Math.round(tpkRate * 10) / 10,
    avgDamagePerRound: {
      playersTotal: Math.round(avgPlayersDmg * 10) / 10,
      creature: Math.round(avgCreatureDmg * 10) / 10,
    },
    survivorRate: Math.round(survivorRate * 10) / 10,
    balance,
    ttkDistribution: distribution,
    iterations,
    diagnosis,
    bestCombatLog: [...results].sort((a, b) => {
      if (a.isTPK && !b.isTPK) return 1;
      if (!a.isTPK && b.isTPK) return -1;
      return a.turnsToKill - b.turnsToKill;
    })[0]?.combatLog || [],
    medianCombatLog: [...results].sort((a, b) => {
      if (a.isTPK && !b.isTPK) return 1;
      if (!a.isTPK && b.isTPK) return -1;
      return a.turnsToKill - b.turnsToKill;
    })[Math.floor(results.length / 2)]?.combatLog || [],
    worstCombatLog: [...results].sort((a, b) => {
      if (a.isTPK && !b.isTPK) return 1;
      if (!a.isTPK && b.isTPK) return -1;
      return a.turnsToKill - b.turnsToKill;
    })[results.length - 1]?.combatLog || [],
    deathCauseStats,
  };
}

function buildTTKDistribution(sortedTTKs: number[], total: number): TTKDistributionBucket[] {
  const buckets: TTKDistributionBucket[] = [
    { label: '1–2 turnos', count: 0, percentage: 0, color: '#3b82f6' },
    { label: '3–4 turnos', count: 0, percentage: 0, color: '#22c55e' },
    { label: '5–6 turnos', count: 0, percentage: 0, color: '#eab308' },
    { label: '7–8 turnos', count: 0, percentage: 0, color: '#ef4444' },
    { label: '9+ turnos',  count: 0, percentage: 0, color: '#7f1d1d' },
  ];
  
  for (const ttk of sortedTTKs) {
    if (ttk <= 2) buckets[0].count++;
    else if (ttk <= 4) buckets[1].count++;
    else if (ttk <= 6) buckets[2].count++;
    else if (ttk <= 8) buckets[3].count++;
    else buckets[4].count++;
  }
  
  for (const b of buckets) {
    b.percentage = Math.round((b.count / total) * 1000) / 10;
  }
  
  return buckets;
}

// ─── Quick Simulation (for real-time balance preview) ───────────

/**
 * Versão rápida com menos iterações para feedback em tempo real.
 * Roda 200 simulações (rápido o suficiente para não bloquear a UI).
 */
export function runQuickSimulation(
  creature: Enemy,
  playerCount: number,
  playerSequence: SequenceLevel,
  pathway?: string | null,
  encounterType?: EncounterType,
): SimulationResult {
  return runSimulation({
    creature,
    playerCount,
    playerSequence,
    iterations: 200,
    creaturePathway: pathway,
    encounterType,
  });
}