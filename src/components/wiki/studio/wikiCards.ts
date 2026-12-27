import { parseMentionSegments, publicLines, type WikiMentionTarget } from "@/lib/wiki/mentions";
import { stripInternalWikiTags } from "@/lib/wiki/wikiLivingHelpers";
import type { Article } from "./worldData";
import { visibility } from "./wikiToolData";

export function cardDetails(entry: WikiMentionTarget, row: Article | undefined, gm: boolean) {
  const state = row ? visibility(row) : entry.published ? "revealed" : "hidden";
  const details = gm || state === "revealed" ? row : undefined;
  return {
    state, image: details?.coverUrl || entry.image, rank: details?.wikiRank ?? 0,
    tags: stripInternalWikiTags(details?.tags).filter(t => !t.startsWith("@")).slice(0, 2),
  };
}

export function countSecrets(cards: {links:string[]; deleted?:boolean}[], vault: string[]) {
  const counts = new Map<string, number>();
  for (const key of vault) counts.set(key, (counts.get(key) ?? 0) + 1);
  for (const card of cards) {
    if (!card.deleted) for (const key of new Set(card.links)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

export function countReferences(sources: {kind:string; id:string; text:string}[], targets: WikiMentionTarget[]) {
  const counts = new Map<string, number>();
  for (const source of sources) {
    const seen = new Set<string>([source.kind + ":" + source.id]);
    for (const part of parseMentionSegments(publicLines(source.text), targets)) {
      if (part.kind !== "mention") continue;
      const key = part.target.type + ":" + part.target.id;
      if (seen.has(key)) continue;
      seen.add(key);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return counts;
}
