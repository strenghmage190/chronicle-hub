"use client";

import { Minus, Plus } from "lucide-react";
import { TrackerSymbol } from "@/components/ui/TrackerSymbol";
import { cn } from "@/lib/utils";

interface HumanityTrackerProps {
  humanity: number;
  stains: number;
  disabled?: boolean;
  compact?: boolean;
  onChange?: (next: { humanity: number; stains: number }) => void;
  onRollRemorse?: () => void;
}

export function HumanityTracker({
  humanity,
  stains,
  disabled = false,
  compact = false,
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
    <div
      className={cn(
        "rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/80",
        compact ? "space-y-1.5 p-2.5" : "space-y-2.5 p-3"
      )}
    >
      {/* Cabeçalho estilo Humanidade X ◆ Y Manchas */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold">
          <span className="text-amber-200/90 uppercase tracking-wider">Humanidade {humanity}</span>
          <span className="text-[var(--text-muted)]">◆</span>
          <span className="text-violet-300 uppercase tracking-wider">{stains} Manchas</span>
        </div>

        {stains > 0 && onRollRemorse ? (
          <button
            type="button"
            onClick={onRollRemorse}
            className="rounded-md border border-violet-500/50 bg-violet-950/60 px-2 py-0.5 text-[10px] font-semibold text-violet-200 transition hover:bg-violet-900/70"
          >
            Remorso
          </button>
        ) : null}
      </div>

      {/* Barra dupla dourada/roxa */}
      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-black/60">
        <div
          className="bg-gradient-to-r from-amber-500/80 to-amber-200/90 transition-all"
          style={{ width: `${humanity * 10}%` }}
        />
        <div className="flex-1" />
        <div
          className="bg-gradient-to-l from-violet-500 to-fuchsia-500/80 transition-all"
          style={{ width: `${stains * 10}%` }}
        />
      </div>

      {/* 10 selos de Ankh */}
      <div className="flex flex-wrap gap-1">
        {boxes.map((box) => {
          const kind = box.isHumanity
            ? "humanity-full"
            : box.isStained
              ? "humanity-stain"
              : "humanity-empty";
          return (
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
                    stains:
                      nextStains === stains ? stains - 1 : Math.min(10 - humanity, nextStains),
                  });
                }
              }}
              aria-label={
                box.isHumanity
                  ? `Humanidade ${box.position}`
                  : box.isStained
                    ? `Mancha ${box.position}`
                    : `Espaço vazio ${box.position}`
              }
              className={cn(
                "flex items-center justify-center rounded-md border transition-all",
                compact ? "h-6 w-6" : "h-7 w-7",
                disabled ? "cursor-default" : "cursor-pointer hover:scale-105",
                box.isHumanity && "border-amber-400/50 bg-amber-950/30",
                box.isStained && "border-violet-500/70 bg-violet-950/60",
                !box.isHumanity && !box.isStained && "border-white/10 bg-black/50"
              )}
            >
              <TrackerSymbol kind={kind} className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
            </button>
          );
        })}
      </div>

      {!disabled && onChange ? (
        <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
          <div className="flex items-center gap-1">
            <span className="text-[var(--text-muted)]">Hum</span>
            <button
              type="button"
              onClick={() => adjustHumanity(-1)}
              className={cn(
                "flex items-center justify-center rounded border border-white/10 bg-black/40 text-[var(--text-secondary)] hover:border-[var(--accent)]",
                compact ? "h-5 w-5" : "h-6 w-6"
              )}
              aria-label="Diminuir Humanidade"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => adjustHumanity(1)}
              className={cn(
                "flex items-center justify-center rounded border border-amber-500/40 bg-amber-950/40 text-amber-200 hover:bg-amber-900/60",
                compact ? "h-5 w-5" : "h-6 w-6"
              )}
              aria-label="Aumentar Humanidade"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[var(--text-muted)]">Manchas</span>
            <button
              type="button"
              onClick={() => adjustStains(-1)}
              className={cn(
                "flex items-center justify-center rounded border border-white/10 bg-black/40 text-[var(--text-secondary)] hover:border-[var(--accent)]",
                compact ? "h-5 w-5" : "h-6 w-6"
              )}
              aria-label="Remover Mancha"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => adjustStains(1)}
              className={cn(
                "flex items-center justify-center rounded border border-violet-700/60 bg-violet-950/60 text-violet-200 hover:bg-violet-900/70",
                compact ? "h-5 w-5" : "h-6 w-6"
              )}
              aria-label="Adicionar Mancha"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
