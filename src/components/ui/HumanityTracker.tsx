"use client";

import { Minus, Plus } from "lucide-react";
import { humanityTrack } from "@/lib/v5/vitalTracks";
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
  const { degenerating, boxes } = humanityTrack(humanity, stains, humanityImpaired);
  const remorsePool = getV5RemorsePool(humanity, stains);

  return (
    <div
      data-degenerating={degenerating || undefined}
      className={cn(
        "rounded-[var(--radius-card)] border bg-[var(--bg-surface)]/90",
        degenerating ? "v5-humanity-degenerating border-[var(--v5-track-aggr)]/80" : "border-[var(--border)]",
        compact ? "space-y-1.5 p-2.5" : "space-y-2.5 p-3"
      )}
    >
      {/* Cabeçalho estilo Humanidade X ◆ Y Manchas */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono-num flex items-center gap-1.5 text-[11px] font-semibold">
          <span className="uppercase tracking-wider text-[var(--v5-track-brass)]">Humanidade {humanity}</span>
          <span className="text-[var(--text-muted)]">◆</span>
          <span className="uppercase tracking-wider text-[var(--v5-track-stain-light)]">{stains} Manchas</span>
        </div>

        {(stains > 0 || degenerating) && onRollRemorse ? (
          <button
            type="button"
            onClick={onRollRemorse}
            disabled={disabled}
            className="font-mono-num inline-flex min-h-8 max-sm:min-h-11 items-center gap-1 rounded-[var(--radius-control)] border border-[var(--v5-track-stain)]/75 bg-[var(--v5-track-stain-bg)]/80 px-2.5 text-[11px] font-semibold text-[var(--v5-track-stain-ink)] transition hover:border-[var(--v5-track-brass)] hover:bg-[var(--v5-track-stain-bg-hover)] disabled:opacity-50"
          >
            Teste de Remorso ({remorsePool}d10)
          </button>
        ) : null}
      </div>

      {/* Barra dupla latão/vinho */}
      <div className="flex h-1.5 w-full overflow-hidden rounded-[2px] bg-black/60">
        <div
          className="bg-gradient-to-r from-[var(--v5-track-brass-deep)] to-[var(--v5-track-brass-bright)] transition-all"
          style={{ width: `${humanity * 10}%` }}
        />
        <div className="flex-1" />
        <div
          className="bg-gradient-to-l from-[var(--v5-track-stain)] to-[var(--v5-track-stain-bg-hover)] transition-all"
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
                  ? "vtm-hum-collision border-[var(--v5-track-aggr)] bg-[var(--v5-track-aggr-bg-deep)]/85"
                  : box.isHumanity
                    ? "vtm-hum-gold border-[var(--v5-track-brass-deep)]/55 bg-[var(--v5-track-brass-bg)]/55"
                    : box.isStained
                      ? "vtm-hum-stain border-[var(--v5-track-stain)]/75 bg-[var(--v5-track-stain-bg)]/75"
                      : "border-white/15 bg-black/45"
              )}
            >
              <TrackerSymbol kind={kind} className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
            </span>
          );
        })}
      </div>

      {degenerating && (
        <div className="space-y-1 text-xs text-[var(--v5-track-aggr-ink)]" role="status">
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
              className="flex h-8 w-8 max-sm:min-h-11 max-sm:min-w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--v5-track-brass)]"
              aria-label="Diminuir Humanidade"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onAdjust("humanity", 1)}
              disabled={humanity === 10}
              className="flex h-8 w-8 max-sm:min-h-11 max-sm:min-w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--v5-track-brass-deep)]/55 bg-[var(--v5-track-brass-bg)]/65 text-[var(--v5-track-brass-soft)] hover:border-[var(--v5-track-brass)] hover:bg-[var(--v5-track-brass-bg-hover)]"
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
              className="flex h-8 w-8 max-sm:min-h-11 max-sm:min-w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--v5-track-brass)]"
              aria-label="Remover Mancha"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onAdjust("stains", 1)}
              className="flex h-8 w-8 max-sm:min-h-11 max-sm:min-w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--v5-track-stain)]/75 bg-[var(--v5-track-stain-bg)]/75 text-[var(--v5-track-stain-ink)] hover:border-[var(--v5-track-brass)] hover:bg-[var(--v5-track-stain-bg-hover)]"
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
