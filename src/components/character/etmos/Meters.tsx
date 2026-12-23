"use client";
import { ResourceAdjust } from "@/components/ui/ResourceAdjust";
import { fatigue, limits, type Etmos } from "@/lib/systems/etmos";
export type Adjust = (key: "stress" | "effort" | "wounds", delta: number) => void;
export function Meters({
  d,
  onAdjust,
  proezas = false,
  onStress,
  compact,
}: {
  d: Etmos;
  onAdjust?: Adjust;
  compact?: boolean;
  onStress?: (value: number) => void;
  proezas?: boolean;
}) {
  const max = limits(d, proezas);
  const condition = d.dead ? "Morte" : d.wounds > max.wounds ? "Inconsciente" : "";
  return (
    <div className="et-meters">
      {(["stress", "effort", "wounds"] as const).map((k, index) => {
        const value = d[k],
          limit = k === "effort" ? 0 : max[k],
          label = ["Estresse", "Dados de Empenho", "Ferimentos"][index];
        if (compact && onAdjust) return (
          <ResourceAdjust key={k} label={label} current={value} max={limit || undefined} allowOverflow
            hint={k==="stress" ? fatigue(d,proezas) || "Normal" : k==="wounds" ? condition : ""}
            onDelta={delta=>onAdjust(k,delta)}>
            <span className={"mini-etmos-track et-"+k} aria-hidden>
              {Array.from({length:limit || Math.min(10,value)},(_,i)=>
                <i key={i} className={i<value?"ink":""} />)}
            </span>
          </ResourceAdjust>
        );
        return (
          <div className={"et-meter et-" + k} key={k}>
            <b>
              {label}{" "}
              <span className="font-mono-num">
                {value}
                {limit ? "/" + limit : ""}
              </span>{" "}
              {k === "stress" ? "· " + (fatigue(d, proezas) || "Normal") : k === "wounds" ? condition : ""}
            </b>
            {k === "stress" && onStress ? (
              <div className="ez-stress" data-high={value >= limit}>
                {Array.from({ length: limit }, (_, i) => {
                  const target = value === i + 1 ? i : i + 1;
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-label={"Definir Estresse em " + target}
                      aria-pressed={i < value}
                      onClick={() => onStress(target)}
                    >
                      <i className={i < value ? "ink" : ""} style={{ height: Math.min(22, 8 + value) }} />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div aria-hidden="true">
                {Array.from({ length: limit || Math.min(10, value) }, (_, i) => (
                  <i
                    key={i}
                    className={i < value ? "ink" : ""}
                    style={{ height: k === "stress" ? Math.min(22, 8 + value) : undefined }}
                  />
                ))}
              </div>
            )}
            {onAdjust && (
              <>
                <button
                  type="button"
                  disabled={!value}
                  aria-label={"Diminuir " + label}
                  onClick={() => onAdjust(k, -1)}
                >
                  −
                </button>
                <button type="button" aria-label={"Aumentar " + label} onClick={() => onAdjust(k, 1)}>
                  +
                </button>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
