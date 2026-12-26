import { sectionKeys, wikiStyle } from "@/lib/wiki/wikiStyle";
import type { Article, Kind } from "./worldData";

export const tabs = {
  general: "Geral",
  links: "Vínculos",
  story: "Narrativa",
  style: "Aparência",
  reveal: "Prévia e revelação",
  npc: "Direção",
  combat: "Combate",
  secret: "Segredos",
  history: "Versões",
};
export type Tab = keyof typeof tabs;

export function arrangeTabs(available: Tab[], saved: unknown) {
  if (!Array.isArray(saved)) return available;
  return Array.from(
    new Set<Tab>([...saved.filter((t) => available.includes(t)), ...available]),
  );
}

const linkKeys = {
  npc: [
    "roleTitle",
    "affiliation",
    "relationship",
    "status",
    "systemProfile",
    "factionId",
    "secondaryFactionIds",
    "locationId",
    "frequentLocationIds",
  ],
  location: [
    "locationType",
    "district",
    "parentLocationId",
    "factionId",
    "controllerNpcId",
    "linkedSubMapId",
  ],
  faction: [
    "leaderNpcId",
    "leaderName",
    "headquartersLocationId",
    "territoryLocationIds",
    "territories",
    "alliedFactionIds",
    "rivalFactionIds",
  ],
} satisfies Record<Kind, (keyof Article)[]>;

// Explicit public keys only. Never clone a whole composite (it can contain GM data).
export function copySection(
  tab: Tab,
  kind: Kind,
  a: Article,
): Partial<Article> {
  if (tab === "style")
    return { wikiStyle: { ...wikiStyle(a.wikiStyle), fields: [] } };
  const keys =
    tab === "story"
      ? [...sectionKeys[kind], "gallery"]
      : tab === "links"
        ? linkKeys[kind]
        : tab === "general"
          ? [
              "avatarUrl",
              "crestUrl",
              "imageUrl",
              "coverUrl",
              "quote",
              "motto",
              "tags",
            ]
          : [];
  return {
    ...(tab === "general" && a.wikiStyle
      ? { wikiStyle: wikiStyle(a.wikiStyle) }
      : {}),
    ...Object.fromEntries(
      keys
        .filter((key) => a[key as keyof Article] !== undefined)
        .map((key) => [key, a[key as keyof Article]]),
    ),
  };
}

export function linkedRecords(
  a: Article,
  articles: Record<Kind, readonly Article[]>,
) {
  const ids = {
    npc: [a.leaderNpcId, a.controllerNpcId],
    location: [
      a.locationId,
      a.parentLocationId,
      a.headquartersLocationId,
      ...(a.frequentLocationIds ?? []),
      ...(a.territoryLocationIds ?? []),
    ],
    faction: [
      a.factionId,
      ...(a.secondaryFactionIds ?? []),
      ...(a.alliedFactionIds ?? []),
      ...(a.rivalFactionIds ?? []),
    ],
  };
  return (Object.keys(ids) as Kind[]).flatMap((kind) =>
    articles[kind]
      .filter((r) => ids[kind].includes(r.id))
      .map(({ id, name }) => ({ kind, id, name })),
  );
}
