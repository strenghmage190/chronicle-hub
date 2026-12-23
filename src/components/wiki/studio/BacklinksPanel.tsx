"use client";

import { GitFork, Link2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export interface BacklinkItem {
  id: string;
  label: string;
  kindLabel: string;
  excerpt?: string;
  href?: string;
  onClick?: () => void;
}

export interface TreeReferenceItem {
  treeId: string;
  treeName: string;
  memberId: string;
}

interface BacklinksPanelProps {
  campaignId: string;
  mentions?: BacklinkItem[];
  trees?: TreeReferenceItem[];
  extra?: ReactNode;
}

export function BacklinksPanel({
  campaignId,
  mentions = [],
  trees = [],
  extra,
}: BacklinksPanelProps) {
  if (mentions.length === 0 && trees.length === 0 && !extra) return null;

  return (
    <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4">
      <h3 className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
        Conexões & Referências
      </h3>

      {extra}

      {trees.length > 0 && (
        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-secondary)]">
            <GitFork className="h-3.5 w-3.5 text-[var(--accent)]" />
            Árvores & Linhagens
          </p>
          <div className="flex flex-wrap gap-1.5">
            {trees.map((t) => (
              <Link
                key={`${t.treeId}-${t.memberId}`}
                href={`/c/${campaignId}/relations?tree=${t.treeId}&focus=${t.memberId}`}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                {t.treeName}
              </Link>
            ))}
          </div>
        </div>
      )}

      {mentions.length > 0 && (
        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-secondary)]">
            <Link2 className="h-3.5 w-3.5 text-[var(--accent)]" />
            Mencionado em
          </p>
          <div className="flex flex-wrap gap-1.5">
            {mentions.map((m) =>
              m.href ? (
                <Link
                  key={m.id}
                  href={m.href}
                  className="flex min-h-11 w-full min-w-0 flex-wrap items-center gap-1.5 [overflow-wrap:anywhere] rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  <span className="max-w-full">{m.label}</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{m.kindLabel}</span>
                  {m.excerpt && <span className="w-full text-left leading-relaxed text-[var(--text-secondary)]">{m.excerpt}</span>}
                </Link>
              ) : (
                <button
                  key={m.id}
                  type="button"
                  onClick={m.onClick}
                  className="flex min-h-11 w-full min-w-0 flex-wrap items-center gap-1.5 [overflow-wrap:anywhere] rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  <span className="max-w-full">{m.label}</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{m.kindLabel}</span>
                  {m.excerpt && <span className="w-full text-left leading-relaxed text-[var(--text-secondary)]">{m.excerpt}</span>}
                </button>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
