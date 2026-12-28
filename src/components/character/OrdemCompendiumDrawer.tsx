"use client";

import { Check, Flame, Plus, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DEFAULT_ORDEM_COLLECTION, OrdemCollectionFilter, ordemCollection } from "@/components/compendium/OrdemCollectionFilter";
import { CompendiumMechanics, renderCompendiumRuleText } from "@/components/compendium/CompendiumMechanics";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { CatalogEmptyState } from "./CatalogEmptyState";
import { SheetCatalogPanel } from "./SheetCatalogPanel";
import { useSheetCompendium } from "./useSheetCompendium";
import type { CompendiumItem } from "@/lib/compendium/schema";
import { ordemElement, ordemRitualFromCompendium } from "@/lib/compendium/ordemElement";
import type { OrdemElement } from "@/lib/systems/ordem";
import { getOrdemRitualSymbolSrc } from "@/lib/systems/ordemAssets";
import { OrdemElementSymbol, getOrdemElementTone } from "@/components/rpg/OrdemElementSymbol";
import { CollectibleArcanaCard } from "@/components/rpg/CollectibleArcanaCard";
import { cn } from "@/lib/utils";

export type OrdemCompendiumTab = "rituals" | "abilities";

export interface OrdemCompendiumRitualSelection {
  name: string;
  element: OrdemElement;
  circle: number;
  costPe: number;
  execution: string;
  range: string;
  target?: string;
  duration?: string;
  resistance?: string;
  damageFormula?: string;
  damageType?: string;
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
  ritualDt?: number;
  ownedRitualNames: string[];
  ownedAbilityNames: string[];
  canEdit: boolean;
  onAddRitual: (ritual: OrdemCompendiumRitualSelection) => void;
  onAddAbility: (ability: OrdemCompendiumAbilitySelection) => void;
}

