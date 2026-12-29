"use client";

import { Mycelium } from "../character/AssimFieldTheme";
import { BEYONDERS_ART_GALLERY } from "@/lib/systems/beyondersAssets";
import { Check, Copy, Crown, Eye, EyeOff, HelpCircle } from "lucide-react";
import { useContext, useState, type ReactNode } from "react";
import { CampaignContext } from "@/components/providers/CampaignProvider";
import { AssimilationGlyph } from "@/components/dice/AssimilationGlyph";
import { useToast } from "@/components/ui/ToastProvider";
import { getThemeMeta, normalizeCampaignTheme } from "@/lib/systems/catalog";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import type { CampaignTheme } from "@/lib/systems/types";
import { cn } from "@/lib/utils";

/** Theme of the current campaign (falls back to the studio default in the lobby). */
export function useThemeId(override?: string | null): CampaignTheme {
  const ctx = useContext(CampaignContext);
  return normalizeCampaignTheme(override ?? ctx?.campaign.theme, ctx?.campaign.system);
}

export type FogState = "hidden" | "partial" | "revealed";

const FOG_LABEL: Record<FogState, string> = {
  hidden: "Oculto",
  partial: "Parcial",
  revealed: "Revelado",
};

const FOG_STAMP: Record<FogState, string> = {
  hidden: "[SIGILOSO]",
  partial: "[PARCIAL]",
  revealed: "[REVELADO]",
};

/** Fog of war seal: rubber stamp (Ordem), wax seal (Vampiro), roundel (Victorian), pill otherwise. */
export function FogSeal({ state, className, theme: override }: { state: FogState; className?: string; theme?: CampaignTheme }) {
  const theme = useThemeId(override);
  const Icon = state === "hidden" ? EyeOff : state === "partial" ? HelpCircle : Eye;
  const label = theme === "terminal-ecdise" ? FOG_STAMP[state] : FOG_LABEL[state];
  return (
    <span
      className={cn("fog-seal", className)}
      data-state={state}
      title={`Névoa de Guerra: ${FOG_LABEL[state]}`}
    >
      <Icon className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
      <span className="fog-seal-label">{label}</span>
      <span className="sr-only">{FOG_LABEL[state]}</span>
    </span>
  );
}

/** Themed frame. Ordem gets corner brackets and a folder tab; Vampiro a double gold border. */
export function RpgPanel({
  children,
  className,
  interactive,
  dossierLabel,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  /** Text shown in the dossier folder tab (Ordem Paranormal only), e.g. "ARQUIVO #01". */
  dossierLabel?: string;
  as?: "div" | "article" | "section" | "aside";
}) {
  return (
    <Tag className={cn("rpg-panel overflow-hidden", className)} data-interactive={interactive ? "true" : undefined}>
      {dossierLabel ? (
        <div className="dossier-tab" aria-hidden="true">
          <span>DOSSIÊ // {dossierLabel}</span>
          <span className="opacity-60">CONFIDENCIAL</span>
        </div>
      ) : null}
      {(["tl", "tr", "bl", "br"] as const).map((pos) => (
        <span key={pos} className="rpg-corner" data-pos={pos} aria-hidden="true" />
      ))}
      {children}
    </Tag>
  );
}

export function OrnamentDivider({ className }: { className?: string }) {
  return (
    <div className={cn("rpg-divider", className)} role="separator" aria-hidden="true">
      <span />
    </div>
  );
}

function hashOf(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

/** 16:9 cover: uploaded image, or the theme's atmospheric art cropped differently per entity. */
export function CoverArt({
  url,
  seed,
  theme,
  icon,
  className,
  children,
}: {
  url?: string | null;
  seed: string;
  theme?: string | null;
  icon?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const themeId = useThemeId(theme);
  const h = hashOf(seed);
  const assimArtes = ASSIMILACAO_ART_GALLERY.filter((a) => a.category === "artes");
  const campaign = useContext(CampaignContext)?.campaign;
  const art = campaign?.system === "beyonders" ? BEYONDERS_ART_GALLERY[h % BEYONDERS_ART_GALLERY.length].src :
    themeId === "assimilacao-overgrown" && assimArtes.length > 0
      ? assimArtes[h % assimArtes.length].src
      : getThemeMeta(themeId).defaultBackdrop;
  const x = 15 + (h % 70);
  const y = 25 + ((h >> 3) % 50);
  const zoom = 1.5 + ((h >> 6) % 5) / 10;
  return (
    <div className={cn("rpg-cover aspect-video", className)}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" loading="lazy" decoding="async" />
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={art}
            alt=""
            loading="lazy"
            decoding="async"
            style={{ objectPosition: `${x}% ${y}%`, transform: `scale(${zoom})`, transformOrigin: `${x}% ${y}%` }}
          />
          {icon ? (
            <div className="absolute inset-0 flex items-center justify-center text-[var(--accent-muted)] opacity-40">
              {icon}
            </div>
          ) : null}
        </>
      )}
      <div className="rpg-cover-shade" />
      {children}
    </div>
  );
}

/** Framed portrait; without a photo, a monogram on a theme gradient. */
export function Portrait({
  url,
  name,
  className,
  textClass = "text-4xl",
}: {
  url?: string | null;
  name: string;
  className?: string;
  textClass?: string;
}) {
  return (
    <div className={cn("rpg-portrait", className)}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={name} className="h-full w-full object-cover" loading="lazy" decoding="async" />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <span className={cn("font-display font-semibold text-[var(--accent-muted)] select-none", textClass)}>
            {name.trim().slice(0, 1).toUpperCase() || "?"}
          </span>
        </div>
      )}
    </div>
  );
}

