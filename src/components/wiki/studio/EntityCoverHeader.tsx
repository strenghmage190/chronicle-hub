"use client";

import { BookOpen, Edit3, Radio, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

interface EntityCoverHeaderProps {
  title: string;
  subtitle?: string;
  coverUrl?: string | null;
  avatarUrl?: string | null;
  avatarFallback?: string;
  tags?: string[];
  badges?: ReactNode;
  canEdit: boolean;
  editMode: boolean;
  onToggleEditMode: (next: boolean) => void;
  onSpotlight?: () => void;
  onDelete?: () => void;
  extraActions?: ReactNode;
}

export function EntityCoverHeader({
  title,
  subtitle,
  coverUrl,
  avatarUrl,
  avatarFallback = "?",
  tags = [],
  badges,
  canEdit,
  editMode,
  onToggleEditMode,
  onSpotlight,
  onDelete,
  extraActions,
}: EntityCoverHeaderProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-raised)]/70">
      {/* 16:9 / compact atmospheric banner */}
      <div className="relative h-36 w-full overflow-hidden bg-[var(--bg-surface)] sm:h-48">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="h-full w-full opacity-60"
            style={{
              background:
                "radial-gradient(circle at 20% 20%, color-mix(in srgb, var(--accent) 28%, transparent), transparent 60%), linear-gradient(135deg, var(--bg-surface), var(--bg-raised))",
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-surface)] via-black/25 to-transparent" />

        {badges && (
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
            {badges}
          </div>
        )}
      </div>

      {/* Header Content */}
      <div className="relative px-4 pb-4 sm:px-6 sm:pb-5">
        <div className="-mt-10 flex flex-col gap-3 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 items-end gap-3.5">
            {(avatarUrl !== undefined || avatarFallback) && (
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-[var(--bg-surface)] bg-[var(--bg-surface)] shadow-lg sm:h-24 sm:w-24">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[var(--bg-raised)] text-xl font-bold text-[var(--text-primary)]">
                    {avatarFallback.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
            )}

            <div className="min-w-0 pb-0.5">
              <h2 className="font-display truncate text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                {title || "Sem título"}
              </h2>
              {subtitle && (
                <p className="truncate text-xs text-[var(--text-secondary)] sm:text-sm">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-1">
                <button
                  type="button"
                  onClick={() => onToggleEditMode(false)}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition ${
                    !editMode
                      ? "bg-[var(--accent)] text-white"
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
                      ? "bg-[var(--accent)] text-white"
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
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/15 px-3 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/25"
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

        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
