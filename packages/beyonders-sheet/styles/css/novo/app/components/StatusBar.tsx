import { useState, useEffect, type CSSProperties } from "react";
import { Minus, Plus } from "lucide-react";

interface StatusBarProps {
  label: string;
  current: number;
  max: number;
  colorClass: string;
  gradientFrom: string;
  gradientTo: string;
  onChange?: (value: number) => void;
  onMaxChange?: (value: number) => void;
}

export function StatusBar({ label, current: initialCurrent, max, colorClass, gradientFrom, gradientTo, onChange, onMaxChange }: StatusBarProps) {
  const [current, setCurrent] = useState(initialCurrent);
  const [maxValue, setMaxValue] = useState(Math.max(1, max || 1));

  // Sync when parent-supplied value changes (e.g. after data load)
  useEffect(() => {
    setCurrent(initialCurrent);
  }, [initialCurrent]);

  useEffect(() => {
    setMaxValue(Math.max(1, max || 1));
  }, [max]);

  const update = (next: number) => {
    const clamped = Math.max(0, Math.min(maxValue, next));
    setCurrent(clamped);
    onChange?.(clamped);
  };

  const updateMax = (next: number) => {
    const clampedMax = Math.max(1, next || 1);
    setMaxValue(clampedMax);
    onMaxChange?.(clampedMax);

    if (current > clampedMax) {
      setCurrent(clampedMax);
      onChange?.(clampedMax);
    }
  };

  const pct = Math.max(0, Math.min((current / maxValue) * 100, 100));
  const isLow = pct < 30;
  const isCritical = pct < 15;

  const colorMap: Record<string, string> = {
    'text-red-400': '#f87171',
    'text-blue-400': '#60a5fa',
    'text-purple-400': '#c084fc',
    'text-amber-400': '#fbbf24',
    'text-emerald-400': '#34d399',
    'text-zinc-600': '#52525b',
  };
  const inlineColor = colorMap[colorClass] || undefined;

  return (
    <div className="new-status-bar space-y-1.5 w-full min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center gap-y-1 w-full min-w-0">

        <span
          className="shrink-0 whitespace-nowrap text-left text-[10px] tracking-widest uppercase text-zinc-500"
          style={{ fontFamily: "'Cinzel', serif", width: "max-content", minWidth: 80, flexShrink: 0 }}
        >
          {label}
        </span>

        <div
          className="flex-1 flex items-center justify-end gap-1 min-w-0"
          style={{ flex: "1 0 auto" }}
        >
          <button
            aria-label={`Diminuir ${label}`}
            onClick={() => update(current - 1)}
            className="size-8 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center transition-colors border border-zinc-700 shrink-0"
          >
            <Minus className="size-3.5 text-zinc-300" />
          </button>

          <div className="flex items-center gap-0.5 shrink-0">
            <input
              type="number"
              aria-label={`${label} atual`}
              value={current}
              onChange={(e) => update(Number(e.target.value || 0))}
              className={`w-10 bg-transparent border border-zinc-700/60 rounded px-1 py-0.5 text-center text-sm tabular-nums ${colorClass} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
              style={{ fontFamily: "'Cinzel', serif", fontSize: '0.875rem', lineHeight: '1.25rem', height: 'auto', color: inlineColor, backgroundColor: 'transparent', boxShadow: 'none', padding: '0.125rem 0.25rem' }}
              min={0}
              max={maxValue}
            />
            <span className="text-zinc-600 text-sm">/</span>
            <input
              type="number"
              aria-label={`${label} máxima`}
              value={maxValue}
              onChange={(e) => updateMax(Number(e.target.value || 1))}
              className={`w-10 bg-transparent border border-zinc-700/60 rounded px-1 py-0.5 text-center text-sm tabular-nums ${colorClass} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
              style={{ fontFamily: "'Cinzel', serif", fontSize: '0.875rem', lineHeight: '1.25rem', height: 'auto', color: inlineColor, backgroundColor: 'transparent', boxShadow: 'none', padding: '0.125rem 0.25rem' }}
              min={1}
            />
          </div>

          <button
            aria-label={`Aumentar ${label}`}
            onClick={() => update(current + 1)}
            className="size-8 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center transition-colors border border-zinc-700 shrink-0"
          >
            <Plus className="size-3.5 text-zinc-300" />
          </button>
        </div>
      </div>
      <div className="relative h-1.5 rounded-full bg-zinc-800/80 overflow-hidden border border-zinc-700/40">
        <span
          key={maxValue}
          aria-hidden="true"
          className={`resource-fill ${isCritical ? "motion-safe:animate-pulse" : ""}`}
          style={{ "--resource-fill": `${pct}%` } as CSSProperties}
        >
          <span style={{
            background: `linear-gradient(90deg, ${gradientFrom}, ${gradientTo})`,
            boxShadow: `0 0 ${isLow ? "16px" : "12px"} ${gradientFrom}${isLow ? "60" : "40"}`,
          }} />
        </span>
        {[25, 50, 75].map((mark) => (
          <div
            key={mark}
            className="absolute top-0 bottom-0 w-px bg-zinc-700/30"
            style={{ left: `${mark}%` }}
          />
        ))}
      </div>
    </div>
  );
}
