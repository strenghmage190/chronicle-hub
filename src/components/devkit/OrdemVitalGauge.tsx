import { useState, type CSSProperties } from "react";

type GaugeProps = {
  label: string;
  unit: string;
  value: number;
  max: number;
  change: (value: number) => void;
};

export function OrdemVitalGauge({ label, unit, value, max, change }: GaugeProps) {
  // Só o valor confirmado pode disparar Morrendo ou Enlouquecendo.
  const [drag, setDrag] = useState<number | "cancelled" | null>(null);
  const current = typeof drag === "number" ? drag : value;
  const delta = current - value;
  const hint = (delta > 0 ? "+" : "") + delta + " " + unit;
  return <div className="op1-gauge" style={{ "--level": current / Math.max(1, max) * 100 + "%" } as CSSProperties}>
    <div className="op1-channel" aria-hidden><i /></div>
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
