import type { CompendiumItem } from "@/lib/compendium/schema";
import { cn } from "@/lib/utils";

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
  const options = [
    DEFAULT_ORDEM_COLLECTION,
    OTA,
    ...Array.from(collections).sort((a, b) => a.localeCompare(b, "pt-BR")),
    "Todas as coleções",
  ];

  return (
    <div className="min-w-0 space-y-1">
      <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
        Coleção
      </span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((name) => {
          const active = value === name;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(name)}
              className={cn(
                "min-h-10 rounded-lg border px-2.5 py-1 text-xs font-medium transition",
                active
                  ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                  : "border-[#2a2a2e] bg-[#141416] text-zinc-400 hover:text-zinc-200"
              )}
            >
              {name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
