"use client";

import { formatCatalogSource } from "@/lib/compendium/schema";
import { BookOpen } from "lucide-react";
import { useMemo, useState } from "react";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { CatalogEmptyState } from "./CatalogEmptyState";
import { SheetCatalogPanel } from "./SheetCatalogPanel";
import { useSheetCompendium } from "./useSheetCompendium";

export interface ReferenceEntry {
  id: string;
  name: string;
  family: string;
  section: string;
  description: string;
  rank?: string;
  source?: string;
}

interface Props {
  system: "generic" | "beyonders";
  entries: ReferenceEntry[];
}

export function SheetReferenceCatalog({ system, entries }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-label="Abrir compêndio da ficha" onClick={() => setOpen(true)}
        className="no-print inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-600 bg-zinc-900 px-3 text-sm text-zinc-100 hover:bg-zinc-800">
        <BookOpen size={16} aria-hidden="true" /> <span className={system === "beyonders" ? "hidden sm:inline" : undefined}>Compêndio</span>
      </button>
      {open && <ReferenceDrawer system={system} entries={entries} onClose={() => setOpen(false)} />}
    </>
  );
}

function ReferenceDrawer({ system, entries, onClose }: Props & { onClose: () => void }) {
  const [search, setSearch] = useState("");
  const [family, setFamily] = useState("");
  const [rank, setRank] = useState("");
  const campaign = useSheetCompendium(system, true);
  const all = useMemo<ReferenceEntry[]>(() => [
    ...entries,
    ...campaign.map(item => ({
      id: "campanha-" + item.id, name: item.nome, family: item.categoria,
      section: item.subcategoria || item.categoria, description: item.descricao,
      source: formatCatalogSource(item) || "Campanha",
    })),
  ], [entries, campaign]);
  const families = Array.from(new Set(all.map(entry => entry.family))).sort((a,b) => a.localeCompare(b, "pt-BR"));
  const byFamily = all.filter(entry => !family || entry.family === family);
  const ranks = Array.from(new Set(byFamily.flatMap(entry => entry.rank ? [entry.rank] : [])))
    .sort((a,b) => Number(b) - Number(a));
  const query = search.trim().toLocaleLowerCase("pt-BR");
  const sections = new Map<string, ReferenceEntry[]>();
  for (const entry of byFamily) {
    if (rank && entry.rank !== rank) continue;
    if (query && ![entry.name, entry.family, entry.section, entry.description, entry.source]
      .join(" ").toLocaleLowerCase("pt-BR").includes(query)) continue;
    const label = entry.section || entry.family;
    const group = sections.get(label);
    if (group) group.push(entry);
    else sections.set(label, [entry]);
  }
  return (
    <SheetCatalogPanel system={system} title="Compêndio da ficha" subtitle={system === "generic" ? "Sistema livre" : "Beyonders"}
      onClose={onClose} search={search} onSearch={setSearch} placeholder="Buscar por nome, descrição ou categoria">
      <div className="space-y-3 px-4 pb-5">
        <div className="flex flex-wrap gap-3">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">{system === "beyonders" ? "Caminho ou categoria" : "Categoria"}
            <select className="min-h-11 rounded-md border border-zinc-600 bg-zinc-900 px-2 text-zinc-100"
              value={family} onChange={event => { setFamily(event.target.value); setRank(""); }}>
              <option value="">Todas</option>
              {families.map(label => <option key={label}>{label}</option>)}
            </select>
          </label>
          {ranks.length > 0 && <label className="flex flex-col gap-1 text-sm">Sequência
            <select className="min-h-11 rounded-md border border-zinc-600 bg-zinc-900 px-2 text-zinc-100"
              value={rank} onChange={event => setRank(event.target.value)}>
              <option value="">Todas</option>
              {ranks.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>}
        </div>
        {sections.size === 0 && <CatalogEmptyState empty={all.length === 0}
          onReset={() => { setFamily(""); setRank(""); setSearch(""); }} />}
        {Array.from(sections, ([section, items]) => (
          <details key={section} className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 [overflow-wrap:anywhere]">
            <summary className="cursor-pointer py-3 font-semibold">{section} <small>({items.length})</small></summary>
            <ul className="divide-y divide-[var(--border)]">
              {items.map(entry => (
                <li key={entry.id} className="space-y-1 py-3">
                  <h3 className="font-medium">{entry.name}</h3>
                  {(entry.rank || entry.source) && <p className="text-xs text-[var(--text-secondary)]">
                    {[entry.rank && `Sequência ${entry.rank}`, entry.source].filter(Boolean).join(" · ")}
                  </p>}
                  {entry.description && <MarkdownContent className="text-sm" content={entry.description} />}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </SheetCatalogPanel>
  );
}
