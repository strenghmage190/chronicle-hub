"use client";

import { createContext, useContext, useState } from "react";
import { cn } from "@/lib/utils";

export type TrackerSymbolKind =
  | "hunger-empty"
  | "hunger-full"
  | "health-empty"
  | "health-superficial"
  | "health-aggravated"
  | "willpower-empty"
  | "willpower-superficial"
  | "willpower-aggravated"
  | "humanity-full"
  | "humanity-stain"
  | "humanity-empty"
  | "ordem-pv"
  | "ordem-san"
  | "ordem-pe";

interface TrackerSymbolProps {
  kind: TrackerSymbolKind;
  className?: string;
}

export const TrackerArtwork = createContext<"image" | "svg">("image");

export function TrackerSymbol({ kind, className }: TrackerSymbolProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const artwork = useContext(TrackerArtwork);
  if (artwork === "image" && !imgFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/images/trackers/${kind}.png`}
        alt=""
        aria-hidden="true"
        onError={() => setImgFailed(true)}
        className={cn("h-4 w-4 rounded-sm object-contain", className)}
      />
    );
  }

  // Crisp sculpted SVG fallback
  if (kind === "hunger-full" || kind === "hunger-empty") {
    const full = kind === "hunger-full";
    return (
      <svg
        viewBox="0 0 24 24"
        className={cn("h-4 w-4", full ? "text-red-300" : "text-zinc-600", className)}
        fill={full ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.75"
        aria-hidden="true"
      >
        <path d="M12 2.5C12 2.5 5.5 10.2 5.5 14.5C5.5 18.09 8.41 21 12 21C15.59 21 18.5 18.09 18.5 14.5C18.5 10.2 12 2.5 12 2.5Z" />
      </svg>
    );
  }

  if (kind.startsWith("health-")) {
    const state = kind.replace("health-", "");
    return (
      <svg viewBox="0 0 24 24" className={cn("h-4 w-4", className)} aria-hidden="true">
        <path
          d="M12 3L20 7.5V13.5C20 17.5 16.5 20.5 12 21.5C7.5 20.5 4 17.5 4 13.5V7.5L12 3Z"
          fill={state === "aggravated" ? "#7f1d1d" : state === "superficial" ? "#78350f" : "none"}
          stroke={state === "aggravated" ? "#f87171" : state === "superficial" ? "#fbbf24" : "#52525b"}
          strokeWidth="1.6"
        />
        {state === "superficial" && (
          <path d="M7 17L17 7" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
        )}
        {state === "aggravated" && (
          <>
            <path d="M7 17L17 7" stroke="#fca5a5" strokeWidth="2" strokeLinecap="round" />
            <path d="M7 7L17 17" stroke="#fca5a5" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
      </svg>
    );
  }

  if (kind.startsWith("willpower-")) {
    const state = kind.replace("willpower-", "");
    return (
      <svg viewBox="0 0 24 24" className={cn("h-4 w-4", className)} aria-hidden="true">
        <polygon
          points="12,2.5 19.5,12 12,21.5 4.5,12"
          fill={state === "aggravated" ? "#7f1d1d" : state === "superficial" ? "#713f12" : "none"}
          stroke={state === "aggravated" ? "#fca5a5" : state === "superficial" ? "#fde047" : "#71717a"}
          strokeWidth="1.6"
        />
        {state === "superficial" && (
          <path d="M8 16L16 8" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
        )}
        {state === "aggravated" && (
          <>
            <path d="M8 16L16 8" stroke="#fca5a5" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M8 8L16 16" stroke="#fca5a5" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
      </svg>
    );
  }

  if (kind.startsWith("humanity-")) {
    const state = kind.replace("humanity-", "");
    const stroke =
      state === "full" ? "#f5e6c8" : state === "stain" ? "#c084fc" : "#3f3f46";
    return (
      <svg viewBox="0 0 24 24" className={cn("h-4 w-4", className)} fill="none" stroke={stroke} strokeWidth="1.8" aria-hidden="true">
        <circle cx="12" cy="7.5" r="3" />
        <path d="M12 10.5V21M7.5 14H16.5" strokeLinecap="round" />
      </svg>
    );
  }

  // Ordem Paranormal emblems
  const color = kind === "ordem-pv" ? "#f87171" : kind === "ordem-san" ? "#c084fc" : "#38bdf8";
  return (
    <svg viewBox="0 0 24 24" className={cn("h-4 w-4", className)} fill="none" stroke={color} strokeWidth="1.8" aria-hidden="true">
      <polygon points="12,3 20,12 12,21 4,12" />
      <circle cx="12" cy="12" r="2.5" fill={color} />
    </svg>
  );
}
