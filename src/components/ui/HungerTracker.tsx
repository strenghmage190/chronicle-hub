"use client";

import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface HungerTrackerProps {
  value: number;
  disabled?: boolean;
  onChange?: (next: number) => void;
  compact?: boolean;
}

export function HungerTracker({
  value,
  disabled = false,
  onChange,
  compact = false,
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
                compact ? "h-7 w-7" : "h-9 w-9",
                disabled ? "cursor-default" : "cursor-pointer hover:scale-105 active:scale-95",
                active
                  ? "border-red-500/80 bg-[#8a0303]/80 shadow-[0_0_12px_rgba(220,38,38,0.5)]"
                  : "border-[#2a2a2e] bg-zinc-950/90 hover:border-zinc-600"
              )}
            >
              <svg
                viewBox="0 0 24 24"
                className={cn(
                  compact ? "h-4 w-4" : "h-5 w-5",
                  active ? "text-red-200" : "text-zinc-600"
                )}
                fill={active ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M12 2.5C12 2.5 5.5 10.2 5.5 14.5C5.5 18.09 8.41 21 12 21C15.59 21 18.5 18.09 18.5 14.5C18.5 10.2 12 2.5 12 2.5Z" />
              </svg>
            </button>
          );
        })}
      </div>

      {value >= 5 ? (
        <span className="inline-flex items-center gap-1 rounded-full border border-red-500/70 bg-red-950/80 px-2 py-0.5 text-[11px] font-semibold text-red-200">
          <Flame className="h-3 w-3 text-red-400" />
          Fome Máxima
        </span>
      ) : null}
    </div>
  );
}
