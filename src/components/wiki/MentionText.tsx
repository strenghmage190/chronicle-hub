"use client";

import { Building2, MapPin, Radio, Sparkles, Users } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { memo, useId, useRef, useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  mentionDraft,
  extractMentionedTargets,
  parseMentionSegments,
  type WikiMentionTarget,
} from "@/lib/wiki/mentions";
import {
  parseEditorialBlocks,
  narrativeLines,
  type EditorialBlock,
} from "@/lib/wiki/wikiBlocks";
import { cn } from "@/lib/utils";
import { dialogueSpeaker } from "@/lib/wiki/narrative";
import type { StoryReference } from "./studio/wikiEditor";

const GalleryViewer = dynamic(() =>
  import("./studio/GalleryViewer").then((m) => m.GalleryViewer),
);
const DialogueBlock = dynamic(() =>
  import("@/components/wiki/studio/blocks/DialogueBlock").then(
    (m) => m.DialogueBlock,
  ),
);
const MediaEmbedBlock = dynamic(() =>
  import("@/components/wiki/studio/blocks/MediaEmbedBlock").then(
    (m) => m.MediaEmbedBlock,
  ),
);
const RadarChartBlock = dynamic(() =>
  import("@/components/wiki/studio/blocks/RadarChartBlock").then(
    (m) => m.RadarChartBlock,
  ),
);
const RollableTableBlock = dynamic(() =>
  import("@/components/wiki/studio/blocks/RollableTableBlock").then(
    (m) => m.RollableTableBlock,
  ),
);
const SpoilerGateBlock = dynamic(() =>
  import("@/components/wiki/studio/blocks/SpoilerGateBlock").then(
    (m) => m.SpoilerGateBlock,
  ),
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

function renderLineWithMentions(
  text: string,
  targets: WikiMentionTarget[],
  keyPrefix: string,
): ReactNode[] {
  function inline(part: string, offset: number) {
    return parseMentionSegments(part, targets).map((seg, i) =>
      seg.kind === "mention" ? (
        <MentionLink
          key={keyPrefix + "-" + offset + "-" + i}
          target={seg.target}
        />
      ) : (
        seg.value
      ),
    );
  }
  if (!text.includes("*") && !text.includes("{{")) return inline(text, 0);

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let idx = 0;

  for (const match of text.matchAll(INLINE_FORMAT_RE)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      nodes.push(...inline(text.slice(lastIndex, matchIndex), lastIndex));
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
            {inline(fxText, matchIndex)}
          </span>
        ) : (
          fxText
        ),
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong
          key={`${keyPrefix}-b-${idx}`}
          className="font-semibold text-[var(--text-primary)]"
        >
          {inline(token.slice(2, -2), matchIndex)}
        </strong>,
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx}`} className="italic">
          {inline(token.slice(1, -1), matchIndex)}
        </em>,
      );
    }
    lastIndex = matchIndex + token.length;
    idx++;
  }

  if (lastIndex < text.length) {
    nodes.push(...inline(text.slice(lastIndex), lastIndex));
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
    const left = Math.max(
      8,
      Math.min(rect.left, window.innerWidth - box.offsetWidth - 8),
    );
    const top =
      rect.bottom + box.offsetHeight + 12 < window.innerHeight
        ? rect.bottom + 4
        : Math.max(8, rect.top - box.offsetHeight - 4);
    box.style.left = left + "px";
    box.style.top = top + "px";
  }
  return (
    <Link
      href={target.href}
      aria-describedby={id}
      onMouseEnter={(e) => show(e.currentTarget)}
      onMouseLeave={(e) => {
        if (document.activeElement !== e.currentTarget) hide();
      }}
      onFocus={(e) => show(e.currentTarget)}
      onBlur={hide}
      onClick={hide}
      onKeyDown={(e) => {
        if (e.key === "Escape") hide();
      }}
      className={cn(
        "mx-0.5 inline-flex max-w-full items-center max-sm:min-h-11 gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium align-baseline transition",
        chipClass,
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span className="[overflow-wrap:anywhere]">{target.name}</span>
      <span
        ref={panel}
        popover="manual"
        id={id}
        role="tooltip"
        className="pointer-events-none fixed inset-auto m-0 w-72 max-w-[calc(100vw-1rem)] rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface-elevated)] p-3 text-left text-sm text-[var(--text-primary)] shadow-xl"
      >
        {target.image && (
          <img
            alt=""
            loading="lazy"
            src={target.image}
            className="float-left mr-3 size-14 rounded-[var(--radius-control)] object-cover"
          />
        )}
        <strong className="block truncate">{target.name}</strong>
        <span className="block truncate text-xs text-[var(--text-secondary)]">
          {target.subtitle}
        </span>
        {target.description && (
          <span className="mt-2 line-clamp-4 [overflow-wrap:anywhere] text-xs leading-relaxed">
            {target.description}
          </span>
        )}
      </span>
    </Link>
  );
}

export const MentionText = memo(function MentionText({
  text,
  targets,
  references,
  emptyFallback = "Sem descrição.",
  className,
  onSpotlightImage,
  latestPublishedSession = 0,
  isStoryteller = false,
  screenShareMode = false,
  readingTools = false,
  gallery,
  timeline,
}: {
  text: string;
  targets: WikiMentionTarget[];
  references?: StoryReference[];
  emptyFallback?: string;
  className?: string;
  onSpotlightImage?: (url: string, caption: string) => void;
  latestPublishedSession?: number;
  isStoryteller?: boolean;
  screenShareMode?: boolean;
  readingTools?: boolean;
  gallery?: ReactNode;
  timeline?: ReactNode;
}) {
  const [book, setBook] = useState(false);
  const sectionId = useId();
  const [lightbox, setLightbox] = useState<string | null>(null);

  if (!text.trim()) {
    return (
      <p className={cn("text-sm text-[var(--text-muted)]", className)}>
        {emptyFallback}
      </p>
    );
  }

  const blocks = parseEditorialBlocks(text);
  const notes = blocks.filter((block) => block.kind === "nota");
  const characters = readingTools
    ? extractMentionedTargets(
        narrativeLines(blocks).join("\n"),
        targets,
      ).filter((t) => t.type === "npc")
    : [];
  if (readingTools)
    for (const block of blocks) {
      if (block.kind !== "dialogue") continue;
      for (const line of block.lines) {
        const target = dialogueSpeaker(line.speaker, targets);
        if (target?.type === "npc" && !characters.includes(target))
          characters.push(target);
      }
    }
  function paragraph(line: string, key: string) {
    const token = line.trim();
    if (!/^\[\[(?:sessao|evento):[^\]]+\]\]$/.test(token))
      return renderLineWithMentions(line, targets, key);
    const ref = references?.find((entry) => entry.token === token);
    return ref?.href ? (
      <Link
        className="inline-flex min-h-11 items-center gap-1 font-semibold underline underline-offset-4"
        href={ref.href}
      >
        {ref.label}
      </Link>
    ) : (
      <span>Referência indisponível</span>
    );
  }

  const headings = readingTools
    ? blocks.flatMap((block, index) =>
        block.kind === "heading"
          ? [
              {
                index,
                level: block.level,
                title: mentionDraft(block.text, targets).text,
              },
            ]
          : [],
      )
    : [];
  const content = (
    <div
      className={cn(
        "min-w-0 [overflow-wrap:anywhere] space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]",
        readingTools && "rpg-prose wiki-reading-tools",
        book && "mx-auto max-w-prose !text-lg !leading-loose",
        className,
      )}
    >
      {readingTools && (
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border)] font-sans text-xs">
          {!!headings.length && (
            <details className="min-w-0 flex-1">
              <summary className="min-h-11 cursor-pointer py-3 font-semibold">
                Sumário
              </summary>
              <nav aria-label="Sumário">
                {headings.map(({ index, level, title }) => (
                  <button
                    type="button"
                    key={index}
                    className={cn(
                      "block min-h-11 text-left underline underline-offset-4",
                      level === 3 && "pl-4",
                    )}
                    onClick={() => {
                      const el = document.getElementById(sectionId + index);
                      el?.focus({ preventScroll: true });
                      el?.scrollIntoView({ block: "center" });
                    }}
                  >
                    {title}
                  </button>
                ))}
              </nav>
            </details>
          )}
          {!!characters.length && (
            <details className="min-w-0">
              <summary className="min-h-11 cursor-pointer py-3 font-semibold">
                Personagens · {characters.length}
              </summary>
              <nav
                aria-label="Índice de personagens"
                className="flex flex-wrap gap-1 pb-3"
              >
                {characters.map((t) => (
                  <MentionLink key={t.id} target={t} />
                ))}
              </nav>
            </details>
          )}
          {!book && (
            <button
              type="button"
              className="ml-auto min-h-11 px-2 font-semibold hover:underline"
              onClick={() => setBook(true)}
            >
              Modo livro
            </button>
          )}
        </div>
      )}
      {blocks.map((block, bIdx) => {
        if (block.kind === "nota") {
          const n = notes.indexOf(block) + 1;
          return (
            <sup key={bIdx}>
              <a
                className="inline-flex min-h-11 min-w-11 items-center underline"
                aria-label={"Nota " + n}
                id={sectionId + "ref" + n}
                href={"#" + sectionId + "nota" + n}
              >
                [{n}]
              </a>
            </sup>
          );
        }
        if (block.kind === "galeria" || block.kind === "cronologia") {
          return (
            <section key={bIdx}>
              {block.title && (
                <h4 className="font-display">
                  {paragraph(block.title, "title")}
                </h4>
              )}
              {block.kind === "galeria"
                ? (gallery ?? "Nenhuma imagem pública.")
                : (timeline ?? "Nenhum evento visível vinculado.")}
              {block.lines.map((line, i) => (
                <p key={i}>{paragraph(line, "embed" + i)}</p>
              ))}
            </section>
          );
        }
        if (block.kind === "heading") {
          return block.level === 2 ? (
            <h4
              id={sectionId + bIdx}
              tabIndex={-1}
              key={bIdx}
              className="font-display pt-1 text-lg font-semibold text-[var(--text-primary)]"
            >
              {renderLineWithMentions(block.text, targets, `h2-${bIdx}`)}
            </h4>
          ) : (
            <h5
              id={sectionId + bIdx}
              tabIndex={-1}
              key={bIdx}
              className="font-display pt-0.5 text-base font-semibold text-[var(--text-primary)]"
            >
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
              <button
                type="button"
                className="block w-full cursor-zoom-in"
                aria-label={`Ampliar ${block.alt || "imagem"}`}
                onClick={() => setLightbox(String(bIdx))}
              >
                <img
                  src={block.url}
                  alt={block.alt || "Imagem da crônica"}
                  className="max-h-80 w-full cursor-zoom-in object-cover transition hover:opacity-95"
                />
              </button>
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

        if (block.kind === "grid") {
          return (
            <div key={bIdx} className="chronicle-scroll overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    {block.rows[0].map((cell, i) => (
                      <th
                        key={i}
                        scope="col"
                        className="border-b border-[var(--border)] p-2"
                      >
                        {paragraph(cell, "head" + i)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.slice(1).map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => (
                        <td
                          key={j}
                          className="min-w-24 border-b border-[var(--border)] p-2"
                        >
                          {paragraph(cell, i + "-" + j)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (
          block.kind === "carta" ||
          block.kind === "diario" ||
          block.kind === "documento" ||
          block.kind === "abrir"
        ) {
          const body = block.lines.map((line, i) => {
            const field = line.match(/^\s*(Assinatura|Selo|Censura):\s*(.+)$/i);
            const label = field?.[1].toLowerCase();
            if (field && block.kind === "documento" && label === "censura")
              return (
                <details key={line + i}>
                  <summary className="min-h-11 cursor-pointer font-sans text-xs py-3">
                    <span aria-hidden className="mr-2 bg-current px-8" />{" "}
                    Revelar trecho
                  </summary>
                  {paragraph(field[2], "redaction" + i)}
                </details>
              );
            if (field && block.kind === "carta" && label !== "censura")
              return (
                <footer key={i} className="text-right">
                  <span
                    className={
                      label === "selo"
                        ? "inline-block border-4 border-double border-[var(--accent)] px-3 py-1 font-display not-italic"
                        : "vvd-fx-handwritten text-lg"
                    }
                  >
                    <span className="sr-only">{field[1]} </span>
                    {paragraph(field[2], "signature" + i)}
                  </span>
                </footer>
              );
            return (
              <p className="min-h-[1lh]" key={i}>
                {paragraph(line, "line" + i)}
              </p>
            );
          });
          if (block.kind === "abrir")
            return (
              <details
                key={bIdx}
                className="border-y border-[var(--border)] py-1"
              >
                <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                  {paragraph(block.title || "Revelar trecho", "title")}
                </summary>
                {body}
              </details>
            );
          return (
            <article
              key={bIdx}
              className={cn(
                "space-y-2 px-5 py-4 text-[var(--text-primary)]",
                block.kind === "carta" &&
                  "border-y border-double border-[var(--border-strong)] italic",
                block.kind === "diario" && "border-l-2 border-[var(--accent)]",
                block.kind === "documento" &&
                  "border border-[var(--border)] bg-[var(--bg-surface)]",
              )}
            >
              <header className="font-display font-semibold">
                <span className="mr-3 font-sans text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  {
                    {
                      carta: "Carta",
                      diario: "Diário",
                      documento: "Documento",
                    }[block.kind]
                  }
                </span>
                {paragraph(block.title, "title")}
              </header>
              {body}
            </article>
          );
        }
        if (block.kind === "list") {
          return (
            <ul key={bIdx} className="list-disc space-y-1 pl-5">
              {block.items.map((item, iIdx) => {
                const task = item.match(/^\[([ xX])\]\s+(.*)/);
                const done = task && task[1] !== " ";
                return (
                  <li key={iIdx} className={task ? "list-none" : undefined}>
                    {task && (
                      <input
                        type="checkbox"
                        disabled
                        checked={!!done}
                        aria-label={done ? "Concluída" : "Pendente"}
                        className="mr-2"
                      />
                    )}
                    {paragraph(task?.[2] ?? item, "item" + iIdx)}
                  </li>
                );
              })}
            </ul>
          );
        }

        if (block.kind === "radar") {
          return (
            <RadarChartBlock key={bIdx} title={block.title} axes={block.axes} />
          );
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
                references={references}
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
                {paragraph(ln, `p-${bIdx}-${lIdx}`)}
              </span>
            ))}
          </p>
        );
      })}
      {notes.length > 0 && (
        <footer className="border-t border-[var(--border)] pt-3 text-xs">
          <h4 className="font-display">Notas de rodapé</h4>
          <ol>
            {notes.map((block, i) => (
              <li id={sectionId + "nota" + (i + 1)} tabIndex={-1} key={i}>
                <a
                  className="inline-flex min-h-11 min-w-11 items-center underline"
                  href={"#" + sectionId + "ref" + (i + 1)}
                  aria-label={"Voltar à chamada " + (i + 1)}
                >
                  [{i + 1}]
                </a>
                {paragraph(
                  [block.title, ...block.lines].join(" ").trim(),
                  "note" + i,
                )}
              </li>
            ))}
          </ol>
        </footer>
      )}
    </div>
  );
  return (
    <>
      {book ? (
        <Modal
          open
          title="Modo livro"
          onClose={() => setBook(false)}
          maxWidthClass="max-w-4xl"
        >
          {content}
        </Modal>
      ) : (
        content
      )}
      {lightbox && (
        <GalleryViewer
          id={lightbox}
          images={blocks.flatMap((block, index) =>
            block.kind === "image"
              ? [{ id: String(index), url: block.url, caption: block.alt }]
              : [],
          )}
          select={setLightbox}
          close={() => setLightbox(null)}
          onSpotlightImage={onSpotlightImage}
        />
      )}
    </>
  );
});
