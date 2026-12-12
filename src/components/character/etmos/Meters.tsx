"use client";
import { fatigue, limits, type Etmos } from "@/lib/systems/etmos";
export type Adjust = (key: "stress" | "effort" | "wounds", delta: number) => void;
export function Meters({
  d,
  onAdjust,
  proezas = false,
}: {
  d: Etmos;
  onAdjust?: Adjust;
  proezas?: boolean;
}) {
  const max = limits(d,proezas);
  const condition = d.dead ? "Morte" : d.wounds > max.wounds ? "Inconsciente" : "";
  return (
    <div className="et-meters">
      {(["stress", "effort", "wounds"] as const).map((k, index) => {
        const value = d[k],
          limit = k === "effort" ? 0 : max[k],
          label = ["Estresse", "Dados de Empenho", "Ferimentos"][index];
        return (
          <div className={"et-meter et-" + k} key={k}>
            <b>
              {label}{" "}
              <span className="font-mono-num">
                {value}
                {limit ? "/" + limit : ""}
              </span>{" "}
              {k === "stress" ? fatigue(d, proezas) : k === "wounds" ? condition : ""}
            </b>
            <div aria-hidden="true">
              {Array.from({ length: limit || Math.min(10, value) }, (_, i) => (
                <i
                  key={i}
                  className={i < value ? "ink" : ""}
                  style={{ height: k === "stress" ? Math.min(22, 8 + value) : undefined }}
                />
              ))}
            </div>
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
