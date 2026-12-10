"use client";

import { NarrativeSymbol } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/NarrativeSymbol";
import { Lock } from "lucide-react";
import { useState } from "react";
import { WOD_DICE_SYMBOLS } from "@/lib/v5/wodAssets";
import { cn } from "@/lib/utils";

export type DiceFaceKind = "beyonders" | "beyonders-arcane" | "v5-normal" | "v5-hunger" | "v20" | "ordem" | "generic";

interface DiceFaceProps {
  value: number;
  kind: DiceFaceKind;
  size?: "md" | "sm";
  delayMs?: number;
  animate?: boolean;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: () => void;
  title?: string;
  symbols?: readonly string[];
  sides?: number;
}

function FallbackPolygonSvg({
  sides,
  className,
}: {
  sides: 10 | 20;
  className?: string;
}) {
  if (sides === 20) {
    return (
      <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
        <polygon
          points="32,4 58,18 58,46 32,60 6,46 6,18"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="2"
        />
        <polygon
          points="32,12 50,42 14,42"
          stroke="currentColor"
          strokeOpacity="0.3"
          strokeWidth="1.2"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <polygon
        points="32,4 58,24 48,54 16,54 6,24"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <path d="M32 4V54M6 24L32 34L58 24" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.2" />
    </svg>
  );
}

export function DiceFace({
  value,
  kind,
  size = "md",
  delayMs = 0,
  animate = false,
  selectable = false,
  selected = false,
  onToggleSelect,
  title, symbols, sides,
}: DiceFaceProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (kind === "beyonders" || kind === "beyonders-arcane") {
    if (symbols) {
      const faces = symbols.filter(s => s === "S" || s === "C" || s === "A");
      return <span title={title} className={cn("woven-face", size === "sm" && "mini", animate && "animate-dice-tumble")} data-tone={faces.includes("C") ? "C" : faces[0] ?? "empty"}>
        <span className="woven-symbols" data-count={faces.length}>
          {faces.length ? faces.map((s,i) => <NarrativeSymbol key={i} simbolo={s}/>) : <NarrativeSymbol simbolo="null"/>}
        </span><small>{value}{sides && ` · D${sides}`}</small></span>;
    }
    return <span title={title} className={cn("destiny-die", kind === "beyonders-arcane" && "arcane", size === "sm" && "mini", animate && "animate-dice-tumble")}
      style={{ animationDelay: delayMs + "ms" }}>{value}</span>;
  }
  const isHunger = kind === "v5-hunger";
  const isV5 = kind === "v5-normal" || kind === "v5-hunger";
  const isOrdem = kind === "ordem";

  const imgSrc = isHunger
    ? "/images/dice/d10-hunger.png"
    : isOrdem
      ? "/images/dice/d20-ordem.png"
      : "/images/dice/d10-normal.png";

  const isTen = value === 10;
  const isSuccess = isV5 ? value >= 6 : isOrdem ? value === 20 : value >= 6;
  const isBestialOne = isHunger && value === 1;

  const sizeClass = size === "sm" ? "h-9 w-9 rounded-lg" : "h-15 w-15 sm:h-16 sm:w-16 rounded-xl";

  const borderTone = selected
    ? "border-amber-400 ring-2 ring-amber-400/70 shadow-[0_0_18px_rgba(251,191,36,0.4)]"
    : isHunger
      ? isTen
        ? "border-red-500/90 shadow-[0_0_16px_rgba(220,38,38,0.45)]"
        : isBestialOne
          ? "border-red-600 shadow-[0_0_14px_rgba(185,28,28,0.45)]"
          : "border-red-900/70"
      : isV5 && isTen
        ? "border-amber-400/80 shadow-[0_0_16px_rgba(251,191,36,0.35)]"
        : isSuccess
          ? "border-[var(--accent)]/70"
          : "border-[var(--border)]";

  const interactiveDisabled = selectable && isHunger;

  const content = (
    <div
      style={animate ? { animationDelay: `${delayMs}ms` } : undefined}
      title={
        title ??
        (interactiveDisabled
          ? "Dados de Fome não podem ser re-rolados com Força de Vontade"
          : undefined)
      }
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden border bg-[var(--bg-base)] select-none transition-all",
        isV5 && !isHunger && "vtm-normal-die",
        isHunger && "vtm-hunger-die",
        selectable && isHunger && "is-reroll-mode",
        isTen && isV5 && "vtm-ten-die",
        isBestialOne && "vtm-bestial-one",
        sizeClass,
        borderTone,
        animate && "animate-dice-tumble",
        selectable && !isHunger && "cursor-pointer hover:-translate-y-1 hover:border-zinc-300",
        interactiveDisabled && "cursor-not-allowed opacity-85"
      )}
    >
      {!imgFailed ? (
        <img
          src={imgSrc}
          alt=""
          onError={() => setImgFailed(true)}
          className={cn(
            "pointer-events-none absolute inset-0 h-full w-full object-cover",
            isHunger ? "opacity-90" : "opacity-80"
          )}
        />
      ) : (
        <FallbackPolygonSvg
          sides={isOrdem ? 20 : 10}
          className={cn(
            "pointer-events-none absolute inset-1 h-[calc(100%-8px)] w-[calc(100%-8px)]",
            isHunger
              ? "text-red-500"
              : isOrdem
                ? "text-cyan-400"
                : "text-zinc-300"
          )}
        />
      )}

      {/* Subtle dark vignette for crisp symbol contrast */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0",
          isHunger ? "bg-red-950/35" : "bg-black/35"
        )}
      />

      {/* Center Symbol */}
      <div className="relative z-10 flex items-center justify-center">
        {isV5 ? (
          isTen ? (
            <img
              src={isHunger ? WOD_DICE_SYMBOLS.messyCrit : WOD_DICE_SYMBOLS.crit}
              alt=""
              aria-hidden="true"
              draggable={false}
              className={cn(
                "pointer-events-none object-contain brightness-0 invert",
                size === "sm" ? "h-5 w-5" : "h-8 w-8",
                isHunger
                  ? "drop-shadow-[0_0_6px_rgba(248,113,113,0.75)]"
                  : "drop-shadow-[0_0_6px_rgba(251,191,36,0.7)]"
              )}
            />
          ) : isSuccess ? (
            <img
              src={WOD_DICE_SYMBOLS.success}
              alt=""
              aria-hidden="true"
              draggable={false}
              className={cn(
                "pointer-events-none object-contain brightness-0 invert drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]",
                size === "sm" ? "h-4 w-4" : "h-7 w-7",
                isHunger && "opacity-90"
              )}
            />
          ) : isBestialOne ? (
            <img
              src={WOD_DICE_SYMBOLS.bestialFail}
              alt=""
              aria-hidden="true"
              draggable={false}
              className={cn(
                "pointer-events-none object-contain brightness-0 invert drop-shadow-[0_0_6px_rgba(248,113,113,0.75)]",
                size === "sm" ? "h-4 w-4" : "h-6 w-6"
              )}
            />
          ) : (
            <span
              className={cn(
                "font-mono-num font-bold",
                size === "sm" ? "text-xs" : "text-base",
                isHunger ? "text-red-300/60" : "text-[var(--text-muted)]/70"
              )}
            >
              {value}
            </span>
          )
        ) : (
          <span
            className={cn(
              "font-mono-num font-bold",
              size === "sm" ? "text-xs" : "text-lg",
              isOrdem && value === 20
                ? "text-cyan-300"
                : isOrdem && value === 1
                  ? "text-red-400"
                  : "text-[var(--text-primary)]"
            )}
          >
            {value}
          </span>
        )}
      </div>

      {/* Corner number for V5 clarity */}
      {isV5 && (isSuccess || isBestialOne) ? (
        <span
          className={cn(
            "font-mono-num absolute right-1 bottom-0.5 z-10 leading-none font-bold",
            size === "sm" ? "text-[9px]" : "text-[10px]",
            isTen
              ? isHunger
                ? "text-red-200"
                : "text-amber-300"
              : isHunger
                ? "text-red-200/90"
                : "text-[var(--text-secondary)]"
          )}
        >
          {value}
        </span>
      ) : null}

      {/* Hunger lock badge during Willpower selection */}
      {interactiveDisabled ? (
        <span
          className="absolute top-1 left-1 z-10 rounded bg-black/70 p-0.5 text-red-300"
          aria-hidden="true"
        >
          <Lock className="h-2.5 w-2.5" />
        </span>
      ) : null}
    </div>
  );

  if (selectable && !isHunger && onToggleSelect) {
    return (
      <button
        type="button"
        onClick={onToggleSelect}
        className="focus:outline-none"
        aria-pressed={selected}
        aria-label={`Selecionar dado ${value} para re-rolar`}
      >
        {content}
      </button>
    );
  }

  return content;
}
