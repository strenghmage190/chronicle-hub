"use client";

import { useState } from "react";
import { getDefaultJournalCover } from "@/lib/diary/inkStrokeSimplify";
import type { CampaignSystem } from "@/lib/systems/types";
import type { JournalCoverConfig } from "@/lib/v5/types";

interface BookCover3DMockupProps {
  campaignName: string;
  system?: CampaignSystem;
  cover?: JournalCoverConfig | null;
  compact?: boolean;
}

export function BookCover3DMockup({
  campaignName,
  system,
  cover,
  compact = false,
}: BookCover3DMockupProps) {
  const [angle, setAngle] = useState<"3d" | "front" | "spine">("3d");
  const resolved = cover ?? getDefaultJournalCover(campaignName, system);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="vvd-book3d-scene py-2" style={compact ? { transform: "scale(0.84)" } : undefined}>
        <div className="vvd-book3d-volume" data-angle={angle}>
          <div
            className="vvd-book3d-spine"
            style={{ backgroundColor: resolved.color }}
            aria-hidden
          />
          <div className="vvd-book3d-pages" aria-hidden />
          <div
            className="vvd-book3d-front"
            style={{
              backgroundColor: resolved.color,
              borderColor: resolved.trimColor,
            }}
          >
            <div className="vvd-book3d-gloss" aria-hidden />
            <span
              className="relative z-10 inline-block self-start rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest"
              style={{
                border: `1px solid ${resolved.trimColor}`,
                color: resolved.trimColor,
              }}
            >
              {resolved.material}
            </span>

            <div
              className="relative z-10 my-auto border-y py-3 text-center"
              style={{ borderColor: `${resolved.trimColor}80` }}
            >
              <p className="line-clamp-3 font-display text-sm font-bold leading-snug">
                {resolved.title}
              </p>
              {resolved.subtitle ? (
                <p className="mt-1 line-clamp-2 text-[9px] uppercase tracking-wider opacity-80">
                  {resolved.subtitle}
                </p>
              ) : null}
            </div>

            <span className="relative z-10 text-right text-[9px] uppercase tracking-widest opacity-70">
              {resolved.clasp}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-1">
        {(
          [
            { id: "front", label: "Frontal" },
            { id: "3d", label: "3D" },
            { id: "spine", label: "Lombada" },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={angle === opt.id}
            onClick={() => setAngle(opt.id)}
            className={`min-h-11 min-w-11 rounded-[var(--radius-control)] border px-2 py-1 text-xs font-semibold ${
              angle === opt.id
                ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent)] text-[var(--vvd-accent-ink)]"
                : "border-[var(--vvd-border-subtle)] bg-[var(--bg-base)] text-[var(--text-muted)]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
