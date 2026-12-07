export type ConditionDeadline = { label:string; anchor:string; round:number; due?:boolean };
export function nextDeadline(label:string, anchor:string, round:number, order:string[], current:string): ConditionDeadline {
  return {label, anchor, round:round + Number(order.indexOf(anchor) <= order.indexOf(current))};
}
export function markDue<T extends { deadlines?:ConditionDeadline[] }>(row:T, round:number, anchor:string):T {
  if (!row.deadlines?.some(d=>!d.due && (round>d.round || (round===d.round && d.anchor===anchor)))) return row;
  return {...row, deadlines:row.deadlines.map(d => round>d.round || (round===d.round && d.anchor===anchor) ? {...d,due:true}:d)};
}
