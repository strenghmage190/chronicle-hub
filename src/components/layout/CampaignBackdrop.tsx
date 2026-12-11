"use client";

import { memo } from "react";
import { getThemeMeta } from "@/lib/systems/catalog";
import type { CampaignTheme } from "@/lib/systems/types";

interface CampaignBackdropProps {
  theme?: CampaignTheme | string | null;
  wallpaperUrl?: string | null;
  wallpaperOpacity?: number;
  wallpaperBlur?: number;
}

export const CampaignBackdrop = memo(function CampaignBackdrop({
  theme = "obsidian",
  wallpaperUrl,
  wallpaperOpacity = 35,
  wallpaperBlur = 6,
}: CampaignBackdropProps) {
  const themeMeta = getThemeMeta(theme);
  const activeUrl = wallpaperUrl || themeMeta.defaultBackdrop;
  const isCustom = Boolean(wallpaperUrl);

  const clampedOpacity = Math.min(80, Math.max(0, wallpaperOpacity));
  const clampedBlur = Math.min(24, Math.max(0, wallpaperBlur));
  const imgOpacity = isCustom
    ? Math.min(0.75, Math.max(0.08, (clampedOpacity / 100) * 0.72))
    : 0.42;
  const blurPx = isCustom ? clampedBlur : 2;

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[var(--bg-base)]"
      style={{ contain: "strict", transform: "translateZ(0)" }}
      aria-hidden="true"
    >
      <img
        src={activeUrl}
        alt=""
        decoding="async"
        className="h-full w-full scale-105 object-cover transition-opacity duration-300"
        style={{
          opacity: imgOpacity,
          filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
          transform: "translateZ(0)",
          willChange: "transform",
        }}
      />

      {/* Atmospheric vignette + vertical blend into base canvas for clean contrast */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, rgba(var(--bg-base-rgb), 0.55) 0%, rgba(var(--bg-base-rgb), 0.35) 40%, rgba(var(--bg-base-rgb), 0.94) 100%), radial-gradient(ellipse 85% 75% at 55% 32%, rgba(var(--bg-base-rgb), 0.25) 0%, rgba(var(--bg-base-rgb), 0.78) 76%, rgba(var(--bg-base-rgb), 0.96) 100%)",
        }}
      />
      <div className="campaign-canvas absolute inset-0 opacity-75" />
      <div className="atmo-vignette absolute inset-0" />
      <div className="atmo-grain absolute inset-0" />
    </div>
  );
});
