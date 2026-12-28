import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
} from "@/lib/v5/types";

export interface WikiMentionTarget {
  id: string;
  type: "npc" | "faction" | "location";
  name: string;
  subtitle?: string;
  aliases?: string[];
  published?: boolean;
  image?: string | null;
  description?: string;
  href: string;
}

export type MentionSegment =
  | { kind: "text"; value: string; raw?: string }
  | { kind: "mention"; target: WikiMentionTarget; raw: string };

interface PreparedTarget {
  target: WikiMentionTarget;
  trimmedLen: number;
  lowerName: string;
}

const BOUNDARY_RE = /[\s.,;:!?)\]}"'—–\-\/\\]/;
const preparedTargetsCache = new WeakMap<
  WikiMentionTarget[],
  PreparedTarget[]
>();

function getPreparedTargets(targets: WikiMentionTarget[]): PreparedTarget[] {
  const cached = preparedTargetsCache.get(targets);
  if (cached) return cached;

  const prepared = targets
    .flatMap((target) =>
      [target.name, ...(target.aliases ?? [])].map((name) => {
        const trimmed = name.trim();
        return {
          target,
          trimmedLen: trimmed.length,
          lowerName: trimmed.toLowerCase(),
        };
      }),
    )
    .filter((item) => item.trimmedLen > 0)
    .sort((a, b) => b.trimmedLen - a.trimmedLen);

  preparedTargetsCache.set(targets, prepared);
  return prepared;
}

export function buildCampaignMentionTargets(
  campaignId: string,
  npcs: NpcComposite[],
  factions: CampaignFaction[],
  locations: CampaignLocation[],
): WikiMentionTarget[] {
  const list: WikiMentionTarget[] = [];

  for (const n of npcs) {
    if (n.campaignId !== campaignId) continue;
    list.push({
      id: n.id,
      type: "npc",
      name: n.name,
      published: n.visibilityState === "revealed",
      aliases: aliasesFromTags(n.details?.tags),
      image: n.avatarUrl,
      description: preview(n.details?.publicBio),
      subtitle: n.details?.roleTitle || n.details?.affiliation || "NPC",
      href: `/c/${campaignId}/npcs?selected=${encodeURIComponent(n.id)}`,
    });
  }

  for (const f of factions) {
    if (f.campaignId !== campaignId) continue;
    list.push({
      id: f.id,
      type: "faction",
      name: f.name,
      published: f.isVisible,
      aliases: aliasesFromTags(f.tags),
      image: f.crestUrl,
      description: preview(f.philosophy),
      subtitle: f.leaderName ? `Líder: ${f.leaderName}` : "Organização",
      href: `/c/${campaignId}/factions?selected=${encodeURIComponent(f.id)}`,
    });
  }

  for (const l of locations) {
    if (l.campaignId !== campaignId) continue;
    list.push({
      id: l.id,
      type: "location",
      name: l.name,
      published: l.isVisible,
      aliases: aliasesFromTags(l.tags),
      image: l.imageUrl,
      description: preview(l.description),
      subtitle: l.district || "Local",
      href: `/c/${campaignId}/locations?selected=${encodeURIComponent(l.id)}`,
    });
  }

  // Pre-warm sorted/lowercased lookup table once per target list
  getPreparedTargets(list);
  return list;
}

function isBoundaryChar(ch: string | undefined): boolean {
  if (!ch) return true;
  return BOUNDARY_RE.test(ch);
}

/**
 * Splits plain text into literal text chunks and clickable @EntityName mention
 * segments, matching longest target names first (case-insensitive) without
 * producing raw HTML.
 */
