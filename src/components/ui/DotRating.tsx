"use client";

import { cn } from "@/lib/utils";

interface DotRatingProps {
  value: number;
  max?: number;
  min?: number;
  disabled?: boolean;
  accent?: "blood" | "purple";
  tone?: "blood" | "wine" | "slate" | "brass" | "gold";
  onChange?: (next: number) => void;
  label?: string;
}

export function DotRating({
  value,
  max = 5,
  min = 0,
  disabled = false,
  accent = "blood",
  tone,
  onChange,
  label,
}: DotRatingProps) {
  const dots = Array.from({ length: max }, (_, idx) => idx + 1);
  const resolvedTone = tone ?? (accent === "purple" ? "wine" : "blood");
  const filledClass =
    resolvedTone === "wine"
      ? "border-[#d67da3] bg-[#7e284d] shadow-[0_0_8px_rgba(150,54,94,0.55)]"
      : resolvedTone === "slate"
        ? "border-[#6eb2c9] bg-[#245569] shadow-[0_0_8px_rgba(77,141,163,0.48)]"
        : resolvedTone === "brass" || resolvedTone === "gold"
          ? "border-[#e2c283] bg-[#b8863b] shadow-[0_0_8px_rgba(201,166,107,0.45)]"
          : "border-[#e67382] bg-[#8e1526] shadow-[0_0_8px_rgba(184,29,48,0.6)]";

  return (
    <div
      className="dot-rating inline-flex items-center gap-1.5"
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
              "h-4 w-4 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a962]",
              disabled ? "cursor-default" : "cursor-pointer hover:scale-110 active:scale-95",
              filled
                ? filledClass
                : "border-[var(--border-strong)] bg-black/55 hover:border-[#d4a962]/75"
            )}
          />
        );
      })}
    </div>
  );
}
