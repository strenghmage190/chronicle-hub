export const BEYONDERS_STARTING_BACKGROUNDS = 5;
export const BEYONDERS_STARTING_BACKGROUND_CAP = 3;
export const BEYONDERS_AWAKENING_ATTRIBUTE_POINTS = 4;

export const BEYONDERS_STARTING_SKILLS = {
  mundane: { budgets: [10, 7, 3], max: 2, maxOccultism: 1 },
  awakened: { budgets: [13, 9, 5], max: 3, maxOccultism: 3 },
} as const;

export function getAwakeningAttributeAllocation(groups: { priorityPoints: number; ratings: number[] }[]) {
  let used = 0;
  let hasMundaneBase = true;
  for (const { priorityPoints, ratings } of groups) {
    const maximumMundanePoints = ratings.reduce((sum, rating) => sum + Math.min(3, rating) - 1, 0);
    if (maximumMundanePoints < priorityPoints) hasMundaneBase = false;
    used += Math.max(0, ratings.reduce((sum, rating) => sum + rating - 1, 0) - priorityPoints);
  }
  return { remaining: BEYONDERS_AWAKENING_ATTRIBUTE_POINTS - used, hasMundaneBase };
}

export const BEYONDERS_ANIMAL_MOLD_BONUSES = {
  'Predador Ápice': { forca: 1, vigor: 1 },
  'Predador Astuto': { destreza: 1, percepcao: 1 },
  'Sobrevivente Adaptável': { raciocinio: 1, autocontrole: 1 },
} as const;
