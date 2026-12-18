"use client";

import { Check, CheckSquare, Package, Sparkles, Square } from "lucide-react";
import { useMemo, useState } from "react";
import {
  calcOrdemMaxLoad,
  calcOrdemUsedLoad,
  getOrdemCategoryLimits,
  getOrdemStartingTrainingBonus,
  ORDEM_ELEMENTS,
  ORDEM_PATENTES,
  ORDEM_SKILLS,
  type OrdemClass,
  type OrdemElement,
  type OrdemInventoryItem,
  type OrdemRitual,
  type OrdemSkillName,
} from "@/lib/systems/ordem";
import { getOrdemElementSymbolSrc, getOrdemRitualSymbolSrc } from "@/lib/systems/ordemAssets";
import { ORDEM_STARTER_GEAR } from "@/lib/systems/ordemCatalogData";

interface OrdemStepTrainingGearProps {
  classe: OrdemClass;
  nex: number;
  forAttr: number;
  patente: string;
  originSkills: OrdemSkillName[];
  selectedSkills: OrdemSkillName[];
  skillTarget: number;
  nonOriginTrainedCount: number;
  improvedAt35: boolean;
  improvedAt70: boolean;
  ritualAllowance: { min: number; max: number };
  availableRituals: OrdemRitual[];
  selectedRituals: OrdemRitual[];
  selectedEquipment: OrdemInventoryItem[];
  onToggleSkill: (skill: OrdemSkillName) => void;
  onToggleImproved35: () => void;
  onToggleImproved70: () => void;
  onToggleRitual: (ritual: OrdemRitual) => void;
  onSelectPatente: (patente: string) => void;
  onToggleEquipment: (templateId: string) => void;
}

