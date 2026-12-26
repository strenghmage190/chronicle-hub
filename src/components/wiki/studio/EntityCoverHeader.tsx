"use client";

import { WikiImagePreview } from "./WikiImagePreview";
import "./wikiAppearance.css";
import { CoverArt } from "@/components/rpg";
import { Edit3, Radio } from "lucide-react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useState, type ReactNode } from "react";

import { wikiPageProps } from "./WikiAppearancePage";
import type { Kind } from "./worldData";
import { wikiCrop } from "./wikiMedia";
import { CampaignImages } from "./CampaignImages";
import type { WikiStyle } from "@/lib/wiki/wikiStyle";
interface EntityCoverHeaderProps {
  design?: WikiStyle;
  kind?: Kind;
  title: string;
  compact?: boolean;
  subtitle?: string;
  coverSeed?: string;
  coverUrl?: string | null;
  avatarUrl?: string | null;
  avatarFallback?: string;
  tags?: string[];
  badges?: ReactNode;
  dead?: boolean;
  onTitle?: (value: string) => void;
  onSubtitle?: (value: string) => void;
  subtitleLabel?: string;
  onCover?: (value: string | null) => void;
  onAvatar?: (value: string | null) => void;
  onTags?: (value: string[]) => void;
  canEdit: boolean;
  editMode: boolean;
  onToggleEditMode: (next: boolean) => void;
  onSpotlight?: () => void;
  extraActions?: ReactNode;
}