export function parseMentionSegments(
  text: string,
  targets: WikiMentionTarget[],
): MentionSegment[] {
  if (!text) return [];
  if (!text.includes("@")) {
    return [{ kind: "text", value: text }];
  }

  const cleanTargets = getPreparedTargets(targets);

  const lowerText = text.toLowerCase();
  const segments: MentionSegment[] = [];
  let cursor = 0;
  let plainStart = 0;

  while (cursor < text.length) {
    const atIndex = text.indexOf("@", cursor);
    if (atIndex === -1) break;

    let matched: WikiMentionTarget | null = null;
    let matchedLen = 0;

    const token = readToken(text, atIndex);
    if (token) {
      const target = targets.find((t) => mentionToken(t) === token);
      if (atIndex > plainStart)
        segments.push({ kind: "text", value: text.slice(plainStart, atIndex) });
      segments.push(
        target
          ? { kind: "mention", target, raw: token }
          : { kind: "text", value: unavailable, raw: token },
      );
      cursor = plainStart = atIndex + token.length;
      continue;
    }

    if (atIndex && /[\p{L}\p{N}._%+-]/u.test(text[atIndex - 1])) {
      cursor = atIndex + 1;
      continue;
    }
    for (const candidate of cleanTargets) {
      const afterAt = atIndex + 1;
      if (lowerText.startsWith(candidate.lowerName, afterAt)) {
        const nextChar = text[afterAt + candidate.trimmedLen];
        if (isBoundaryChar(nextChar)) {
          if (
            cleanTargets.some(
              (other) =>
                other.lowerName === candidate.lowerName &&
                other.target !== candidate.target,
            )
          )
            break;
          matched = candidate.target;
          matchedLen = candidate.trimmedLen;
          break;
        }
      }
    }

    if (matched) {
      if (atIndex > plainStart) {
        segments.push({ kind: "text", value: text.slice(plainStart, atIndex) });
      }
      const raw = text.slice(atIndex, atIndex + 1 + matchedLen);
      segments.push({ kind: "mention", target: matched, raw });
      cursor = atIndex + 1 + matchedLen;
      plainStart = cursor;
    } else {
      cursor = atIndex + 1;
    }
  }

  if (plainStart < text.length) {
    segments.push({ kind: "text", value: text.slice(plainStart) });
  }

  return segments;
}

export function stabilizeMentions(text: string, targets: WikiMentionTarget[]) {
  return parseMentionSegments(text, targets)
    .map((segment) =>
      segment.kind === "mention"
        ? mentionToken(segment.target)
        : (segment.raw ?? segment.value),
    )
    .join("");
}

