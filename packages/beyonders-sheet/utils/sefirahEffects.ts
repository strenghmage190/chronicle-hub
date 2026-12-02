import type { Character } from '../types';

export interface SefirahRollContext {
  rollMode?: 'narrative' | 'quick';
  usesBeyonderPower?: boolean;
}

export interface SefirahAutoRollModifiers {
  autoBonusAtrib: number;
  autoBonusPericia: number;
  extraCorrupcao: number;
  notes: string[];
}

export const computeSefirahAutoRollModifiers = (
  character?: Character,
  context?: SefirahRollContext
): SefirahAutoRollModifiers => {
  const base: SefirahAutoRollModifiers = {
    autoBonusAtrib: 0,
    autoBonusPericia: 0,
    extraCorrupcao: 0,
    notes: [],
  };

  if (!character?.sefirahId) return base;

  const masteryLevel = Number(character.sefirahMasteryLevel || character.sefirahState?.masteryLevel || 1);

  // Chaos Sea - level 4 passive (Atencao Cosmica): +1 Corrupcao automatica em uso de poder Beyonder.
  if (character.sefirahId === 'chaos_sea' && masteryLevel >= 4 && context?.usesBeyonderPower) {
    base.extraCorrupcao += 1;
    base.notes.push('Atencao Cosmica: +1 Corrupcao automatica nesta rolagem.');
  }

  return base;
};

export const getSefirahMasteryLevel = (character?: Character): number => {
  if (!character) return 0;
  return Number(character.sefirahMasteryLevel || character.sefirahState?.masteryLevel || 0);
};
