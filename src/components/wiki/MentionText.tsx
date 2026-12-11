"use client";

import { Building2, MapPin, Radio, Sparkles, Users, X } from "lucide-react";
import Link from "next/link";
import { memo, useState, type ReactNode } from "react";
import { parseMentionSegments, type WikiMentionTarget } from "@/lib/wiki/mentions";
import { cn } from "@/lib/utils";

const TYPE_STYLE: Record<
  WikiMentionTarget["type"],
  { chipClass: string; Icon: typeof Users }
> = {
  npc: {
    chipClass:
      "border-violet-600/50 bg-violet-950/50 text-violet-200 hover:border-violet-400",
    Icon: Users,
  },
  faction: {
    chipClass:
      "border-amber-600/50 bg-amber-950/50 text-amber-200 hover:border-amber-400",
    Icon: Building2,
  },
  location: {
    chipClass:
      "border-cyan-600/50 bg-cyan-950/50 text-cyan-200 hover:border-cyan-400",
    Icon: MapPin,
  },
};

const LIST_ITEM_RE = /^[-*]\s+/;
const QUOTE_PREFIX_RE = /^>\s?/;
const CALLOUT_PREFIX_RE = /^!>\s?/;
const IMAGE_LINE_RE = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/;
const INLINE_FORMAT_RE = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;

export type EditorialBlock =
  | { kind: "heading"; level: 2 | 3; text: string }
  | { kind: "quote"; lines: string[] }
  | { kind: "callout"; lines: string[] }
  | { kind: "image"; alt: string; url: string }
  | { kind: "list"; items: string[] }
  | { kind: "paragraph"; lines: string[] };

export function parseEditorialBlocks(raw: string): EditorialBlock[] {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const blocks: EditorialBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    const imgMatch = trimmed.match(IMAGE_LINE_RE);
    if (imgMatch) {
      blocks.push({ kind: "image", alt: imgMatch[1].trim(), url: imgMatch[2].trim() });
      i++;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      blocks.push({ kind: "heading", level: 3, text: trimmed.slice(4).trim() });
      i++;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      blocks.push({ kind: "heading", level: 2, text: trimmed.slice(3).trim() });
      i++;
      continue;
    }

    if (trimmed.startsWith("!>")) {
      const calloutLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("!>")) {
        calloutLines.push((lines[i] ?? "").trim().replace(CALLOUT_PREFIX_RE, ""));
        i++;
      }
      blocks.push({ kind: "callout", lines: calloutLines });
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith(">")) {
        quoteLines.push((lines[i] ?? "").trim().replace(QUOTE_PREFIX_RE, ""));
        i++;
      }
      blocks.push({ kind: "quote", lines: quoteLines });
      continue;
    }

    if (LIST_ITEM_RE.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && LIST_ITEM_RE.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(LIST_ITEM_RE, ""));
        i++;
      }
      blocks.push({ kind: "list", items });
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = (lines[i] ?? "").trim();
      if (
        !cur ||
        cur.startsWith("## ") ||
        cur.startsWith("### ") ||
        cur.startsWith("!>") ||
        cur.startsWith(">") ||
        IMAGE_LINE_RE.test(cur) ||
        LIST_ITEM_RE.test(cur)
      ) {
        break;
      }
      paraLines.push(lines[i] ?? "");
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ kind: "paragraph", lines: paraLines });
    }
  }

  return blocks;
}

