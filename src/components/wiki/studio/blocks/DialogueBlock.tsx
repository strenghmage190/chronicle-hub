"use client";

import { MessageSquareQuote } from "lucide-react";
import Link from "next/link";
import { dialogueSpeaker } from "@/lib/wiki/narrative";
import { mentionDraft, type WikiMentionTarget } from "@/lib/wiki/mentions";
import type { DialogueLine } from "@/lib/wiki/wikiBlocks";

interface DialogueBlockProps {
  title: string;
  lines: DialogueLine[];
  targets: WikiMentionTarget[];
}

export function DialogueBlock({ title, lines, targets }: DialogueBlockProps) {
  return (
    <section
      className="vvd-widget-card p-4"
      aria-label={mentionDraft(title, targets).text}
    >
      <div className="mb-3 flex items-center gap-2">
        <MessageSquareQuote
          className="h-4 w-4 shrink-0 text-[var(--vvd-accent)]"
          aria-hidden
        />
        <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          {mentionDraft(title, targets).text}
        </h4>
      </div>

      {lines.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)]">
          Nenhuma fala registrada.
        </p>
      ) : (
        <div className="space-y-2">
          {lines.map((line, idx) => {
            const matchedTarget = dialogueSpeaker(line.speaker, targets);
            return (
              <div key={idx} className="vvd-dialogue-row px-3 py-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  {matchedTarget ? (
                    <Link
                      href={matchedTarget.href}
                      className="inline-flex items-center min-h-11 gap-2 font-semibold text-[var(--vvd-accent)] hover:underline"
                    >
                      {matchedTarget.image && (
                        <img
                          src={matchedTarget.image}
                          loading="lazy"
                          alt=""
                          className="size-11 shrink-0 rounded-[var(--radius-control)] object-cover"
                        />
                      )}
                      {matchedTarget.name}
                    </Link>
                  ) : (
                    <span className="font-semibold text-[var(--text-primary)]">
                      {mentionDraft(line.speaker, targets).text}
                    </span>
                  )}
                  {line.timestamp ? (
                    <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                      [{line.timestamp}]
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {mentionDraft(line.text, targets).text}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
