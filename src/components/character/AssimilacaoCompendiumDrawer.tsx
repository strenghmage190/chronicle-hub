"use client";

import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { Check, Dna, Plus, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  type AssimilacaoMutationCatalogEntry,
  type AssimilacaoTraitCatalogEntry,
} from "@/lib/compendium/assimilacao";
import type { AssimilacaoMutationCategory } from "@/lib/systems/assimilacao";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { CatalogEmptyState } from "./CatalogEmptyState";
import { SheetCatalogPanel } from "./SheetCatalogPanel";
import { useSheetCompendium } from "./useSheetCompendium";
import { cn } from "@/lib/utils";

export type AssimilacaoCompendiumMode = "traits" | "mutations";

interface AssimilacaoCompendiumDrawerProps {
  open: boolean;
  onClose: () => void;
  campaignId?: string;
  mode: AssimilacaoCompendiumMode;
  ownedTraitNames: string[];
  ownedMutationNames: string[];
  canEdit: boolean;
  onAddTrait: (trait: AssimilacaoTraitCatalogEntry) => void;
  onAddMutation: (mutation: AssimilacaoMutationCatalogEntry) => void;
}

const MUTATION_CATEGORY_LABELS: Record<AssimilacaoMutationCategory, string> = {
  evolutiva: "Evolutivas ♥",
  adaptativa: "Adaptativas ♦",
  inoportuna: "Inoportunas ♠",
  singular: "Singulares ♣",
};

const MUTATION_CATEGORY_TONE: Record<AssimilacaoMutationCategory, string> = {
  evolutiva: "border-[var(--assim-moss,#74804c)]/40 bg-[var(--assim-moss,#74804c)]/40 text-[var(--text-secondary)]",
  adaptativa: "border-amber-500/40 bg-amber-950/40 text-amber-300",
  inoportuna: "border-rose-500/40 bg-rose-950/40 text-rose-300",
  singular: "border-cyan-500/40 bg-cyan-950/40 text-cyan-300",
};

