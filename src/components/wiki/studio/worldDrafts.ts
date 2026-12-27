import type { CampaignSystem } from "@/lib/systems/types";
import type { NpcEnemyStatblock, NpcVisibilityState } from "@/lib/v5/types";
import {
  wikiStyle,
  applyFieldPreset,
  type WikiFieldPreset,
} from "@/lib/wiki/wikiStyle";
import { enemyPreset } from "@/lib/wiki/enemies";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import { stripInternalWikiTags } from "@/lib/wiki/wikiLivingHelpers";
import type { Article, Kind } from "./worldData";
import {
  templatesFor,
  type FieldKey,
  type TemplateField,
  type WorldTemplate,
} from "./worldTemplates";

export const kinds: Kind[] = ["npc", "faction", "location"];
export type Values = Partial<Record<FieldKey, string>>;
export interface Draft {
  fieldStyle?: Article["wikiStyle"];
  name: string;
  concept: string;
  values: Values;
  image?: string | null;
  visibility: NpcVisibilityState;
  combat: boolean;
  enemy: NpcEnemyStatblock;
}
export type Mold = {
  version: 1;
  system: CampaignSystem;
  kind: Kind;
  title: string;
  base: string;
  values: Values;
  concept: string;
};

export function draftScope(
  uid: string,
  campaign: string,
  system: CampaignSystem,
  parent?: string,
  source?: string,
) {
  return (
    "chronicle:wiki-create:" +
    JSON.stringify([uid, campaign, system, parent, source])
  );
}
export function templateKey(kind: Kind, template: WorldTemplate, mold?: Mold) {
  return JSON.stringify([kind, template.title, mold?.title]);
}
export function matchingTemplates(templates: WorldTemplate[], search: string) {
  const query = wikiSearchKey(search.trim());
  return templates.filter((t) =>
    wikiSearchKey(
      [
        t.title,
        t.description,
        ...t.tags,
        ...t.fields.flatMap((f) => [f.label, ...(f.options ?? [])]),
      ].join(" "),
    ).includes(query),
  );
}

const profiles = {
  generation: "Geração",
  element: "Afinidade ou elemento",
} as const;
const paragraphs = new Set<FieldKey>([
  "appearance",
  "personality",
  "motivations",
  "publicBio",
  "rules",
  "atmosphere",
  "hooks",
  "philosophy",
  "description",
]);

export function compactFields(kind: Kind, template: WorldTemplate) {
  const fields = template.fields.filter(
    (field) =>
      !paragraphs.has(field.key) &&
      !(template.relationship === "hostile" && field.key === "element"),
  );
  const links: TemplateField[] =
    kind === "npc"
      ? [
          { key: "relationship", label: "Relação com o grupo" },
          { key: "factionId", label: "Facção" },
          { key: "locationId", label: "Local habitual" },
        ]
      : kind === "location"
        ? [{ key: "parentLocationId", label: "Local pai" }]
        : [];
  return [
    ...fields,
    ...links.filter((link) => !fields.some((field) => field.key === link.key)),
  ];
}

function presetForTemplate(system: CampaignSystem, template?: WorldTemplate) {
  const tag = template?.tags[0];
  const archetype =
    tag === "Caçador"
      ? "Caçador da Segunda Inquisição"
      : tag === "Anarquista"
        ? "Neófito hostil"
        : tag === "Camarilla"
          ? "Xerife / Ancião"
          : tag === "Monstro"
            ? "Monstro"
            : tag === "Criatura" && system === "assimilacao"
              ? "Aberração"
              : undefined;
  return enemyPreset(system, "standard", archetype);
}

// Molde portátil inclui só texto editável. Vínculos, imagens e visibilidade pertencem à mesa.
export function parseMold(raw: unknown, system: CampaignSystem): Mold | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<Mold>;
  if (
    item.version !== 1 ||
    item.system !== system ||
    !item.kind ||
    !kinds.includes(item.kind) ||
    typeof item.title !== "string" ||
    !item.title.trim() ||
    item.title.length > 64 ||
    typeof item.concept !== "string" ||
    item.concept.length > 350 ||
    !item.values ||
    typeof item.values !== "object" ||
    Array.isArray(item.values)
  )
    return null;
  const template = templatesFor(system, item.kind).find(
    (t) => t.title === item.base,
  );
  if (!template) return null;
  const values: Values = {};
  for (const { key, options } of compactFields(item.kind, template)) {
    const value = item.values[key];
    if (
      key.endsWith("Id") ||
      typeof value !== "string" ||
      !value ||
      value.length > (key === "motto" ? 300 : 120)
    )
      continue;
    if (
      key === "relationship" &&
      !["ally", "neutral", "hostile", "unknown"].includes(value)
    )
      continue;
    if (options && !options.includes(value)) continue;
    values[key] = value;
  }
  return {
    version: 1,
    system,
    kind: item.kind,
    title: item.title.trim(),
    base: template.title,
    values,
    concept: item.concept,
  };
}

