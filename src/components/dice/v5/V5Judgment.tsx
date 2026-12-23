import type { V5RollResult } from "@/lib/dice/engine";
import { tableVerdict } from "@/lib/dice/v5Table";
import { pairedDice } from "@/lib/v5/nightRituals";
import { WOD_DICE_SYMBOLS } from "@/lib/v5/wodAssets";
import { DiceFace } from "../DiceFace";

const seals = {
  success: WOD_DICE_SYMBOLS.success,
  critical: WOD_DICE_SYMBOLS.crit,
  messy_critical: WOD_DICE_SYMBOLS.messyCrit,
  bestial_failure: WOD_DICE_SYMBOLS.bestialFail,
  failure: null,
  free: null,
};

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
  const { title } = tableVerdict(result, free, false);
  const outcome = free ? "free" : result.outcome;
  const seal = seals[outcome];
  const groups = pairedDice(normalDice, hungerDice);
  const pairs = groups.filter(group => group.length === 2).length;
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
      ) : pairs > 0 && (
        <p className="v5-verdict-detail">
          {pairs === 1 ? "1 par de 10" : pairs + " pares de 10"} · +{pairs * 2} sucessos já incluídos
          {outcome === "messy_critical" && " · 10 de Fome"}
        </p>
      )}
    </>
  );
}
