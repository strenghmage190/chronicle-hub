"use client";

import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { BookOpen, Check, Dna, Plus, Search, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { subscribeHomebrewItems, type StoredHomebrewItem } from "@/lib/firebase/homebrew";
import {
  ASSIMILACAO_MUTATIONS_CATALOG,
  ASSIMILACAO_TRAITS_CATALOG,
  type AssimilacaoMutationCatalogEntry,
  type AssimilacaoTraitCatalogEntry,
} from "@/lib/compendium/assimilacao";
import type { AssimilacaoMutationCategory } from "@/lib/systems/assimilacao";
import { cn } from "@/lib/utils";

export type AssimilacaoCompendiumMode = "traits" | "mutations";

interface AssimilacaoCompendiumDrawerProps {
  isStoryteller: boolean;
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
  evolutiva: "border-emerald-500/40 bg-emerald-950/40 text-emerald-300",
  adaptativa: "border-amber-500/40 bg-amber-950/40 text-amber-300",
  inoportuna: "border-rose-500/40 bg-rose-950/40 text-rose-300",
  singular: "border-cyan-500/40 bg-cyan-950/40 text-cyan-300",
};

export function AssimilacaoCompendiumDrawer({
  open,
  onClose,
  campaignId,
  isStoryteller,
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
  const [homebrewItems, setHomebrewItems] = useState<StoredHomebrewItem[]>([]);

  useEffect(() => {
    if (!open || !campaignId) {
      setHomebrewItems([]);
      return;
    }
    const unsub = subscribeHomebrewItems(campaignId, isStoryteller, setHomebrewItems);
    return () => unsub();
  }, [open, campaignId, isStoryteller]);

  // Sync tab when opened
  const activeTab = open ? tab : mode;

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
    type DrawerTrait = AssimilacaoTraitCatalogEntry & { isHomebrew?: boolean };
    const homebrewTraits: DrawerTrait[] = homebrewItems
      .filter((item) => {
        if (item.sistema !== "assimilacao") return false;
        const cat = item.categoria.toLowerCase();
        return (
          !cat.includes("assimilação") &&
          !cat.includes("assimilacao") &&
          !cat.includes("mutação") &&
          !cat.includes("mutacao") &&
          !cat.includes("regra")
        );
      })
      .map((item) => {
        const costMatch = item.nivelOuCirculo.match(/\d+/);
        const cost = costMatch ? Math.max(1, Math.min(5, Number(costMatch[0]))) : 1;
        return {
          id: item.id,
          name: item.nome,
          cost,
          requirement: item.prerequisitos || "",
          description: item.descricao,
          isHomebrew: true,
        };
      });

    const list: DrawerTrait[] = [...homebrewTraits, ...ASSIMILACAO_TRAITS_CATALOG];
    return list.filter((t) => {
      if (costFilter !== "all" && t.cost !== costFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.requirement.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });
  }, [costFilter, homebrewItems, search]);

  const filteredMutations = useMemo(() => {
    const q = search.trim().toLowerCase();
    type DrawerMutation = AssimilacaoMutationCatalogEntry & { isHomebrew?: boolean };
    const homebrewMutations: DrawerMutation[] = homebrewItems
      .filter((item) => {
        if (item.sistema !== "assimilacao") return false;
        const cat = item.categoria.toLowerCase();
        return (
          cat.includes("assimilação") ||
          cat.includes("assimilacao") ||
          cat.includes("mutação") ||
          cat.includes("mutacao")
        );
      })
      .map((item) => {
        const sub = `${item.categoria} ${item.subcategoria}`.toLowerCase();
        const category: AssimilacaoMutationCategory = sub.includes("adaptativa")
          ? "adaptativa"
          : sub.includes("inoportuna")
            ? "inoportuna"
            : sub.includes("singular")
              ? "singular"
              : "evolutiva";
        return {
          id: item.id,
          name: item.nome,
          category,
          cardCode: item.nivelOuCirculo || "HB",
          description: item.descricao,
          levelOne: item.prerequisitos || "",
          isHomebrew: true,
        };
      });

    const list: DrawerMutation[] = [...homebrewMutations, ...ASSIMILACAO_MUTATIONS_CATALOG];
    return list.filter((m) => {
      if (catFilter !== "all" && m.category !== catFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.cardCode.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.levelOne.toLowerCase().includes(q)
      );
    });
  }, [catFilter, homebrewItems, search]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-xl flex-col border-l border-[var(--border)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Compêndio — Assimilação RPG
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-base)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 border-b border-[var(--border)] px-4 py-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab("traits")}
              className={cn(
                "flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                activeTab === "traits"
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
              )}
            >
              <Sparkles className="mr-1.5 inline h-3.5 w-3.5" />
              Características ({ASSIMILACAO_TRAITS_CATALOG.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("mutations")}
              className={cn(
                "flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                activeTab === "mutations"
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
              )}
            >
              <Dna className="mr-1.5 inline h-3.5 w-3.5" />
              Assimilações ({ASSIMILACAO_MUTATIONS_CATALOG.length})
            </button>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === "traits"
                  ? "Buscar característica ou requisito..."
                  : "Buscar assimilação, carta (ex: AF, 6G) ou efeito..."
              }
              className="min-h-[38px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] pr-3 pl-9 text-xs text-[var(--text-primary)]"
            />
          </div>

          {activeTab === "traits" ? (
            <div className="flex flex-wrap gap-1.5">
              {(["all", 1, 2, 3, 4, 5] as const).map((c) => (
                <button
                  key={String(c)}
                  type="button"
                  onClick={() => setCostFilter(c)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-[11px] font-medium",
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
                onClick={() => setCatFilter("all")}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-[11px] font-medium",
                  catFilter === "all"
                    ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
                )}
              >
                Todas (52)
              </button>
              {(Object.keys(MUTATION_CATEGORY_LABELS) as AssimilacaoMutationCategory[]).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 text-[11px] font-medium",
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

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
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
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        <AssimilationRuleText text={trait.description} />
                      </p>
                    </div>
                    {canEdit ? (
                      <button
                        type="button"
                        disabled={owned}
                        onClick={() => onAddTrait(trait)}
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition",
                          owned
                            ? "border border-emerald-500/30 bg-emerald-950/30 text-emerald-300"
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
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        <AssimilationRuleText text={mut.description} />
                      </p>
                      {mut.levelOne ? (
                        <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                          <span className="font-semibold text-[var(--text-secondary)]">
                            Nível 1 (✦):
                          </span>{" "}
                          {mut.levelOne}
                        </p>
                      ) : null}
                    </div>
                    {canEdit ? (
                      <button
                        type="button"
                        disabled={owned}
                        onClick={() => onAddMutation(mut)}
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition",
                          owned
                            ? "border border-emerald-500/30 bg-emerald-950/30 text-emerald-300"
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
      </div>
    </div>
  );
}
