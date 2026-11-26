import type { CampaignFaction, CampaignLocation, NpcComposite } from "@/lib/v5/types";

export interface WikiMentionTarget {
  id: string;
  type: "npc" | "faction" | "location";
  name: string;
  subtitle?: string;
  href: string;
}

export type MentionSegment =
  | { kind: "text"; value: string }
  | { kind: "mention"; target: WikiMentionTarget; raw: string };

export function buildCampaignMentionTargets(
  campaignId: string,
  npcs: NpcComposite[],
  factions: CampaignFaction[],
  locations: CampaignLocation[]
): WikiMentionTarget[] {
  const list: WikiMentionTarget[] = [];

  for (const n of npcs) {
    list.push({
      id: n.id,
      type: "npc",
      name: n.name,
      subtitle: n.details?.roleTitle || n.details?.affiliation || "NPC",
      href: `/c/${campaignId}/npcs?selected=${encodeURIComponent(n.id)}`,
    });
  }

  for (const f of factions) {
    list.push({
      id: f.id,
      type: "faction",
      name: f.name,
      subtitle: f.leaderName ? `Líder: ${f.leaderName}` : "Organização",
      href: `/c/${campaignId}/factions?selected=${encodeURIComponent(f.id)}`,
    });
  }

  for (const l of locations) {
    list.push({
      id: l.id,
      type: "location",
      name: l.name,
      subtitle: l.district || "Local",
      href: `/c/${campaignId}/locations?selected=${encodeURIComponent(l.id)}`,
    });
  }

  return list;
}

function isBoundaryChar(ch: string | undefined): boolean {
  if (!ch) return true;
  return /[\s.,;:!?)\]}"'—–\-\/\\]/.test(ch);
}

/**
 * Splits plain text into literal text chunks and clickable @EntityName mention
 * segments, matching longest target names first (case-insensitive) without
 * producing raw HTML.
 */
export function parseMentionSegments(
  text: string,
  targets: WikiMentionTarget[]
): MentionSegment[] {
  if (!text) return [];
  const cleanTargets = targets
    .filter((t) => t.name.trim().length > 0)
    .sort((a, b) => b.name.trim().length - a.name.trim().length);

  if (cleanTargets.length === 0) {
    return [{ kind: "text", value: text }];
  }

  const lowerText = text.toLowerCase();
  const segments: MentionSegment[] = [];
  let cursor = 0;
  let plainStart = 0;

  while (cursor < text.length) {
    const atIndex = text.indexOf("@", cursor);
    if (atIndex === -1) break;

    let matched: WikiMentionTarget | null = null;
    let matchedLen = 0;

    for (const candidate of cleanTargets) {
      const cname = candidate.name.trim();
      const afterAt = atIndex + 1;
      if (lowerText.startsWith(cname.toLowerCase(), afterAt)) {
        const nextChar = text[afterAt + cname.length];
        if (isBoundaryChar(nextChar)) {
          matched = candidate;
          matchedLen = cname.length;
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

export function extractMentionedTargets(
  text: string,
  targets: WikiMentionTarget[]
): WikiMentionTarget[] {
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
