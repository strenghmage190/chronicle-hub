"use client";

import { MessageSquareQuote } from "lucide-react";
import Link from "next/link";
import type { WikiMentionTarget } from "@/lib/wiki/mentions";
import type { DialogueLine } from "@/lib/wiki/wikiBlocks";

interface DialogueBlockProps {
  title: string;
  lines: DialogueLine[];
  targets: WikiMentionTarget[];
}

export function DialogueBlock({ title, lines, targets }: DialogueBlockProps) {
  return (
    <section className="vvd-widget-card p-4" aria-label={title}>
      <div className="mb-3 flex items-center gap-2">
        <MessageSquareQuote className="h-4 w-4 shrink-0 text-[var(--vvd-accent)]" aria-hidden />
        <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">{title}</h4>
      </div>

      {lines.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)]">Nenhuma fala registrada.</p>
      ) : (
        <div className="space-y-2">
          {lines.map((line, idx) => {
            const matchedTarget = targets.find(
              (t) => t.name.toLowerCase() === line.speaker.toLowerCase()
            );
            return (
              <div key={`${line.speaker}-${idx}`} className="vvd-dialogue-row px-3 py-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  {matchedTarget ? (
                    <Link
                      href={matchedTarget.href}
                      className="font-semibold text-[var(--vvd-accent)] hover:underline"
                    >
                      {line.speaker}
                    </Link>
                  ) : (
                    <span className="font-semibold text-[var(--text-primary)]">
                      {line.speaker}
                    </span>
                  )}
                  {line.timestamp ? (
                    <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                      [{line.timestamp}]
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {line.text}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
