"use client";

import { cn } from "@/lib/utils";

interface DotRatingProps {
  value: number;
  max?: number;
  min?: number;
  disabled?: boolean;
  accent?: "blood" | "purple";
  onChange?: (next: number) => void;
  label?: string;
}

export function DotRating({
  value,
  max = 5,
  min = 0,
  disabled = false,
  accent = "blood",
  onChange,
  label,
}: DotRatingProps) {
  const dots = Array.from({ length: max }, (_, idx) => idx + 1);

  return (
    <div
      className="inline-flex items-center gap-1.5"
      role="group"
      aria-label={label ?? "Pontuação"}
    >
      {dots.map((dot) => {
        const filled = dot <= value;
        const handleClick = () => {
          if (disabled || !onChange) return;
          if (dot === value && dot - 1 >= min) {
            onChange(dot - 1);
          } else {
            onChange(Math.max(min, dot));
          }
        };

        return (
          <button
            key={dot}
            type="button"
            disabled={disabled}
            onClick={handleClick}
            title={`${dot}`}
            aria-label={`${label ?? "Nível"} ${dot}`}
            aria-pressed={filled}
            className={cn(
              "h-4 w-4 rounded-full border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
              disabled ? "cursor-default" : "cursor-pointer hover:scale-110 active:scale-95",
              filled
                ? accent === "purple"
                  ? "border-violet-400 bg-violet-600 shadow-[0_0_8px_rgba(109,40,217,0.65)]"
                  : "border-red-400 bg-[#8a0303] shadow-[0_0_8px_rgba(138,3,3,0.75)]"
                : "border-zinc-600 bg-zinc-950/80 hover:border-zinc-400"
            )}
          />
        );
      })}
    </div>
  );
}
