interface Resource { current: number; max: number }
export function combatResources(agent: Record<string, unknown>, pathway?: string): {
  vitality: Resource; spirituality: Resource; sanity: Resource; primaryPathway: string; sequence: number;
};

export type GuardStance = "esquiva" | "aparo" | "muralha";
export interface CombatRollContext {
  kind: "attack" | "guard" | "absorption" | "ritual" | "skill" | "mythic_sync";
  sequence: number;
  attackName?: string;
  guardStance?: GuardStance;
  isMythicSync?: boolean;
}
export function resolveDynamicGuard(stance: GuardStance, agent: object): {
  pool: number; stanceLabel: string; attributeDice: number; skillDice: number; attributeName: string; skillName: string;
};
export function getSequenceAbsorptionFactor(sequence: number): number;
export function calcAbsorptionReduction(successes: number, sequence: number): number;
export function resolveCorruptionOverflow(successes: number, corruption: number): boolean;
export function resolveCriticalHit(successes: number, guard: number): boolean;
export function resolveMythicSync(agent: object, primary: string, secondary: string, useSecondAttribute?: boolean): {
  instintoDice: number; arcanoDice: number; whisperCost: number; willCost: number; totalPool: number;
  secondAttrName?: string; secondAttrValue?: number;
};
export function calcMaxDeathClockTicks(vigor: number): number;
