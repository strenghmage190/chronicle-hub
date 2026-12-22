import { ATTRIBUTES, SKILLS } from "@/lib/v5/constants";
import type { V5RollResult } from "./engine";

export function tableVerdict(result: V5RollResult, free: boolean, spent: boolean) {
  const { successes, difficulty, outcome } = result;
  const labels = {
    messy_critical: "Crítico bestial",
    critical: "Crítico",
    bestial_failure: "Falha bestial",
    success: "Sucesso",
    failure: "Falha",
  };
  const title = free ? "DT livre" : labels[outcome];
  return {
    title,
    outcome: free ? "free" : outcome,
    summary:
      successes +
      " sucesso(s) · " +
      title +
      (free ? "" : " · DT " + difficulty) +
      (spent ? " · 1 Vontade" : ""),
  };
}

export function tableDestination(master: boolean, secret: boolean, local: boolean) {
  return local ? "Local" : master && secret ? "Secreta" : "Pública";
}

export function examplePool(text: string) {
  const clean = text.replaceAll("*", "");
  const match = clean.match(
    /(?:parada(?: de dados)?|teste(?: de)?|rolagem)\s*:\s*([^|;\n]+?)(?:\s+-\s+|$|[|;\n])/i,
  );
  const pool = (match?.[1] ?? clean.match(/\b\d{1,2}d10\b/i)?.[0] ?? "").trim();
  if (!pool || /^(?:nenhum|n\/a|não se aplica|—)/i.test(pool)) return;
  const count = pool.match(/^(\d{1,2})d10\b/i);
  return { label: pool.slice(0, 115), v5Pool: count ? Math.min(30, Number(count[1])) : undefined };
}

export function exampleSettings(
  example: string,
  options: readonly { label: string; value?: number | null }[],
) {
  const dt = example.match(/\b(?:dif\.?|dificuldade|dt)\s*:?\s*(\d{1,2})\b/i);
  const terms = example
    .split("(")[0]
    .split("+")
    .map((term) => term.trim().toLowerCase());
  const values = terms.map((term) => {
    const def = [...ATTRIBUTES, ...SKILLS].find((item) =>
      item.aliases?.some((alias) => alias.toLowerCase() === term),
    );
    return options.find((option) => option.label.toLowerCase() === (def?.label.toLowerCase() ?? term))?.value;
  });
  return {
    difficulty: dt ? Math.min(12, Number(dt[1])) : undefined,
    pool: values.every((value) => typeof value === "number")
      ? Math.max(
          1,
          values.reduce((a, b) => a + b, 0),
        )
      : undefined,
  };
}