/** One-click copy of a short code. */
export function CopyCode({ code, label = "Código", className, compact = false, children }: {
  code: string;
  label?: string;
  className?: string;
  compact?: boolean;
  children?: ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const { pushToast } = useToast();
  const copy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      pushToast({ title: "Código copiado", description: code, variant: "success" });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      pushToast({ title: "Não foi possível copiar", description: code, variant: "error" });
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      title={compact ? "Copiar código" : undefined}
      aria-label={`${label} ${code}: copiar`}
      className={cn(
        "font-mono-num inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-black/40 px-2.5 text-xs tracking-wider text-[var(--text-primary)] transition hover:bg-black/60",
        className
      )}
    >
      {copied ? (
        <Check className="copy-confirmed h-3.5 w-3.5 text-emerald-400" strokeWidth={2} />
      ) : (
        <Copy className="h-3.5 w-3.5 text-[var(--accent-muted)]" strokeWidth={1.75} />
      )}
      {compact ? (copied ? "Copiado" : "Código") : code}
      {children}
    </button>
  );
}

export interface HeroStat {
  label: string;
  value: string | number;
}

/**
 * World banner: theme art (or Storyteller's custom banner) fading into the page,
 * emblem, title, epigraph and a live status bar.
 */
export function WorldHero({
  title,
  epigraph,
  eyebrowIcon,
  systemLabel,
  bannerUrl,
  theme,
  stats,
  inviteCode,
  actions,
  compact,
  children,
}: {
  title: string;
  epigraph?: string;
  eyebrowIcon?: ReactNode;
  systemLabel?: string;
  bannerUrl?: string | null;
  theme?: string | null;
  stats?: HeroStat[];
  inviteCode?: string | null;
  actions?: ReactNode;
  compact?: boolean;
  children?: ReactNode;
}) {
  const themeId = useThemeId(theme);
  const art = bannerUrl || getThemeMeta(themeId).defaultBackdrop;
  return (
    <header className="world-hero">
      {themeId === "assimilacao-overgrown" && <Mycelium />}
      <div className="world-hero-art" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art} alt="" decoding="async" />
        <div className="atmo-grain absolute inset-0" />
      </div>
      <div className={cn("relative flex flex-col gap-5 p-5 sm:p-7", compact ? "min-h-[168px] justify-end" : "min-h-[240px] justify-end")}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex min-w-0 items-end gap-4">
            <div
              className="rpg-portrait hidden h-16 w-16 shrink-0 items-center justify-center text-[var(--accent-muted)] sm:flex"
              aria-hidden="true"
            >
              {eyebrowIcon ?? <Crown className="h-7 w-7" strokeWidth={1.5} />}
            </div>
            <div className="min-w-0">
              {systemLabel ? (
                <p className="mb-1 text-xs font-medium text-[var(--accent-muted)]">{systemLabel}</p>
              ) : null}
              <h1 className="font-display text-balance text-3xl font-semibold leading-tight text-[var(--text-primary)] sm:text-4xl">
                {title}
              </h1>
              {epigraph ? (
                <p className="rpg-prose mt-1.5 text-base italic text-[var(--text-secondary)] sm:text-lg">{epigraph}</p>
              ) : null}
            </div>
          </div>
          {actions ? <div className="world-actions flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
        </div>

        {stats?.length || inviteCode ? (
          <div className="world-stats flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-3 text-xs">
            {stats?.map((s) => (
              <span key={s.label} className="inline-flex items-baseline gap-1.5 text-[var(--text-secondary)]">
                <span className="font-mono-num text-sm font-semibold text-[var(--text-primary)]">{s.value}</span>
                {s.label}
              </span>
            ))}
            {inviteCode ? (
              <span className="ml-auto inline-flex items-center gap-2 text-[var(--text-muted)]">
                Código de convite
                <CopyCode code={inviteCode} label="Código de convite" />
              </span>
            ) : null}
          </div>
        ) : null}
        {children}
      </div>
    </header>
  );
}

/** Theme-aware hero that reads the current campaign. For wiki and storyteller pages. */
export { ChronicleCrestSvg, type ChronicleCrestVariant } from "./ChronicleCrestSvg";

export function CampaignHero({
  fieldCover,
  title,
  epigraph,
  icon,
  stats,
  actions,
  compact = true,
  children,
}: {
  fieldCover?: "diary" | "documents";
  title: string;
  epigraph?: string;
  icon?: ReactNode;
  stats?: HeroStat[];
  actions?: ReactNode;
  compact?: boolean;
  children?: ReactNode;
}) {
  const ctx = useContext(CampaignContext);
  if (!ctx) return null;
  const { campaign, isStoryteller } = ctx;
  const field = campaign.system === "assimilacao";
  const fieldArt = fieldCover && field && campaign.theme === "assimilacao-overgrown"
    ? ASSIMILACAO_ART_GALLERY.find(({ id }) => id === (fieldCover === "diary" ? "arte-01" : "arte-30"))?.src
    : undefined;
  return (
    <WorldHero
      title={title}
      epigraph={epigraph}
      eyebrowIcon={icon ?? (field ? <AssimilationGlyph kind="adaptacao" /> : undefined)}
      systemLabel={field && title === campaign.name ? "Assimilação RPG" : campaign.name}
      bannerUrl={campaign.wallpaperUrl || fieldArt}
      theme={campaign.theme}
      stats={stats}
      inviteCode={isStoryteller ? campaign.inviteCode : null}
      actions={actions}
      compact={compact}
    >
      {children}
    </WorldHero>
  );
}
