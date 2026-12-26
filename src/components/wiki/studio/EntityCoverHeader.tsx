"use client";

import { CoverArt } from "@/components/rpg";
import { BookOpen, Edit3, Radio, Trash2 } from "lucide-react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useState, type ReactNode } from "react";

import type { WikiStyle } from "@/lib/wiki/wikiStyle";
interface EntityCoverHeaderProps {
  design?: WikiStyle;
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
  onDelete?: () => void;
  extraActions?: ReactNode;
}

export function EntityCoverHeader({
  title, design,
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
  onDelete,
  extraActions, dead, onTitle, onSubtitle, subtitleLabel, onCover, onAvatar, onTags,
}: EntityCoverHeaderProps) {
  const [tag, setTag] = useState("");
  const compactHeader = compact && !coverUrl && !coverSeed;
  const crop = design && {objectPosition:design.x+"% "+design.y+"%",transformOrigin:design.x+"% "+design.y+"%",transform:"scale("+design.zoom/100+")"};
  return (
    <div data-wiki-texture={design?.texture} style={design?.color ? {borderTop:"4px solid "+design.color}:undefined} className="@container/cover overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-raised)]/70">
      {/* 16:9 / compact atmospheric banner */}
      {!compactHeader && <div className={`relative w-full overflow-hidden bg-[var(--bg-surface)] ${design?.compact?"h-24":"h-36 sm:h-48"}`}>
        {coverUrl ? (
          <img
            src={coverUrl} style={crop}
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
        <div className={`flex flex-col gap-3 @min-[36rem]/cover:flex-row @min-[36rem]/cover:justify-between ${compactHeader ? "items-start pt-4 @min-[36rem]/cover:items-center" : "-mt-10 sm:-mt-12 @min-[36rem]/cover:items-end"}`}>
          <div className={`flex min-w-0 max-w-full gap-3.5 ${compactHeader ? "items-center" : "items-end"}`}>
            {(avatarUrl !== undefined || avatarFallback) && (
              <div data-wiki-frame={design?.frame} className={`${compactHeader ? "size-16" : "size-20 sm:size-24"} shrink-0 overflow-hidden rounded-[var(--radius-card)] border-2 border-[var(--bg-surface)] bg-[var(--bg-surface)] shadow-lg`}>
                {avatarUrl ? (
                  <img
                    src={avatarUrl} style={crop}
                    alt={title}
                    className={`rpg-portrait h-full w-full object-cover ${dead ? "grayscale" : ""}`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[var(--bg-raised)] text-xl font-bold text-[var(--text-primary)]">
                    {avatarFallback.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
            )}

            <div className="min-w-0 pb-0.5">
              {compactHeader && badges}
              <h2 className="font-display [overflow-wrap:anywhere] text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                {design?.symbol && <span className="mr-2">{design.symbol}</span>}{title || "Sem título"}
              </h2>
              {subtitle && (
                <p className="[overflow-wrap:anywhere] text-xs text-[var(--text-secondary)] sm:text-sm">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2 max-md:[&_button]:min-h-11 max-md:[&_button]:min-w-11 @min-[36rem]/cover:shrink-0 @min-[36rem]/cover:max-w-[55%]">
            {canEdit && !editMode && (
              <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-1">
                <button
                  type="button"
                  onClick={() => onToggleEditMode(false)}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition ${
                    !editMode
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Leitura
                </button>
                <button
                  type="button"
                  onClick={() => onToggleEditMode(true)}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition ${
                    editMode
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edição
                </button>
              </div>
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

            {canEdit && editMode && onDelete && (
              <button
                type="button"
                onClick={onDelete}
                title="Excluir"
                className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 px-2.5 text-red-400 hover:bg-red-500/20"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {editMode && canEdit && (
          <div className="mt-4 grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/70 p-3.5 sm:grid-cols-2">
            <label>Nome<input aria-label="Nome" maxLength={120} value={title} onChange={e => onTitle?.(e.target.value)} /></label>
            {onSubtitle && <label>{subtitleLabel}<input maxLength={subtitleLabel === "Lema" ? 300 : 400} value={subtitle ?? ""} onChange={e => onSubtitle(e.target.value)} /></label>}
            {onCover && <ImageUpload label="Banner 16:9" aspect={16/9} value={coverUrl ?? null} onChange={onCover} />}
            {onAvatar && <ImageUpload label="Retrato ou brasão" aspect={1} value={avatarUrl ?? null} onChange={onAvatar} />}
            <form onSubmit={e => {
              e.preventDefault();
              if (tag.trim() && tags.length < 15) onTags?.([...new Set([...tags, tag.trim()])]);
              setTag("");
            }} className="flex items-end gap-2">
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
                className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
              >
                #{tag}
                {editMode && (
                  <button
                    type="button"
                    aria-label={`Remover ${tag}`}
                    onClick={() => onTags?.(tags.filter(t => t !== tag))}
                    className="ml-1 text-[var(--text-muted)] hover:text-red-400"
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