export function EntityCoverHeader({
  title, design, kind,
  compact,
  subtitle,
  coverSeed, coverUrl,
  avatarUrl,
  avatarFallback = "?",
  tags = [],
  badges,
  canEdit,
  editMode,
  onToggleEditMode,
  onSpotlight,
  extraActions, dead, onTitle, onSubtitle, subtitleLabel, onCover, onAvatar, onTags,
}: EntityCoverHeaderProps) {
  const [tag, setTag] = useState("");
  const header = design?.finish?.header ?? kind;
  const compactHeader = (header ? header === "npc" : compact) && !coverUrl && !coverSeed;
  return (
    <div data-npc-cover={compact ? compactHeader ? "compact" : "banner" : undefined}
      data-wiki-header={header}
      {...(design && wikiPageProps(design, true))}
      className="@container/cover overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-raised)]/70">
      {/* 16:9 / compact atmospheric banner */}
      {!editMode && !compactHeader && <div className={`relative w-full overflow-hidden bg-[var(--bg-surface)] ${design?.compact?"h-24":header==="location"?"h-44 sm:h-64":"h-36 sm:h-48"}`}>
        {coverUrl ? (
          <img
            src={coverUrl} style={wikiCrop(design)}
            alt={title}
            className="h-full w-full object-cover"
          />
        ) : coverSeed ? <CoverArt seed={coverSeed} className="h-full w-full" /> : (
          <div
            className="h-full w-full opacity-60"
            style={{
              background:
                "radial-gradient(circle at 20% 20%, color-mix(in srgb, var(--accent) 28%, transparent), transparent 60%), linear-gradient(135deg, var(--bg-surface), var(--bg-raised))",
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-surface)] via-[var(--bg-surface)]/45 to-transparent" />

        {badges && (
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
            {badges}
          </div>
        )}
      </div>}

      {/* Header Content */}
      <div className="relative px-4 pb-4 sm:px-6 sm:pb-5">
        <div hidden={editMode} className={`flex gap-3 flex-col @min-[36rem]/cover:flex-row @min-[36rem]/cover:justify-between ${compactHeader ? "items-start pt-4 @min-[36rem]/cover:items-center" : "-mt-10 sm:-mt-12 @min-[36rem]/cover:items-end"}`}>
          <div className={`wiki-cover-identity flex min-w-0 max-w-full gap-3.5 ${compactHeader ? "items-center" : "items-end"}`}>
            {(avatarUrl !== undefined || avatarFallback) && (
              <div data-wiki-frame={design?.frame} className={`${compactHeader ? "size-16" : "size-20 sm:size-24"} shrink-0 overflow-hidden rounded-[var(--radius-card)] border-2 border-[var(--bg-surface)] bg-[var(--bg-surface)] shadow-lg`}>
                {avatarUrl ? (
                  <WikiImagePreview key={avatarUrl} url={avatarUrl} caption={"retrato de "+title}><img
                    src={avatarUrl} style={wikiCrop(design, true)}
                    alt={title}
                    className={`rpg-portrait h-full w-full object-cover ${dead ? "grayscale" : ""}`}
                  /></WikiImagePreview>
                ) : (
                  <div className="entity-initials flex h-full w-full items-center justify-center bg-[var(--bg-raised)] text-xl font-bold text-[var(--text-primary)]">
                    {avatarFallback.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
            )}

            <div className="min-w-0 pb-0.5">
              {compactHeader && badges}
              <h2 className="wiki-cover-title font-display line-clamp-2 [overflow-wrap:anywhere] text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                {design?.symbol && <span className="mr-2">{design.symbol}</span>}{title || "Sem título"}
              </h2>
              {subtitle && (!compact || design?.finish?.header || design?.finish?.subtitle) && (
                <p className="wiki-cover-subtitle [overflow-wrap:anywhere] text-xs text-[var(--text-secondary)] sm:text-sm">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2 max-md:[&_button]:min-h-11 max-md:[&_button]:min-w-11 @min-[36rem]/cover:shrink-0 @min-[36rem]/cover:max-w-[55%]">
            {canEdit && !editMode && (
              <button type="button" onClick={()=>onToggleEditMode(true)}
                className="world-shortcut min-h-11">
                <Edit3 size={16}/>Editar registro
              </button>
            )}

            {extraActions}

            {onSpotlight && (
              <button
                type="button"
                onClick={onSpotlight}
                title="Projetar na tela de todos os jogadores"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/15 px-3 text-xs font-semibold text-[var(--accent-muted)] hover:bg-[var(--accent)]/25"
              >
                <Radio className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Spotlight</span>
              </button>
            )}

          </div>
        </div>

        {editMode && canEdit && (
          <div className="grid gap-3 pt-4 @min-[32rem]/cover:grid-cols-2">
            <label>Nome<input aria-label="Nome" maxLength={120} value={title} onChange={e => onTitle?.(e.target.value)} /></label>
            {onSubtitle && <label>{subtitleLabel}<input maxLength={subtitleLabel === "Lema" ? 300 : 400} value={subtitle ?? ""} onChange={e => onSubtitle(e.target.value)} /></label>}
            {onCover && <div className="min-w-0">
              <ImageUpload label="Banner 16:9" aspect={16/9} value={coverUrl ?? null} onChange={onCover} />
              <CampaignImages choose={onCover} />
            </div>}
            {onAvatar && <div className="min-w-0">
              <ImageUpload label="Retrato ou brasão" aspect={1} value={avatarUrl ?? null} onChange={onAvatar} />
              <CampaignImages choose={onAvatar} />
            </div>}
            <form onSubmit={e => {
              e.preventDefault();
              if (tag.trim() && tags.length < 15) onTags?.([...new Set([...tags, tag.trim()])]);
              setTag("");
            }} className="col-span-full flex items-end gap-2">
              <label className="min-w-0 flex-1">Tag ou @apelido<input placeholder="Ex. @Príncipe" maxLength={40} value={tag} onChange={e => setTag(e.target.value)} /></label>
              <button
                type="submit"
                disabled={!tag.trim() || tags.length >= 15}
                className="inline-flex min-h-[38px] shrink-0 items-center rounded-xl border border-[var(--border)] bg-[var(--bg-raised)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-40"
              >
                Adicionar
              </button>
            </form>
          </div>
        )}
        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex max-w-full items-center [overflow-wrap:anywhere] rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
              >
                #{tag}
                {editMode && (
                  <button
                    type="button"
                    aria-label={`Remover ${tag}`}
                    onClick={() => onTags?.(tags.filter(t => t !== tag))}
                    className="ml-1 shrink-0 text-[var(--text-muted)] max-md:size-11 hover:text-red-400"
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