export function OrdemCompendiumDrawer({
  open,
  onClose,
  initialTab,
  ritualDt,
  ownedRitualNames,
  ownedAbilityNames,
  canEdit,
  onAddRitual,
  onAddAbility,
}: OrdemCompendiumDrawerProps) {
  const [tab, setTab] = useState<OrdemCompendiumTab>(initialTab);
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState(DEFAULT_ORDEM_COLLECTION);
  const [kind, setKind] = useState("");
  const [limit, setLimit] = useState(60);
  const [elementFilter, setElementFilter] = useState<"Todos" | OrdemElement>("Todos");
  const mergedItems = useSheetCompendium("ordem_paranormal", open);

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setKind("");
    setElementFilter("Todos");
    setLimit(60);
    setSearch("");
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

  const tabItems = useMemo(() => {
    return mergedItems.filter((item) => {
      if (collection !== "Todas as coleções" && ordemCollection(item) !== collection) return false;
      const cat = item.categoria.toLowerCase();
      const isRitual = cat.includes("ritual");
      if (tab === "rituals" && !isRitual) return false;
      if (tab === "abilities" && (isRitual || cat.includes("regra"))) return false;
      if (tab === "abilities" && item.id.startsWith("of-ordem_paranormal-foundry-")
        && !/poder|habilidade|classe|trilha|origem/.test(cat)) return false;
      return true;
    });
  }, [mergedItems, tab, collection]);

  const kindOf = (item: CompendiumItem) => tab === "rituals" ? item.nivelOuCirculo : item.categoria;
  const q = search.trim().toLowerCase();
  const filteredItems = tabItems.filter(item => {
    if (kind && kindOf(item) !== kind) return false;
    if (elementFilter !== "Todos" && ordemElement(item) !== elementFilter) return false;
    if (!q) return true;
    return (
      item.nome.toLowerCase().includes(q) ||
      item.categoria.toLowerCase().includes(q) ||
      item.subcategoria.toLowerCase().includes(q) ||
      item.descricao.toLowerCase().includes(q)
    );
  });

  function changeTab(next: OrdemCompendiumTab) {
    setTab(next);
    setKind("");
    setLimit(60);
  }

  if (!open) return null;

  return (
    <SheetCatalogPanel system="ordem_paranormal" title="Compêndio de Ordem Paranormal"
      search={search} onSearch={setSearch}
      placeholder="Buscar ritual, poder, classe ou origem" onClose={onClose}>
        <div className="space-y-3 border-b border-[var(--border)] bg-[var(--bg-surface)]/80 p-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={tab === "rituals"}
              onClick={() => changeTab("rituals")}
              className={cn(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] border px-3 py-2 text-xs font-semibold transition",
                tab === "rituals"
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              <Flame className="h-3.5 w-3.5 text-[var(--accent)]" /> Rituais
            </button>
            <button
              type="button"
              aria-pressed={tab === "abilities"}
              onClick={() => changeTab("abilities")}
              className={cn(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] border px-3 py-2 text-xs font-semibold transition",
                tab === "abilities"
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" /> Poderes & Classes
            </button>
          </div>

          <div className="min-w-0 space-y-2.5">
            <OrdemCollectionFilter items={mergedItems} value={collection} onChange={value => {
              setCollection(value);
              setKind("");
              setLimit(60);
            }}/>
            <div className="min-w-0 space-y-1">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                {tab === "rituals" ? "Círculo" : "Tipo"}
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={kind === ""}
                  onClick={() => { setKind(""); setLimit(60); }}
                  className={cn(
                    "min-h-10 rounded-lg border px-2.5 py-1 text-xs font-medium transition",
                    kind === ""
                      ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                      : "border-[#2a2a2e] bg-[#141416] text-zinc-400 hover:text-zinc-200"
                  )}
                >
                  Todos
                </button>
                {Array.from(new Set(tabItems.map(kindOf).filter(Boolean))).sort((a, b) => a.localeCompare(b, "pt-BR")).map((k) => {
                  const active = kind === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={active}
                      onClick={() => { setKind(k); setLimit(60); }}
                      className={cn(
                        "min-h-10 rounded-lg border px-2.5 py-1 text-xs font-medium transition",
                        active
                          ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                          : "border-[#2a2a2e] bg-[#141416] text-zinc-400 hover:text-zinc-200"
                      )}
                    >
                      {k}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["Todos", "Sangue", "Morte", "Conhecimento", "Energia", "Medo"] as const).map((el) => {
              const tone = el === "Todos" ? null : getOrdemElementTone(el);
              const active = elementFilter === el;
              return (
                <button
                  key={el}
                  type="button"
                  aria-pressed={active}
                  onClick={() => { setElementFilter(el); setLimit(60); }}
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

        <div className="arcana-grid min-w-0 content-start p-4">
          {filteredItems.length === 0 ? (
            <CatalogEmptyState onReset={() => {
              setSearch("");
              setCollection("Todas as coleções");
              setKind("");
              setElementFilter("Todos");
              setLimit(60);
            }} />
          ) : (
            filteredItems.slice(0, limit).map((item) => {
              const key = item.nome.trim().toLowerCase();
              const alreadyOwned =
                tab === "rituals" ? ownedRituals.has(key) : ownedAbilities.has(key);
              const element = ordemElement(item);

              return (
                <CollectibleArcanaCard key={item.id} theme={{system:"ordem", element}} title={item.nome}
                  inscription={[item.nivelOuCirculo, element !== "Nenhum" && element, item.categoria].filter(Boolean).join(" · ")}
                  subtitle={[item.livro_fonte, item.pagina].filter(Boolean).join(" · ")}
                  art={
                    tab === "rituals" ? (
                      (() => {
                        const sym = getOrdemRitualSymbolSrc(item.nome, element, "dark");
                        return sym ? (
                          <img src={sym} alt="" className="h-12 w-12 object-contain" />
                        ) : (
                          <OrdemElementSymbol element={element} size="lg" />
                        );
                      })()
                    ) : (
                      <OrdemElementSymbol element={element} size="lg" />
                    )
                  }
                  cost={item.custos.map(c => `${c.quantidade} ${c.recurso}`).join(", ")}
                  actions={alreadyOwned ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-700/50 bg-emerald-950/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                        <Check className="h-3.5 w-3.5" /> Na ficha
                      </span>
                    ) : canEdit ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (tab === "rituals") {
                            onAddRitual({
                              ...ordemRitualFromCompendium(item),
                              element: element === "Nenhum" ? "Conhecimento" : element,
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
                    ) : null}>
                  <div className="space-y-2">
                    <CompendiumMechanics item={item} ritualDt={tab === "rituals" ? ritualDt : undefined} />
                    <MarkdownContent content={item.descricao} renderText={renderCompendiumRuleText} />
                  </div>
                </CollectibleArcanaCard>
              );
            })
          )}
          {filteredItems.length > limit && <button className="codex-filter w-full" onClick={() => setLimit(limit + 60)}>Mostrar mais</button>}
        </div>
    </SheetCatalogPanel>
  );
}
