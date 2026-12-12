export function rollEtmos(bonus: number, difficulty: number, rng = Math.random) {
  if (!Number.isSafeInteger(bonus) || !Number.isSafeInteger(difficulty))
    throw Error("Confira o bônus e a dificuldade.");
  const dice = [1 + Math.floor(6 * rng()), 1 + Math.floor(6 * rng())];
  const total = dice[0] + dice[1] + bonus;
  return { dice, total, bonus, difficulty, success: total >= difficulty };
}
export function rerollEtmos(roll: ReturnType<typeof rollEtmos>, index: 0 | 1, rng = Math.random) {
  const rolled = 1 + Math.floor(6 * rng());
  const dice = roll.dice.slice();
  dice[index] = Math.max(rolled, dice[index]);
  const total = dice[0] + dice[1] + roll.bonus;
  return { ...roll, dice, rolled, total, success: total >= roll.difficulty };
}
export function winsContest(
  total: number,
  attribute: number,
  opponent: number,
  otherAttribute: number,
  initiator: boolean,
) {
  return total !== opponent
    ? total > opponent
    : attribute !== otherAttribute
      ? attribute > otherAttribute
      : initiator;
}
