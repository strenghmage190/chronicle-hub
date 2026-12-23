export function damageTrack(max: number, superficial: number, aggravated: number) {
  const safeMax = Math.max(1, max);
  const impaired = superficial + aggravated >= safeMax;
  const remaining = Math.max(0, safeMax - superficial - aggravated);
  const boxes = Array.from({ length: safeMax }, (_, idx) => {
    if (idx < aggravated) return "aggravated" as const;
    if (idx < aggravated + superficial) return "superficial" as const;
    return "empty" as const;
  });
  return { safeMax, impaired, remaining, boxes, superficial, aggravated };
}

export function humanityTrack(humanity: number, stains: number, humanityImpaired: boolean) {
  const degenerating = humanityImpaired || humanity + stains > 10;
  const boxes = Array.from({ length: 10 }, (_, idx) => {
    const position = idx + 1;
    const isHumanity = position <= humanity;
    const isStained = position > 10 - stains;
    const isCollision = isHumanity && isStained;
    return { position, isHumanity, isStained, isCollision };
  });
  return { degenerating, boxes };
}
