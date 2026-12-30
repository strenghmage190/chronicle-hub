import type { DiceLogEntry } from "@/lib/v5/types";
import type { TableRoll } from "../devkit/ordemTable";

export function rollPayload(row: TableRoll, uid: string, name: string, characterId?: string) {
  const { actor, attribute, skill, dice, rolls, dt, total, outcome, keptIndex } = row;
  return {
    rollerUid: uid, rollerName: name, system: "ordem_paranormal" as const,
    rollType: "ordem_check", label: skill || attribute,
    summary: `${actor} · ${dice.formula} = ${total} · DT ${dt} · ${outcome}`,
    outcome: outcome.startsWith("Falha") ? "failure" : outcome.endsWith("crítico") ? "critical" : "success",
    details: { actor, ...(row.element && { element: row.element }), characterId, edition: dice.edition, attribute, skill, dice: rolls, diceSides: dice.faces,
      formula: dice.formula, total, difficulty: dt, verdict: outcome, keptIndex },
  };
}

export function rollRow(entry: DiceLogEntry, characterName?: string): import("../devkit/ordemTable").HistoryRow {
  const d = entry.details ?? {};
  const actor = typeof d.actor === "string" ? d.actor : characterName || entry.rollerName;
  const rolls = Array.isArray(d.dice) ? d.dice.filter(Number.isFinite) as number[] : [];
  const faces = Array.isArray(d.diceSides) && d.diceSides.every(Number.isInteger) ? d.diceSides as number[] : undefined;
  const formula = typeof d.formula === "string" ? d.formula : "";
  const check = entry.rollType === "ordem_check" || entry.rollType === "ordem_attack";
  const simplePool = check && faces?.every(n => n === 20) && /^\d+d20/i.test(formula);
  const keptIndex = typeof d.keptIndex === "number" ? d.keptIndex : simplePool && rolls.length
    ? rolls.indexOf(formula.includes("↓") ? Math.min(...rolls) : Math.max(...rolls)) : null;
  return {
    element: typeof d.element === "string" ? d.element : undefined,
    id: (entry.isSecret ? "s" : "p") + entry.id,
    actor, secret: !!entry.isSecret, skill: entry.label,
    attribute: typeof d.attribute === "string" ? d.attribute : entry.label,
    rolls, total: typeof d.total === "number" ? d.total : undefined,
    keptIndex,
    dt: typeof d.difficulty === "number" ? d.difficulty : undefined,
    dice: { formula, faces, edition: d.edition === "arquivo" && (check ? keptIndex != null : entry.rollType === "ordem_damage") ? "arquivo" : undefined },
    outcome: typeof d.verdict === "string" ? d.verdict : entry.summary,
  };
}

export function actionPayload(member: { uid: string; displayName: string }, edition: TableRoll["dice"]["edition"],
  actor: string, target: string, name: string, roll: import("../devkit/useThreatRoll").ThreatRoll) {
  const { formula, rolls, faces, total, difficulty, verdict, keptIndex, damage } = roll;
  const hit = verdict.startsWith("Sucesso");
  const result = verdict + (damage != null ? " · Dano " + damage : "");
  return {
    rollerUid: member.uid, rollerName: member.displayName, system: "ordem_paranormal" as const,
    rollType: verdict === "Dano" ? "ordem_damage" : "ordem_attack",
    label: name + " → " + target,
    summary: actor + " · " + name + " → " + target + " · " + formula + " = " + total + " · " + result,
    outcome: hit ? verdict.endsWith("crítico") ? "critical" : "success" : verdict.startsWith("Falha") ? "failure" : "event",
    details: { actor, ...(roll.element && { element: roll.element }), target, edition, formula, dice: rolls, diceSides: faces, total, difficulty, keptIndex, damage, verdict: result },
  };
}
