export type ConditionDeadline = { label: string; anchor: string; round: number; due?: boolean };
export function nextDeadline(
  label: string,
  anchor: string,
  round: number,
  order: string[],
  current: string,
): ConditionDeadline {
  return { label, anchor, round: round + Number(order.indexOf(anchor) <= order.indexOf(current)) };
}
export function markDue<T extends { deadlines?: ConditionDeadline[] }>(
  row: T,
  round: number,
  anchor: string,
): T {
  const expires = (d: ConditionDeadline) => !d.due && round >= d.round && d.anchor === anchor;
  if (!row.deadlines?.some(expires)) return row;
  return { ...row, deadlines: row.deadlines.map((d) => (expires(d) ? { ...d, due: true } : d)) };
}
