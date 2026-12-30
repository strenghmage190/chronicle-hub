import { useState, type CSSProperties } from "react";

const engravings: Record<string, string> = {
  Medo: "M0 16Q40 -10 80 16Q40 42 0 16 M0 16Q40 2 80 16Q40 30 0 16 M32 16a8 8 0 1 0 16 0a8 8 0 1 0 -16 0 M40 10V22 M10 12L5 5 M70 12L75 5",
  Sangue: "M0 18L13 15 18 18 26 6 30 27 38 4 42 20 51 13 63 18 80 18 M23 11L11 8 5 3 M13 9L9 12 M44 18L54 22 61 29 M54 22L67 24 M52 13L58 6 68 4",
  Morte: "M0 16H13C28 -1 54 -3 54 16a14 14 0 1 1 -28 0a11 11 0 0 1 22 0a8 8 0 0 1 -16 0a5 5 0 0 1 10 0a2 2 0 0 1 -4 0 M46 29Q57 25 65 16H80 M60 5L65 10 M67 4L71 9",
  Conhecimento: "M0 16H12L20 8 28 16 20 24 12 16H28L40 3 52 16 40 29 28 16 M40 3V29 M32 8L48 24 M32 24L48 8 M52 16H68L60 8 52 16 60 24 68 16H80",
  Energia: "M0 15H13L22 7 19 14 32 9 28 17 48 2 38 16 53 10 44 28 62 14 80 15 M0 21L10 18 8 25 24 16 M47 29L61 20H70 M57 9H80",
};

const pulse = "M0 16H14L19 12 23 16H30L34 23 39 2 44 30 49 12 54 16H80";
const charges: Record<string, string> = {
  Medo: "M5 6Q10 16 5 26Q0 16 5 6Z",
  Sangue: "M8 6L2 18 6 16 2 27",
  Morte: "M2 9Q9 7 8 16T2 23Q0 15 5 13L5 18",
  Conhecimento: "M5 6L9 16 5 26 1 16Z M5 11V21",
  Energia: "M8 6L1 18 8 13 2 26",
};

type GaugeProps = {
  element: string;
  label: string;
  unit: string;
  value: number;
  max: number;
  change: (value: number) => void;
};

export function OrdemVitalGauge({ element, label, unit, value, max, change }: GaugeProps) {
  // Só o valor confirmado pode disparar Morrendo ou Enlouquecendo.
  const [drag, setDrag] = useState<number | "cancelled" | null>(null);
  const current = typeof drag === "number" ? drag : value;
  const delta = current - value;
  const hint = (delta > 0 ? "+" : "") + delta + " " + unit;
  return <div className="op1-gauge" style={{ "--level": current / Math.max(1, max) * 100 + "%" } as CSSProperties}>
    <div className="op1-channel" aria-hidden>
      <i />
      <svg viewBox={unit === "PE" ? `0 0 ${max * 10} 32` : "0 0 240 32"} preserveAspectRatio="none"
        fill="none" stroke="currentColor" strokeLinejoin="round">
        {unit === "PE" ? Array.from({ length: max }, (_, i) =>
          <path key={i} transform={`translate(${10 * i})`} pathLength="100" d={charges[element]} />)
          : [0, 80, 160].map(x => <path key={x} pathLength="100" transform={`translate(${x})`}
            d={unit === "PV" && x !== 80 ? pulse : engravings[element]} />)}
      </svg>
    </div>
    <span className="op1-needle" aria-hidden />
    <input type="range" min={0} max={max} step={1} value={current}
      aria-label={"Ajustar " + label} aria-valuetext={current + " de " + max + " " + unit}
      title={"Arraste para ajustar " + label + ". Esc cancela."}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag(value);
      }}
      onChange={e => {
        if (drag === null) change(e.currentTarget.valueAsNumber);
        else if (drag !== "cancelled") setDrag(e.currentTarget.valueAsNumber);
      }}
      onKeyDown={e => {
        if (e.key === "Escape" && drag !== null) setDrag("cancelled");
      }}
      onPointerUp={e => {
        if (!e.isPrimary) return;
        if (typeof drag === "number" && delta) change(current);
        setDrag(null);
      }}
      onPointerCancel={() => setDrag(null)}
      onBlur={() => setDrag(null)}
    />
    {typeof drag === "number" && <output aria-hidden>{label} · {current}/{max} · {hint}</output>}
  </div>;
}
