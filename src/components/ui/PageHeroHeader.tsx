"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface HeroStatItem {
  label: string;
  value: string | number;
  accent?: boolean;
}

interface PageHeroHeaderProps {
  title: string;
  subtitle?: string;
  stats?: HeroStatItem[];
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function PageHeroHeader({
  title,
  subtitle,
  stats,
  actions,
  children,
  className,
}: PageHeroHeaderProps) {
  return (
    <header
      className={cn(
        "rpg-panel relative overflow-hidden rounded-[var(--radius-card)] p-5 sm:p-6",
        className
      )}
    >
      <span className="rpg-corner" data-pos="tl" aria-hidden="true" />
      <span className="rpg-corner" data-pos="tr" aria-hidden="true" />
      <span className="rpg-corner" data-pos="bl" aria-hidden="true" />
      <span className="rpg-corner" data-pos="br" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 opacity-85"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 65% 90% at 15% -20%, var(--accent-soft), transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 space-y-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
              {subtitle}
            </p>
          ) : null}

          {stats && stats.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-[var(--text-secondary)]">
              {stats.map((stat, idx) => (
                <div key={stat.label} className="inline-flex items-center gap-1.5">
                  {idx > 0 ? (
                    <span className="mr-2.5 text-white/20" aria-hidden="true">
                      /
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      "font-mono-num font-semibold",
                      stat.accent
                        ? "text-[var(--accent-muted)]"
                        : "text-[var(--text-primary)]"
                    )}
                  >
                    {stat.value}
                  </span>
                  <span className="text-[var(--text-muted)]">{stat.label}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {actions ? (
          <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
        ) : null}
      </div>

      {children ? (
        <div className="relative mt-4 border-t border-white/[0.08] pt-4">
          {children}
        </div>
      ) : null}
    </header>
  );
}
