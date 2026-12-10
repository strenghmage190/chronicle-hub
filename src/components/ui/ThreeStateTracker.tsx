"use client";

import { AlertOctagon, Minus, Plus } from "lucide-react";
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
  const safeMax = Math.max(1, max);
  const impaired = superficial + aggravated >= safeMax;
  const remaining = Math.max(0, safeMax - superficial - aggravated);
  const resolvedVariant =
    variant ?? (label.toLowerCase().includes("vontade") ? "willpower" : "health");

  const boxes = Array.from({ length: safeMax }, (_, idx) => {
    if (idx < aggravated) return "aggravated" as const;
    if (idx < aggravated + superficial) return "superficial" as const;
    return "empty" as const;
  });

  return (
    <div
      data-impaired={impaired || undefined}
      className={cn(
        "rounded-xl border transition-colors",
        resolvedVariant === "willpower" ? "v5-tracker-willpower" : "v5-tracker-health",
        impaired ? "v5-tracker-impaired border-red-600/70" : "border-[var(--border)]",
        compact ? "space-y-1.5 p-2.5" : "space-y-2 p-3"
      )}
    >
      {/* Linha 1: Rótulo + Contagem (sempre alinhada entre Vitalidade e Força de Vontade) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className={cn(
              "truncate text-[11px] font-semibold tracking-wider uppercase",
              resolvedVariant === "willpower" ? "text-sky-200/90" : "text-rose-200/90"
            )}
          >
            {label}
          </span>
          {impaired ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-500/70 bg-red-950/85 px-2 py-0.5 text-[10px] font-semibold text-red-200">
              <AlertOctagon className="h-2.5 w-2.5" />
              Debilitado (-2 dados)
            </span>
          ) : null}
        </div>
        <span className="font-mono-num shrink-0 rounded bg-[var(--bg-base)] px-1.5 py-0.5 text-[11px] text-[var(--text-muted)]">
          {remaining}/{safeMax}
        </span>
      </div>

      {/* Linha 2: Caixas com Símbolos Esculpidos */}
      <div className="flex flex-wrap gap-1">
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
              "vtm-tracker-box relative flex items-center justify-center rounded-md border transition-all",
              compact ? "h-6 w-6" : "h-7 w-7",
              disabled ? "cursor-default" : "cursor-pointer hover:scale-105 active:scale-95",
              state === "empty" && "border-white/10 bg-black/50 hover:border-white/25",
              state === "superficial" && "vtm-box-superficial border-amber-500/50 bg-amber-950/35",
              state === "aggravated" &&
                "vtm-box-aggravated border-red-500/80 bg-red-950/70 shadow-[0_0_8px_rgba(220,38,38,0.4)]"
            )}
          >
            <TrackerSymbol
              kind={`${resolvedVariant}-${state}`}
              className={compact ? "h-3.5 w-3.5" : "h-4 w-4"}
            />
          </button>
        ))}
      </div>

      {/* Linha 3: Controles rápidos alinhados */}
      {!disabled && onQuickDelta ? (
        <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
          <div className="flex items-center gap-1">
            <span className="text-[var(--text-muted)]">Sup</span>
            <button
              type="button"
              onClick={() => onQuickDelta("superficial", -1)}
              className={cn(
                "flex items-center justify-center rounded border border-white/10 bg-black/40 text-[var(--text-secondary)] hover:border-[var(--accent)]",
                compact ? "h-5 w-5" : "h-6 w-6"
              )}
              aria-label={`Remover dano superficial de ${label}`}
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onQuickDelta("superficial", 1)}
              className={cn(
                "flex items-center justify-center rounded border border-amber-700/50 bg-amber-950/40 text-amber-200 hover:bg-amber-900/60",
                compact ? "h-5 w-5" : "h-6 w-6"
              )}
              aria-label={`Adicionar dano superficial em ${label}`}
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[var(--text-muted)]">Agr</span>
            <button
              type="button"
              onClick={() => onQuickDelta("aggravated", -1)}
              className={cn(
                "flex items-center justify-center rounded border border-white/10 bg-black/40 text-[var(--text-secondary)] hover:border-[var(--accent)]",
                compact ? "h-5 w-5" : "h-6 w-6"
              )}
              aria-label={`Remover dano agravado de ${label}`}
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onQuickDelta("aggravated", 1)}
              className={cn(
                "flex items-center justify-center rounded border border-red-600/60 bg-red-950/70 text-red-200 hover:bg-red-800/80",
                compact ? "h-5 w-5" : "h-6 w-6"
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
