import {
  mentionDraft,
  mentionToken,
  publicLines,
  wikiSearchKey,
  type WikiMentionTarget,
} from "@/lib/wiki/mentions";
import { stripInternalWikiTags } from "@/lib/wiki/wikiLivingHelpers";
import { sectionNames, wikiStyle, visibleWikiFields, formatWikiField, isWikiPicture } from "@/lib/wiki/wikiStyle";
import type { Article, Kind } from "./worldData";

export function tagged(row: Article, input: string, add: boolean) {
  const value = input.trim();
  if (!value || value.length > 40 || !stripInternalWikiTags([value]).length) return null;
  const tags = row.tags ?? [];
  const matches = (tag: string) => wikiSearchKey(tag) === wikiSearchKey(value);
  if (!add) return tags.filter((tag) => !matches(tag));
  if (tags.some(matches)) return tags;
  return tags.length < 15 ? [...tags, value] : null;
}

export function batchNames(input: string, rows: Article[]) {
  const names = input
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const used = new Set(rows.map((row) => wikiSearchKey(row.name.trim())));
  if (!names.length || names.length > 20) return null;
  for (const name of names) {
    const key = wikiSearchKey(name);
    if (name.length > 120 || used.has(key)) return null;
    used.add(key);
  }
  return names;
}

export function visibility(row: Article) {
  return row.visibilityState ?? (row.isVisible ? "revealed" : "hidden");
}

export function printSummary(row: Article, targets: WikiMentionTarget[]) {
  if (visibility(row) !== "revealed") return null;
  const text = publicLines(row.publicBio || row.description || row.philosophy || "");
  return {
    name: row.name,
    text: mentionDraft(
      text,
      targets.filter((t) => t.published),
    ).text,
  };
}

const fields = {
  ...sectionNames,
  roleTitle: "Função",
  affiliation: "Afiliação",
  quote: "Citação",
  quickStats: "Estatísticas",
  district: "Distrito",
  motto: "Lema",
  leaderName: "Liderança",
  territories: "Territórios",
};
const links = {
  factionId: ["faction", "Facção"],
  secondaryFactionIds: ["faction", "Outras facções"],
  locationId: ["location", "Local"],
  frequentLocationIds: ["location", "Locais frequentes"],
  controllerNpcId: ["npc", "Controle"],
  parentLocationId: ["location", "Local superior"],
  leaderNpcId: ["npc", "Líder"],
  headquartersLocationId: ["location", "Sede"],
  territoryLocationIds: ["location", "Locais controlados"],
  alliedFactionIds: ["faction", "Aliadas"],
  rivalFactionIds: ["faction", "Rivais"],
} as const;
const fieldKeys = Object.keys(fields) as (keyof typeof fields)[];
const linkKeys = Object.keys(links) as (keyof typeof links)[];
function ids(value?: string | string[] | null) {
  return Array.isArray(value) ? value : value ? [value] : [];
}

export const fog = { hidden: "Oculto", partial: "Parcial", revealed: "Revelado" };
export function recordFields(row: Article, targets: WikiMentionTarget[]) {
  const result = new Map([["Visibilidade", fog[visibility(row)]]]);
  if (row.status)
    result.set(
      "Estado",
      { alive: "Vivo", dead: "Morto", missing: "Desaparecido", torpor: "Incapacitado" }[row.status],
    );
  if (row.relationship)
    result.set(
      "Relação",
      { ally: "Aliado", neutral: "Neutro", hostile: "Hostil", unknown: "Desconhecida" }[row.relationship],
    );
  if (row.locationType)
    result.set(
      "Categoria",
      {
        world: "Mundo",
        region: "Região",
        city: "Cidade",
        district: "Distrito",
        building: "Edifício",
        room: "Sala",
        landmark: "Marco",
      }[row.locationType],
    );
  for (const key of fieldKeys) {
    const raw = row[key];
    if (raw) result.set(fields[key], mentionDraft(raw, targets).text);
  }
  for (const key of linkKeys) {
    const [type, label] = links[key];
    const names = ids(row[key]).map(
      (id) => targets.find((t) => t.type === type && t.id === id)?.name ?? "[indisponível]",
    );
    if (names.length) result.set(label, names.join(", "));
  }
  result.set("Etiquetas", stripInternalWikiTags(row.tags).join(", "));
  for (const [label, value] of Object.entries(row.systemProfile ?? {}))
    result.set("Perfil · " + label, value);
  for (const field of visibleWikiFields(wikiStyle(row.wikiStyle).fields)) {
    const key = [field.group || "Campo", field.label].join(" · ");
    const value =
      field.type === "relation"
        ? targets.find((t) => t.type + ":" + t.id === field.value)?.name || "Vínculo indisponível"
        : isWikiPicture(field)
          ? row.gallery?.find((image) => image.id === field.value)?.caption || "Imagem"
          : field.type === "audio"
            ? "Gravação de áudio"
            : formatWikiField(field);
    result.set(key, [result.get(key), value].filter(Boolean).join("\n"));
  }
  if (row.gallery?.length)
    result.set("Galeria", row.gallery.map((img, i) => img.caption || "Imagem " + (i + 1)).join("\n"));
  return result;
}

export function auditWiki(kind: Kind, rows: Article[], targets: WikiMentionTarget[]) {
  const tokens = new Set(targets.map(mentionToken));
  const targetKeys = new Set(targets.map((t) => t.type + ":" + t.id));
  const byId = new Map(rows.map((row) => [row.id, row]));
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = wikiSearchKey(row.name.trim());
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return rows.flatMap((row) => {
    const issues: string[] = [];
    const suggestions: { target: Article; label: string; patch: Partial<Article> }[] = [];
    if ((counts.get(wikiSearchKey(row.name.trim())) ?? 0) > 1) issues.push("Nome repetido");
    for (const key of linkKeys) {
      const [type, label] = links[key];
      const values = ids(row[key]);
      if (values.some((id) => (type === kind ? !byId.has(id) : !tokens.has(mentionToken({ type, id })))))
        issues.push("Vínculo indisponível · " + label);
      if (kind !== "faction" || !(key === "alliedFactionIds" || key === "rivalFactionIds")) continue;
      const opposite = key === "alliedFactionIds" ? "rivalFactionIds" : "alliedFactionIds";
      for (const id of values) {
        const target = byId.get(id);
        if (!target || target.id === row.id || target[key]?.includes(row.id)) continue;
        if (row[opposite]?.includes(id) || target[opposite]?.includes(row.id)) {
          issues.push("Relação conflitante · " + target.name);
          continue;
        }
        // Não acrescentar uma referência oculta a um registro público.
        if ((target.isVisible && !row.isVisible) || (target[key]?.length ?? 0) >= 30) continue;
        suggestions.push({ target, label, patch: { [key]: [...(target[key] ?? []), row.id] } });
      }
    }
    for (const field of visibleWikiFields(wikiStyle(row.wikiStyle).fields)) {
      if (field.type === "relation" && field.value && !targetKeys.has(field.value))
        issues.push("Vínculo indisponível · " + field.label);
    }
    for (const key of fieldKeys) {
      const value = row[key];
      if (value && mentionDraft(value, targets).spans.some((s) => !tokens.has(s.token)))
        issues.push("Menção indisponível · " + fields[key]);
    }
    return issues.length || suggestions.length ? [{ row, issues, suggestions }] : [];
  });
}
