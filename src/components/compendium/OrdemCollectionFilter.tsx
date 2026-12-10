import { ChoiceChips } from "@/components/ui/ChoiceChips";
import type { CompendiumItem } from "@/lib/compendium/schema";

export const DEFAULT_ORDEM_COLLECTION = "Livro de Regras";
const OTA = "OTA · Ordem x Termina";

export function ordemCollection(item: CompendiumItem) {
  if (item.origem === "homebrew") return "Homebrew da campanha";
  if (item.id.startsWith("of-ordem_paranormal-foundry-"))
    return item.livro_fonte;
  return "Acervo anterior";
}

export function OrdemCollectionFilter({
  items,
  value,
  onChange,
}: {
  items: CompendiumItem[];
  value: string;
  onChange: (value: string) => void;
}) {
  const collections = new Set(items.map(ordemCollection));
  collections.delete(DEFAULT_ORDEM_COLLECTION);
  collections.delete(OTA);
  const choices = [
    DEFAULT_ORDEM_COLLECTION,
    OTA,
    ...Array.from(collections).sort((a, b) => a.localeCompare(b, "pt-BR")),
    "Todas as coleções",
  ];
  return (
    <ChoiceChips
      label="Coleção"
      choices={choices.map((name) => ({ value: name, label: name }))}
      value={value}
      onChange={onChange}
      scroll={choices.length > 8}
    />
  );
}
