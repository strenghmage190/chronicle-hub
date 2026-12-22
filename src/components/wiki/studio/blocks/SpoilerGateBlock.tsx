"use client";

import { Eye, Lock } from "lucide-react";
import type { ReactNode } from "react";
import { canViewSpoiler } from "@/lib/wiki/wikiBlocks";

interface SpoilerGateBlockProps {
  minSession: number;
  title: string;
  latestPublishedSession: number;
  isStoryteller: boolean;
  screenShareMode?: boolean;
  children: ReactNode;
}

export function SpoilerGateBlock({
  minSession,
  title,
  latestPublishedSession,
  isStoryteller,
  screenShareMode = false,
  children,
}: SpoilerGateBlockProps) {
  const allowed = canViewSpoiler(
    minSession,
    latestPublishedSession,
    isStoryteller,
    screenShareMode
  );

  if (!allowed) {
    return (
      <section
        className="vvd-spoiler-gate flex items-center gap-3 p-4"
        aria-label={`Conteúdo bloqueado até a Sessão ${minSession}`}
      >
        <Lock className="h-4 w-4 shrink-0 text-[var(--vvd-accent)]" aria-hidden />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            {title} · Bloqueado até a Sessão {minSession}
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Este trecho será liberado automaticamente quando o Mestre publicar a Sessão {minSession}.
          </p>
        </div>
      </section>
    );
  }

  const gmPreviewOnly = latestPublishedSession < minSession && isStoryteller;

  return (
    <section className="vvd-spoiler-gate space-y-2 p-4" aria-label={title}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--vvd-accent)]">
        <span className="inline-flex items-center gap-1.5">
          <Eye className="h-3.5 w-3.5" aria-hidden />
          {title} · Sessão {minSession}+
        </span>
        {gmPreviewOnly ? (
          <span className="rounded bg-amber-950/60 px-2 py-0.5 text-[10px] text-amber-200">
            Visível só ao Mestre
          </span>
        ) : null}
      </div>
      <div>{children}</div>
    </section>
  );
}
