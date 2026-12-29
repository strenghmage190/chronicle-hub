import "./v20-health-track.css";
import { V20_HEALTH_LEVELS, type V20HealthDamage } from "@/lib/systems/v20";

const HEALTH_BOX_GLYPH = {
  none: { symbol: "", title: "Ileso", next: "Contusão" },
  bashing: { symbol: "/", title: "Contusão", next: "Letal" },
  lethal: { symbol: "X", title: "Letal", next: "Agravado" },
  aggravated: { symbol: "*", title: "Agravado", next: "Ileso" },
};

export function V20HealthTrack({
  boxes,
  canEdit,
  onCycle,
}: {
  boxes: V20HealthDamage[];
  canEdit: boolean;
  onCycle: (index: number) => void;
}) {
  return V20_HEALTH_LEVELS.map(({ index, label, penalty }) => {
    const state = boxes[index] ?? "none";
    const { symbol, title, next } = HEALTH_BOX_GLYPH[state];
    return (
      <div key={index} className="v20-health-row" data-wounded={state !== "none"}>
        <span>{label}</span>
        <span className="font-mono-num">{penalty !== null && `(${penalty})`}</span>
        <button
          type="button"
          disabled={!canEdit}
          onClick={() => onCycle(index)}
          aria-label={`${label} · ${title}${canEdit ? " · Marcar como " + next : ""}`}
          title={canEdit ? `${title} → ${next}` : title}
          className="font-mono-num"
        >
          {symbol}
        </button>
      </div>
    );
  });
}
