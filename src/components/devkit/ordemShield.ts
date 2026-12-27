export function initialPressure(critical: boolean) {
  return { membrane: critical ? 4 : 0, current: critical ? 4 : 1, limit: 4 };
}
export type Pressure = ReturnType<typeof initialPressure>;

export function changePressure(state: Pressure, patch: Partial<Pressure>): Pressure {
  const limit = Math.min(8, Math.max(2, patch.limit ?? state.limit));
  return {
    limit,
    current: Math.min(limit, Math.max(0, patch.current ?? state.current)),
    membrane: Math.min(4, Math.max(0, patch.membrane ?? state.membrane)),
  };
}