export function makeDraft(
  system: CampaignSystem,
  kind: Kind,
  template: WorldTemplate,
  parent?: string,
  source?: Article,
  mold?: Mold,
): Draft {
  const values: Values = {
    relationship: template.relationship ?? "unknown",
    parentLocationId: parent ?? "",
    ...mold?.values,
  };
  if (source) {
    for (const { key } of compactFields(kind, template)) {
      const value =
        key === "generation" || key === "element"
          ? source.systemProfile?.[profiles[key]]
          : key === "sect"
            ? template.fields
                .find((f) => f.key === "sect")
                ?.options?.find((v) => source.tags?.includes(v))
            : source[key];
      if (typeof value === "string") values[key] = value;
    }
  }
  return {
    name: source ? ("Cópia de " + source.name).slice(0, 120) : "",
    concept: source
      ? ((kind === "npc"
          ? source.publicBio
          : kind === "location"
            ? source.description
            : source.philosophy) ?? "")
      : (mold?.concept ?? ""),
    values,
    image: source
      ? kind === "npc"
        ? source.avatarUrl
        : kind === "location"
          ? (source.coverUrl ?? source.imageUrl)
          : source.crestUrl
      : undefined,
    visibility: "hidden",
    combat: !source && kind === "npc" && template.relationship === "hostile",
    enemy: presetForTemplate(system, template),
  };
}

export function articleFields(
  kind: Kind,
  template: WorldTemplate,
  draft: Draft,
  source?: Article,
  models?: WikiFieldPreset[] | null,
): Partial<Article> {
  const { values, visibility, image = null, concept } = draft;
  const fields: Partial<Article> = {
    tags: source ? stripInternalWikiTags(source.tags) : [...template.tags],
  };
  if (source) {
    // A cópia começa oculta. Nunca propague o documento inteiro nem os dados da Forja.
    const allowed: (keyof Article)[] = ["wikiStyle", "gallery"];
    if (kind === "npc")
      allowed.push(
        "quote",
        "appearance",
        "personality",
        "motivations",
        "secondaryFactionIds",
        "frequentLocationIds",
        "affiliation",
        "roleTitle",
      );
    if (kind === "location")
      allowed.push(
        "imageUrl",
        "atmosphere",
        "rules",
        "hooks",
        "district",
        "controllerNpcId",
        "factionId",
      );
    if (kind === "faction")
      allowed.push(
        "motto",
        "leaderName",
        "leaderNpcId",
        "headquartersLocationId",
        "territories",
        "territoryLocationIds",
        "alliedFactionIds",
        "rivalFactionIds",
      );
    const editable = new Set(
      compactFields(kind, template).map((field) => field.key),
    );
    for (const key of allowed) {
      if (source[key] !== undefined && !editable.has(key as FieldKey))
        Object.assign(fields, { [key]: source[key] });
    }
  }
  if (source?.coverUrl && kind !== "location")
    fields.coverUrl = source.coverUrl;
  if (kind === "npc")
    Object.assign(fields, {
      avatarUrl: image,
      relationship: template.relationship ?? "unknown",
      visibilityState: visibility,
    });
  else {
    fields.isVisible = visibility === "revealed";
    if (kind === "location")
      Object.assign(fields, {
        coverUrl: image,
        locationType:
          source?.locationType ?? template.locationType ?? "landmark",
        parentLocationId: values.parentLocationId || null,
      });
    else fields.crestUrl = image;
  }
  for (const { key } of compactFields(kind, template)) {
    const value = values[key]?.trim();
    if (!value) continue;
    if (key === "sect") {
      if (!fields.tags!.includes(value)) fields.tags!.push(value);
    } else if (key === "generation" || key === "element") {
      fields.systemProfile = {
        ...fields.systemProfile,
        [profiles[key]]: value,
      };
    } else if (key === "relationship")
      fields.relationship = value as Article["relationship"];
    else fields[key] = value;
  }
  if (concept.trim())
    fields[
      kind === "npc"
        ? "publicBio"
        : kind === "location"
          ? "description"
          : "philosophy"
    ] = concept.trim();
  if (draft.fieldStyle || fields.wikiStyle)
    fields.wikiStyle = wikiStyle(draft.fieldStyle ?? fields.wikiStyle);
  else if (kind === "npc" && !source) {
    const model = models?.find((m) => m?.category === template.title);
    if (model) fields.wikiStyle = applyFieldPreset(wikiStyle(null), model);
  }
  return fields;
}

export interface Shelf {
  favorites: string[];
  recent: string[];
  molds: Mold[];
}
export function readShelf(scope: string, system: CampaignSystem): Shelf {
  const ids = (raw: unknown) =>
    Array.isArray(raw)
      ? raw.filter((id): id is string => typeof id === "string")
      : [];
  try {
    const value = JSON.parse(
      localStorage.getItem(scope) ?? "{}",
    ) as Partial<Shelf>;
    return {
      favorites: ids(value.favorites),
      recent: ids(value.recent),
      molds: Array.isArray(value.molds)
        ? value.molds
            .map((m) => parseMold(m, system))
            .filter((m): m is Mold => !!m)
        : [],
    };
  } catch {
    return { favorites: [], recent: [], molds: [] };
  }
}

export function readDrafts(scope: string, system: CampaignSystem) {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(scope) ?? "{}");
    if (!value || typeof value !== "object") return {};
    const drafts: Record<string, Draft> = {};
    for (const [id, d] of Object.entries(value)) {
      if (
        !d ||
        typeof d.name !== "string" ||
        typeof d.concept !== "string" ||
        !d.values ||
        typeof d.values !== "object" ||
        Object.values(d.values).some((v) => typeof v !== "string") ||
        !["hidden", "partial", "revealed"].includes(d.visibility) ||
        (d.image != null && typeof d.image !== "string") ||
        typeof d.combat !== "boolean" ||
        d.enemy?.system !== system ||
        !Array.isArray(d.enemy.attacks) ||
        !d.enemy.standardPools ||
        !Array.isArray(d.enemy.resources)
      )
        continue;
      drafts[id] = d;
    }
    return drafts;
  } catch {
    return {};
  }
}
