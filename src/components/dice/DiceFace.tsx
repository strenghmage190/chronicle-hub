"use client";

import { NarrativeSymbol } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/NarrativeSymbol";
import { V5Die } from "./v5/V5Die";
import { useState } from "react";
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
  difficulty?: number;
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
  title, symbols, sides, difficulty = 6,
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
  if (kind === "v5-hunger" || kind === "v5-normal") {
    const hunger = kind === "v5-hunger";
    const face = <V5Die value={value} hunger={hunger} small={size === "sm"} locked={selectable && hunger}
      title={title} delay={animate ? delayMs : undefined} />;
    if (!hunger && selectable && onToggleSelect) {
      return <button type="button" className="v5-die-choice" aria-label={title ?? `Selecionar dado ${value} para re-rolar`}
        aria-pressed={selected} onClick={onToggleSelect}>{face}</button>;
    }
    return face;
  }

  if (kind === "v20") {
    const success = value >= difficulty;
    const result = value === 1 ? "cancela um sucesso" : success ? "sucesso" : "sem sucesso";
    return (
      <span className={cn(
        "font-mono-num relative grid aspect-square place-items-center",
        size === "sm" ? "w-9 text-xs" : "w-14",
        success ? "text-[var(--accent-muted)] underline underline-offset-2" : "text-[var(--text-secondary)]",
        animate && "animate-dice-tumble",
      )}
        role="img" aria-label={`${value} · ${result}`}
        style={animate ? { animationDelay: `${delayMs}ms` } : undefined}>
        <FallbackPolygonSvg sides={10} className="absolute inset-0" />
        <strong className="relative">{value}</strong>
      </span>
    );
  }

  const isOrdem = kind === "ordem";
  const imgSrc = isOrdem ? "/images/dice/d20-ordem.png" : "/images/dice/d10-normal.png";
  const isSuccess = isOrdem ? value === 20 : value >= 6;
  const sizeClass = size === "sm" ? "h-9 w-9 rounded-lg" : "h-15 w-15 sm:h-16 sm:w-16 rounded-xl";

  const borderTone = selected
    ? "border-amber-400 ring-2 ring-amber-400/70 shadow-[0_0_18px_rgba(251,191,36,0.4)]"
    : isSuccess ? "border-[var(--accent)]/70" : "border-[var(--border)]";

  const content = (
    <div
      style={animate ? { animationDelay: `${delayMs}ms` } : undefined}
      title={title}
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden border bg-[var(--bg-base)] select-none transition-all",
        sizeClass,
        borderTone,
        animate && "animate-dice-tumble",
        selectable && "cursor-pointer hover:-translate-y-1 hover:border-zinc-300"
      )}
    >
      {!imgFailed ? (
        <img
          src={imgSrc}
          alt=""
          onError={() => setImgFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
        />
      ) : (
        <FallbackPolygonSvg
          sides={isOrdem ? 20 : 10}
          className={cn(
            "pointer-events-none absolute inset-1 h-[calc(100%-8px)] w-[calc(100%-8px)]",
            isOrdem ? "text-cyan-400" : "text-zinc-300"
          )}
        />
      )}

      {/* Subtle dark vignette for crisp symbol contrast */}
      <div className="pointer-events-none absolute inset-0 bg-black/35" />

      {/* Center Symbol */}
      <div className="relative z-10 flex items-center justify-center">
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
      </div>
    </div>
  );

  if (selectable && onToggleSelect) {
    return (
      <button
        type="button"
        onClick={onToggleSelect}
        className="focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        aria-pressed={selected}
        aria-label={`Selecionar dado ${value} para re-rolar`}
      >
        {content}
      </button>
    );
  }

  return content;
}
