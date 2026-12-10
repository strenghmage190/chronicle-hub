"use client";

import {
  Check,
  Flame,
  Plus,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { CatalogFilter } from "@/components/compendium/CatalogFilter";
import { useEffect, useMemo, useState } from "react";
import {
  V5_CLAN_COMPENDIUM,
  V5_PREDATOR_COMPENDIUM,
} from "@/lib/compendium/vtm-v5";
import { useSheetCompendium } from "./useSheetCompendium";
import { CollectibleArcanaCard } from "@/components/rpg/CollectibleArcanaCard";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { vampireSheetCatalog } from "@/lib/compendium/vampireSheetCatalog";
import { cn } from "@/lib/utils";
import { SheetCatalogPanel } from "./SheetCatalogPanel";
import { VampirePowersIndex } from "./VampirePowersIndex";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { PredatorEmblem } from "@/components/rpg/PredatorEmblem";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import type { AdvantageType } from "@/lib/v5/types";

export type CompendiumMode = "powers" | "advantages" | "clan_predator";

export interface CompendiumPowerSelection {
  discipline: string;
  level: number;
  name: string;
  amalgam?: string;
  cost: string;
  dicePool: string;
  description: string;
}

export interface CompendiumAdvantageSelection {
  name: string;
  type: AdvantageType;
  dots: number;
  description: string;
}

interface CompendiumDrawerProps {
  open: boolean;
  onClose: () => void;
  system: "vtm_v5" | "vtm_v20";
  mode: CompendiumMode;
  initialDiscipline?: string;
  maxDisciplineLevel?: number;
  ownedPowerNames?: string[];
  ownedDisciplines?: readonly { name: string; powers: readonly { name: string }[] }[];
  ownedAdvantageNames?: string[];
  activeClan?: string;
  activePredator?: string;
  canEdit: boolean;
  onAddPower?: (power: CompendiumPowerSelection) => void;
  onAddAdvantage?: (advantage: CompendiumAdvantageSelection) => void;
  onCreateCustom?: () => void;
}

const ADVANTAGE_TYPE_LABELS: Record<AdvantageType, string> = {
  background: "Antecedentes",
  merit: "Qualidades",
  flaw: "Defeitos",
  loresheet: "Loresheets",
};

export function CompendiumDrawer({
  open,
  onClose,
  system,
  mode,
  initialDiscipline,
  maxDisciplineLevel,
  ownedPowerNames = [],
  ownedDisciplines,
  ownedAdvantageNames = [],
  activeClan,
  activePredator,
  canEdit,
  onAddPower,
  onAddAdvantage,
  onCreateCustom,
}: CompendiumDrawerProps) {
  const [search, setSearch] = useState("");
  const [dots,setDots] = useState("");
  const [advFilter, setAdvFilter] = useState<"all" | AdvantageType>("all");
  const [clanTab, setClanTab] = useState<"clans" | "predators">("clans");
  useEffect(() => {
    if (!open) return;
    setSearch("");
    if (mode === "advantages") {
      setAdvFilter("all");
      setDots("");
    }
  }, [open, mode, initialDiscipline, maxDisciplineLevel]);

  const ownedPowerSet = useMemo(
    () => new Set(ownedDisciplines
      ? ownedDisciplines.flatMap((discipline) =>
          discipline.powers.map((power) => `${discipline.name.trim().toLowerCase()}/${power.name.trim().toLowerCase()}`)
        )
      : ownedPowerNames.map((name) => name.trim().toLowerCase())),
    [ownedDisciplines, ownedPowerNames]
  );
  const ownedAdvantageSet = useMemo(
    () => new Set(ownedAdvantageNames.map((n) => n.trim().toLowerCase())),
    [ownedAdvantageNames]
  );

  const catalog = useSheetCompendium(system, open);
  const { powers, advantages } = useMemo(() => vampireSheetCatalog(system, catalog), [system, catalog]);
  const filteredAdvantages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return advantages.filter((item) => {
      if (dots && (Number(dots) < item.minDots || Number(dots) > item.maxDots)) return false;
      if (advFilter !== "all" && item.type !== advFilter) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.summary.toLowerCase().includes(q);
    });
  }, [advFilter, dots, search, advantages]);

  const filteredClans = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...V5_CLAN_COMPENDIUM].sort((a, b) => {
      if (activeClan && a.name.toLowerCase() === activeClan.toLowerCase()) return -1;
      if (activeClan && b.name.toLowerCase() === activeClan.toLowerCase()) return 1;
      return a.name.localeCompare(b.name);
    });
    if (!q) return sorted;
    return sorted.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.bane.toLowerCase().includes(q) ||
        c.compulsion.toLowerCase().includes(q) ||
        c.disciplines.some((d) => d.toLowerCase().includes(q))
    );
  }, [activeClan, search]);

  const filteredPredators = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...V5_PREDATOR_COMPENDIUM].sort((a, b) => {
      if (activePredator && a.name.toLowerCase() === activePredator.toLowerCase()) return -1;
      if (activePredator && b.name.toLowerCase() === activePredator.toLowerCase()) return 1;
      return a.name.localeCompare(b.name);
    });
    if (!q) return sorted;
    return sorted.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.disciplineOptions.some((d) => d.toLowerCase().includes(q))
    );
  }, [activePredator, search]);

  if (!open) return null;

  const title =
    mode === "powers"
      ? "Compêndio de Poderes"
      : mode === "advantages"
        ? "Compêndio de Vantagens"
        : "Compêndio: Clã & Predador";

  return (
    <SheetCatalogPanel title={title}
      subtitle={system === "vtm_v5" ? "Vampiro: A Máscara V5" : "Vampiro: A Máscara V20"}
      system={system} onClose={onClose} search={search} onSearch={setSearch}
      placeholder="Buscar nome ou efeito"
      footer={canEdit && onCreateCustom && mode !== "clan_predator" ? (
        <button type="button" onClick={() => { onClose(); onCreateCustom(); }}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] text-sm font-semibold">
          <Plus size={16} /> Criar item customizado (Homebrew)
        </button>
      ) : undefined}
    >
      {mode === "powers" ? <VampirePowersIndex key={JSON.stringify([system, initialDiscipline])}
        system={system} powers={powers} search={search} clearSearch={() => setSearch("")}
        initialDiscipline={initialDiscipline} maxDisciplineLevel={maxDisciplineLevel}
        owned={ownedPowerSet} canEdit={canEdit} onAddPower={onAddPower} /> : <>
        <div className="border-b border-[var(--border)] p-4">
          {mode === "advantages" ? (
            <div className="flex flex-wrap gap-1.5">
              <CatalogFilter label="Pontos" values={["1", "2", "3", "4", "5"]} value={dots} onChange={setDots}/>
              {(["all", "background", "merit", "flaw", ...(system === "vtm_v5" ? ["loresheet"] : [])] as const).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={advFilter === t}
                    onClick={() => setAdvFilter(t as "all" | AdvantageType)}
                    className={cn(
                      "min-h-11 rounded-lg border px-3 text-[11px] font-medium transition",
                      advFilter === t
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    )}
                  >
                    {t === "all" ? "Todos" : ADVANTAGE_TYPE_LABELS[t as AdvantageType]}
                  </button>
                )
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={clanTab === "clans"}
                onClick={() => setClanTab("clans")}
                className={cn(
                  "min-h-11 rounded-lg border text-xs font-semibold transition",
                  clanTab === "clans"
                    ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                )}
              >
                Clãs ({V5_CLAN_COMPENDIUM.length})
              </button>
              <button
                type="button"
                aria-pressed={clanTab === "predators"}
                onClick={() => setClanTab("predators")}
                className={cn(
                  "min-h-11 rounded-lg border text-xs font-semibold transition",
                  clanTab === "predators"
                    ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                )}
              >
                Tipos de Predador ({V5_PREDATOR_COMPENDIUM.length})
              </button>
            </div>
          )}
        </div>

        {/* Content List */}
        <div className="space-y-2.5 p-4">
          {mode === "advantages" ? (
            filteredAdvantages.length === 0 ? (
              <p className="py-10 text-center text-xs text-[var(--text-muted)]">
                Nenhuma vantagem encontrada.
              </p>
            ) : (
              filteredAdvantages.map((item) => {
                const alreadyOwned = ownedAdvantageSet.has(item.name.trim().toLowerCase());
                const action = (alreadyOwned ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-700/50 bg-emerald-950/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                          <Check className="h-3.5 w-3.5" /> Já na ficha
                        </span>
                      ) : canEdit && !item.private && onAddAdvantage ? (
                        <button
                          type="button"
                          onClick={() =>
                            onAddAdvantage({
                              name: item.name,
                              type: item.type,
                              dots: item.minDots,
                              description: item.summary,
                            })
                          }
                          className="btn-accent inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg px-3 text-xs font-semibold"
                        >
                          <Plus className="h-3.5 w-3.5" /> Adicionar à Ficha
                        </button>
                      ) : null);
                if (system === "vtm_v5" && item.type === "loresheet") {
                  return <CollectibleArcanaCard key={item.id} theme={{system:"vtm"}} title={item.name}
                    inscription={`Loresheet · ${item.minDots}–${item.maxDots} ●`}
                    art={<WodSymbol src={getClanSymbolSrc(activeClan)} />} actions={action}>{item.summary}</CollectibleArcanaCard>;
                }
                return (
                  <article
                    key={item.id}
                    className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/80 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                            {item.name}
                          </h3>
                          <span className="rounded bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                            {ADVANTAGE_TYPE_LABELS[item.type]}
                          </span>
                          {item.isHomebrew ? (
                            <span className="rounded border border-amber-500/40 bg-amber-950/50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                              Homebrew
                            </span>
                          ) : null}
                          <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                            {item.minDots === item.maxDots
                              ? `${item.minDots}●`
                              : `${item.minDots}–${item.maxDots}●`}
                          </span>
                        </div>
                      </div>

                      {action}
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.summary}
                    </p>
                  </article>
                );
              })
            )
          ) : <>
            {catalog.filter(item => item.origem === "homebrew" &&
              item.categoria === (clanTab === "clans" ? "Clã" : "Tipo de Predador") &&
              `${item.nome} ${item.descricao}`.toLowerCase().includes(search.trim().toLowerCase())
            ).map(item => (
              <article key={item.id} className="space-y-2 rounded-xl border border-[var(--border)] p-3.5">
                <h3 className="font-display text-sm font-bold">{item.nome}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{item.descricao}</p>
              </article>
            ))}
            {clanTab === "clans" ? (
            filteredClans.map((clan) => {
              const isCurrent = activeClan?.toLowerCase() === clan.name.toLowerCase();
              return (
                <article
                  key={clan.name}
                  className={cn(
                    "space-y-2 rounded-xl border p-3.5",
                    isCurrent
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--border)] bg-[var(--bg-base)]/80"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[var(--text-primary)]">
                      <WodSymbol src={getClanSymbolSrc(clan.name)} className="size-8 text-amber-300" />
                      {clan.name}
                    </h3>
                    {isCurrent ? (
                      <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-white">
                        Seu Clã
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {clan.disciplines.map((d) => (
                      <span
                        key={d}
                        className="rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                  <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                    <p>
                      <strong className="inline-flex items-center gap-1 text-red-300">
                        <Flame className="h-3 w-3" /> Perdição:
                      </strong>{" "}
                      {clan.bane}
                    </p>
                    <p>
                      <strong className="inline-flex items-center gap-1 text-amber-300">
                        <ShieldAlert className="h-3 w-3" /> Compulsão:
                      </strong>{" "}
                      {clan.compulsion}
                    </p>
                  </div>
                </article>
              );
            })
          ) : (
            filteredPredators.map((pred) => {
              const isCurrent = activePredator?.toLowerCase() === pred.name.toLowerCase();
              return (
                <article
                  key={pred.name}
                  className={cn(
                    "space-y-2 rounded-xl border p-3.5",
                    isCurrent
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--border)] bg-[var(--bg-base)]/80"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[var(--text-primary)]">
                      <PredatorEmblem name={pred.name} />
                      {pred.name}
                    </h3>
                    {isCurrent ? (
                      <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-white">
                        Seu Predador
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {pred.summary}
                  </p>
                  <div className="flex flex-wrap gap-1.5 text-[11px] text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5">
                      <Sparkles className="h-3 w-3 text-[var(--accent)]" />
                      Disciplinas: {pred.disciplineOptions.join(" / ")}
                    </span>
                    {pred.humanityDelta !== 0 ? (
                      <span className="rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5">
                        Humanidade {pred.humanityDelta > 0 ? `+${pred.humanityDelta}` : pred.humanityDelta}
                      </span>
                    ) : null}
                  </div>
                </article>
              );
            })
          )}</>}
        </div>

      </>}
    </SheetCatalogPanel>
  );
}
