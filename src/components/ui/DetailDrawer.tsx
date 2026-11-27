"use client";

import { Lock, X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { CoverArt, OrnamentDivider } from "@/components/rpg";

interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** Stable id used to vary the theme art crop when there is no uploaded cover. */
  seed?: string;
  coverUrl?: string | null;
  coverFallbackIcon?: ReactNode;
  /** Seal / badges floating over the cover. */
  badges?: ReactNode;
  headerActions?: ReactNode;
  /** Side infobox: pass `<InfoboxRow />` items (rendered in a <dl>). */
  infobox?: ReactNode;
  /** Optional block shown above the infobox rows (e.g. framed portrait). */
  infoboxHeader?: ReactNode;
  /** Storyteller-only content, rendered inside a sealed area. */
  secrets?: ReactNode;
  secretsTitle?: string;
  children: ReactNode;
}

export function InfoboxRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Editorial encyclopedia page in a side drawer: cover, article, infobox, sealed secrets. */
export function DetailDrawer({
  open,
  onClose,
  title,
  subtitle,
  seed,
  coverUrl,
  coverFallbackIcon,
  badges,
  headerActions,
  infobox,
  infoboxHeader,
  secrets,
  secretsTitle = "Segredos do Mestre",
  children,
}: DetailDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-4xl flex-col border-l border-[var(--border-strong)] bg-[var(--bg-base)] shadow-2xl">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <CoverArt url={coverUrl} seed={seed || title} icon={coverFallbackIcon} className="aspect-[21/9] max-h-64 w-full sm:aspect-[21/8]">
            <div className="absolute top-3 right-3 left-3 flex items-start justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">{badges}</div>
              <div className="flex items-center gap-1.5">
                {headerActions}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar página"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] bg-black/60 text-zinc-200 transition hover:bg-black/80 hover:text-white"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
            <div className="absolute right-5 bottom-4 left-5 sm:right-8 sm:left-8">
              <h2 className="font-display text-balance text-3xl font-semibold text-white sm:text-4xl">{title}</h2>
              {subtitle ? <p className="mt-1 truncate text-sm text-zinc-300">{subtitle}</p> : null}
            </div>
          </CoverArt>

          <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_260px]">
            <article className="min-w-0 space-y-6 lg:order-1">
              {children}
              {secrets ? (
                <>
                  <OrnamentDivider />
                  <section className="secret-seal p-4" aria-label={secretsTitle}>
                    <h3 className="font-display mb-3 flex items-center gap-2 text-base font-semibold text-rose-200">
                      <Lock className="h-4 w-4 text-rose-300" strokeWidth={1.75} />
                      {secretsTitle}
                      <span className="text-xs font-normal text-rose-300/70">Área lacrada: só você vê</span>
                    </h3>
                    {secrets}
                  </section>
                </>
              ) : null}
            </article>

            {infobox || infoboxHeader ? (
              <aside className="space-y-4 lg:order-2 lg:sticky lg:top-4 lg:self-start">
                {infoboxHeader}
                {infobox ? (
                  <dl className="infobox divide-y divide-[var(--border)] p-3.5">{infobox}</dl>
                ) : null}
              </aside>
            ) : null}
          </div>
        </div>
      </aside>
    </div>
  );
}
