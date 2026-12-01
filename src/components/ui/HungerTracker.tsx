"use client";

import { Flame } from "lucide-react";
import { TrackerSymbol } from "@/components/ui/TrackerSymbol";
import { cn } from "@/lib/utils";

interface HungerTrackerProps {
  value: number;
  disabled?: boolean;
  onChange?: (next: number) => void;
  compact?: boolean;
  showMaxBadge?: boolean;
}

export function HungerTracker({
  value,
  disabled = false,
  onChange,
  compact = false,
  showMaxBadge = false,
}: HungerTrackerProps) {
  const drops = [1, 2, 3, 4, 5];

  return (
    <div className={cn("flex items-center gap-2", compact ? "gap-1.5" : "gap-2")}>
      <div className="flex items-center gap-1.5" role="group" aria-label="Medidor de Fome">
        {drops.map((level) => {
          const active = level <= value;
          return (
            <button
              key={level}
              type="button"
              disabled={disabled || !onChange}
              onClick={() => {
                if (!onChange || disabled) return;
                onChange(level === value ? level - 1 : level);
              }}
              aria-label={`Fome ${level}`}
              aria-pressed={active}
              className={cn(
                "flex items-center justify-center rounded-lg border transition-all",
                compact ? "h-7 w-7" : "h-8 w-8",
                disabled ? "cursor-default" : "cursor-pointer hover:scale-105 active:scale-95",
                active
                  ? "border-red-500/75 bg-red-950/75 shadow-[0_0_10px_rgba(220,38,38,0.45)]"
                  : "border-white/10 bg-black/50 hover:border-white/25",
                value >= 5 && active && "animate-pulse"
              )}
            >
              <TrackerSymbol
                kind={active ? "hunger-full" : "hunger-empty"}
                className={compact ? "h-4 w-4" : "h-5 w-5"}
              />
            </button>
          );
        })}
      </div>

      {showMaxBadge && value >= 5 ? (
        <span className="inline-flex items-center gap-1 rounded-full border border-red-500/60 bg-red-950/80 px-2 py-0.5 text-[10px] font-semibold text-red-200">
          <Flame className="h-3 w-3 text-red-400" />
          Fome Máxima
        </span>
      ) : null}
    </div>
  );
}
