import type { DiscoveredDocument, SessionEntry, SessionQuest } from "@/lib/v5/types";

export type TimelineNodeVariant = "session" | "milestone" | "secret";

export function classifyTimelineNode(
  kind: "session" | "event",
  isVisible: boolean
): { variant: TimelineNodeVariant; badgeLabel: string } {
  if (!isVisible) {
    return { variant: "secret", badgeLabel: "Só Mestre" };
  }
  if (kind === "session") {
    return { variant: "session", badgeLabel: "Sessão Jogada" };
  }
  return { variant: "milestone", badgeLabel: "Marco Histórico" };
}

function cleanBulletText(raw: string): string {
  return raw
    .replace(/^[-*•\d.)\s]+/, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractRecapBullets(summary: string, maxBullets = 5): string[] {
  const trimmed = summary.trim();
  if (!trimmed) return [];

  const lineParts = trimmed
    .split(/\r?\n+/)
    .map(cleanBulletText)
    .filter((line) => line.length >= 12);

  if (lineParts.length >= 3) {
    return lineParts.slice(0, maxBullets);
  }

  const sentenceParts = trimmed
    .split(/(?<=[.!?])\s+/)
    .map(cleanBulletText)
    .filter((sentence) => sentence.length >= 12);

  if (sentenceParts.length > 0) {
    return sentenceParts.slice(0, maxBullets);
  }

  return [cleanBulletText(trimmed)].filter(Boolean);
}

export interface SessionRecapData {
  session: SessionEntry;
  bullets: string[];
  openHooks: SessionQuest[];
  completedHooksCount: number;
}

export function buildLastSessionRecap(
  sessions: SessionEntry[],
  isStoryteller: boolean,
  preferredSessionId?: string | null
): SessionRecapData | null {
  const pool = isStoryteller ? sessions : sessions.filter((s) => s.isPublished);
  if (pool.length === 0) return null;

  const sorted = [...pool].sort((a, b) => b.sessionNumber - a.sessionNumber);
  const target =
    (preferredSessionId ? sorted.find((s) => s.id === preferredSessionId) : undefined) ??
    sorted.find((s) => s.isPublished) ??
    sorted[0];

  if (!target) return null;

  const bullets = extractRecapBullets(target.summary ?? "", 5);
  const quests = target.activeQuests ?? [];
  const openHooks = quests.filter((q) => !q.completed);
  const completedHooksCount = quests.length - openHooks.length;

  return {
    session: target,
    bullets,
    openHooks,
    completedHooksCount,
  };
}

export function findRelatedDocumentsForTimeline(
  text: string,
  extraHints: string[],
  documents: DiscoveredDocument[],
  isStoryteller: boolean,
  limit = 5
): DiscoveredDocument[] {
  const visibleDocs = documents.filter((d) => isStoryteller || d.isVisible);
  if (visibleDocs.length === 0) return [];

  const haystack = `${text} ${extraHints.join(" ")}`.toLowerCase();
  const normalizedHints = extraHints
    .map((h) => h.trim().toLowerCase())
    .filter((h) => h.length >= 2);

  const matched: DiscoveredDocument[] = [];
  for (const doc of visibleDocs) {
    const title = doc.title.trim().toLowerCase();
    const titleHit = title.length >= 3 && haystack.includes(title);
    const tagHit = (doc.tags ?? []).some((tag) => {
      const t = tag.trim().toLowerCase();
      return t.length >= 2 && normalizedHints.some((hint) => hint.includes(t) || t === hint);
    });
    if (titleHit || tagHit) {
      matched.push(doc);
      if (matched.length >= limit) break;
    }
  }
  return matched;
}
