"use client";

import { Flame } from "lucide-react";
import { TrackerSymbol } from "@/components/ui/TrackerSymbol";
import { cn } from "@/lib/utils";

interface HungerTrackerProps {
  value: number;
  disabled?: boolean;
  onChange?: (next: number) => void;
  compact?: boolean;
  artwork?: React.ReactNode;
  showMaxBadge?: boolean;
}

export function HungerTracker({
  value,
  disabled = false,
  onChange,
  artwork,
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
                "flex items-center justify-center rounded-[var(--radius-control)] border transition-colors",
                compact ? "h-8 w-8 max-sm:min-h-11 max-sm:min-w-11" : "h-9 w-9 max-sm:min-h-11 max-sm:min-w-11",
                disabled ? "cursor-default" : "cursor-pointer hover:border-[#d4a962] active:translate-y-px",
                active
                  ? "border-[#b81d30] bg-[#5c0c18] shadow-[0_0_10px_rgba(184,29,48,0.45)]"
                  : "border-white/15 bg-black/45 hover:border-white/30"
              )}
            >
              {artwork ?? <TrackerSymbol
                kind={active ? "hunger-full" : "hunger-empty"}
                className={compact ? "h-4 w-4" : "h-5 w-5"}
              />}
            </button>
          );
        })}
      </div>

      {showMaxBadge && value >= 5 ? (
        <span className="inline-flex items-center gap-1 rounded-[var(--radius-badge)] border border-[#b81d30]/75 bg-[#3a0b14] px-2 py-0.5 text-[10px] font-semibold text-[#ffd4d6]">
          <Flame className="h-3 w-3 text-[#ef6375]" />
          Fome Máxima
        </span>
      ) : null}
    </div>
  );
}
