"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface HumanityTrackerProps {
  humanity: number;
  stains: number;
  disabled?: boolean;
  onChange?: (next: { humanity: number; stains: number }) => void;
  onRollRemorse?: () => void;
}

export function HumanityTracker({
  humanity,
  stains,
  disabled = false,
  onChange,
  onRollRemorse,
}: HumanityTrackerProps) {
  const boxes = Array.from({ length: 10 }, (_, idx) => {
    const position = idx + 1;
    const isHumanity = position <= humanity;
    const isStained = !isHumanity && position > 10 - stains;
    return { position, isHumanity, isStained };
  });

  const adjustHumanity = (delta: number) => {
    if (!onChange || disabled) return;
    const nextHumanity = Math.max(0, Math.min(10, humanity + delta));
    const nextStains = Math.min(stains, 10 - nextHumanity);
    onChange({ humanity: nextHumanity, stains: nextStains });
  };

  const adjustStains = (delta: number) => {
    if (!onChange || disabled) return;
    const maxStains = Math.max(0, 10 - humanity);
    const nextStains = Math.max(0, Math.min(maxStains, stains + delta));
    onChange({ humanity, stains: nextStains });
  };

  return (
    <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
            Humanidade & Manchas
          </span>
          <span className="font-mono-num rounded bg-[var(--bg-base)] px-1.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
            {humanity}/10
          </span>
          {stains > 0 ? (
            <span className="font-mono-num rounded bg-violet-950/70 px-1.5 py-0.5 text-[11px] text-violet-300">
              {stains} Manchas
            </span>
          ) : null}
          {stains > 0 && onRollRemorse ? (
            <button
              type="button"
              onClick={onRollRemorse}
              className="rounded-lg border border-violet-600/50 bg-violet-950/50 px-2 py-0.5 text-[11px] font-semibold text-violet-200 transition hover:bg-violet-900/60"
            >
              Rolar Remorso
            </button>
          ) : null}
        </div>

        {!disabled && onChange ? (
          <div className="flex flex-nowrap items-center gap-1 text-[11px]">
            <span className="text-[var(--text-muted)]">Hum:</span>
            <button
              type="button"
              onClick={() => adjustHumanity(-1)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
              aria-label="Diminuir Humanidade"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => adjustHumanity(1)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
              aria-label="Aumentar Humanidade"
            >
              <Plus className="h-3 w-3" />
            </button>

            <span className="ml-1 text-[var(--text-muted)]">Manchas:</span>
            <button
              type="button"
              onClick={() => adjustStains(-1)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
              aria-label="Remover Mancha"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => adjustStains(1)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-violet-700/60 bg-violet-950/60 text-violet-200 hover:bg-violet-900/70"
              aria-label="Adicionar Mancha"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {boxes.map((box) => (
          <button
            key={box.position}
            type="button"
            disabled={disabled || !onChange}
            onClick={() => {
              if (!onChange || disabled) return;
              if (box.position <= humanity) {
                const nextH = box.position === humanity ? box.position - 1 : box.position;
                onChange({ humanity: nextH, stains: Math.min(stains, 10 - nextH) });
              } else {
                const nextStains = 10 - box.position + 1;
                onChange({
                  humanity,
                  stains: nextStains === stains ? stains - 1 : Math.min(10 - humanity, nextStains),
                });
              }
            }}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded border text-xs font-medium transition-all",
              disabled ? "cursor-default" : "cursor-pointer hover:border-zinc-400",
              box.isHumanity && "border-zinc-300 bg-zinc-200 text-zinc-950",
              box.isStained && "border-violet-500 bg-violet-950/70 text-violet-200",
              !box.isHumanity && !box.isStained && "border-zinc-700 bg-zinc-950 text-zinc-700"
            )}
            title={
              box.isHumanity
                ? `Humanidade ${box.position}`
                : box.isStained
                  ? "Mancha"
                  : `Espaço livre ${box.position}`
            }
          >
            {box.isHumanity ? "●" : box.isStained ? "/" : ""}
          </button>
        ))}
      </div>
    </div>
  );
}
