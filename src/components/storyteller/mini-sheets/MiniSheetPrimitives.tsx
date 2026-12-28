"use client";
import { RollBeacon } from "../RollBridge";
import { ResourceAdjust } from "@/components/ui/ResourceAdjust";

import { ResourceFill } from "@/components/ui/ResourceFill";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  Lock,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";

export type MiniSheetColor =
  | "rose"
  | "cyan"
  | "amber"
  | "violet"
  | "emerald"
  | "blue"
  | "accent";

const GAUGE_BAR_CLASS: Record<MiniSheetColor, string> = {
  rose: "bg-gradient-to-r from-rose-600 to-rose-400",
  cyan: "bg-gradient-to-r from-cyan-600 to-cyan-400",
  amber: "bg-gradient-to-r from-amber-600 to-amber-400",
  violet: "bg-gradient-to-r from-violet-600 to-violet-400",
  emerald: "bg-gradient-to-r from-emerald-600 to-emerald-400",
  blue: "bg-gradient-to-r from-blue-600 to-blue-400",
  accent: "bg-gradient-to-r from-[var(--accent)] to-[var(--accent-muted)]",
};

const GAUGE_TEXT_CLASS: Record<MiniSheetColor, string> = {
  rose: "text-rose-300",
  cyan: "text-cyan-300",
  amber: "text-amber-300",
  violet: "text-violet-300",
  emerald: "text-emerald-300",
  blue: "text-blue-300",
  accent: "text-[var(--accent-muted)]",
};

export type BadgeTone = "danger" | "warn" | "info" | "neutral";

const BADGE_TONE_CLASS: Record<BadgeTone, string> = {
  danger: "border-rose-500/45 bg-rose-950/75 text-rose-200",
  warn: "border-amber-500/40 bg-amber-950/70 text-amber-200",
  info: "border-cyan-500/35 bg-cyan-950/60 text-cyan-200",
  neutral: "border-white/[0.1] bg-white/[0.04] text-[var(--text-secondary)]",
};

export function StatusBadge({
  tone = "neutral",
  icon,
  children,
  className,
}: {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span data-status-tone={tone}
      className={cn(
        "inline-flex items-center gap-1 rounded-[var(--radius-badge)] border px-2 py-0.5 text-[10px] font-semibold leading-tight",
        BADGE_TONE_CLASS[tone],
        className
      )}
    >
      {icon}
      {children}
    </span>
  );
}

export function StatPill({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: ReactNode;
  tone?: "neutral" | "rose" | "cyan" | "amber" | "violet" | "emerald" | "accent";
}) {
  const valueColor =
    tone === "neutral" ? "text-[var(--text-primary)]" : GAUGE_TEXT_CLASS[tone];
  return (
    <div className="flex flex-wrap items-center justify-between gap-1 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 px-2 py-1">
      <span className="min-w-0 [overflow-wrap:anywhere] text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
        {label}
      </span>
      <span className={cn("font-mono-num tabular-nums whitespace-nowrap text-xs font-semibold", valueColor)}>{value}</span>
    </div>
  );
}

export function GaugeResourceRow({
  label,
  icon,
  current,
  max,
  min = 0,
  color,
  sublabel,
  statusTag,
  step5 = false,
  onDelta,
}: {
  label: string;
  icon: ReactNode;
  current: number;
  max: number;
  min?: number;
  color: MiniSheetColor;
  sublabel?: string;
  statusTag?: { text: string; tone: BadgeTone };
  step5?: boolean;
  onDelta: (delta: number) => void;
}) {
  return (
    <ResourceAdjust label={label} icon={icon} current={current} min={min} max={max}
      step5={step5 || max >= 20} onDelta={onDelta}
      hint={statusTag || sublabel ? <>{statusTag && <StatusBadge tone={statusTag.tone}>{statusTag.text}</StatusBadge>}{sublabel}</> : null}>
      <span className="block h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
        <ResourceFill current={current} max={max} className={GAUGE_BAR_CLASS[color]} />
      </span>
    </ResourceAdjust>
  );
}