export function OrdemStepTrainingGear({
  classe,
  nex,
  forAttr,
  patente,
  originSkills,
  selectedSkills,
  skillTarget,
  nonOriginTrainedCount,
  improvedAt35,
  improvedAt70,
  ritualAllowance,
  availableRituals,
  selectedRituals,
  selectedEquipment,
  onToggleSkill,
  onToggleImproved35,
  onToggleImproved70,
  onToggleRitual,
  onSelectPatente,
  onToggleEquipment,
}: OrdemStepTrainingGearProps) {
  const [elementFilter, setElementFilter] = useState<OrdemElement | "Todos">("Todos");
  const [ritualSearch, setRitualSearch] = useState("");
  const trainingBonus = getOrdemStartingTrainingBonus(nex, improvedAt35, improvedAt70);

  const maxLoad = calcOrdemMaxLoad(forAttr);
  const usedLoad = calcOrdemUsedLoad(selectedEquipment);
  const catLimits = getOrdemCategoryLimits(patente);
  const catCounts = useMemo(() => {
    const counts = { I: 0, II: 0, III: 0, IV: 0 };
    for (const item of selectedEquipment) {
      if (item.prestigeCategory !== "0") {
        counts[item.prestigeCategory] += Math.max(1, item.quantity || 1);
      }
    }
    return counts;
  }, [selectedEquipment]);

  const filteredRituals = useMemo(() => {
    const q = ritualSearch.trim().toLowerCase();
    return availableRituals
      .filter((r) => (elementFilter === "Todos" ? true : r.element === elementFilter))
      .filter((r) => (!q ? true : r.name.toLowerCase().includes(q)))
      .slice(0, 24);
  }, [availableRituals, elementFilter, ritualSearch]);

  return (
    <div className="space-y-6">
      {/* Perícias Treinadas */}
      <section className="space-y-3">
        <div className="ordem-dashed-box flex flex-wrap items-center justify-between gap-2 rounded p-3">
          <div>
            <p className="ordem-typewriter text-xs font-bold uppercase tracking-wider text-[#141311]">
              Perícias Treinadas ({classe})
            </p>
            <p className="text-[11px] text-[#4b453b]">
              Perícias da Origem já estão carimbadas. Escolha {skillTarget} perícia(s) livres.
            </p>
          </div>
          <span
            className={`ordem-typewriter rounded px-2.5 py-1 text-xs font-bold ${
              nonOriginTrainedCount === skillTarget
                ? "bg-[#141311] text-[#e3dac9]"
                : "border border-[#8f131b] bg-[#8f131b]/10 text-[#8f131b]"
            }`}
          >
            Classe + INT: {nonOriginTrainedCount} / {skillTarget}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {ORDEM_SKILLS.map((sk) => {
            const fromOrigin = originSkills.includes(sk);
            const active = selectedSkills.includes(sk);
            return (
              <button
                key={sk}
                type="button"
                disabled={fromOrigin}
                data-active={active}
                onClick={() => onToggleSkill(sk)}
                className="ordem-stamp-btn ordem-skill-btn flex min-h-11 min-w-0 items-center justify-between gap-1.5 rounded px-2.5 py-1.5 text-left text-xs font-medium disabled:opacity-90"
              >
                <span aria-hidden="true" className="ordem-skill-ink" />
                <span className="relative z-[1] min-w-0 truncate">{sk}</span>
                {fromOrigin ? (
                  <span className="ordem-typewriter relative z-[1] inline-flex shrink-0 items-center gap-1 rounded bg-[#141311]/20 px-1.5 py-0.5 text-[9px] font-bold uppercase">
                    Origem
                    <span className="font-mono-num">+{trainingBonus}</span>
                  </span>
                ) : active ? (
                  <span className="ordem-skill-bonus-badge relative z-[1] inline-flex shrink-0 items-center gap-1 rounded bg-[#f8f3eb]/20 px-1.5 py-0.5 font-mono-num text-[10px] font-bold">
                    <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                    +{trainingBonus}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {nex >= 35 ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              data-active={improvedAt35}
              onClick={onToggleImproved35}
              className="ordem-stamp-btn ordem-typewriter inline-flex min-h-11 items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold"
            >
              {improvedAt35 ? <CheckSquare className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
              Grau Veterano (+10) em NEX 35%
            </button>
            {nex >= 70 ? (
              <button
                type="button"
                data-active={improvedAt70}
                onClick={onToggleImproved70}
                className="ordem-stamp-btn ordem-typewriter inline-flex min-h-11 items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold"
              >
                {improvedAt70 ? <CheckSquare className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
                Grau Expert (+15) em NEX 70%
              </button>
            ) : null}
          </div>
        ) : null}
      </section>

      {/* Rituais Iniciais (Ocultista) */}
      {ritualAllowance.max > 0 ? (
        <section className="space-y-3">
          <div className="ordem-dashed-box flex flex-wrap items-center justify-between gap-2 rounded p-3">
            <span className="ordem-typewriter inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8f131b]">
              <Sparkles className="h-3.5 w-3.5" />
              Rituais Iniciais ({selectedRituals.length} / {ritualAllowance.max})
            </span>
            <input
              type="search"
              value={ritualSearch}
              onChange={(e) => setRitualSearch(e.target.value)}
              placeholder="Buscar ritual..."
              className="min-h-10 rounded border border-[#141311]/30 bg-[#e3dac9] px-3 text-xs text-[#141311] focus:border-[#8f131b] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["Todos", ...ORDEM_ELEMENTS.filter((e) => e !== "Nenhum")] as const).map((el) => {
              const icon = el === "Todos" ? null : getOrdemElementSymbolSrc(el, "light");
              return (
                <button
                  key={el}
                  type="button"
                  data-active={elementFilter === el}
                  onClick={() => setElementFilter(el)}
                  className="ordem-stamp-btn inline-flex min-h-10 items-center gap-1.5 rounded px-2.5 py-1 text-xs font-bold"
                >
                  {icon ? <img src={icon} alt="" className="h-4 w-4 object-contain" /> : null}
                  <span className="ordem-typewriter">{el}</span>
                </button>
              );
            })}
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRituals.map((ritual) => {
              const picked = selectedRituals.some((r) => r.name === ritual.name);
              const sym = getOrdemRitualSymbolSrc(ritual.name, ritual.element, "light");
              return (
                <button
                  key={ritual.id}
                  type="button"
                  data-selected={picked}
                  onClick={() => onToggleRitual(ritual)}
                  className="ordem-perforated-card flex min-h-16 items-center gap-2.5 rounded p-2.5 text-left"
                >
                  {sym ? (
                    <img
                      src={sym}
                      alt=""
                      className="h-10 w-10 shrink-0 object-contain opacity-90"
                    />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="ordem-typewriter truncate text-xs font-bold text-[#141311]">
                      {ritual.name}
                    </p>
                    <p className="text-[11px] text-[#4b453b]">
                      {ritual.element} · {ritual.circle}º Círculo · {ritual.costPe} PE
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Patente & Arsenal Inicial (Zero <select>) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="ordem-typewriter inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#141311]">
            <Package className="h-3.5 w-3.5 text-[#8f131b]" />
            Patente na Ordem & Equipamento Inicial
          </span>
          <span
            className={`ordem-typewriter rounded px-2.5 py-1 text-xs font-bold ${
              usedLoad > maxLoad
                ? "bg-[#8f131b] text-[#f8f3eb]"
                : "bg-[#141311]/10 text-[#141311]"
            }`}
          >
            Espaços: {usedLoad} / {maxLoad}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {ORDEM_PATENTES.map((p) => (
            <button
              key={p}
              type="button"
              data-active={patente === p}
              onClick={() => onSelectPatente(p)}
              className="ordem-stamp-btn ordem-typewriter min-h-11 rounded px-2.5 py-1.5 text-[11px] font-bold"
            >
              {p}
            </button>
          ))}
        </div>

        <div className="ordem-dashed-box flex flex-wrap gap-2 rounded px-3 py-2 text-[11px]">
          {(["I", "II", "III", "IV"] as const).map((cat) => {
            const over = catCounts[cat] > catLimits[cat];
            return (
              <span
                key={cat}
                className={`ordem-typewriter rounded px-2 py-0.5 font-bold ${
                  over ? "bg-[#8f131b] text-[#f8f3eb]" : "bg-[#141311]/10 text-[#141311]"
                }`}
              >
                Cat. {cat}: {catCounts[cat]}/{catLimits[cat]}
              </span>
            );
          })}
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ORDEM_STARTER_GEAR.map((item) => {
            const picked = selectedEquipment.some((eq) => eq.name === item.name);
            return (
              <button
                key={item.id}
                type="button"
                data-selected={picked}
                onClick={() => onToggleEquipment(item.id)}
                className="ordem-perforated-card flex min-h-14 items-center gap-2.5 rounded px-3 py-2 text-left"
              >
                <span className="ordem-punch-hole" aria-hidden="true">
                  {picked ? <span className="h-2 w-2 rounded-full bg-[#e3dac9]" /> : null}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="ordem-typewriter truncate text-xs font-bold text-[#141311]">
                      {item.name}
                    </span>
                    <span className="ordem-typewriter shrink-0 text-[10px] font-bold text-[#8f131b]">
                      Cat. {item.prestigeCategory} · {item.spaces} esp.
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[#4b453b]">{item.notes}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