export function extractMentionedTargets(
  text: string,
  targets: WikiMentionTarget[],
): WikiMentionTarget[] {
  if (!text || !text.includes("@")) return [];
  const seen = new Set<string>();
  const found: WikiMentionTarget[] = [];
  for (const seg of parseMentionSegments(text, targets)) {
    if (seg.kind === "mention") {
      const key = `${seg.target.type}:${seg.target.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        found.push(seg.target);
      }
    }
  }
  return found;
}

const unavailable = "[indisponível]";
const tokenPattern = /@\{(?:npc|location|faction):[^\s{}]{1,384}\}/g;

export function mentionToken(target: Pick<WikiMentionTarget, "type" | "id">) {
  return "@{" + target.type + ":" + encodeURIComponent(target.id) + "}";
}

function readToken(text: string, start: number) {
  if (text[start + 1] !== "{") return;
  const pattern = new RegExp(tokenPattern, "y");
  pattern.lastIndex = start;
  return pattern.exec(text)?.[0];
}

// The textarea shows names. Keep IDs outside the changed range, including unavailable links.
export function mentionDraft(raw: string, targets: WikiMentionTarget[]) {
  let text = "",
    cursor = 0;
  const spans: { start: number; end: number; token: string }[] = [];
  for (const match of raw.matchAll(tokenPattern)) {
    text += raw.slice(cursor, match.index);
    const target = targets.find((t) => mentionToken(t) === match[0]);
    const start = text.length;
    text += target ? "@" + target.name : unavailable;
    cursor = match.index + match[0].length;
    spans.push({ start, end: text.length, token: match[0] });
  }
  text += raw.slice(cursor);
  function replace(start: number, end: number, insertion: string) {
    let result = text.slice(0, start) + insertion + text.slice(end);
    for (const span of spans.slice().reverse()) {
      if (span.end > start && span.start < end) continue;
      const delta = span.start >= end ? insertion.length - (end - start) : 0;
      result =
        result.slice(0, span.start + delta) +
        span.token +
        result.slice(span.end + delta);
    }
    return result;
  }
  function update(next: string) {
    let start = 0,
      tail = 0;
    while (start < text.length && text[start] === next[start]) start++;
    while (
      tail < Math.min(text.length, next.length) - start &&
      text[text.length - 1 - tail] === next[next.length - 1 - tail]
    )
      tail++;
    return replace(
      start,
      text.length - tail,
      next.slice(start, next.length - tail),
    );
  }
  return { text, replace, update, spans };
}

function aliasesFromTags(tags?: string[]) {
  return (tags ?? [])
    .filter((t) => typeof t === "string" && t.startsWith("@"))
    .map((t) => t.slice(1).trim())
    .filter(Boolean);
}

export function wikiSearchKey(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function mentionSearch<T extends WikiMentionTarget>(targets: T[], query: string) {
  const key = wikiSearchKey(query);
  return targets.filter((t) =>
    [t.name, ...(t.aliases ?? [])].some((n) => wikiSearchKey(n).includes(key)),
  );
}

export function mentionHints(text: string, targets: WikiMentionTarget[]) {
  const hints: {
    start: number;
    end: number;
    label: string;
    target: WikiMentionTarget;
  }[] = [];
  const lower = text.toLowerCase();
  const names = getPreparedTargets(targets);
  const explicit = Array.from(text.matchAll(/@/g), (m) => {
    const name = names.find((n) => lower.startsWith(n.lowerName, m.index + 1));
    return { start: m.index, end: m.index + 1 + (name?.trimmedLen ?? 0) };
  });
  let skip = 0;
  for (const m of text.matchAll(/(?<![\p{L}\p{N}_@/])[\p{L}\p{N}]+/gu)) {
    const start = m.index;
    if (
      start < skip ||
      explicit.some((range) => start >= range.start && start < range.end)
    )
      continue;
    const item = names.find(
      (n) =>
        lower.startsWith(n.lowerName, start) &&
        isBoundaryChar(text[start + n.trimmedLen]),
    );
    if (!item) continue;
    skip = start + item.trimmedLen;
    if (
      names.some(
        (n) => n.lowerName === item.lowerName && n.target !== item.target,
      )
    )
      continue;
    if (!hints.some((h) => h.target === item.target))
      hints.push({
        start,
        end: skip,
        label: text.slice(start, skip),
        target: item.target,
      });
    if (hints.length === 4) break;
  }
  return hints;
}

export function publicLines(text: string) {
  let depth = 0;
  return text
    .split(/\r?\n/)
    .filter((line) => {
      if (/^\s*:::\s*$/.test(line)) depth = Math.max(0, depth - 1);
      else if (/^\s*:::/.test(line)) depth++;
      else return !depth && !/^\s*!\[/.test(line);
      return false;
    })
    .join("\n");
}

function preview(text = "") {
  return publicLines(text).replace(tokenPattern, "…").trim().slice(0, 160);
}

export function mentionExcerpt(
  text: string,
  targets: WikiMentionTarget[],
  target: Pick<WikiMentionTarget, "id" | "type">,
) {
  for (const line of publicLines(text).split("\n")) {
    let position = -1,
      display = "";
    for (const seg of parseMentionSegments(line, targets)) {
      if (seg.kind === "text") display += seg.value;
      else {
        if (
          position < 0 &&
          seg.target.type === target.type &&
          seg.target.id === target.id
        )
          position = display.length;
        display += "@" + seg.target.name;
      }
    }
    if (position >= 0) {
      const start = Math.max(0, position - 56);
      return (
        (start ? "…" : "") +
        display.slice(start, start + 160).trim() +
        (display.length > start + 160 ? "…" : "")
      );
    }
  }
}
