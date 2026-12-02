"use client";

import { BookOpen, Check, Flame, Plus, Search, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { mergeCompendiumItems, type OriginFilter } from "@/lib/compendium/merge";
import { getOfficialCompendiumItems } from "@/lib/compendium/officialCatalog";
import type { CompendiumItem } from "@/lib/compendium/schema";
import { subscribeHomebrewItems, type StoredHomebrewItem } from "@/lib/firebase/homebrew";
import type { OrdemElement } from "@/lib/systems/ordem";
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
  isStoryteller: boolean;
  open: boolean;
  onClose: () => void;
  campaignId: string;
  initialTab: OrdemCompendiumTab;
  ownedRitualNames: string[];
  ownedAbilityNames: string[];
  canEdit: boolean;
  onAddRitual: (ritual: OrdemCompendiumRitualSelection) => void;
  onAddAbility: (ability: OrdemCompendiumAbilitySelection) => void;
}

function inferOrdemElement(item: CompendiumItem): OrdemElement {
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
  return Math.max(1, circle * 2 - 1);
}

export function OrdemCompendiumDrawer({
  open,
  onClose,
  campaignId,
  isStoryteller,
  initialTab,
  ownedRitualNames,
  ownedAbilityNames,
  canEdit,
  onAddRitual,
  onAddAbility,
}: OrdemCompendiumDrawerProps) {
  const [tab, setTab] = useState<OrdemCompendiumTab>(initialTab);
  const [search, setSearch] = useState("");
  const [originFilter, setOriginFilter] = useState<OriginFilter>("todos");
  const [elementFilter, setElementFilter] = useState<"Todos" | OrdemElement>("Todos");
  const [homebrewItems, setHomebrewItems] = useState<StoredHomebrewItem[]>([]);

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setSearch("");
  }, [open, initialTab]);

  useEffect(() => {
    if (!open || !campaignId) {
      setHomebrewItems([]);
      return;
    }
    const unsub = subscribeHomebrewItems(campaignId, isStoryteller, setHomebrewItems);
    return () => unsub();
  }, [open, campaignId, isStoryteller]);

  const officialItems = useMemo(() => getOfficialCompendiumItems("ordem_paranormal"), []);
  const mergedItems = useMemo(
    () =>
      mergeCompendiumItems(
        officialItems,
        homebrewItems.filter((i) => i.sistema === "ordem_paranormal")
      ),
    [officialItems, homebrewItems]
  );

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
      if (originFilter !== "todos" && item.origem !== originFilter) return false;
      const cat = item.categoria.toLowerCase();
      const isRitual = cat.includes("ritual");
      if (tab === "rituals" && !isRitual) return false;
      if (tab === "abilities" && (isRitual || cat.includes("regra"))) return false;
      if (elementFilter !== "Todos" && inferOrdemElement(item) !== elementFilter) return false;
      if (!q) return true;
      return (
        item.nome.toLowerCase().includes(q) ||
        item.categoria.toLowerCase().includes(q) ||
        item.subcategoria.toLowerCase().includes(q) ||
        item.descricao.toLowerCase().includes(q)
      );
    });
  }, [elementFilter, mergedItems, originFilter, search, tab]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-end bg-black/75 backdrop-blur-sm md:items-stretch"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Compêndio de Ordem Paranormal"
        className="flex h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl border border-[#2a2a2e] bg-[#141416] shadow-2xl md:h-full md:max-w-xl md:rounded-none md:border-y-0 md:border-r-0 md:border-l"
      >
        <header className="flex items-center justify-between gap-3 border-b border-[#2a2a2e] bg-[#0d0d0d] px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-zinc-100">
                Compêndio — Ordem Paranormal
              </h2>
              <p className="text-[11px] text-zinc-400">
                Rituais, Poderes, Origens, Classes e Homebrew da mesa
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-100"
            aria-label="Fechar compêndio"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="space-y-3 border-b border-[#2a2a2e] bg-[#0d0d0d]/70 p-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTab("rituals")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                tab === "rituals"
                  ? "border-cyan-500 bg-cyan-950/60 text-cyan-100"
                  : "border-[#2a2a2e] bg-[#141416] text-zinc-400 hover:text-zinc-200"
              )}
            >
              <Flame className="h-3.5 w-3.5" /> Rituais
            </button>
            <button
              type="button"
              onClick={() => setTab("abilities")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                tab === "abilities"
                  ? "border-amber-500 bg-amber-950/50 text-amber-100"
                  : "border-[#2a2a2e] bg-[#141416] text-zinc-400 hover:text-zinc-200"
              )}
            >
              <Sparkles className="h-3.5 w-3.5" /> Poderes & Classes
            </button>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar ritual, poder, classe ou origem..."
              className="min-h-[40px] w-full rounded-xl border border-[#2a2a2e] bg-[#141416] py-2 pr-3 pl-9 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["todos", "Todos"],
                ["oficial", "Oficial"],
                ["homebrew", "Homebrew"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setOriginFilter(key)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-[11px] font-medium transition",
                  originFilter === key
                    ? "border-cyan-500 bg-cyan-950/50 text-cyan-100"
                    : "border-[#2a2a2e] bg-[#141416] text-zinc-400 hover:text-zinc-200"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["Todos", "Sangue", "Morte", "Conhecimento", "Energia", "Medo"] as const).map((el) => {
              const tone = el === "Todos" ? null : getOrdemElementTone(el);
              const active = elementFilter === el;
              return (
                <button
                  key={el}
                  type="button"
                  onClick={() => setElementFilter(el)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition",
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

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {filteredItems.length === 0 ? (
            <p className="py-10 text-center text-xs text-zinc-500">
              Nenhum item encontrado com esses filtros.
            </p>
          ) : (
            filteredItems.map((item) => {
              const key = item.nome.trim().toLowerCase();
              const alreadyOwned =
                tab === "rituals" ? ownedRituals.has(key) : ownedAbilities.has(key);
              const element = inferOrdemElement(item);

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
                      {item.nivelOuCirculo || item.livro_fonte ? (
                        <p className="mt-1 text-[11px] text-zinc-400">
                          {[item.nivelOuCirculo, item.livro_fonte, item.pagina]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      ) : null}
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
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-cyan-700 px-3 text-xs font-semibold text-white transition hover:bg-cyan-600"
                      >
                        <Plus className="h-3.5 w-3.5" /> Adicionar
                      </button>
                    ) : null}
                  </div>

                  <p className="line-clamp-4 text-xs leading-relaxed text-zinc-300">
                    {item.descricao}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
