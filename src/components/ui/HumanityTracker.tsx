"use client";

import { Minus, Plus } from "lucide-react";
import { TrackerSymbol } from "@/components/ui/TrackerSymbol";
import type { TrackerField } from "@/lib/v5/types";
import { cn } from "@/lib/utils";

interface HumanityTrackerProps {
  humanity: number;
  stains: number;
  humanityImpaired?: boolean;
  disabled?: boolean;
  compact?: boolean;
  onAdjust?: (field: Extract<TrackerField, "humanity" | "stains" | "renounce_humanity">, delta: number) => void;
  onRollRemorse?: () => void;
}

export function HumanityTracker({
  humanity,
  stains,
  humanityImpaired = false,
  disabled = false,
  compact = false,
  onAdjust,
  onRollRemorse,
}: HumanityTrackerProps) {
  const boxes = Array.from({ length: 10 }, (_, idx) => {
    const position = idx + 1;
    const isHumanity = position <= humanity;
    const isStained = !isHumanity && position > 10 - stains;
    return { position, isHumanity, isStained };
  });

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

        {(stains > 0 || humanityImpaired) && onRollRemorse ? (
          <button
            type="button"
            onClick={onRollRemorse}
            disabled={disabled}
            className="btn-ghost-glass min-h-11 px-2 text-xs text-violet-200"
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
      <div className="flex flex-wrap gap-1" aria-hidden="true">
        {boxes.map((box) => {
          const kind = box.isHumanity
            ? "humanity-full"
            : box.isStained
              ? "humanity-stain"
              : "humanity-empty";
          return (
            <span
              key={box.position}
              className={cn(
                "flex items-center justify-center rounded-md border",
                compact ? "h-6 w-6" : "h-7 w-7",
                box.isHumanity && "border-amber-400/50 bg-amber-950/30",
                box.isStained && "border-violet-500/70 bg-violet-950/60",
                !box.isHumanity && !box.isStained && "border-white/10 bg-black/50"
              )}
            >
              <TrackerSymbol kind={kind} className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
            </span>
          );
        })}
      </div>

      {humanityImpaired && (
        <div className="space-y-1 text-xs text-rose-200" role="status">
          <p>Degeneração · −2 dados até resolver o Remorso.</p>
          {!disabled && onAdjust && (
            <button type="button" className="btn-ghost-glass min-h-11" onClick={() => onAdjust("renounce_humanity", 0)}>
              Perder 1 Humanidade e limpar as Manchas
            </button>
          )}
        </div>
      )}

      {!disabled && onAdjust ? (
        <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
          <div className="flex items-center gap-1">
            <span className="text-[var(--text-muted)]">Hum</span>
            <button
              type="button"
              onClick={() => onAdjust("humanity", -1)}
              disabled={humanity === 0}
              className={cn(
                "flex items-center justify-center rounded border border-white/10 bg-black/40 text-[var(--text-secondary)] hover:border-[var(--accent)]",
                "min-h-11 min-w-11"
              )}
              aria-label="Diminuir Humanidade"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onAdjust("humanity", 1)}
              disabled={humanity === 10}
              className={cn(
                "flex items-center justify-center rounded border border-amber-500/40 bg-amber-950/40 text-amber-200 hover:bg-amber-900/60",
                "min-h-11 min-w-11"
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
              onClick={() => onAdjust("stains", -1)}
              disabled={stains === 0}
              className={cn(
                "flex items-center justify-center rounded border border-white/10 bg-black/40 text-[var(--text-secondary)] hover:border-[var(--accent)]",
                "min-h-11 min-w-11"
              )}
              aria-label="Remover Mancha"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onAdjust("stains", 1)}
              className={cn(
                "flex items-center justify-center rounded border border-violet-700/60 bg-violet-950/60 text-violet-200 hover:bg-violet-900/70",
                "min-h-11 min-w-11"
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
