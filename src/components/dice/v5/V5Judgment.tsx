import type { V5RollResult } from "@/lib/dice/engine";
import { v5Outcomes, v5PairNote } from "@/lib/dice/v5RollDisplay";
import { pairedDice } from "@/lib/v5/nightRituals";
import { DiceFace } from "../DiceFace";

interface JudgmentProps {
  result: V5RollResult;
  free: boolean;
  rerollNote?: string;
  selecting: boolean;
  selected: number[];
  onToggle: (index: number) => void;
}

export function V5Judgment({ result, free, rerollNote, selecting, selected, onToggle }: JudgmentProps) {
  const { successes, difficulty, normalDice, hungerDice } = result;
  const outcome = free ? "free" : result.outcome;
  const { title, seal } = v5Outcomes[outcome];
  const groups = pairedDice(normalDice, hungerDice);
  const pairNote = v5PairNote(normalDice, hungerDice);
  const margin = successes - difficulty;

  return (
    <>
      <div role="status" data-stamp={outcome}>
        <strong>{successes}</strong>
        <div>
          <h3>{title}</h3>
          <p>
            {successes === 1 ? "1 sucesso" : successes + " sucessos"}
            {!free && <> · DT {difficulty} · Margem {margin >= 0 ? "+" : ""}{margin}</>}
            {rerollNote && " · " + rerollNote}
          </p>
        </div>
        {seal && <span className="v5-verdict-seal" aria-hidden="true"><img alt="" src={seal} /></span>}
      </div>
      <div className="noir-dice">
        {groups.map((group, i) => (
          <span key={i} data-pair={group.length === 2 ? (group.some(d => d.hunger) ? "blood" : "brass") : undefined}>
            {group.map(({ face, index, hunger }, j) => {
              const decisive = hunger && ((outcome === "bestial_failure" && face === 1) ||
                (outcome === "messy_critical" && face === 10));
              const label = (hunger ? "Fome " : "Normal ") + (index + 1) + " · " + face;
              return (
                <span key={String(hunger) + index} className="v5-cast" data-decisive={decisive || undefined}
                  style={{ animationDelay: Math.min(130, Math.round(46 * Math.sqrt(i)) + j * 18) + "ms" }}>
                  <DiceFace value={face} kind={hunger ? "v5-hunger" : "v5-normal"}
                    selectable={selecting} selected={!hunger && selected.includes(index)}
                    title={hunger && selecting ? "Dados de Fome não podem ser rerrolados" : label}
                    onToggleSelect={() => onToggle(index)} />
                </span>
              );
            })}
          </span>
        ))}
      </div>
      {outcome === "bestial_failure" ? (
        <p className="v5-verdict-detail">Falha com 1 em dado de Fome</p>
      ) : pairNote && (
        <p className="v5-verdict-detail">
          {pairNote}
          {outcome === "messy_critical" && " · 10 de Fome"}
        </p>
      )}
    </>
  );
}
