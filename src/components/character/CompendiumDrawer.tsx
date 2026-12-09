"use client";

import {
  BookOpen,
  Check,
  Flame,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  X,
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
import { editorialTitle, powerFamilies, powerFamily, vampireSheetCatalog } from "@/lib/compendium/vampireSheetCatalog";
import { cn } from "@/lib/utils";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { PredatorEmblem } from "@/components/rpg/PredatorEmblem";
import { getClanSymbolSrc, getDisciplineSymbolSrc } from "@/lib/v5/wodAssets";
import { V5_DISCIPLINES } from "@/lib/v5/constants";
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
  const [disciplineFilter, setDisciplineFilter] = useState<string>("all");
  const [family, setFamily] = useState<(typeof powerFamilies)[number]>("Todas");
  const [levelFilter, setLevelFilter] = useState<number | "all">("all");
  const [respectMaxLevel, setRespectMaxLevel] = useState(true);
  const [dots, setDots] = useState("");
  const [advFilter, setAdvFilter] = useState<"all" | AdvantageType>("all");
  const [clanTab, setClanTab] = useState<"clans" | "predators">("clans");
  useEffect(() => {
    if (!open) return;
    setSearch("");
    if (mode === "powers") {
      setFamily(initialDiscipline ? powerFamily(initialDiscipline) : "Todas");
      setDisciplineFilter(initialDiscipline || "all");
      setRespectMaxLevel(Boolean(maxDisciplineLevel && maxDisciplineLevel > 0));
      setLevelFilter("all");
    } else if (mode === "advantages") {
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
  const allDisciplines = useMemo(() => Array.from(new Set([
    ...(system === "vtm_v5" ? V5_DISCIPLINES : []), ...powers.map(p => p.discipline),
  ])), [system, powers]);

  const filteredPowers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return powers.filter((p) => {
      if (system === "vtm_v5" && family !== "Todas" && powerFamily(p.discipline) !== family) return false;
      if (disciplineFilter !== "all" && p.discipline.toLowerCase() !== disciplineFilter.toLowerCase()) {
        return false;
      }
      if (levelFilter !== "all" && p.level !== levelFilter) return false;
      if (
        respectMaxLevel &&
        maxDisciplineLevel &&
        disciplineFilter !== "all" &&
        p.level > maxDisciplineLevel
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.aliases?.some((name) => name.toLowerCase().includes(q)) ||
        p.discipline.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        ("amalgam" in p && p.amalgam ? p.amalgam.toLowerCase().includes(q) : false)
      );
    });
  }, [system, family, disciplineFilter, levelFilter, maxDisciplineLevel, respectMaxLevel, search, powers]);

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
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-end bg-black/75 backdrop-blur-sm md:items-stretch"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-2xl md:h-full md:max-w-xl md:rounded-none md:border-y-0 md:border-r-0 md:border-l"
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-surface-elevated)] px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[var(--accent)]" />
            <div>
              <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                {title}
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                {system === "vtm_v5" ? "Vampiro: A Máscara V5" : "Vampiro: A Máscara V20"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-muted)] transition hover:bg-[var(--bg-base)] hover:text-[var(--text-primary)]"
            aria-label="Fechar compêndio"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Search & Filters */}
        <div className="space-y-3 border-b border-[var(--border)] bg-[var(--bg-base)]/70 p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, efeito ou palavra-chave..."
              className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] py-2 pr-3 pl-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          {mode === "powers" ? (
            <div className="max-h-[38vh] space-y-2 overflow-y-auto">
              {system === "vtm_v5" && <div className="flex flex-wrap gap-1" aria-label="Família do poder">
                {powerFamilies.map(name => <button type="button" className="codex-filter" key={name}
                  aria-pressed={family === name} onClick={() => {setFamily(name); setDisciplineFilter("all");}}>{name}</button>)}
              </div>}
              {(system !== "vtm_v5" || family === "Disciplinas" || family === "Todas") && (              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDisciplineFilter("all")}
                  className={cn(
                    "min-h-[32px] rounded-full border px-2.5 text-[11px] font-medium transition",
                    disciplineFilter === "all"
                      ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                      : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  )}
                >
                  Todas
                </button>
                {(system === "vtm_v5" ? V5_DISCIPLINES.filter(d => powerFamily(d) === "Disciplinas") : allDisciplines).map((d) => {
                  const discIcon = getDisciplineSymbolSrc(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={disciplineFilter === d}
                      onClick={() => setDisciplineFilter(d)}
                      className={cn(
                        "inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium transition",
                        disciplineFilter.toLowerCase() === d.toLowerCase()
                          ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                          : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                      )}
                    >
                      {system === "vtm_v5" ? <span aria-hidden="true">◇</span> : <WodSymbol src={discIcon} className="h-3.5 w-3.5 text-[var(--accent-muted)]" />}
                      {d}
                    </button>
                  );
                })}
              </div>)}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setLevelFilter("all")}
                    className={cn(
                      "min-h-[30px] rounded-lg border px-2 text-[11px] font-medium",
                      levelFilter === "all"
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                        : "border-[var(--border)] text-[var(--text-muted)]"
                    )}
                  >
                    Todos Níveis
                  </button>
                  {[...new Set(powers.map(power => power.level))].sort((a, b) => a - b).map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      aria-label={`Nível ${lv}`} aria-pressed={levelFilter === lv}
                      onClick={() => setLevelFilter(lv)}
                      className={cn(
                        "font-mono-num min-h-[30px] rounded-lg border px-2 text-[11px] font-medium",
                        levelFilter === lv
                          ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                          : "border-[var(--border)] text-[var(--text-muted)]"
                      )}
                    >
                      {system === "vtm_v5" ? "•".repeat(lv) : `Nv ${lv}`}
                    </button>
                  ))}
                </div>
                {maxDisciplineLevel && disciplineFilter !== "all" ? (
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                    <input
                      type="checkbox"
                      checked={respectMaxLevel}
                      onChange={(e) => setRespectMaxLevel(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[var(--accent)]"
                    />
                    Até Nv {maxDisciplineLevel}
                  </label>
                ) : null}
              </div>
            </div>
          ) : mode === "advantages" ? (
            <div className="flex flex-wrap gap-1.5">
              <CatalogFilter label="Pontos" values={["1", "2", "3", "4", "5"]} value={dots} onChange={setDots}/>
              {(["all", "background", "merit", "flaw", ...(system === "vtm_v5" ? ["loresheet"] : [])] as const).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setAdvFilter(t as "all" | AdvantageType)}
                    className={cn(
                      "min-h-[34px] rounded-full border px-3 text-[11px] font-medium transition",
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
                onClick={() => setClanTab("clans")}
                className={cn(
                  "min-h-[38px] rounded-xl border text-xs font-semibold transition",
                  clanTab === "clans"
                    ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                )}
              >
                Clãs ({V5_CLAN_COMPENDIUM.length})
              </button>
              <button
                type="button"
                onClick={() => setClanTab("predators")}
                className={cn(
                  "min-h-[38px] rounded-xl border text-xs font-semibold transition",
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
        <div className={cn("flex-1 overflow-y-auto p-4", system === "vtm_v5" && mode === "powers" ? "arcana-grid content-start" : "space-y-2.5")}>
          {mode === "powers" ? (
            filteredPowers.length === 0 ? (
              <p className="py-10 text-center text-xs text-[var(--text-muted)]">
                Nenhum poder encontrado com esses filtros.
              </p>
            ) : (
              filteredPowers.map((power) => {
                const alreadyOwned = [power.name, ...(power.aliases ?? [])].some(
                  (name) => {
                    const key = name.trim().toLowerCase();
                    return ownedPowerSet.has(ownedDisciplines ? `${power.discipline.toLowerCase()}/${key}` : key);
                  }
                );
                const action = (alreadyOwned ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-700/50 bg-emerald-950/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                          <Check className="h-3.5 w-3.5" /> Já na ficha
                        </span>
                      ) : canEdit && !power.private && onAddPower ? (
                        <button
                          type="button"
                          onClick={() =>
                            onAddPower({
                              discipline: power.discipline,
                              level: power.level,
                              name: power.name,
                              cost: ("cost" in power && power.cost) || "",
                              dicePool: ("dicePool" in power && power.dicePool) || "",
                              description: power.summary,
                              amalgam: power.amalgam,
                            })
                          }
                          className="btn-accent inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg px-3 text-xs font-semibold"
                        >
                          <Plus className="h-3.5 w-3.5" /> Adicionar à Ficha
                        </button>
                      ) : null);
                if (system === "vtm_v5") {
                  const heading = editorialTitle(power.name);
                  const collection = editorialTitle(power.discipline);
                  return <CollectibleArcanaCard key={power.id} theme={{system:"vtm"}}
                    title={heading.title} subtitle={power.subtitle || heading.subtitle || collection.subtitle}
                    inscription={`${"◆".repeat(Math.min(5, Math.max(0,power.level)))} · ${collection.title}`}
                    art={<WodSymbol src={getDisciplineSymbolSrc(power.discipline) ?? getDisciplineSymbolSrc(powerFamily(power.discipline) === "Cerimônias" ? "Oblívio" : "Feitiçaria de Sangue")} />}
                    cost={[power.cost, power.amalgam && `Amálgama · ${power.amalgam}`].filter(Boolean).join(" · ")}
                    actions={action}>{power.isHomebrew && <strong>Homebrew</strong>}<p>{power.dicePool}</p><MarkdownContent content={power.summary}/></CollectibleArcanaCard>;
                }
                return (
                  <article
                    key={power.id}
                    className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/80 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                            {power.name}
                          </h3>
                          <span className="font-mono-num rounded bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-secondary)]">
                            {power.discipline} · Nv {power.level}
                          </span>
                          {power.isHomebrew ? (
                            <span className="rounded border border-amber-500/40 bg-amber-950/50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                              Homebrew
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {"cost" in power && power.cost ? (
                            <span className="rounded-full border border-red-900/50 bg-red-950/40 px-2 py-0.5 text-[10px] font-medium text-red-200">
                              Custo: {power.cost}
                            </span>
                          ) : null}
                          {"dicePool" in power && power.dicePool ? (
                            <span className="rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                              Parada: {power.dicePool}
                            </span>
                          ) : null}
                          {"amalgam" in power && power.amalgam ? (
                            <span className="rounded-full border border-amber-500/40 bg-amber-950/40 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                              Amálgama: {power.amalgam}
                            </span>
                          ) : null}
                          {power.prerequisite ? (
                            <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)]">
                              Pré-requisito: {power.prerequisite}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {action}
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {power.summary}
                    </p>
                  </article>
                );
              })
            )
          ) : mode === "advantages" ? (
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

        {/* Footer */}
        {canEdit && onCreateCustom && (mode === "powers" || mode === "advantages") ? (
          <footer className="border-t border-[var(--border)] bg-[var(--bg-surface-elevated)] px-4 py-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onCreateCustom();
              }}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              <Plus className="h-3.5 w-3.5" />
              Criar item customizado (Homebrew)
            </button>
          </footer>
        ) : null}
      </aside>
    </div>
  );
}
