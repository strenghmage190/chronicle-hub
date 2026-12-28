import { useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { RollStage } from "../devkit/OrdemRollModal";
import { fearState } from "./gammaFear";
import type { Result } from "./gamma";

const modes = ["Normal", "Cinema", "Rápido"] as const;

function preference(key: string, value?: string) {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    else return localStorage.getItem(key);
  } catch {
    /* A rolagem funciona sem armazenamento local. */
  }
}

export function GammaStage({ result, controls }: { result: Result; controls?: ReactNode }) {
  const [take, replay] = useState(0);
  const [mode, setMode] = useState(() => modes.find((m) => m === preference("gamma-roll-mode")) ?? modes[0]);
  const { rolls, faces, discard, fear, fearBonus, fearDie, outcome, total, dt } = result;
  const state = fearBonus ? "gold" : fearState(rolls, fear, discard);
  const waiting = faces.length === 4 && discard < 0;
  const critical = outcome === "Sucesso crítico";
  const delta = total - dt;
  const quick = mode === "Rápido";
  return (
    <div
      className="gx-show"
      data-mode={mode}
      data-scene={state}
      data-critical={critical && !waiting}
      data-fx={quick ? "off" : undefined}
    >
      <div className="gx-playback">
        {modes.map((m) => (
          <button
            key={m}
            aria-pressed={m === mode}
            onClick={() => {
              preference("gamma-roll-mode", m);
              setMode(m);
            }}
          >
            {m}
          </button>
        ))}
        <button
          aria-label="Repetir animação"
          title="Repetir animação sem rolar novamente"
          onClick={() => {
            if (quick) setMode("Normal");
            replay((t) => t + 1);
          }}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      <div key={take} className="gx-take">
        <RollStage
          edition="vigilia"
          attr={result.attr}
          faceted
          faces={faces}
          rolls={rolls}
          result={{ total, keptIndex: null }}
          gamma={{ fear, die: fearDie, bonus: fearBonus, discard }}
        />
        <div className="gx-verdict" aria-live="polite">
          {waiting ? (
            "Escolha um descarte"
          ) : (
            <>
              <strong>{outcome}</strong>
              <span>
                {total} / DT {dt} · {delta > 0 ? "+" : ""}
                {delta}
              </span>
            </>
          )}
        </div>
      </div>
      {controls}
    </div>
  );
}
