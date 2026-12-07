import type { ConditionDeadline } from "@/lib/systems/conditionTurns";

export function ConditionDuration({
  labels,
  deadlines = [],
  anchors,
  change,
}: {
  labels: string[];
  deadlines?: ConditionDeadline[];
  anchors: { id: string; name: string }[];
  change(label: string, anchor: string): void;
}) {
  return (
    <div className="scene-form">
      {labels.map((label) => {
        const d = deadlines.find((x) => x.label === label);
        return (
          <label key={label}>
            {label}
            <select value={d?.anchor ?? ""} onChange={(e) => change(label, e.target.value)}>
              <option value="">Até remover</option>
              {anchors.map((a) => (
                <option key={a.id} value={a.id}>
                  Até o início de {a.name}
                </option>
              ))}
            </select>
            {d && <small>{d.due ? "Revisão pendente" : `Rodada ${d.round}`}</small>}
          </label>
        );
      })}
    </div>
  );
}
