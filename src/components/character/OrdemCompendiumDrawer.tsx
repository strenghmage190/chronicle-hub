"use client";

import { Check, Flame, Plus, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DEFAULT_ORDEM_COLLECTION, OrdemCollectionFilter, ordemCollection } from "@/components/compendium/OrdemCollectionFilter";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { CatalogEmptyState } from "./CatalogEmptyState";
import { SheetCatalogPanel } from "./SheetCatalogPanel";
import { useSheetCompendium } from "./useSheetCompendium";
import { formatCatalogSource, type CompendiumItem } from "@/lib/compendium/schema";
import { ORDEM_ELEMENTS, type OrdemElement } from "@/lib/systems/ordem";
import { OrdemElementSymbol, getOrdemElementTone } from "@/components/rpg/OrdemElementSymbol";
import { cn } from "@/lib/utils";

export type OrdemCompendiumTab = "rituals" | "abilities";

export interface OrdemCompendiumRitualSelection {
  name: string;
  element: OrdemElement;
  circle: number;
  costPe: number;
  execution: string;
  range: string;
  description: string;
}

export interface OrdemCompendiumAbilitySelection {
  name: string;
  kind: "poder" | "habilidade";
  element: OrdemElement;
  costPe: string;
  description: string;
}

interface OrdemCompendiumDrawerProps {
  open: boolean;
  onClose: () => void;
  initialTab: OrdemCompendiumTab;
  ownedRitualNames: string[];
  ownedAbilityNames: string[];
  canEdit: boolean;
  onAddRitual: (ritual: OrdemCompendiumRitualSelection) => void;
  onAddAbility: (ability: OrdemCompendiumAbilitySelection) => void;
}

function inferOrdemElement(item: CompendiumItem): OrdemElement {
  const explicit = ORDEM_ELEMENTS.find(element => element.toLowerCase() === item.subcategoria.toLowerCase());
  if (explicit) return explicit;
  const haystack = `${item.nome} ${item.subcategoria} ${item.tags.join(" ")} ${item.descricao}`.toLowerCase();
  if (haystack.includes("conhecimento")) return "Conhecimento";
  if (haystack.includes("energia")) return "Energia";
  if (haystack.includes("morte")) return "Morte";
  if (haystack.includes("sangue")) return "Sangue";
  if (haystack.includes("medo")) return "Medo";
  return "Nenhum";
}

function parseCircle(item: CompendiumItem): number {
  const m = item.nivelOuCirculo.match(/\d+/);
  if (m) return Math.max(1, Math.min(4, Number(m[0])));
  return 1;
}

function parseCostPeNumber(item: CompendiumItem): number {
  if (item.custos.length > 0) return Math.max(0, item.custos[0].quantidade);
  const circle = parseCircle(item);
  return circle * (circle + 1) / 2;
}

