"use client";

import { Building2, MapPin, Radio, Sparkles, Users, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { memo, useId, useRef, useState, type ReactNode } from "react";
import { parseMentionSegments, type WikiMentionTarget } from "@/lib/wiki/mentions";
import {
  parseEditorialBlocks,
  type EditorialBlock,
} from "@/lib/wiki/wikiBlocks";
import { cn } from "@/lib/utils";

const DialogueBlock = dynamic(() =>
  import("@/components/wiki/studio/blocks/DialogueBlock").then((m) => m.DialogueBlock)
);
const MediaEmbedBlock = dynamic(() =>
  import("@/components/wiki/studio/blocks/MediaEmbedBlock").then((m) => m.MediaEmbedBlock)
);
const RadarChartBlock = dynamic(() =>
  import("@/components/wiki/studio/blocks/RadarChartBlock").then((m) => m.RadarChartBlock)
);
const RollableTableBlock = dynamic(() =>
  import("@/components/wiki/studio/blocks/RollableTableBlock").then((m) => m.RollableTableBlock)
);
const SpoilerGateBlock = dynamic(() =>
  import("@/components/wiki/studio/blocks/SpoilerGateBlock").then((m) => m.SpoilerGateBlock)
);

export { parseEditorialBlocks, type EditorialBlock };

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

const INLINE_FORMAT_RE =
  /(\{\{(?:sussurro|carimbo|corrompido|capitular|manuscrito):[^}]+\}\}|\*\*[^*]+\*\*|\*[^*]+\*)/g;

const FX_CLASS_MAP: Record<string, string> = {
  sussurro: "vvd-fx-whisper",
  carimbo: "vvd-fx-stamp",
  corrompido: "vvd-fx-corrupt",
  capitular: "vvd-fx-dropcap",
  manuscrito: "vvd-fx-handwritten",
};

function renderInlineFormatting(text: string, keyPrefix: string): ReactNode[] {
  if (!text.includes("*") && !text.includes("{{")) return [text];

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let idx = 0;

  for (const match of text.matchAll(INLINE_FORMAT_RE)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      nodes.push(text.slice(lastIndex, matchIndex));
    }
    const token = match[0];
    if (token.startsWith("{{") && token.endsWith("}}")) {
      const inner = token.slice(2, -2);
      const colonIdx = inner.indexOf(":");
      const fxName = colonIdx > 0 ? inner.slice(0, colonIdx).toLowerCase() : "";
      const fxText = colonIdx > 0 ? inner.slice(colonIdx + 1) : inner;
      const fxClass = FX_CLASS_MAP[fxName];
      nodes.push(
        fxClass ? (
          <span key={`${keyPrefix}-fx-${idx}`} className={fxClass}>
            {fxText}
          </span>
        ) : (
          fxText
        )
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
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

function MentionLink({ target }: { target: WikiMentionTarget }) {
  const { Icon, chipClass } = TYPE_STYLE[target.type];
  const panel = useRef<HTMLSpanElement>(null);
  const id = useId();
  const hide = () => panel.current?.hidePopover?.();
  function show(link: HTMLAnchorElement) {
    const box = panel.current;
    if (!box?.showPopover) return;
    const rect = link.getBoundingClientRect();
    box.showPopover();
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - box.offsetWidth - 8));
    const top = rect.bottom + box.offsetHeight + 12 < window.innerHeight
      ? rect.bottom + 4 : Math.max(8, rect.top - box.offsetHeight - 4);
    box.style.left = left+"px";
    box.style.top = top+"px";
  }
  return (
    <Link href={target.href} aria-describedby={id}
      onMouseEnter={e=>show(e.currentTarget)} onMouseLeave={e=>{if (document.activeElement!==e.currentTarget) hide();}}
      onFocus={e=>show(e.currentTarget)} onBlur={hide} onClick={hide}
      onKeyDown={e=>{ if (e.key==="Escape") hide(); }}
      className={cn("mx-0.5 inline-flex max-w-full items-center max-sm:min-h-11 gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium align-baseline transition",chipClass)}>
      <Icon className="h-3 w-3 shrink-0" />
      <span className="[overflow-wrap:anywhere]">{target.name}</span>
      <span ref={panel} popover="manual" id={id} role="tooltip"
        className="pointer-events-none fixed inset-auto m-0 w-72 max-w-[calc(100vw-1rem)] rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface-elevated)] p-3 text-left text-sm text-[var(--text-primary)] shadow-xl">
        {target.image && <img alt="" loading="lazy" src={target.image} className="float-left mr-3 size-14 rounded-[var(--radius-control)] object-cover"/>}
        <strong className="block truncate">{target.name}</strong>
        <span className="block truncate text-xs text-[var(--text-secondary)]">{target.subtitle}</span>
        {target.description && <span className="mt-2 line-clamp-4 [overflow-wrap:anywhere] text-xs leading-relaxed">{target.description}</span>}
      </span>
    </Link>
  );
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
    return <MentionLink key={keyPrefix+"-m-"+idx} target={seg.target}/>;
  });
}

export const MentionText = memo(function MentionText({
  text,
  targets,
  emptyFallback = "Sem descrição.",
  className,
  onSpotlightImage,
  latestPublishedSession = 0,
  isStoryteller = false,
  screenShareMode = false,
}: {
  text: string;
  targets: WikiMentionTarget[];
  emptyFallback?: string;
  className?: string;
  onSpotlightImage?: (url: string, caption: string) => void;
  latestPublishedSession?: number;
  isStoryteller?: boolean;
  screenShareMode?: boolean;
}) {
  const [lightbox, setLightbox] = useState<{ url: string; alt: string } | null>(null);

  if (!text.trim()) {
    return <p className={cn("text-sm text-[var(--text-muted)]", className)}>{emptyFallback}</p>;
  }

  const blocks = parseEditorialBlocks(text);

  return (
    <>
      <div className={cn("min-w-0 [overflow-wrap:anywhere] space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]", className)}>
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

          if (block.kind === "radar") {
            return <RadarChartBlock key={bIdx} title={block.title} axes={block.axes} />;
          }

          if (block.kind === "dialogue") {
            return (
              <DialogueBlock
                key={bIdx}
                title={block.title}
                lines={block.lines}
                targets={targets}
              />
            );
          }

          if (block.kind === "table") {
            return <RollableTableBlock key={bIdx} table={block.table} />;
          }

          if (block.kind === "media") {
            return <MediaEmbedBlock key={bIdx} media={block.media} />;
          }

          if (block.kind === "spoiler") {
            return (
              <SpoilerGateBlock
                key={bIdx}
                minSession={block.minSession}
                title={block.title}
                latestPublishedSession={latestPublishedSession}
                isStoryteller={isStoryteller}
                screenShareMode={screenShareMode}
              >
                <MentionText
                  text={block.content}
                  targets={targets}
                  onSpotlightImage={onSpotlightImage}
                  latestPublishedSession={latestPublishedSession}
                  isStoryteller={isStoryteller}
                  screenShareMode={screenShareMode}
                />
              </SpoilerGateBlock>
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
