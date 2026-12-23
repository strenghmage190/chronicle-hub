import type { CampaignFaction, CampaignMapPin, NpcComposite } from "@/lib/v5/types";

export type FactionStanding = "ally" | "neutral" | "tense" | "hostile";

export const FACTION_STANDING_META: Record<
  FactionStanding,
  { label: string; pillClass: string }
> = {
  ally: { label: "Aliada", pillClass: "wiki-pill--ally" },
  neutral: { label: "Neutra", pillClass: "wiki-pill--neutral" },
  tense: { label: "Tensa", pillClass: "wiki-pill--tense" },
  hostile: { label: "Hostil", pillClass: "wiki-pill--hostile" },
};

const STANDING_TAG_PREFIX = "rel:";

const TAG_TO_STANDING: Record<string, FactionStanding> = {
  "rel:aliada": "ally",
  "rel:ally": "ally",
  aliada: "ally",
  aliado: "ally",
  "rel:neutra": "neutral",
  "rel:neutral": "neutral",
  neutra: "neutral",
  neutro: "neutral",
  "rel:tensa": "tense",
  "rel:tense": "tense",
  tensa: "tense",
  tenso: "tense",
  "rel:hostil": "hostile",
  "rel:hostile": "hostile",
  hostil: "hostile",
  guerra: "hostile",
};

const STANDING_TO_TAG: Record<FactionStanding, string> = {
  ally: "rel:aliada",
  neutral: "rel:neutra",
  tense: "rel:tensa",
  hostile: "rel:hostil",
};

export function extractStandingFromTags(tags?: string[]): FactionStanding | null {
  if (!Array.isArray(tags)) return null;
  for (const tag of tags) {
    const normalized = tag.trim().toLowerCase();
    if (normalized in TAG_TO_STANDING) {
      return TAG_TO_STANDING[normalized];
    }
  }
  return null;
}

export function withFactionStandingTag(
  tags: string[] | undefined,
  standing: FactionStanding | ""
): string[] {
  const base = (tags ?? []).filter((t) => {
    const low = t.trim().toLowerCase();
    return !low.startsWith(STANDING_TAG_PREFIX) && !(low in TAG_TO_STANDING);
  });
  if (!standing) return base.slice(0, 15);
  return [STANDING_TO_TAG[standing], ...base].slice(0, 15);
}

export function stripInternalWikiTags(tags?: string[]): string[] {
  if (!Array.isArray(tags)) return [];
  return tags.filter((t) => !t.trim().toLowerCase().startsWith(STANDING_TAG_PREFIX));
}

export function preserveInternalStandingTag(
  currentTags: string[] | undefined,
  nextVisibleTags: string[]
): string[] {
  const standing = extractStandingFromTags(currentTags);
  const explicitRelTag = (currentTags ?? []).find((t) =>
    t.trim().toLowerCase().startsWith(STANDING_TAG_PREFIX)
  );
  if (!standing || !explicitRelTag) return nextVisibleTags.slice(0, 15);
  return [explicitRelTag, ...stripInternalWikiTags(nextVisibleTags)].slice(0, 15);
}

export function resolveFactionStanding(
  faction: Partial<CampaignFaction> & { id: string },
  npcs: NpcComposite[]
): FactionStanding {
  const explicit = extractStandingFromTags(faction.tags);
  if (explicit) return explicit;

  const members = npcs.filter(
    (n) =>
      n.details?.factionId === faction.id ||
      n.details?.secondaryFactionIds?.includes(faction.id)
  );
  if (members.length === 0) return "neutral";

  let allies = 0;
  let hostiles = 0;
  for (const m of members) {
    if (m.relationship === "ally") allies += 1;
    else if (m.relationship === "hostile") hostiles += 1;
  }

  if (allies > 0 && hostiles > 0) return "tense";
  if (hostiles > allies && hostiles > 0) return "hostile";
  if (allies > hostiles && allies > 0) return "ally";
  return "neutral";
}

function stripRichText(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function getNpcImpression(article: {
  quote?: string;
  appearance?: string;
  personality?: string;
  roleTitle?: string;
  affiliation?: string;
}): string {
  const candidates = [
    article.quote,
    article.personality,
    article.appearance,
    article.roleTitle,
    article.affiliation,
  ];
  for (const item of candidates) {
    if (!item?.trim()) continue;
    const clean = stripRichText(item);
    if (!clean) continue;
    const firstSentence = clean.split(/(?<=[.!?])\s+/)[0] ?? clean;
    if (firstSentence.length <= 110) return firstSentence;
    return `${firstSentence.slice(0, 107).trimEnd()}…`;
  }
  return "";
}

export function buildLocationMapHref(
  campaignId: string,
  locationId: string,
  pins: CampaignMapPin[]
): string {
  const pin = pins.find((p) => p.locationId === locationId);
  const encodedLocation = encodeURIComponent(locationId);
  if (pin?.mapId) {
    return `/c/${campaignId}/map?map=${encodeURIComponent(pin.mapId)}&location=${encodedLocation}`;
  }
  return `/c/${campaignId}/map?location=${encodedLocation}`;
}

export function wikiShelf<T extends { id: string }>(visible: T[], ids: string[]): T[] {
  const byId = new Map(visible.map(item => [item.id, item]));
  return [...new Set(ids)].flatMap(id => byId.get(id) ?? []);
}