export function AssimilacaoCompendiumDrawer({
  open,
  onClose,
  mode,
  ownedTraitNames,
  ownedMutationNames,
  canEdit,
  onAddTrait,
  onAddMutation,
}: AssimilacaoCompendiumDrawerProps) {
  const [tab, setTab] = useState<AssimilacaoCompendiumMode>(mode);
  const [search, setSearch] = useState("");
  const [costFilter, setCostFilter] = useState<number | "all">("all");
  const [catFilter, setCatFilter] = useState<"all" | AssimilacaoMutationCategory>("all");
  useEffect(() => {
    if (!open) return;
    setTab(mode);
    setSearch("");
    setCostFilter("all");
    setCatFilter("all");
  }, [open, mode]);

  const catalog = useSheetCompendium("assimilacao", open);
  const traits = useMemo(() => catalog.filter(i => i.categoria === "Característica").map(i => ({
    id: i.id, name: i.nome, requirement: i.prerequisitos, description: i.descricao,
    cost: Number(i.nivelOuCirculo.match(/\d+/)?.[0] ?? 1), visible: i.isVisibleToPlayers !== false,
    isHomebrew: i.origem !== "oficial",
  })), [catalog]);
  const mutations = useMemo(() => catalog.flatMap(i => {
    const category = (Object.keys(MUTATION_CATEGORY_LABELS) as AssimilacaoMutationCategory[])
      .find(c => i.categoria.toLowerCase() === `assimilação ${c}`);
    return category ? [{ id: i.id, name: i.nome, cardCode: i.subcategoria, category,
      description: i.descricao, levelOne: i.efeitoNivelUm ?? "", visible: i.isVisibleToPlayers !== false,
      isHomebrew: i.origem !== "oficial" }] : [];
  }), [catalog]);
  const activeTab = tab;

  const ownedTraits = useMemo(
    () => new Set(ownedTraitNames.map((n) => n.trim().toLowerCase())),
    [ownedTraitNames]
  );
  const ownedMutations = useMemo(
    () => new Set(ownedMutationNames.map((n) => n.trim().toLowerCase())),
    [ownedMutationNames]
  );

  const filteredTraits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return traits.filter((t) => {
      if (costFilter !== "all" && t.cost !== costFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.requirement.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });
  }, [costFilter, search, traits]);

  const filteredMutations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mutations.filter((m) => {
      if (catFilter !== "all" && m.category !== catFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.cardCode.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.levelOne.toLowerCase().includes(q)
      );
    });
  }, [catFilter, search, mutations]);

  if (!open) return null;

  return (
    <SheetCatalogPanel system="assimilacao" title="Compêndio de Assimilação"
      search={search} onSearch={setSearch} onClose={onClose}
      placeholder={activeTab === "traits" ? "Buscar característica ou requisito" : "Buscar assimilação, carta ou efeito"}>
        <div className="space-y-3 border-b border-[var(--border)] px-4 py-3">
          <div className="flex gap-2">
            <button
              type="button"
              aria-pressed={tab === "traits"}
              onClick={() => setTab("traits")}
              className={cn(
                "min-h-11 flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                activeTab === "traits"
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
              )}
            >
              <Sparkles className="mr-1.5 inline h-3.5 w-3.5" />
              Características ({traits.length})
            </button>
            <button
              type="button"
              aria-pressed={tab === "mutations"}
              onClick={() => setTab("mutations")}
              className={cn(
                "min-h-11 flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                activeTab === "mutations"
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
              )}
            >
              <Dna className="mr-1.5 inline h-3.5 w-3.5" />
              Assimilações ({mutations.length})
            </button>
          </div>

          {activeTab === "traits" ? (
            <div className="flex flex-wrap gap-1.5">
              {(["all", ...Array.from(new Set(traits.map(trait => trait.cost))).sort((a, b) => a - b)] as const).map((c) => (
                <button
                  key={String(c)}
                  type="button"
                  aria-pressed={costFilter === c}
                  onClick={() => setCostFilter(c)}
                  className={cn(
                    "min-h-11 rounded-lg border px-2.5 py-1 text-xs font-medium",
                    costFilter === c
                      ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                      : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
                  )}
                >
                  {c === "all" ? "Todos" : `${c} pt${c > 1 ? "s" : ""}`}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={catFilter === "all"}
                  onClick={() => setCatFilter("all")}
                className={cn(
                  "min-h-11 rounded-lg border px-2.5 py-1 text-xs font-medium",
                  catFilter === "all"
                    ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
                )}
              >
                Todas ({mutations.length})
              </button>
              {(Object.keys(MUTATION_CATEGORY_LABELS) as AssimilacaoMutationCategory[]).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={catFilter === cat}
                  onClick={() => setCatFilter(cat)}
                    className={cn(
                      "min-h-11 rounded-lg border px-2.5 py-1 text-xs font-medium",
                      catFilter === cat
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
                    )}
                  >
                    {MUTATION_CATEGORY_LABELS[cat]}
                  </button>
                )
              )}
            </div>
          )}
        </div>

        <div className="space-y-2.5 p-4 [overflow-wrap:anywhere]">
          {(activeTab === "traits" ? filteredTraits : filteredMutations).length === 0 && (
            <CatalogEmptyState onReset={() => {
              setSearch("");
              setCostFilter("all");
              setCatFilter("all");
            }} />
          )}
          {activeTab === "traits" ? (
            filteredTraits.map((trait) => {
              const owned = ownedTraits.has(trait.name.trim().toLowerCase());
              return (
                <div
                  key={trait.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/80 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {trait.name}
                        </span>
                        <span className="rounded-md border border-amber-500/40 bg-amber-950/30 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                          {trait.cost} pt{trait.cost > 1 ? "s" : ""}
                        </span>
                        {trait.isHomebrew ? (
                          <span className="rounded-md border border-amber-500/40 bg-amber-950/50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                            Homebrew
                          </span>
                        ) : null}
                        {trait.requirement ? (
                          <span className="text-[10px] text-cyan-300">
                            Req: {trait.requirement}
                          </span>
                        ) : null}
                      </div>
                      <details className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        <summary className="cursor-pointer py-1">Descrição</summary>
                        <MarkdownContent content={trait.description} renderText={text => <AssimilationRuleText text={text} />} />
                      </details>
                    </div>
                    {canEdit && trait.visible ? (
                      <button
                        type="button"
                        disabled={owned}
                        onClick={() => onAddTrait(trait)}
                        className={cn(
                          "inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition",
                          owned
                            ? "border border-[var(--assim-moss,#74804c)]/30 bg-[var(--assim-moss,#74804c)]/30 text-[var(--text-secondary)]"
                            : "btn-accent"
                        )}
                      >
                        {owned ? (
                          <>
                            <Check className="h-3 w-3" /> Na ficha
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" /> Adicionar
                          </>
                        )}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })
          ) : (
            filteredMutations.map((mut) => {
              const owned = ownedMutations.has(mut.name.trim().toLowerCase());
              return (
                <div
                  key={mut.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/80 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-primary)]">
                          {mut.cardCode}
                        </span>
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {mut.name}
                        </span>
                        <span
                          className={cn(
                            "rounded-md border px-1.5 py-0.5 text-[10px] font-semibold",
                            MUTATION_CATEGORY_TONE[mut.category]
                          )}
                        >
                          {MUTATION_CATEGORY_LABELS[mut.category]}
                        </span>
                        {mut.isHomebrew ? (
                          <span className="rounded-md border border-amber-500/40 bg-amber-950/50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                            Homebrew
                          </span>
                        ) : null}
                      </div>
                      <details className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        <summary className="cursor-pointer py-1">Descrição</summary>
                        <MarkdownContent content={mut.description} renderText={text => <AssimilationRuleText text={text} />} />
                      </details>
                      {mut.levelOne ? (
                        <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                          <span className="font-semibold text-[var(--text-secondary)]">
                            Nível 1 (✦):
                          </span>{" "}
                          <MarkdownContent content={mut.levelOne} renderText={text => <AssimilationRuleText text={text} />} />
                        </div>
                      ) : null}
                    </div>
                    {canEdit && mut.visible ? (
                      <button
                        type="button"
                        disabled={owned}
                        onClick={() => onAddMutation(mut)}
                        className={cn(
                          "inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition",
                          owned
                            ? "border border-[var(--assim-moss,#74804c)]/30 bg-[var(--assim-moss,#74804c)]/30 text-[var(--text-secondary)]"
                            : "btn-accent"
                        )}
                      >
                        {owned ? (
                          <>
                            <Check className="h-3 w-3" /> Na ficha
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" /> Adicionar
                          </>
                        )}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>
    </SheetCatalogPanel>
  );
}
