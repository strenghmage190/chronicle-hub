import type { CompendiumItem } from "@/lib/compendium/schema";

export const DEFAULT_ORDEM_COLLECTION = "Livro de Regras";
const OTA = "OTA · Ordem x Termina";

export function ordemCollection(item: CompendiumItem) {
  if (item.origem === "homebrew") return "Homebrew da campanha";
  if (item.id.startsWith("of-ordem_paranormal-foundry-")) return item.livro_fonte;
  return "Acervo anterior";
}

export function OrdemCollectionFilter({ items, value, onChange }: {
  items: CompendiumItem[];
  value: string;
  onChange: (value: string) => void;
}) {
  const collections = new Set(items.map(ordemCollection));
  collections.delete(DEFAULT_ORDEM_COLLECTION);
  collections.delete(OTA);
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      Coleção
      <select value={value} onChange={event => onChange(event.target.value)}
        className="min-h-11 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-zinc-100">
        {[DEFAULT_ORDEM_COLLECTION, OTA, ...Array.from(collections).sort((a,b) => a.localeCompare(b, "pt-BR")), "Todas as coleções"].map(name =>
          <option key={name}>{name}</option>)}
      </select>
    </label>
  );
}
