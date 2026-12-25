"use client";

import { AlertOctagon, Minus, Plus } from "lucide-react";
import { damageTrack } from "@/lib/v5/vitalTracks";
import { TrackerSymbol } from "@/components/ui/TrackerSymbol";
import { cn } from "@/lib/utils";

interface ThreeStateTrackerProps {
  label: string;
  max: number;
  superficial: number;
  aggravated: number;
  variant?: "health" | "willpower";
  disabled?: boolean;
  compact?: boolean;
  onBoxClick?: (index: number, currentState: "empty" | "superficial" | "aggravated") => void;
  onQuickDelta?: (kind: "superficial" | "aggravated", delta: number) => void;
}

export function ThreeStateTracker({
  label,
  max,
  superficial,
  aggravated,
  variant,
  disabled = false,
  compact = false,
  onBoxClick,
  onQuickDelta,
}: ThreeStateTrackerProps) {
  const { safeMax, impaired, remaining, boxes } = damageTrack(max, superficial, aggravated);
  const resolvedVariant =
    variant ?? (label.toLowerCase().includes("vontade") ? "willpower" : "health");


  return (
    <div
      data-impaired={impaired || undefined}
      className={cn(
        "rounded-[var(--radius-card)] border transition-colors",
        resolvedVariant === "willpower" ? "v5-tracker-willpower" : "v5-tracker-health",
        impaired ? "v5-tracker-impaired border-[var(--v5-track-aggr)]/75" : "border-[var(--border)]",
        compact ? "space-y-1.5 p-2.5" : "space-y-2 p-3"
      )}
    >
      {/* Linha 1: Rótulo + Contagem (sempre alinhada entre Vitalidade e Força de Vontade) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className={cn(
              "truncate text-[11px] font-semibold tracking-wider uppercase",
              resolvedVariant === "willpower" ? "text-[var(--v5-track-brass)]" : "text-[var(--v5-track-aggr-light)]"
            )}
          >
            {label}
          </span>
          {impaired ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-badge)] border border-[var(--v5-track-aggr)]/75 bg-[var(--v5-track-aggr-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--v5-track-aggr-ink)]">
              <AlertOctagon className="h-2.5 w-2.5" />
              Debilitado (-2 dados)
            </span>
          ) : null}
        </div>
        <span className="font-mono-num shrink-0 rounded-[var(--radius-badge)] border border-[var(--border)] bg-[var(--bg-base)] px-1.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
          {remaining}/{safeMax}
        </span>
      </div>

      {/* Linha 2: Caixas com Símbolos Esculpidos */}
      <div className="flex flex-wrap gap-1.5">
        {boxes.map((state, idx) => (
          <button
            key={idx}
            type="button"
            data-state={state}
            disabled={disabled || !onBoxClick}
            onClick={() => onBoxClick?.(idx, state)}
            aria-label={`${label} caixa ${idx + 1}: ${state}`}
            title={
              state === "empty"
                ? "Íntegro (clique para Superficial)"
                : state === "superficial"
                  ? "Dano Superficial (clique para Agravado)"
                  : "Dano Agravado (clique para Limpar)"
            }
            className={cn(
              "vtm-tracker-box relative flex items-center justify-center rounded-[var(--radius-control)] border transition-colors",
              compact ? "h-7 w-7 max-sm:min-h-11 max-sm:min-w-11" : "h-8 w-8 max-sm:min-h-11 max-sm:min-w-11",
              disabled ? "cursor-default" : "cursor-pointer hover:border-[var(--v5-track-brass)]/70 active:translate-y-px",
              state === "empty" && "border-white/15 bg-black/45 hover:border-white/30",
              state === "superficial" &&
                (resolvedVariant === "willpower"
                  ? "vtm-box-superficial border-[var(--v5-track-brass)]/60 bg-[var(--v5-track-brass-fill)]/70"
                  : "vtm-box-superficial border-amber-500/55 bg-amber-950/35"),
              state === "aggravated" &&
                "vtm-box-aggravated border-[var(--v5-track-aggr)]/85 bg-[var(--v5-track-aggr-bg-deep)]/85"
            )}
          >
            <TrackerSymbol
              kind={`${resolvedVariant}-${state}`}
              className={compact ? "h-4 w-4" : "h-4 w-4"}
            />
          </button>
        ))}
      </div>

      {/* Linha 3: Controles rápidos alinhados */}
      {!disabled && onQuickDelta ? (
        <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="text-[var(--text-muted)]">Sup</span>
            <button
              type="button"
              onClick={() => onQuickDelta("superficial", -1)}
              className={cn(
                "flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--v5-track-brass)]",
                compact ? "h-7 w-7 max-sm:min-h-11 max-sm:min-w-11" : "h-8 w-8 max-sm:min-h-11 max-sm:min-w-11"
              )}
              aria-label={`Remover dano superficial de ${label}`}
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onQuickDelta("superficial", 1)}
              className={cn(
                "flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--v5-track-brass-deep)]/55 bg-[var(--v5-track-brass-bg)]/65 text-[var(--v5-track-brass-soft)] hover:border-[var(--v5-track-brass)] hover:bg-[var(--v5-track-brass-bg-hover)]",
                compact ? "h-7 w-7 max-sm:min-h-11 max-sm:min-w-11" : "h-8 w-8 max-sm:min-h-11 max-sm:min-w-11"
              )}
              aria-label={`Adicionar dano superficial em ${label}`}
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[var(--text-muted)]">Agr</span>
            <button
              type="button"
              onClick={() => onQuickDelta("aggravated", -1)}
              className={cn(
                "flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--v5-track-brass)]",
                compact ? "h-7 w-7 max-sm:min-h-11 max-sm:min-w-11" : "h-8 w-8 max-sm:min-h-11 max-sm:min-w-11"
              )}
              aria-label={`Remover dano agravado de ${label}`}
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onQuickDelta("aggravated", 1)}
              className={cn(
                "flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--v5-track-aggr)]/65 bg-[var(--v5-track-aggr-bg-btn)]/80 text-[var(--v5-track-aggr-ink)] hover:border-[var(--v5-track-aggr-bright)] hover:bg-[var(--v5-track-aggr-bg-hover)]",
                compact ? "h-7 w-7 max-sm:min-h-11 max-sm:min-w-11" : "h-8 w-8 max-sm:min-h-11 max-sm:min-w-11"
              )}
              aria-label={`Adicionar dano agravado em ${label}`}
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
