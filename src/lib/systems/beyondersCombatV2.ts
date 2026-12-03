import {
  calcAbsorptionReduction, calcMaxDeathClockTicks, combatResources, resolveCorruptionOverflow,
  type CombatRollContext,
} from "../../../packages/beyonders-sheet/combat";

export interface DamageInput {
  rawDamage: number;
  absorptionSuccesses?: number;
  ignoreSequenceScaling?: boolean;
  sanityDamage?: number;
  peDelta?: number;
}

export function combatAmount(value: number, signed = false) {
  if (!Number.isSafeInteger(value) || (!signed && value < 0)) throw new Error("Quantidade de combate inválida.");
  return value;
}

export function computeBeyondersDamageTransition(agent: Record<string, unknown>, input: DamageInput) {
  const { vitality, spirituality, sanity, sequence } = combatResources(agent);
  const successes = combatAmount(input.absorptionSuccesses ?? 0);
  const reducedDamage = input.ignoreSequenceScaling ? successes : calcAbsorptionReduction(successes, sequence);
  const finalDamage = Math.max(0, combatAmount(input.rawDamage) - reducedDamage);
  const previousHp = vitality.current;
  const nextHp = Math.max(0, previousHp - finalDamage);
  const enteredAgonia = nextHp === 0 && !(agent.character as { inAgonia?: boolean }).inAgonia;
  const patch: Record<string, number | boolean> = { vitality: nextHp };
  if (enteredAgonia) {
    const vigor = (agent.attributes as { vigor?: number } | undefined)?.vigor ?? 0;
    Object.assign(patch, { inAgonia: true, deathClockMaxTicks: calcMaxDeathClockTicks(vigor), deathClockTicks: 0 });
  }
  if (input.peDelta !== undefined) patch.spirituality = Math.min(spirituality.max, Math.max(0, spirituality.current + combatAmount(input.peDelta, true)));
  if (input.sanityDamage !== undefined) patch.sanity = Math.max(0, sanity.current - combatAmount(input.sanityDamage));
  return { patch, result: { previousHp, nextHp, reducedDamage, finalDamage, enteredAgonia } };
}

interface RollSymbols {
  sucessos?: number; corrupcao?: number; atuacao?: number; usedPower?: boolean;
  damageTotal?: number; finalDamageFormula?: string;
}

export function combatRollDetails(roll: RollSymbols, context?: CombatRollContext, formula?: string) {
  const { sucessos = 0, corrupcao = 0, atuacao = 0 } = roll;
  const actionKind = roll.usedPower && (!context || context.kind === "attack" || context.kind === "skill")
    ? "mythic_sync" : context?.kind ?? "skill";
  const damageFormula = roll.finalDamageFormula || formula;
  return {
    sucessos, corrupcao, atuacao, actionKind,
    corruptionOverflow: resolveCorruptionOverflow(sucessos, corrupcao),
    ...(context && { rollContext: { ...context, isMythicSync: Boolean(roll.usedPower) } }),
    ...(context?.kind === "absorption" && { absorptionReduction: calcAbsorptionReduction(sucessos, context.sequence) }),
    ...(context?.kind === "attack" && typeof roll.damageTotal === "number" && {
      damageTotal: roll.damageTotal, ...(damageFormula && { damageFormula }),
    }),
  };
}
