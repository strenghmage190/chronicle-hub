import { Minus, Plus } from "lucide-react";
import { ORDEM_MEMBRANE_RULES as stages } from "@/lib/systems/ordemRules";
import { ShieldSeal } from "./OrdemShieldSeal";
import type { Pressure } from "./ordemShield";

const cracks = [
  "M0 34L-13 20-21 22-41 1M-13 20-9 12-14 0",
  "M0 34L30 26 41 12 66 15 96 0M41 12 47 0M30 26 65 32 88 25",
  "M0 34L-48 30-74 11-110 16-157 0M-74 11-79 0M-48 30-99 33-149 20-219 26",
  "M0 34L64 39 131 17 161 27 201 14 264 17M131 17 147 1M201 14 206 1M-149 20-189 3-208 0",
];

export function PressureBar({ pressure, set }: { pressure: Pressure; set: (patch: Partial<Pressure>) => void }) {
  const { current, limit, membrane } = pressure;
  const full = current === limit;
  return <section className="ol-sheet osh-pressure" aria-label="Estado da cena">
    <div className="osh-glass">
      <div className="osh-status"><ShieldSeal name="membrana" />
        <div>Membrana<strong aria-live="polite">{stages[membrane].label}</strong></div>
      </div>
      <div className="osh-track" role="group" aria-label="Membrana">
        {stages.map(({ label, state, summary }) => <button key={state} title={summary}
          aria-label={label} aria-pressed={state === membrane} onClick={() => set({ membrane: state })}>
          {state === membrane && <svg aria-hidden="true" viewBox="-50 0 100 48" preserveAspectRatio="none">
            {cracks.slice(0, state).map(d => <path key={d} d={d} pathLength="1" />)}
          </svg>}
          <i aria-hidden="true" /><span>{label}</span>
        </button>)}
      </div>
    </div>
    <div className="osh-clock" data-full={full}>
      <div className="osh-status"><ShieldSeal name="temporal" /><div>Urgência
        <strong role="status">{full ? "Esgotada" : current + "/" + limit}</strong></div>
      </div>
      <button aria-label="Recuar urgência" disabled={!current} onClick={() => set({ current: current - 1 })}><Minus size={17}/></button>
      <div className="osh-ticks" role="meter" aria-label="Urgência" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={current}>
        {Array.from({ length: limit }, (_, i) => <i key={i} data-lit={current > i} />)}
      </div>
      <button aria-label="Avançar urgência" disabled={full} onClick={() => set({ current: current + 1 })}><Plus size={17}/></button>
      <label>Limite<select value={limit} onChange={e => set({ limit: Number(e.target.value) })}>
        {[2,3,4,5,6,7,8].map(n => <option key={n}>{n}</option>)}
      </select></label>
    </div>
  </section>;
}
