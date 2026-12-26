import type { Article } from "./worldData";
import { sectionNames } from "@/lib/wiki/wikiStyle";

export const revisionLabels: Partial<Record<keyof Article, string>> = {
  ...sectionNames,
  name: "Nome",
  isVisible: "Visível aos jogadores",
  visibilityState: "Névoa",
  wikiStyle: "Aparência e campos personalizados",
  gallery: "Galeria",
  coverUrl: "Capa",
  avatarUrl: "Retrato",
  imageUrl: "Imagem",
  crestUrl: "Brasão",
  quote: "Frase marcante",
  motto: "Lema",
  tags: "Tags",
  roleTitle: "Cargo",
  affiliation: "Afiliação",
  relationship: "Relação",
  status: "Estado",
  district: "Distrito",
  territories: "Territórios",
  leaderName: "Liderança",
  systemProfile: "Perfil do sistema",
  locationId: "Local",
  factionId: "Facção",
  secondaryFactionIds: "Facções secundárias",
  frequentLocationIds: "Locais frequentados",
  leaderNpcId: "Liderança",
  parentLocationId: "Local superior",
  controllerNpcId: "Responsável",
  headquartersLocationId: "Sede",
  territoryLocationIds: "Locais controlados",
  alliedFactionIds: "Aliadas",
  rivalFactionIds: "Rivais",
  linkedSubMapId: "Planta interna",
  locationType: "Tipo de local",
};

// Firestore can reorder keys within maps, but array order is significant.
function fingerprint(value: unknown) {
  return JSON.stringify(value, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((key) => [key, v[key]]),
        )
      : v,
  );
}
export function patchDiff(current: Partial<Article>, patch: Partial<Article>) {
  return (Object.keys(patch) as (keyof Article)[]).filter(
    (key) => fingerprint(current[key]) !== fingerprint(patch[key]),
  );
}
export function draftConflicts(
  current: Partial<Article>,
  base: Partial<Article>,
  patch: Partial<Article>,
) {
  return patchDiff(current, patch).filter(
    (key) => fingerprint(current[key]) !== fingerprint(base[key]),
  );
}

type Changes = Partial<Article>;
export function draftWrite(source: Changes, patch: Changes, synced?: Changes) {
  return patchDiff(source, patch).length ? patch : synced ? null : undefined;
}
export function resolveWikiConflict(
  base: Article,
  patch: Changes,
  live: Article,
  key: keyof Article,
  keep: boolean,
) {
  const next = { ...patch };
  if (!keep) delete next[key];
  return { base: { ...base, [key]: live[key] }, patch: next };
}

type Undo = { patch: Changes };
export function historicalStates(source: Article, versions: Undo[]) {
  let snapshot = source;
  return versions.map(({ patch }) => {
    snapshot = { ...snapshot, ...patch };
    return snapshot;
  });
}

// Preserve blank lines inside directives when recovering an entire block.
function blocks(value: string) {
  const parts: string[] = [];
  let directive = false,
    lines: string[] = [];
  function flush() {
    if (lines.length) parts.push(lines.join("\n"));
    lines = [];
  }
  for (const line of value.split(/\r?\n/)) {
    const text = line.trim();
    if (!directive && /^:::\S/.test(text)) {
      flush();
      directive = true;
    }
    if (!directive && !text) {
      flush();
      continue;
    }
    lines.push(line);
    if (directive && text === ":::") {
      flush();
      directive = false;
    }
  }
  flush();
  return parts;
}

type Section = keyof typeof sectionNames;
export function removedContent(current: Article, versions: Undo[]) {
  const images: NonNullable<Article["gallery"]> = [];
  const missing: { key: Section; text: string }[] = [];
  const ids = new Set(current.gallery?.map((image) => image.id));
  const urls = new Set(current.gallery?.map((image) => image.url));
  for (const { patch } of versions) {
    for (const image of patch.gallery ?? []) {
      if (ids.has(image.id) || urls.has(image.url)) continue;
      images.push(image);
      ids.add(image.id);
      urls.add(image.url);
    }
  }
  for (const key of Object.keys(sectionNames) as Section[]) {
    const known = new Set(blocks(current[key] ?? ""));
    for (const { patch } of versions) {
      if (typeof patch[key] !== "string") continue;
      for (const text of blocks(patch[key])) {
        if (known.has(text)) continue;
        known.add(text);
        missing.push({ key, text });
      }
    }
  }
  return { images, blocks: missing };
}
