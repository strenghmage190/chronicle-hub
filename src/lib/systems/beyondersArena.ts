import { markDue, type ConditionDeadline } from "./conditionTurns";
import {
  calcAbsorptionReduction,
  type GuardStance,
} from "../../../packages/beyonders-sheet/combat";
import type { Enemy } from "./beyondersEnemy";

export type Side = "beyonders" | "narrador";
export type BeyondersCombatant = {
  internalId: string;
  name: string;
  avatarUrl: string | null;
  hp: number;
  maxHp: number;
  initiative?: number;
  previousRound?: { round: number; acted: boolean; guard: number };
  guardValue: number;
  guardStance: GuardStance;
  conditions: string[];
  deadlines?:ConditionDeadline[];
  actedThisPhase: boolean;
} & (
  | { isEnemy: false; characterId: string }
  | { isEnemy: true; creatureId: string; enemySnapshot: Enemy }
);

export interface BeyondersConflictObjective {
  id: string;
  name: string;
  description: string;
  type: "principal" | "secundario" | "ameaca";
  costType: "S" | "A" | "hibrido";
  targetSuccesses: number;
  targetPerformance: number;
  targetCorruption: number;
  currentSuccesses: number;
  currentPerformance: number;
  currentCorruption: number;
  completed: boolean;
}
export interface BeyondersCombatSession {
  id: string;
  campaignId: string;
  name: string;
  location: string;
  status: "active" | "paused" | "finished";
  round: number;
  activePhase: "idle" | Side;
  roundStarter: Side;
  combatants: BeyondersCombatant[];
  objectives: BeyondersConflictObjective[];
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
export interface BeyondersChaosPool {
  autoAfter?: { toMillis(): number };
  autoEnabled?: boolean;
  points: number;
  processedRollIds: string[];
  history: {
    id: string;
    delta: number;
    label: string;
    reason: string;
    createdAtMs: number;
  }[];
  updatedAt?: unknown;
}
export interface BeyondersPendingChallenge {
  id: string;
  campaignId: string;
  targetUid: string;
  characterId: string;
  characterName: string;
  label: string;
  attributeKey: string;
  skillKey: string;
  modifier: number;
  difficulty: number;
  narrative: string;
  status: "pending" | "resolved" | "postponed";
  resultSummary?: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function startCollectiveConflict(
  session: BeyondersCombatSession,
  initiator: Side,
): BeyondersCombatSession {
  if (session.status !== "active" || session.activePhase !== "idle")
    return session;
  return {
    ...session,
    activePhase: initiator,
    roundStarter: initiator,
    combatants:session.combatants.map(c=>markDue(c,1,initiator)),
    round: 1,
  };
}
export function advanceCollectivePhase(
  session: BeyondersCombatSession,
): BeyondersCombatSession {
  if (session.status !== "active" || session.activePhase === "idle")
    return session;
  const next = session.activePhase === "beyonders" ? "narrador" : "beyonders";
  const finished = next === session.roundStarter;
  return {
    ...session,
    activePhase: next,
    round: session.round + Number(finished),
    combatants: (finished
      ? session.combatants.map((c) => ({
          ...c,
          previousRound: { round: session.round, acted: c.actedThisPhase, guard: c.guardValue },
          actedThisPhase: false,
          guardValue: 0,
        }))
      : session.combatants).map(c=>markDue(c,session.round+Number(finished),next)),
  };
}
export function previousCollectivePhase(session: BeyondersCombatSession): BeyondersCombatSession {
  if (session.status !== "active" || session.activePhase === "idle") return session;
  const previousRound = session.activePhase === session.roundStarter;
  if (previousRound && session.round <= 1) return session;
  const round = session.round - Number(previousRound);
  return {
    ...session, round,
    activePhase: session.activePhase === "narrador" ? "beyonders" : "narrador",
    combatants: previousRound ? session.combatants.map(c => {
      if (c.previousRound?.round !== round) return c;
      const {previousRound: saved, ...rest} = c;
      return {...rest, actedThisPhase: saved.acted, guardValue: saved.guard};
    }) : session.combatants,
  };
}
export function adjustObjectiveProgress(
  objectives: BeyondersConflictObjective[],
  objId: string,
  delta: { s?: number; a?: number; c?: number },
) {
  return objectives.map((o) => {
    if (o.id !== objId) return o;
    const currentSuccesses = Math.max(0, o.currentSuccesses + (delta.s ?? 0));
    const currentPerformance = Math.max(
      0,
      o.currentPerformance + (delta.a ?? 0),
    );
    const currentCorruption = Math.max(0, o.currentCorruption + (delta.c ?? 0));
    return {
      ...o,
      currentSuccesses,
      currentPerformance,
      currentCorruption,
      completed:
        (o.costType === "A" || currentSuccesses >= o.targetSuccesses) &&
        (o.costType === "S" || currentPerformance >= o.targetPerformance) &&
        currentCorruption >= o.targetCorruption,
    };
  });
}
export function resolveEnemyDamage(
  c: BeyondersCombatant,
  rawDamage: number,
  absorptionSuccesses: number,
  sequence: number,
) {
  if (!c.isEnemy) throw Error("Use a ficha para aplicar dano ao personagem.");
  if (
    ![rawDamage, absorptionSuccesses].every(
      (v) => Number.isSafeInteger(v) && v >= 0,
    )
  )
    throw Error("Dano ou absorção inválidos.");
  return {
    ...c,
    hp: Math.max(
      0,
      c.hp -
        Math.max(
          0,
          rawDamage - calcAbsorptionReduction(absorptionSuccesses, sequence),
        ),
    ),
  };
}
export const emptyChaos: BeyondersChaosPool = {
  points: 0,
  processedRollIds: [],
  history: [],
};
export type ChaosRoll = { id: string; details: Record<string, unknown>; label?: string; rollerName?: string; createdAtMs?: number };

export function rollCorruption(roll: ChaosRoll) {
  const totals = roll.details.totals as Record<string, unknown> | undefined;
  const value = totals?.corrupcao ?? totals?.corruption ?? roll.details.corrupcao ?? roll.details.corruption;
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : 0;
}

export function collectNewChaosFromDiceLogs(pool: BeyondersChaosPool, logs: ChaosRoll[]) {
  if (pool.autoEnabled === false) return pool;
  const seen = new Set(pool.processedRollIds);
  const entries: BeyondersChaosPool["history"] = [];
  for (const roll of logs) {
    const delta = rollCorruption(roll);
    if (!delta || seen.has(roll.id) || (pool.autoAfter && (roll.createdAtMs ?? 0) <= pool.autoAfter.toMillis())) continue;
    seen.add(roll.id);
    const name = roll.details.characterName || roll.rollerName || "Mesa";
    entries.push({ id: roll.id, delta, label: `Corrupção de ${name}`, reason: roll.label ?? "", createdAtMs: roll.createdAtMs ?? 0 });
  }
  if (!entries.length) return pool;
  return {
    ...pool, points: pool.points + entries.reduce((sum, entry) => sum + entry.delta, 0),
    processedRollIds: [...seen],
    history: [...pool.history, ...entries].sort((a,b) => a.createdAtMs - b.createdAtMs).slice(-60),
  };
}
