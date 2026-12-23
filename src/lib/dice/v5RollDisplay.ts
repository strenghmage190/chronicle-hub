import type { DiceLogEntry } from "@/lib/v5/types";
import { WOD_DICE_SYMBOLS } from "@/lib/v5/wodAssets";

export const v5Outcomes = {
  success: { title: "Sucesso", seal: WOD_DICE_SYMBOLS.success },
  critical: { title: "Crítico", seal: WOD_DICE_SYMBOLS.crit },
  messy_critical: { title: "Crítico bestial", seal: WOD_DICE_SYMBOLS.messyCrit },
  bestial_failure: { title: "Falha bestial", seal: WOD_DICE_SYMBOLS.bestialFail },
  failure: { title: "Falha", seal: null },
  free: { title: "DT livre", seal: null },
};

export function v5PairNote(normal: number[], hunger: number[]) {
  const tens = [...normal, ...hunger].filter(value => value === 10).length;
  if (!tens) return "";
  if (tens === 1) return "10 sem par · 1 sucesso";
  const pairs = Math.floor(tens / 2);
  return (pairs === 1 ? "1 par de 10" : pairs + " pares de 10") +
    " · +" + pairs * 2 + " sucessos já incluídos" + (tens % 2 ? " · 10 sem par" : "");
}

const isFace = (n: unknown): n is number =>
  typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 10;

function faces(raw: unknown) {
  return Array.isArray(raw) && raw.every(isFace) ? raw : [];
}

export function v5RollDisplay(entry: DiceLogEntry) {
  const d = entry.details;
  const rouse = entry.rollType === "v5_rouse";
  const normal = faces(d?.normalDice);
  const hunger = rouse && isFace(d?.die) ? [d.die] : faces(d?.hungerDice);
  const score = typeof d?.successes === "number" ? d.successes : undefined;
  const difficulty = typeof d?.difficulty === "number" ? d.difficulty : undefined;
  const outcome = difficulty === 0 && score !== undefined ? "free" : entry.outcome;
  const verdict = Object.hasOwn(v5Outcomes, outcome) ? v5Outcomes[outcome as keyof typeof v5Outcomes] : undefined;
  const margin = score !== undefined && difficulty && outcome !== "free" ? score - difficulty : undefined;
  const summary = score === undefined || !verdict ? entry.summary :
    [score + (score === 1 ? " sucesso" : " sucessos"),
      margin !== undefined && "DT " + difficulty,
      margin !== undefined && "Margem " + (margin >= 0 ? "+" : "") + margin,
    ].filter(Boolean).join(" · ");
  return { normal, hunger, verdict, outcome, summary, pairNote: rouse ? "" : v5PairNote(normal, hunger) };
}

export function rollMillis(entry: DiceLogEntry) {
  const ts = entry.createdAt as { toMillis?: () => number; seconds?: number } | undefined;
  if (typeof ts?.toMillis === "function") return ts.toMillis();
  if (typeof ts?.seconds === "number") return ts.seconds * 1000;
  return 0;
}
