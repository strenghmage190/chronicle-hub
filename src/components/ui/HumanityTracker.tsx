"use client";

import { Minus, Plus } from "lucide-react";
import { TrackerSymbol } from "@/components/ui/TrackerSymbol";
import { getV5RemorsePool } from "@/lib/v5/rules";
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
  const degenerating = humanityImpaired || humanity + stains > 10;
  const remorsePool = getV5RemorsePool(humanity, stains);
  const boxes = Array.from({ length: 10 }, (_, idx) => {
    const position = idx + 1;
    const isHumanity = position <= humanity;
    const isStained = position > 10 - stains;
    const isCollision = isHumanity && isStained;
    return { position, isHumanity, isStained, isCollision };
  });

  return (
    <div
      data-degenerating={degenerating || undefined}
      className={cn(
        "rounded-[var(--radius-card)] border bg-[var(--bg-surface)]/90",
        degenerating ? "v5-humanity-degenerating border-[#b81d30]/80" : "border-[var(--border)]",
        compact ? "space-y-1.5 p-2.5" : "space-y-2.5 p-3"
      )}
    >
      {/* Cabeçalho estilo Humanidade X ◆ Y Manchas */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono-num flex items-center gap-1.5 text-[11px] font-semibold">
          <span className="uppercase tracking-wider text-[#d4a962]">Humanidade {humanity}</span>
          <span className="text-[var(--text-muted)]">◆</span>
          <span className="uppercase tracking-wider text-[#d97fa5]">{stains} Manchas</span>
        </div>

        {(stains > 0 || degenerating) && onRollRemorse ? (
          <button
            type="button"
            onClick={onRollRemorse}
            disabled={disabled}
            className="font-mono-num inline-flex min-h-8 max-sm:min-h-11 items-center gap-1 rounded-[var(--radius-control)] border border-[#96365e]/75 bg-[#361124]/80 px-2.5 text-[11px] font-semibold text-[#f5dce6] transition hover:border-[#d4a962] hover:bg-[#5c1d3a] disabled:opacity-50"
          >
            Teste de Remorso ({remorsePool}d10)
          </button>
        ) : null}
      </div>

      {/* Barra dupla latão/vinho */}
      <div className="flex h-1.5 w-full overflow-hidden rounded-[2px] bg-black/60">
        <div
          className="bg-gradient-to-r from-[#b8863b] to-[#e2c283] transition-all"
          style={{ width: `${humanity * 10}%` }}
        />
        <div className="flex-1" />
        <div
          className="bg-gradient-to-l from-[#96365e] to-[#5c1d3a] transition-all"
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
                "vtm-hum-box flex items-center justify-center rounded-[var(--radius-control)] border",
                compact ? "h-6 w-6" : "h-7 w-7",
                box.isCollision
                  ? "vtm-hum-collision border-[#b81d30] bg-[#4a0c16]/85"
                  : box.isHumanity
                    ? "vtm-hum-gold border-[#b8863b]/55 bg-[#2a1f10]/55"
                    : box.isStained
                      ? "vtm-hum-stain border-[#96365e]/75 bg-[#361124]/75"
                      : "border-white/15 bg-black/45"
              )}
            >
              <TrackerSymbol kind={kind} className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
            </span>
          );
        })}
      </div>

      {degenerating && (
        <div className="space-y-1 text-xs text-[#ffd4d6]" role="status">
          <p className="font-semibold">Degeneração · Humanidade + Manchas ultrapassou 10 (−2 dados até resolver o Remorso).</p>
          {!disabled && onAdjust && (
            <button type="button" className="btn-ghost-glass min-h-9 max-sm:min-h-11 px-2.5 text-xs" onClick={() => onAdjust("renounce_humanity", 0)}>
              Perder 1 Humanidade e limpar as Manchas
            </button>
          )}
        </div>
      )}

      {!disabled && onAdjust ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
          <div className="flex items-center gap-1">
            <span className="text-[var(--text-muted)]">Hum</span>
            <button
              type="button"
              onClick={() => onAdjust("humanity", -1)}
              disabled={humanity === 0}
              className="flex h-8 w-8 max-sm:min-h-11 max-sm:min-w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[#d4a962]"
              aria-label="Diminuir Humanidade"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onAdjust("humanity", 1)}
              disabled={humanity === 10}
              className="flex h-8 w-8 max-sm:min-h-11 max-sm:min-w-11 items-center justify-center rounded-[var(--radius-control)] border border-[#b8863b]/55 bg-[#2a1f10]/65 text-[#f0d8a8] hover:border-[#d4a962] hover:bg-[#3a2b14]"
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
              className="flex h-8 w-8 max-sm:min-h-11 max-sm:min-w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[#d4a962]"
              aria-label="Remover Mancha"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onAdjust("stains", 1)}
              className="flex h-8 w-8 max-sm:min-h-11 max-sm:min-w-11 items-center justify-center rounded-[var(--radius-control)] border border-[#96365e]/75 bg-[#361124]/75 text-[#f5dce6] hover:border-[#d4a962] hover:bg-[#5c1d3a]"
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
