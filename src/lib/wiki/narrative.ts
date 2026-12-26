import { galleryMetadata } from "./galleryMetadata";
import type { EntityGalleryImage } from "@/lib/v5/types";
import {
  type mentionDraft,
  parseMentionSegments,
  type WikiMentionTarget,
} from "./mentions";

function cells(line: string) {
  return line
    .trim()
    .slice(1, -1)
    .split(/(?<!\\)\|/)
    .map((cell) => cell.replace(/^ | $/g, "").replace(/\\([\\|])/g, "$1"));
}
export function readGrid(lines: string[], start: number) {
  if (
    !/^\|.*\|$/.test(lines[start]?.trim()) ||
    !/^\|(?:\s*:?-{3,}:?\s*\|)+$/.test(lines[start + 1]?.trim())
  )
    return null;
  const header = cells(lines[start]);
  if (header.length !== cells(lines[start + 1]).length) return null;
  const rows = [header];
  let end = start + 2;
  while (end < lines.length && /^\|.*\|$/.test(lines[end].trim())) {
    const row = cells(lines[end]);
    if (row.length !== header.length) break;
    rows.push(row);
    end++;
  }
  return { rows, end };
}
export function writeGrid(rows: string[][]) {
  return [rows[0], rows[0].map(() => "---"), ...rows.slice(1)]
    .map(
      (row) =>
        "| " +
        row.map((cell) => cell.replace(/[\\|]/g, "\\$&")).join(" | ") +
        " |",
    )
    .join("\n");
}

export function readingStats(text: string) {
  const words =
    text
      .replace(/^:::\S*|^\s*[-*] \[[ xX]\]|!\[(.*?)\]\([^)]*\)/gm, "$1")
      .match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
  return { words, minutes: Math.ceil(words / 200) };
}

type Draft = ReturnType<typeof mentionDraft>;
export function searchText({ text, spans }: Draft, query: string) {
  const hits: number[] = [];
  if (!query) return hits;
  let span = 0;
  for (
    let i = text.indexOf(query);
    i !== -1;
    i = text.indexOf(query, i + query.length)
  ) {
    while (spans[span]?.end <= i) span++;
    if (!spans[span] || spans[span].start >= i + query.length) hits.push(i);
  }
  return hits;
}
function rawOffset(draft: Draft, offset: number) {
  let position = offset;
  for (const span of draft.spans) {
    if (span.start >= offset) break;
    if (span.end > offset) return -1;
    position += span.token.length - (span.end - span.start);
  }
  return position;
}
export function wrapText(
  raw: string,
  draft: Draft,
  from: number,
  to: number,
  mark: string,
) {
  const start = rawOffset(draft, from),
    end = rawOffset(draft, to);
  if (start < 0 || end < 0) return null;
  const selected = raw.slice(start, end);
  const result =
    mark === ">"
      ? (start && raw[start - 1] !== "\n" ? "\n" : "") +
        selected.replace(/^/gm, "> ") +
        (end < raw.length && raw[end] !== "\n" ? "\n" : "")
      : selected.replace(/.+/g, (line) => mark + line + mark);
  return raw.slice(0, start) + result + raw.slice(end);
}
export function paragraphChanges(previous: string, next: string) {
  const a = previous.split(/\n{2,}/),
    b = next.split(/\n{2,}/);
  let endA = a.length,
    endB = b.length;
  while (endA && endB && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const changes = [];
  for (let index = 0; index < Math.max(endA, endB); index++) {
    const before = index < endA ? a[index] : "",
      after = index < endB ? b[index] : "";
    if (before !== after) changes.push({ index, before, after });
  }
  return changes;
}

export function brokenMentions(text: string, targets: WikiMentionTarget[]) {
  const issues: { start: number; label: string }[] = [];
  let start = 0;
  for (const part of parseMentionSegments(text, targets)) {
    if (part.kind === "mention") {
      start += part.raw.startsWith("@{")
        ? part.target.name.length + 1
        : part.raw.length;
    } else {
      if (part.raw) issues.push({ start, label: part.value });
      else
        for (const match of part.value.matchAll(
          /(?<![\p{L}\p{N}._%+-])@[\p{L}\p{N}_-]+/gu,
        )) {
          issues.push({ start: start + match.index, label: match[0] });
        }
      start += part.value.length;
    }
  }
  return issues;
}

export function publicGallery(images: EntityGalleryImage[]) {
  return images
    .filter(
      (image) =>
        image.recipients === undefined && image.expiresAt === undefined,
    )
    .map((image) => ({
      id: image.id,
      url: image.url,
      caption: image.caption,
      album: image.album,
      favorite: image.favorite,
      ...galleryMetadata(image),
    }));
}

export function dialogueSpeaker(name: string, targets: WikiMentionTarget[]) {
  const parts = parseMentionSegments(
    name.startsWith("@") ? name : "@" + name,
    targets,
  );
  if (parts.length === 1 && parts[0].kind === "mention") return parts[0].target;
}
