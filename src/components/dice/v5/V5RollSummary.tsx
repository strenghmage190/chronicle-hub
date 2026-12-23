import { v5RollDisplay } from "@/lib/dice/v5RollDisplay";
import type { DiceLogEntry } from "@/lib/v5/types";
import { V5Die } from "./V5Die";
import "./v5-summary.css";

export function V5RollSummary({ entry, preview = false, showDice = true }: {
  entry: DiceLogEntry;
  preview?: boolean;
  showDice?: boolean;
}) {
  const { verdict, summary, outcome, normal, hunger, pairNote } = v5RollDisplay(entry);
  const dice = [...hunger, ...normal];
  const limit = preview ? 8 : dice.length;
  const d = entry.details;
  const effects = [
    d?.bloodSurge === true && "Surto de Sangue",
    d?.rerolledWithWillpower === true && "Rerrolagem · 1 Vontade",
    d?.tributo === "hunger" && "+1 Fome",
    d?.tributo === "stains" && "+1 Mancha",
    typeof d?.compulsion === "string" && d.compulsion,
  ].filter(Boolean);

  return (
    <span className="v5-roll-summary" data-outcome={outcome}>
      <span className="v5-roll-line">
        {verdict?.seal && <img src={verdict.seal} alt="" />}
        {verdict && <b>{verdict.title}</b>}
        <span>{summary}</span>
      </span>
      {showDice && dice.length > 0 && <span className="v5-roll-faces">
        {dice.slice(0, limit).map((value, index) =>
          <V5Die key={index} value={value} hunger={index < hunger.length} small locked={false} />)}
        {dice.length > limit && <span>+{dice.length - limit}</span>}
      </span>}
      {pairNote && <span className="v5-pair-note">{pairNote}</span>}
      {!preview && effects.length > 0 && <span>{effects.join(" · ")}</span>}
    </span>
  );
}