export function OrdemCompendiumDrawer({
  open,
  onClose,
  initialTab,
  ownedRitualNames,
  ownedAbilityNames,
  canEdit,
  onAddRitual,
  onAddAbility,
}: OrdemCompendiumDrawerProps) {
  const [tab, setTab] = useState<OrdemCompendiumTab>(initialTab);
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState(DEFAULT_ORDEM_COLLECTION);
  const [limit, setLimit] = useState(60);
  const [circle, setCircle] = useState("");
  const [elementFilter, setElementFilter] = useState<"Todos" | OrdemElement>("Todos");
  const mergedItems = useSheetCompendium("ordem_paranormal", open);

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setSearch("");
    setCircle("");
    setElementFilter("Todos");
    setLimit(60);
    setCollection(DEFAULT_ORDEM_COLLECTION);
  }, [open, initialTab]);

  const ownedRituals = useMemo(
    () => new Set(ownedRitualNames.map((n) => n.trim().toLowerCase())),
    [ownedRitualNames]
  );
  const ownedAbilities = useMemo(
    () => new Set(ownedAbilityNames.map((n) => n.trim().toLowerCase())),
    [ownedAbilityNames]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mergedItems.filter((item) => {
      if (collection !== "Todas as coleções" && ordemCollection(item) !== collection) return false;
      const cat = item.categoria.toLowerCase();
      const isRitual = cat.includes("ritual");
      if (tab === "rituals" && !isRitual) return false;
      if (tab === "abilities" && (isRitual || cat.includes("regra"))) return false;
      if (tab === "abilities" && item.id.startsWith("of-ordem_paranormal-foundry-")
        && !/poder|habilidade|classe|trilha|origem/.test(cat)) return false;
      if (elementFilter !== "Todos" && inferOrdemElement(item) !== elementFilter) return false;
      if (tab === "rituals" && circle && item.nivelOuCirculo.match(/\d+/)?.[0] !== circle) return false;
      if (!q) return true;
      return (
        item.nome.toLowerCase().includes(q) ||
        item.categoria.toLowerCase().includes(q) ||
        item.subcategoria.toLowerCase().includes(q) ||
        item.descricao.toLowerCase().includes(q)
      );
    });
  }, [circle, elementFilter, mergedItems, collection, search, tab]);

  if (!open) return null;

  return (
    <SheetCatalogPanel system="ordem_paranormal" title="Compêndio de Ordem Paranormal"
      search={search} onSearch={setSearch}
      placeholder="Buscar ritual, poder, classe ou origem" onClose={onClose}>
        <div className="space-y-3 border-b border-[#2a2a2e] bg-[#0d0d0d]/70 p-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={tab === "rituals"}
              onClick={() => setTab("rituals")}
              className={cn(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                tab === "rituals"
                  ? "border-cyan-500 bg-cyan-950/60 text-cyan-100"
                  : "border-[#2a2a2e] bg-[#141416] text-zinc-400 hover:text-zinc-200"
              )}
            >
              <Flame className="h-3.5 w-3.5" /> Rituais
            </button>
            <button
              type="button"
              aria-pressed={tab === "abilities"}
              onClick={() => setTab("abilities")}
              className={cn(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                tab === "abilities"
                  ? "border-amber-500 bg-amber-950/50 text-amber-100"
                  : "border-[#2a2a2e] bg-[#141416] text-zinc-400 hover:text-zinc-200"
              )}
            >
              <Sparkles className="h-3.5 w-3.5" /> Poderes & Classes
            </button>
          </div>

          <OrdemCollectionFilter items={mergedItems} value={collection} onChange={value => {
            setCollection(value);
            setLimit(60);
          }}/>
          {tab === "rituals" && (
            <label className="flex flex-col gap-1 text-sm font-medium">
              Círculo
              <select value={circle} onChange={event => setCircle(event.target.value)}
                className="min-h-11 rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-zinc-100">
                <option value="">Todos os círculos</option>
                {[1, 2, 3, 4].map(value => <option key={value} value={value}>{value}º círculo</option>)}
              </select>
            </label>
          )}
          <div role="group" aria-label="Elemento" className="flex flex-wrap gap-1.5">
            {(["Todos", "Sangue", "Morte", "Conhecimento", "Energia", "Medo"] as const).map((el) => {
              const tone = el === "Todos" ? null : getOrdemElementTone(el);
              const active = elementFilter === el;
              return (
                <button
                  key={el}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setElementFilter(el)}
                  className={cn(
                    "inline-flex items-center gap-1 min-h-11 rounded-lg border px-2 py-1 text-xs font-medium transition",
                    active
                      ? tone?.badge ?? "border-cyan-500 bg-cyan-950/50 text-cyan-100"
                      : "border-[#2a2a2e] bg-[#141416] text-zinc-400 hover:text-zinc-200"
                  )}
                >
                  {el !== "Todos" ? <OrdemElementSymbol element={el} size="sm" className="h-3.5 w-3.5" /> : null}
                  {el}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5 p-4 [overflow-wrap:anywhere]">
          {filteredItems.length === 0 ? (
            <CatalogEmptyState onReset={() => {
              setSearch("");
              setCollection("Todas as coleções");
              setCircle("");
              setElementFilter("Todos");
              setLimit(60);
            }} />
          ) : (
            filteredItems.slice(0, limit).map((item) => {
              const key = item.nome.trim().toLowerCase();
              const alreadyOwned =
                tab === "rituals" ? ownedRituals.has(key) : ownedAbilities.has(key);
              const element = inferOrdemElement(item);
              const metadata = [item.nivelOuCirculo, formatCatalogSource(item)].filter(Boolean).join(" · ");

              return (
                <article
                  key={item.id}
                  className="space-y-2 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <OrdemElementSymbol element={element} size="sm" />
                        <h3 className="text-sm font-semibold text-zinc-100">{item.nome}</h3>
                        <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                          {item.categoria}
                        </span>
                        {item.origem === "homebrew" ? (
                          <span className="rounded border border-amber-500/40 bg-amber-950/50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                            Homebrew
                          </span>
                        ) : null}
                      </div>
                      {metadata && <p className="mt-1 text-xs text-zinc-400">{metadata}</p>}
                    </div>

                    {alreadyOwned ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-700/50 bg-emerald-950/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                        <Check className="h-3.5 w-3.5" /> Na ficha
                      </span>
                    ) : canEdit ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (tab === "rituals") {
                            onAddRitual({
                              name: item.nome,
                              element: element === "Nenhum" ? "Conhecimento" : element,
                              circle: parseCircle(item),
                              costPe: parseCostPeNumber(item),
                              execution: item.acao && item.acao !== "passivo" ? item.acao : "Padrão",
                              range: item.alcance || "Curto",
                              description: item.descricao,
                            });
                          } else {
                            onAddAbility({
                              name: item.nome,
                              kind: element === "Nenhum" ? "habilidade" : "poder",
                              element,
                              costPe:
                                item.custos.length > 0
                                  ? item.custos
                                      .map((c) => `${c.quantidade} ${c.recurso}`)
                                      .join(", ")
                                  : "2 PE",
                              description: item.descricao,
                            });
                          }
                        }}
                        className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg bg-cyan-700 px-3 text-xs font-semibold text-white transition hover:bg-cyan-600"
                      >
                        <Plus className="h-3.5 w-3.5" /> Adicionar
                      </button>
                    ) : null}
                  </div>

                  <details className="text-xs leading-relaxed text-zinc-300">
                      <summary className="cursor-pointer py-1">{tab === "rituals" ? "Descrição do ritual" : "Descrição da habilidade"}</summary>
                      <MarkdownContent className="mt-1 text-sm" content={item.descricao} />
                    </details>

                </article>
              );
            })
          )}
          {filteredItems.length > limit && <button className="codex-filter w-full" onClick={() => setLimit(limit + 60)}>Mostrar mais</button>}
        </div>
    </SheetCatalogPanel>
  );
}
