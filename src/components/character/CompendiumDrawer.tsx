"use client";

import {
  Check,
  ChevronDown,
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
import { SKILLS } from "@/lib/v5/constants";
import { createWeapon, weaponModels } from "@/lib/compendium/weapons";
import { V5_SPECIALTY_SUGGESTIONS } from "./wizard/SpecialtyBench";
import type { AdvantageType, SkillKey, SkillsMap } from "@/lib/v5/types";

export type CompendiumMode = "powers" | "advantages" | "clan_predator" | "specialties" | "items";

export interface CompendiumItemSelection {
  name: string;
  category: string;
  notes: string;
}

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
  characterSkills?: SkillsMap;
  ownedSpecialties?: readonly { skill: SkillKey; label: string }[];
  canEdit: boolean;
  onAddPower?: (power: CompendiumPowerSelection) => void;
  onAddAdvantage?: (advantage: CompendiumAdvantageSelection) => void;
  onAddSpecialty?: (skill: SkillKey, label: string) => void;
  onAddItem?: (item: CompendiumItemSelection) => void;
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
  characterSkills,
  ownedSpecialties = [],
  canEdit,
  onAddPower,
  onAddAdvantage,
  onAddSpecialty,
  onAddItem,
  onCreateCustom,
}: CompendiumDrawerProps) {
  const [search, setSearch] = useState("");
  const [dots,setDots] = useState("");
  const [advFilter, setAdvFilter] = useState<"all" | AdvantageType>("all");
  const [clanTab, setClanTab] = useState<"clans" | "predators">("clans");
  const [expandedLoreId, setExpandedLoreId] = useState<string | null>(null);
  const [specScope, setSpecScope] = useState<"mine" | "all">("mine");
  const [itemFilter, setItemFilter] = useState<"all" | "Arma" | "Equipamento">("all");
  const [customSpecInput, setCustomSpecInput] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!open) return;
    setSearch("");
    if (mode === "advantages") {
      setAdvFilter("all");
      setDots("");
      setExpandedLoreId(null);
    }
    if (mode === "specialties") {
      const hasAny = characterSkills && Object.values(characterSkills).some((v) => v > 0);
      setSpecScope(hasAny ? "mine" : "all");
    }
    if (mode === "items") {
      setItemFilter("all");
    }
  }, [open, mode, initialDiscipline, maxDisciplineLevel, characterSkills]);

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
  const { powers, advantages, disciplineMeta } = useMemo(() => vampireSheetCatalog(system, catalog), [system, catalog]);
  const compendiumItems = useMemo(() => {
    const campaignEntries: Array<{ id: string; name: string; category: "Arma" | "Equipamento"; notes: string; homebrew?: boolean }> = [];
    const seen = new Set<string>();
    for (const entry of catalog) {
      const isEquip = Boolean(entry.arma) || /arma|equipamento|item|artefato|pertence|armadura|objeto|proteção/i.test(entry.categoria);
      if (!isEquip) continue;
      const key = entry.nome.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const dmg = entry.arma ? `Dano +${entry.arma.danoBase} (${entry.arma.tipoDano})${entry.alcance ? ` · ${entry.alcance}` : ""}` : "";
      campaignEntries.push({
        id: entry.id,
        name: entry.nome,
        category: entry.arma || /arma/i.test(entry.categoria) ? "Arma" : "Equipamento",
        notes: [dmg, entry.descricao].filter(Boolean).join(" — "),
        homebrew: entry.origem === "homebrew",
      });
    }
    const baseWeapons = weaponModels.map((model) => {
      const w = createWeapon(system, model);
      return {
        id: `base-${model.toLowerCase()}`,
        name: w.nome,
        category: "Arma" as const,
        notes: `Dano +${w.arma?.danoBase ?? 1} (${w.arma?.tipoDano ?? "Superficial"}) · ${w.alcance} · ${w.rolagem.atributo} + ${w.rolagem.pericia}`,
      };
    });
    const baseGear: Array<{ id: string; name: string; category: "Arma" | "Equipamento"; notes: string }> = [
      { id: "v5-stake", name: "Estaca de Madeira", category: "Arma", notes: "Dano +0 · Mirar no coração exige penalidade (-2 dados) e 5+ de dano para paralisar." },
      { id: "v5-katana", name: "Espada / Katana", category: "Arma", notes: "Dano +3 (Superficial) · Corpo a corpo · Força + Armas Brancas." },
      { id: "v5-shotgun", name: "Espingarda", category: "Arma", notes: "Dano +4 (Superficial) · À distância · Destreza + Armas de Fogo." },
      { id: "v5-smg", name: "Submetralhadora", category: "Arma", notes: "Dano +3 (Superficial) · Rajada · Destreza + Armas de Fogo." },
      { id: "v5-armor", name: "Colete Balístico Leve", category: "Equipamento", notes: "Valor de Armadura 2 (converte até 2 de dano Agravado de armas em Superficial)." },
      { id: "v5-burner", name: "Celular Descartável", category: "Equipamento", notes: "Comunicação sem rastreio direto de identidade." },
      { id: "v5-lockpick", name: "Kit de Arrombamento", category: "Equipamento", notes: "Ferramentas de precisão para Destreza/Raciocínio + Furto." },
      { id: "v5-bloodbag", name: "Bolsa de Sangue (Conservada)", category: "Equipamento", notes: "Sacia 1 de Fome (requer Estômago de Ferro ou preparo clínico)." },
      { id: "v5-fakeid", name: "Documentos Falsos", category: "Equipamento", notes: "Identidade descartável para viagens, hotéis e checagens policiais." },
      { id: "v5-flashlight", name: "Lanterna Tática", category: "Equipamento", notes: "Iluminação de longo alcance e uso defensivo rápido." },
    ];
    for (const item of [...baseWeapons, ...baseGear]) {
      const key = item.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        campaignEntries.push(item);
      }
    }
    const q = search.trim().toLowerCase();
    return campaignEntries.filter((item) => {
      if (itemFilter !== "all" && item.category !== itemFilter) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.notes.toLowerCase().includes(q);
    });
  }, [catalog, system, search, itemFilter]);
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
        : mode === "specialties"
          ? "Guia de Especialidades"
          : mode === "items"
            ? "Compêndio de Itens & Armas"
            : "Compêndio: Clã & Predador";

  return (
    <SheetCatalogPanel title={title}
      subtitle={system === "vtm_v5" ? "Vampiro: A Máscara V5" : "Vampiro: A Máscara V20"}
      system={system} onClose={onClose} search={search} onSearch={setSearch}
      placeholder={mode === "specialties" ? "Buscar perícia ou especialidade..." : "Buscar nome ou efeito"}
      footer={canEdit && onCreateCustom && mode !== "clan_predator" && mode !== "specialties" ? (
        <button type="button" onClick={() => { onClose(); onCreateCustom(); }}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] text-sm font-semibold">
          <Plus size={16} /> Criar item customizado (Homebrew)
        </button>
      ) : undefined}
    >
      {mode === "powers" ? <VampirePowersIndex key={JSON.stringify([system, initialDiscipline])}
        system={system} powers={powers} disciplineMeta={disciplineMeta} search={search} clearSearch={() => setSearch("")}
        initialDiscipline={initialDiscipline} maxDisciplineLevel={maxDisciplineLevel}
        owned={ownedPowerSet} canEdit={canEdit} onAddPower={onAddPower} /> : mode === "items" ? (
          <div className="space-y-4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
              <div className="flex gap-1.5">
                {([
                  { id: "all", label: "Todos" },
                  { id: "Arma", label: "Armas" },
                  { id: "Equipamento", label: "Equipamentos" },
                ] as const).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={itemFilter === tab.id}
                    onClick={() => setItemFilter(tab.id)}
                    className={cn(
                      "min-h-9 rounded-lg border px-3 text-xs font-semibold transition",
                      itemFilter === tab.id
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                {compendiumItems.length} itens
              </span>
            </div>
            <div className="space-y-2">
              {compendiumItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">{item.name}</span>
                      <span className="rounded bg-[var(--bg-base)] px-1.5 py-0.5 text-[10px] text-[var(--accent-muted)]">
                        {item.category}
                      </span>
                      {item.homebrew && (
                        <span className="rounded border border-amber-500/40 bg-amber-950/30 px-1.5 py-0.5 text-[10px] text-amber-200">
                          Campanha
                        </span>
                      )}
                    </div>
                    {item.notes && (
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{item.notes}</p>
                    )}
                  </div>
                  {canEdit && onAddItem && (
                    <button
                      type="button"
                      onClick={() => onAddItem({ name: item.name, category: item.category, notes: item.notes })}
                      className="btn-accent inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold"
                    >
                      <Plus size={14} /> Adicionar
                    </button>
                  )}
                </div>
              ))}
              {compendiumItems.length === 0 && (
                <p className="py-8 text-center text-xs text-[var(--text-muted)]">
                  Nenhum item ou arma encontrado para esse filtro.
                </p>
              )}
            </div>
          </div>
        ) : mode === "specialties" ? (
          <div className="space-y-4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
              <div className="flex gap-1.5">
                {([
                  { id: "mine", label: "Perícias da Ficha" },
                  { id: "all", label: "Todas (27)" },
                ] as const).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={specScope === tab.id}
                    onClick={() => setSpecScope(tab.id)}
                    className={cn(
                      "min-h-9 rounded-lg border px-3 text-xs font-semibold transition",
                      specScope === tab.id
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-[var(--text-muted)]">
                Especialidades adicionam +1 dado em testes específicos
              </span>
            </div>

            <div className="space-y-3">
              {SKILLS.filter((skill) => {
                const rating = characterSkills?.[skill.key] ?? 0;
                if (specScope === "mine" && characterSkills && rating === 0) return false;
                const q = search.trim().toLowerCase();
                if (!q) return true;
                const suggs = V5_SPECIALTY_SUGGESTIONS[skill.key] ?? "";
                return (
                  skill.label.toLowerCase().includes(q) ||
                  suggs.toLowerCase().includes(q)
                );
              }).map((skill) => {
                const rating = characterSkills?.[skill.key] ?? 0;
                const suggList = (V5_SPECIALTY_SUGGESTIONS[skill.key] ?? "").split("|").filter(Boolean);
                const ownedForSkill = ownedSpecialties
                  .filter((sp) => sp.skill === skill.key)
                  .map((sp) => sp.label.trim().toLowerCase());
                const customVal = customSpecInput[skill.key] ?? "";

                return (
                  <article
                    key={skill.key}
                    className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/80 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                        {skill.label}
                      </h3>
                      <span className="font-mono-num rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
                        {"●".repeat(rating)}{"○".repeat(Math.max(0, 5 - rating))}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {suggList.map((label) => {
                        const already = ownedForSkill.includes(label.trim().toLowerCase());
                        return (
                          <button
                            key={label}
                            type="button"
                            disabled={!canEdit || already || !onAddSpecialty}
                            onClick={() => onAddSpecialty?.(skill.key, label)}
                            className={cn(
                              "inline-flex min-h-8 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition",
                              already
                                ? "border-emerald-700/50 bg-emerald-950/40 text-emerald-300"
                                : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] disabled:opacity-50"
                            )}
                          >
                            {already ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    {canEdit && onAddSpecialty ? (
                      <div className="flex gap-1.5 pt-1">
                        <input
                          type="text"
                          value={customVal}
                          onChange={(e) =>
                            setCustomSpecInput((prev) => ({ ...prev, [skill.key]: e.target.value }))
                          }
                          placeholder={`Outra especialidade de ${skill.label}...`}
                          className="input-dark min-h-9 flex-1 rounded-lg px-2.5 text-xs"
                        />
                        <button
                          type="button"
                          disabled={!customVal.trim()}
                          onClick={() => {
                            const val = customVal.trim();
                            if (!val) return;
                            onAddSpecialty(skill.key, val);
                            setCustomSpecInput((prev) => ({ ...prev, [skill.key]: "" }));
                          }}
                          className="btn-accent min-h-9 rounded-lg px-3 text-xs font-semibold disabled:opacity-40"
                        >
                          Adicionar
                        </button>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>
        ) : <>
        <div className="border-b border-[var(--border)] p-4">
          {mode === "advantages" ? (
            <div className="space-y-2">
              {system === "vtm_v5" ? (
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por pontos">
                  <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Pontos:
                  </span>
                  {[
                    { value: "", label: "Todos" },
                    { value: "1", label: "1•" },
                    { value: "2", label: "2•" },
                    { value: "3", label: "3•" },
                    { value: "4", label: "4•" },
                    { value: "5", label: "5•" },
                  ].map((opt) => (
                    <button
                      key={opt.value || "all"}
                      type="button"
                      aria-pressed={dots === opt.value}
                      onClick={() => setDots(opt.value)}
                      className={cn(
                        "font-mono-num min-h-9 rounded-lg border px-2.5 text-xs font-semibold transition",
                        dots === opt.value
                          ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                          : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              ) : (
                <CatalogFilter label="Pontos" values={["1", "2", "3", "4", "5"]} value={dots} onChange={setDots}/>
              )}
              <div className="flex flex-wrap gap-1.5">
                {(["all", "background", "merit", "flaw", ...(system === "vtm_v5" ? ["loresheet"] : [])] as const).map(
                  (t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={advFilter === t}
                      onClick={() => setAdvFilter(t as "all" | AdvantageType)}
                      className={cn(
                        "min-h-10 rounded-lg border px-3 text-[11px] font-medium transition",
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
                  const isOpen = expandedLoreId === item.id;
                  return (
                    <CollectibleArcanaCard
                      key={item.id}
                      theme={{ system: "vtm" }}
                      title={item.name}
                      inscription={`Loresheet · ${item.minDots}–${item.maxDots} ●`}
                      art={<WodSymbol src={getClanSymbolSrc(activeClan)} />}
                      actions={
                        item.levels?.length ? (
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setExpandedLoreId(isOpen ? null : item.id)}
                            className="btn-ghost-glass inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold"
                          >
                            {isOpen ? "Ocultar níveis" : "Ver 5 níveis"}
                            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", isOpen && "rotate-180")} />
                          </button>
                        ) : action
                      }
                    >
                      <MarkdownContent content={item.summary} />
                      {item.levels?.length ? (
                        <div className="vtm-accordion-body mt-2" data-open={isOpen}>
                          <div className="vtm-accordion-inner space-y-2 border-t border-[var(--border)] pt-2.5">
                            {item.levels.map((lvl) => {
                              const levelName = `${item.name} — ${lvl.title}`;
                              const levelOwned = ownedAdvantageSet.has(levelName.trim().toLowerCase());
                              return (
                                <div
                                  key={lvl.dots}
                                  className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-base)]/80 p-2.5 text-xs"
                                >
                                  <div className="min-w-0 flex-1 space-y-0.5">
                                    <p className="font-semibold text-[var(--text-primary)]">
                                      <span className="font-mono-num mr-1.5 text-[var(--accent-muted)]">
                                        {"●".repeat(lvl.dots)}
                                      </span>
                                      {lvl.title}
                                    </p>
                                    <MarkdownContent content={lvl.summary} />
                                  </div>
                                  {levelOwned ? (
                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-700/50 bg-emerald-950/40 px-2 py-1 text-[10px] font-semibold text-emerald-300">
                                      <Check className="h-3 w-3" /> Na ficha
                                    </span>
                                  ) : canEdit && !item.private && onAddAdvantage ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onAddAdvantage({
                                          name: levelName,
                                          type: "loresheet",
                                          dots: lvl.dots,
                                          description: lvl.summary,
                                        })
                                      }
                                      className="btn-accent inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold"
                                    >
                                      <Plus className="h-3 w-3" /> {lvl.dots}•
                                    </button>
                                  ) : null}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}
                    </CollectibleArcanaCard>
                  );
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
                    <MarkdownContent content={item.summary} />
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
                      <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-foreground)]">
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
                      <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-foreground)]">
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
