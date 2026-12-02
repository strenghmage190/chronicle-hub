interface Resource { current: number; max: number }
export function combatResources(agent: Record<string, unknown>, pathway?: string): {
  vitality: Resource; spirituality: Resource; sanity: Resource; primaryPathway: string; sequence: number;
};
