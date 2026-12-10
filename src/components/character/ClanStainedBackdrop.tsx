"use client";

import { useId } from "react";
import { glassTheme, leadPaths } from "@/lib/v5/clanGlass";
import { cn } from "@/lib/utils";

/** Atmospheric stained-glass leadwork backdrop derived from the clan's Act II theme. */
export function ClanStainedBackdrop({
  clan,
  className,
}: {
  clan: string;
  className?: string;
}) {
  const id = useId();
  const [accent, secondary, pattern] = glassTheme(clan);

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={{
        background: `radial-gradient(ellipse at 85% 15%, color-mix(in srgb, ${accent} 24%, transparent), transparent 65%), linear-gradient(125deg, color-mix(in srgb, ${secondary} 26%, transparent) 0%, transparent 72%)`,
        maskImage: "linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.35) 70%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.35) 70%, transparent 100%)",
      }}
    >
      <svg className="h-full w-full opacity-25" preserveAspectRatio="none">
        <defs>
          <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
            <path d={leadPaths[pattern]} stroke="#09060b" strokeWidth="2.6" fill="none" />
            <path d={leadPaths[pattern]} stroke={accent} strokeOpacity="0.45" strokeWidth="0.8" fill="none" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    </div>
  );
}
