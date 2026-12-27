import { z } from "zod";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";

export const wikiSections = {
  info: "Informações", story: "Narrativa", links: "Referências", gallery: "Galeria",
  banner: "Banner e atalhos", title: "Título", search: "Busca e categorias", catalog: "Verbetes",
};
export const wikiDestinations = {
  map: "Mapa", "diary?view=horizontal": "Cronologia", diary: "Diário", quill: "Quill",
  documents: "Documentos", board: "Moodboard", calendar: "Calendário", relations: "Relações",
  compendium: "Compêndio", characters: "Fichas",
};

export function validWikiLink(value: string) {
  return !value || Object.hasOwn(wikiDestinations, value)
    || (value.startsWith("https://") && sanitizeImageUrl(value) === value);
}

const customCard = z.strictObject({
  hidden: z.boolean().optional(),
  heading: z.boolean().optional(),
  title: z.string().trim().min(1).max(100),
  text: z.string().max(1000),
  image: z.string().refine(value => sanitizeImageUrl(value) === value).nullable(),
  link: z.string().max(1500).refine(validWikiLink),
  width: z.number().int().min(1).max(3),
});
export const maxWikiCards = 6;
export type WikiTarget = { type: "npc" | "faction" | "location"; id: string };
const section = z.enum(Object.keys(wikiSections) as (keyof typeof wikiSections)[]);
const destination = z.enum(Object.keys(wikiDestinations) as (keyof typeof wikiDestinations)[]);
export const defaultShortcuts: (keyof typeof wikiDestinations)[] = ["diary?view=horizontal", "quill", "documents", "relations"];
const home = ["banner", "title", "search", "catalog"] as const;
const page = ["story", "gallery", "info", "links"] as const;

export function layoutSchema(article: boolean) {
  const sections: readonly string[] = article ? page : home;
  return z.strictObject({
    position: z.enum(["left", "right", "top", "hidden"]),
    blocks: z.array(z.union([section, customCard])).max(4 + maxWikiCards),
    hidden: z.array(section).max(4).optional(),
    featuredIndex: z.number().int().nonnegative().optional(),
    columns: z.number().int().min(1).max(4).optional(),
    shortcuts: z.array(destination).max(10).optional(),
  }).refine(({ blocks, hidden, shortcuts, featuredIndex }) => {
    const keys = blocks.filter(b => typeof b === "string");
    return (featuredIndex === undefined || (!article && featuredIndex <= blocks.length))
      && keys.length === sections.length && sections.every(key => keys.some(k => k === key))
      && !hidden?.some(key => !sections.includes(key)) && new Set(shortcuts).size === (shortcuts?.length ?? 0);
  });
}
export const wikiLayoutSchema = layoutSchema(false);
const articleSchema = layoutSchema(true);
export type WikiLayout = z.infer<typeof wikiLayoutSchema>;
export type WikiCard = z.infer<typeof customCard>;
export const defaultWikiLayout: WikiLayout = { position: "left", blocks: [...home] };
export const defaultArticleLayout: WikiLayout = { position: "right", blocks: [...page] };

export function readWikiLayout(value: unknown, article = false): WikiLayout {
  return article ? articleSchema.safeParse(value).data ?? defaultArticleLayout
    : wikiLayoutSchema.safeParse(value).data ?? defaultWikiLayout;
}
