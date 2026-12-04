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
    combatants: finished
      ? session.combatants.map((c) => ({
          ...c,
          previousRound: { round: session.round, acted: c.actedThisPhase, guard: c.guardValue },
          actedThisPhase: false,
          guardValue: 0,
        }))
      : session.combatants,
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
export type ChaosRoll = { id: string; details: Record<string, unknown> };
export function collectNewChaosFromDiceLogs(
  pool: BeyondersChaosPool,
  logs: ChaosRoll[],
) {
  const seen = new Set(pool.processedRollIds);
  let points = pool.points;
  for (const roll of logs) {
    const c = roll.details.corrupcao;
    if (
      typeof c !== "number" ||
      !Number.isSafeInteger(c) ||
      c <= 0 ||
      seen.has(roll.id)
    )
      continue;
    points += c;
    seen.add(roll.id);
  }
  return points === pool.points
    ? pool
    : { ...pool, points, processedRollIds: [...seen] };
}