function renderInlineFormatting(text: string, keyPrefix: string): ReactNode[] {
  if (!text.includes("*")) return [text];

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let idx = 0;

  for (const match of text.matchAll(INLINE_FORMAT_RE)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      nodes.push(text.slice(lastIndex, matchIndex));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-[var(--text-primary)]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = matchIndex + token.length;
    idx++;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function renderLineWithMentions(
  line: string,
  targets: WikiMentionTarget[],
  keyPrefix: string
): ReactNode[] {
  const segments = parseMentionSegments(line, targets);
  return segments.map((seg, idx) => {
    if (seg.kind === "text") {
      return (
        <span key={`${keyPrefix}-t-${idx}`}>
          {renderInlineFormatting(seg.value, `${keyPrefix}-${idx}`)}
        </span>
      );
    }
    const meta = TYPE_STYLE[seg.target.type];
    const Icon = meta.Icon;
    return (
      <Link
        key={`${keyPrefix}-m-${seg.target.id}-${idx}`}
        href={seg.target.href}
        title={seg.target.subtitle || seg.target.name}
        className={cn(
          "mx-0.5 inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium align-baseline transition",
          meta.chipClass
        )}
      >
        <Icon className="h-3 w-3 shrink-0" />
        {seg.target.name}
      </Link>
    );
  });
}

export const MentionText = memo(function MentionText({
  text,
  targets,
  emptyFallback = "Sem descrição.",
  className,
  onSpotlightImage,
}: {
  text: string;
  targets: WikiMentionTarget[];
  emptyFallback?: string;
  className?: string;
  onSpotlightImage?: (url: string, caption: string) => void;
}) {
  const [lightbox, setLightbox] = useState<{ url: string; alt: string } | null>(null);

  if (!text.trim()) {
    return <p className={cn("text-sm text-[var(--text-muted)]", className)}>{emptyFallback}</p>;
  }

  const blocks = parseEditorialBlocks(text);

  return (
    <>
      <div className={cn("space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]", className)}>
        {blocks.map((block, bIdx) => {
          if (block.kind === "heading") {
            return block.level === 2 ? (
              <h4 key={bIdx} className="font-display pt-1 text-lg font-semibold text-[var(--text-primary)]">
                {renderLineWithMentions(block.text, targets, `h2-${bIdx}`)}
              </h4>
            ) : (
              <h5 key={bIdx} className="font-display pt-0.5 text-base font-semibold text-[var(--text-primary)]">
                {renderLineWithMentions(block.text, targets, `h3-${bIdx}`)}
              </h5>
            );
          }

          if (block.kind === "image") {
            return (
              <figure
                key={bIdx}
                className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/80"
              >
                <img
                  src={block.url}
                  alt={block.alt || "Imagem da crônica"}
                  onClick={() => setLightbox({ url: block.url, alt: block.alt })}
                  className="max-h-80 w-full cursor-zoom-in object-cover transition hover:opacity-95"
                />
                {(block.alt || onSpotlightImage) && (
                  <figcaption className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-[var(--text-muted)]">
                    <span className="truncate">{block.alt || "Imagem"}</span>
                    {onSpotlightImage && (
                      <button
                        type="button"
                        onClick={() => onSpotlightImage(block.url, block.alt)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[var(--accent)]/15 px-2 py-1 text-[11px] font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/25"
                      >
                        <Radio className="h-3 w-3" />
                        Spotlight
                      </button>
                    )}
                  </figcaption>
                )}
              </figure>
            );
          }

          if (block.kind === "callout") {
            return (
              <div
                key={bIdx}
                className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-4 py-3 text-[var(--text-primary)]"
              >
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[var(--accent)] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  Destaque
                </div>
                <p className="whitespace-pre-line">
                  {block.lines.map((ln, lIdx) => (
                    <span key={lIdx}>
                      {lIdx > 0 ? "\n" : null}
                      {renderLineWithMentions(ln, targets, `co-${bIdx}-${lIdx}`)}
                    </span>
                  ))}
                </p>
              </div>
            );
          }

          if (block.kind === "quote") {
            return (
              <blockquote
                key={bIdx}
                className="rounded-xl border border-[var(--border-strong)] bg-[var(--accent-soft)]/35 px-4 py-3 text-[var(--text-primary)] italic"
              >
                <p className="whitespace-pre-line">
                  {block.lines.map((ln, lIdx) => (
                    <span key={lIdx}>
                      {lIdx > 0 ? "\n" : null}
                      {renderLineWithMentions(ln, targets, `q-${bIdx}-${lIdx}`)}
                    </span>
                  ))}
                </p>
              </blockquote>
            );
          }

          if (block.kind === "list") {
            return (
              <ul key={bIdx} className="list-disc space-y-1 pl-5">
                {block.items.map((item, iIdx) => (
                  <li key={iIdx}>{renderLineWithMentions(item, targets, `li-${bIdx}-${iIdx}`)}</li>
                ))}
              </ul>
            );
          }

          return (
            <p key={bIdx} className="whitespace-pre-line">
              {block.lines.map((ln, lIdx) => (
                <span key={lIdx}>
                  {lIdx > 0 ? "\n" : null}
                  {renderLineWithMentions(ln, targets, `p-${bIdx}-${lIdx}`)}
                </span>
              ))}
            </p>
          );
        })}
      </div>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightbox.url}
              alt={lightbox.alt}
              className="max-h-[80vh] w-auto object-contain"
            />
            {(lightbox.alt || onSpotlightImage) && (
              <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] px-4 py-3">
                <p className="text-sm text-[var(--text-primary)]">{lightbox.alt}</p>
                {onSpotlightImage && (
                  <button
                    type="button"
                    onClick={() => {
                      onSpotlightImage(lightbox.url, lightbox.alt);
                      setLightbox(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)]"
                  >
                    <Radio className="h-3.5 w-3.5" />
                    Projetar na Mesa
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
});
