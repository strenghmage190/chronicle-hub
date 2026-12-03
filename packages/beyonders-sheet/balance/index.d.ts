export {
  SEQUENCE_SCALING, ENCOUNTER_MULTIPLIERS, PLAYER_SHEETS, OPTIMIZED_PLAYER_ARCHETYPES,
  BALANCE_THRESHOLDS, calculateScaledStats, classifyByTTK, getPathwaySynergy,
  getAvailablePathways, MUNDANE_SYNERGY,
} from '../data/creatureScaling';
export * from './combatTraits';
export * from './combatInterceptors';
export { getPathwayAbilities, getStressTestAbilities, hasPathwayTree, computeCombatModifiers } from './pathwayAbilityBridge';
export { runSimulation, runQuickSimulation, simulateCombat, parseCreatureAbilities } from './stressTestEngine';
export type { SimulationConfig, SimulationResult, CombatDiagnosis, CombatEvent } from './stressTestEngine';
export { parseMonsterText } from './parseMonsterText';
