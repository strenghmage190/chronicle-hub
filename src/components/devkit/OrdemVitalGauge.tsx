import { useState, type CSSProperties } from "react";

type GaugeProps = {
  label: string;
  unit: string;
  value: number;
  max: number;
  change: (value: number) => void;
};

// Contorno e incisões de cada selo. As teclas mantêm a mesma área de toque.
const frames: Record<string, [string, string]> = {
  Medo: [
    "M3 23Q9 5 21 4Q34 4 41 21Q35 39 23 40Q11 40 3 23Z",
    "M1 26Q21 -16 43 20M2 24Q23 58 42 17M22 0V8M22 36V44",
  ],
  Sangue: [
    "M8 7L39 3L35 9L42 7L35 34L38 35L4 41L9 33L3 35Z",
    "M3 12L37 1M12 3L1 40L8 29M41 5L33 43L34 30M11 43L40 33",
  ],
  Morte: [
    "M22 4A18 18 0 1 1 21.9 4Z",
    "M6 29C-5 6 29 -9 40 12M38 17C45 39 12 47 5 31M13 42C30 48 45 34 42 20M4 10Q-1 19 2 27",
  ],
  Conhecimento: [
    "M22 2L36 8L42 22L36 36L22 42L8 36L2 22L8 8Z",
    "M6 6H38V38H6ZM22 1L26 5L22 9L18 5ZM22 35L26 39L22 43L18 39Z",
  ],
  Energia: [
    "M11 5H42L36 16H41L32 39H2L9 27H3Z",
    "M3 16L10 2H34M41 26L34 42H10M6 30L1 38M38 14L43 6",
  ],
};

export function VitalFrame({ element }: { element: string }) {
  const [outline, marks] = frames[element] ?? frames.Medo;
  return <svg className="op1-frame" viewBox="0 0 44 44" aria-hidden>
    <path d={outline} /><path d={marks} fill="none" />
  </svg>;
}

export function OrdemVitalGauge({ label, unit, value, max, change }: GaugeProps) {
  // Só o valor confirmado pode disparar Morrendo ou Enlouquecendo.
  const [drag, setDrag] = useState<number | "cancelled" | null>(null);
  const current = typeof drag === "number" ? drag : value;
  const delta = current - value;
  const hint = (delta > 0 ? "+" : "") + delta + " " + unit;
  return <div className="op1-gauge" style={{ "--divisions": max > 20 ? 10 : Math.max(1, max), "--level": current / Math.max(1, max) * 100 + "%" } as CSSProperties}>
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