export function MiniSheetCardShell({
  character,
  subtitle,
  accentBarClass,
  alertClassName,
  cardClassName,
  watermark,
  avatarFallbackSrc,
  cornerBrackets = false,
  extraHeaderActions,
  badges,
  statStrip,
  quickPeek,
  campaignId,
  onWhisper,
  onSecret,
  onAdjustXp,
  children,
}: {
  character: CharacterData;
  subtitle: ReactNode;
  accentBarClass: string;
  alertClassName?: string;
  cardClassName?: string;
  watermark?: ReactNode;
  avatarFallbackSrc?: string;
  cornerBrackets?: boolean;
  extraHeaderActions?: ReactNode;
  badges?: ReactNode;
  statStrip?: ReactNode;
  quickPeek?: ReactNode;
  campaignId: string;
  onWhisper?: () => void;
  onSecret: () => void;
  onAdjustXp?: (delta: number) => void;
  children: ReactNode;
}) {
  const [peekOpen, setPeekOpen] = useState(false);
  const avatarSrc = character.avatarUrl || avatarFallbackSrc || null;

  return (
    <article
      tabIndex={-1}
      className={cn(
        "session-type font-sans surface-glass relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-card)]",
        cardClassName,
        alertClassName
      )}
    >
      <div className={cn("h-0.5 w-full bg-gradient-to-r", accentBarClass)} aria-hidden="true" />

      {watermark ? (
        <div
          className="pointer-events-none absolute -top-2 -right-2 select-none opacity-[0.07]"
          aria-hidden="true"
        >
          {watermark}
        </div>
      ) : null}

      {cornerBrackets ? (
        <>
          <span
            className="pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 border-t border-l border-[var(--accent)]/55"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute top-2 right-2 h-2.5 w-2.5 border-t border-r border-[var(--accent)]/55"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l border-[var(--accent)]/55"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute right-2 bottom-2 h-2.5 w-2.5 border-r border-b border-[var(--accent)]/55"
            aria-hidden="true"
          />
        </>
      ) : null}

      <div className="relative flex flex-1 flex-col justify-between gap-3 p-4 max-[360px]:px-2">
        <div className="space-y-2.5">
          {character.system && character.system !== "vtm_v5" && <RollBeacon pc={character} system={character.system} />}
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div className="flex min-w-0 flex-[1_1_13rem] items-center gap-2.5">
              {avatarSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={avatarSrc}
                  alt={character.name}
                  className="rpg-portrait h-11 w-11 shrink-0 object-cover"
                />
              ) : (
                <div
                  className="rpg-portrait font-display flex h-11 w-11 shrink-0 items-center justify-center text-base font-semibold text-[var(--text-primary)]"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, var(--accent-soft), rgba(0,0,0,0.6))",
                  }}
                >
                  {character.name.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h2 title={character.name} className="font-display tracking-wide [overflow-wrap:anywhere] text-base font-semibold leading-tight text-[var(--text-primary)]">
                  {character.name}
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 [overflow-wrap:anywhere] [&>span]:whitespace-normal text-xs text-[var(--text-secondary)]">
                  {subtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {extraHeaderActions}
              {onWhisper && <button
                type="button"
                onClick={onWhisper}
                title="Enviar sussurro privado"
                aria-label={`Sussurro para ${character.name}`}
                className="btn-ghost-glass flex h-8 w-8 max-sm:size-11 items-center justify-center rounded-[var(--radius-control)] text-[var(--accent-muted)]"
              >
                <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>}
              <button
                type="button"
                onClick={onSecret}
                title="Segredos do Mestre"
                aria-label={`Segredos de ${character.name}`}
                className="btn-ghost-glass flex h-8 w-8 max-sm:size-11 items-center justify-center rounded-[var(--radius-control)] text-violet-300"
              >
                <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
              {quickPeek ? (
                <button
                  type="button"
                  onClick={() => setPeekOpen((v) => !v)}
                  title={peekOpen ? "Recolher referência" : "Referência rápida"}
                  aria-label={
                    peekOpen
                      ? `Recolher referência de ${character.name}`
                      : `Expandir referência de ${character.name}`
                  }
                  aria-expanded={peekOpen}
                  className={cn(
                    "btn-ghost-glass flex h-8 w-8 max-sm:size-11 items-center justify-center rounded-[var(--radius-control)]",
                    peekOpen
                      ? "border-[var(--accent)]/50 text-[var(--accent-muted)]"
                      : "text-[var(--text-secondary)]"
                  )}
                >
                  {peekOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                </button>
              ) : null}
              <Link
                href={`/c/${campaignId}/characters/${character.id}`}
                title="Abrir ficha completa"
                aria-label={`Abrir ficha de ${character.name}`}
                className="btn-ghost-glass flex h-8 w-8 max-sm:size-11 items-center justify-center rounded-[var(--radius-control)] text-[var(--text-secondary)] hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          </div>

          {badges ? <div className="flex flex-wrap gap-1.5">{badges}</div> : null}

          {statStrip ? <div>{statStrip}</div> : null}

          {/* System-specific controls */}
          <div className="space-y-2">{children}</div>

          {/* Expandable Quick-Peek */}
          {quickPeek && peekOpen ? (
            <div className="mini-reference space-y-2 rounded-xl border border-white/[0.08] bg-black/40 p-2.5 text-xs">
              {quickPeek}
            </div>
          ) : null}
        </div>

        {onAdjustXp && (
          <ResourceAdjust label="XP" icon={<Sparkles size={15} className="text-amber-400" />}
            current={character.xpCurrent ?? 0} hint={character.xpTotal == null ? undefined : "Total " + character.xpTotal} onDelta={onAdjustXp} />
        )}
      </div>
    </article>
  );
}
