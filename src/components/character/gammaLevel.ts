import { progression, skillCap, step, tier, type Gamma } from "./gamma";

// Gamma p. 110. Só conceda treino ao cruzar um patamar, sem recriar pontos já gastos em fichas antigas.
export function rewards(level: number) {
  return {
    powers: [2, 5, 8].filter(n => level >= n).length,
    specializations: [4, 7, 10].filter(n => level >= n).length,
  };
}

export function promote(g: Gamma, m: {level:number; pv:number; pd:number}, values: Record<string,number>, level = m.level + 1) {
  if (g.pending || level > 10 || level < 1 || !Number.isInteger(level)) return null;
  const previous = Math.max(g.trainingTier, tier(m.level));
  const rank = tier(level);
  const fields: Record<string,number> = {"meters.level": level, "meters.rank": rank, ...progression(g, {...m,level}, values)};
  return {
    patch: {trainingTier: Math.max(previous,rank), trainingPoints: g.trainingPoints + 6 * Math.max(0,rank-previous)},
    fields,
  };
}

export function trainSkill(g: Gamma, level: number, name: string, die: number) {
  if (g.pending || !g.trainingPoints || level < 3 || die >= skillCap(tier(level), false)
      || (g.vocation === "Perito" && name === g.specialty)) return null;
  return {trainingPoints: g.trainingPoints - 1, die: step(die, 1)};
}

export function levelReward(level: number) {
  return ["Seis passos em perícias","Habilidade de especialização","Poder geral"][level % 3];
}
