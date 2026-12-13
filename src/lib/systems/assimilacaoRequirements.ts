export function meetsAssimilacaoTraitRequirement(
  requirement: string | undefined,
  ratings: Map<string, number>,
): boolean {
  if (!requirement?.trim()) return true;
  return requirement.split(" e ").every((clause) => {
    const match = clause.match(/^(.+) (\d+)\+$/);
    return (
      Boolean(match) &&
      match![1]
        .split(" ou ")
        .some((label) => (ratings.get(label.trim()) ?? 0) >= Number(match![2]))
    );
  });
}
