"use client";

import { AlertOctagon, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface ThreeStateTrackerProps {
  label: string;
  max: number;
  superficial: number;
  aggravated: number;
  disabled?: boolean;
  onBoxClick?: (index: number, currentState: "empty" | "superficial" | "aggravated") => void;
  onQuickDelta?: (kind: "superficial" | "aggravated", delta: number) => void;
}

export function ThreeStateTracker({
  label,
  max,
  superficial,
  aggravated,
  disabled = false,
  onBoxClick,
  onQuickDelta,
}: ThreeStateTrackerProps) {
  const safeMax = Math.max(1, max);
  const impaired = superficial + aggravated >= safeMax;
  const remaining = Math.max(0, safeMax - superficial - aggravated);

  const boxes = Array.from({ length: safeMax }, (_, idx) => {
    if (idx < aggravated) return "aggravated" as const;
    if (idx < aggravated + superficial) return "superficial" as const;
    return "empty" as const;
  });

  return (
    <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
            {label}
          </span>
          <span className="font-mono-num rounded bg-[var(--bg-base)] px-1.5 py-0.5 text-[11px] text-[var(--text-muted)]">
            {remaining}/{safeMax} livres
          </span>
          {impaired ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-red-600/50 bg-red-950/70 px-2 py-0.5 text-[10px] font-semibold text-red-300">
              <AlertOctagon className="h-3 w-3" />
              Debilitado (-2)
            </span>
          ) : null}
        </div>

        {!disabled && onQuickDelta ? (
          <div className="flex flex-nowrap items-center gap-1 text-[11px]">
            <span className="text-[var(--text-muted)]">Sup:</span>
            <button
              type="button"
              onClick={() => onQuickDelta("superficial", -1)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
              aria-label={`Remover dano superficial de ${label}`}
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onQuickDelta("superficial", 1)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-red-900/60 bg-red-950/50 text-red-200 hover:bg-red-900/70"
              aria-label={`Adicionar dano superficial em ${label}`}
            >
              <Plus className="h-3 w-3" />
            </button>
            <span className="ml-1 text-[var(--text-muted)]">Agr:</span>
            <button
              type="button"
              onClick={() => onQuickDelta("aggravated", -1)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
              aria-label={`Remover dano agravado de ${label}`}
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onQuickDelta("aggravated", 1)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-red-600/60 bg-red-900/80 text-white hover:bg-red-700"
              aria-label={`Adicionar dano agravado em ${label}`}
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {boxes.map((state, idx) => (
          <button
            key={idx}
            type="button"
            disabled={disabled || !onBoxClick}
            onClick={() => onBoxClick?.(idx, state)}
            title={
              state === "empty"
                ? "Ileso (clique para Superficial)"
                : state === "superficial"
                  ? "Dano Superficial / (clique para Agravado)"
                  : "Dano Agravado X (clique para Limpar)"
            }
            className={cn(
              "relative flex h-7 w-7 items-center justify-center rounded border transition-all",
              disabled ? "cursor-default" : "cursor-pointer hover:border-zinc-400",
              state === "empty" && "border-zinc-700 bg-zinc-950",
              state === "superficial" && "border-amber-500/60 bg-amber-950/40",
              state === "aggravated" && "border-red-500 bg-[#8a0303]/70 shadow-[0_0_8px_rgba(220,38,38,0.45)]"
            )}
          >
            {state === "superficial" ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-amber-300" aria-hidden="true">
                <line x1="5" y1="19" x2="19" y2="5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            ) : null}
            {state === "aggravated" ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" aria-hidden="true">
                <line x1="5" y1="19" x2="19" y2="5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="5" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            ) : null}
          </button>
        ))}
      </div>

      <p className="text-[11px] text-zinc-500">
        Superficial: <span className="font-mono-num text-amber-300">{superficial}</span> · Agravado:{" "}
        <span className="font-mono-num text-red-400">{aggravated}</span> · Clique nas caixas para alternar{" "}
        <span className="text-zinc-400">(Vazio → / → X)</span>
      </p>
    </div>
  );
}
