import { z } from "zod";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";

export const wikiSections = {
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
  title: z.string().trim().min(1).max(100),
  text: z.string().max(1000),
  image: z.string().refine(value => sanitizeImageUrl(value) === value).nullable(),
  link: z.string().max(1500).refine(validWikiLink),
  width: z.number().int().min(1).max(3),
});
const section = z.enum(["banner", "title", "search", "catalog"]);
export const wikiLayoutSchema = z.strictObject({
  position: z.enum(["left", "right", "top", "hidden"]),
  blocks: z.array(z.union([section, customCard])).max(10)
    .refine(blocks => section.options.every(key => blocks.filter(block => block === key).length === 1)),
});
export type WikiLayout = z.infer<typeof wikiLayoutSchema>;
export type WikiCard = z.infer<typeof customCard>;
export const defaultWikiLayout: WikiLayout = {
  position: "left", blocks: ["banner", "title", "search", "catalog"],
};

export function readWikiLayout(value: unknown): WikiLayout {
  return wikiLayoutSchema.safeParse(value).data ?? defaultWikiLayout;
}
