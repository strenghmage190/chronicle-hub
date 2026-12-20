import type { CompendiumItem } from "@/lib/compendium/schema";

export type OriginFilter = "todos" | "oficial" | "homebrew";

export interface CompendiumFilterOptions {
  origin?: OriginFilter;
  category?: string;
  search?: string;
  tag?: string;
}

/**
 * Merges official and homebrew items without mutating either source,
 * keeping Homebrew items prioritized when sorting alphabetically or by origin.
 */
export function mergeCompendiumItems(
  official: CompendiumItem[],
  homebrew: CompendiumItem[]
): CompendiumItem[] {
  return [...homebrew, ...official];
}

function fold(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function filterCompendiumItems(
  items: CompendiumItem[],
  opts: CompendiumFilterOptions
): CompendiumItem[] {
  const origin = opts.origin ?? "todos";
  const category = opts.category?.trim() ?? "";
  const search = fold(opts.search?.trim() ?? "");
  const tag = opts.tag?.trim().toLowerCase() ?? "";

  return items.filter((item) => {
    if (origin !== "todos" && item.origem !== origin) return false;
    if (category && category !== "Todas" && item.categoria !== category) return false;
    if (tag && !item.tags.some((t) => t.toLowerCase() === tag)) return false;
    if (search) {
      const hay = fold(`${item.nome} ${item.categoria} ${item.subcategoria} ${item.descricao} ${item.tags.join(" ")} ${item.livro_fonte}`);
      if (!hay.includes(search)) return false;
    }
    return true;
  });
}
