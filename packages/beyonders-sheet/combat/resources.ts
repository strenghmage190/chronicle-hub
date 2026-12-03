import { caminhosData } from "../data/beyonders-data";
import { computeDerivedFromPrimary } from "../utils/calculations";
import { getPrimaryPathway } from "../styles/css/novo/app/utils/characterMapping";
import { characterData as fallbackData } from "../styles/css/novo/app/data/characterData";

export function combatResources(agent: Record<string, any>, activePrimary = getPrimaryPathway(agent)) {
    const ch = agent.character ?? {};
    const attrs = agent.attributes ?? {};
    const normActivePrimary = (activePrimary || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const isBoon = normActivePrimary === 'CAMINHO DO DEVORADOR' || normActivePrimary === 'CAMINHO DO PATRIARCA';
    const sequence = isBoon ? (ch.boonSequence ?? 9) : (ch.sequence ?? 9);
    const pathwayData = caminhosData.find((p) => p.pathway === activePrimary);
    let maxVitality = ch.maxVitality ?? fallbackData.vitality.max;
    let maxSpirituality = ch.maxSpirituality ?? fallbackData.spirituality.max;
    const manualMaxVitality = typeof (ch as any).customMaxVitality === 'number' ? (ch as any).customMaxVitality : null;
    const manualMaxSpirituality = typeof (ch as any).customMaxSpirituality === 'number' ? (ch as any).customMaxSpirituality : null;
    if (pathwayData) {
      try {
        // Ensure sequence is always a number (undefined → seq 9 = starting level)
        const derived = computeDerivedFromPrimary(
          {
            attributes: attrs,
            character: { ...ch, sequence },
            protections: agent.protections ?? [],
          } as any,
          pathwayData,
        );
        // Guard against NaN (e.g. from missing attributes)
        if (manualMaxVitality == null && typeof derived.maxVitality === 'number' && !isNaN(derived.maxVitality) && derived.maxVitality > 0)
          maxVitality = derived.maxVitality;
        if (manualMaxSpirituality == null && typeof derived.maxSpirituality === 'number' && !isNaN(derived.maxSpirituality) && derived.maxSpirituality > 0)
          maxSpirituality = derived.maxSpirituality;
      } catch { /* keep stored values as fallback */ }
    }

    if (manualMaxVitality != null && manualMaxVitality > 0) {
      maxVitality = manualMaxVitality;
    }
    if (manualMaxSpirituality != null && manualMaxSpirituality > 0) {
      maxSpirituality = manualMaxSpirituality;
    }

    // Vitality: default current to max if never stored (new character)
    const vitCurrent = typeof ch.vitality === 'number' && !isNaN(ch.vitality)
      ? Math.min(ch.vitality, maxVitality)
      : maxVitality;
    const vitality = { current: vitCurrent, max: maxVitality };

    // Spirituality: same pattern
    const spiCurrent = typeof ch.spirituality === 'number' && !isNaN(ch.spirituality)
      ? Math.min(ch.spirituality, maxSpirituality)
      : maxSpirituality;
    const spirituality = { current: spiCurrent, max: maxSpirituality };
    const maxSanity = ch.maxSanity ?? ch.sanity ?? 0;
    return { vitality, spirituality, sanity: { current: Math.min(ch.sanity ?? maxSanity, maxSanity), max: maxSanity }, primaryPathway: activePrimary, sequence };
}

export { resolveDynamicGuard, getSequenceAbsorptionFactor, calcAbsorptionReduction,
  resolveCorruptionOverflow, resolveCriticalHit, resolveMythicSync } from "../utils/combatLogic";
export type { GuardStance } from "../utils/combatLogic";
export { calcMaxDeathClockTicks } from "../utils/agoniaLogic";
