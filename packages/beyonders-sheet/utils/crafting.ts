export function getDifficultyModifier(masteryLevel: number) {
  const level = Math.max(0, Math.min(5, Math.floor(masteryLevel || 0)))
  return {
    speedMult: Math.max(0.4, 1.0 - (level * 0.12)),
    zoneSizeMult: 1.0 + (level * 0.2),
    stabilityBonus: level * 5,
    magnetRange: level * 2
  }
}
