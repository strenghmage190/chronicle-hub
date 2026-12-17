"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { ORDEM_SKILLS, type OrdemSkillName } from "@/lib/systems/ordem";
import type { OrdemOriginCollection } from "@/lib/systems/ordemCatalogData";

export interface OrdemOriginEntry {
  name: string;
  collection: OrdemOriginCollection | "homebrew";
  skills: OrdemSkillName[];
  powerName: string;
  powerDesc: string;
  summary: string;
}

interface OrdemStepOriginsProps {
  origins: OrdemOriginEntry[];
  selectedOrigin: string;
  amnesicoSkills: [OrdemSkillName, OrdemSkillName];
  onSelectOrigin: (name: string) => void;
  onChangeAmnesicoSkill: (slot: 0 | 1, skill: OrdemSkillName) => void;
}

const COLLECTION_TABS: Array<{ id: OrdemOriginCollection | "homebrew"; label: string }> = [
  { id: "livro_base", label: "Livro Base" },
  { id: "sobrevivendo_ao_horror", label: "Sobrevivendo ao Horror" },
  { id: "homebrew", label: "Homebrew / Sua Origem" },
];

export function OrdemStepOrigins({
  origins,
  selectedOrigin,
  amnesicoSkills,
  onSelectOrigin,
  onChangeAmnesicoSkill,
}: OrdemStepOriginsProps) {
  const [collection, setCollection] = useState<OrdemOriginCollection | "homebrew">("livro_base");
  const [query, setQuery] = useState("");
  const [amnesicoSlot, setAmnesicoSlot] = useState<0 | 1>(0);

  const selected = useMemo(
    () => origins.find((o) => o.name === selectedOrigin) ?? null,
    [origins, selectedOrigin]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return origins.filter((o) => {
      if (o.collection !== collection) return false;
      if (!q) return true;
      return (
        o.name.toLowerCase().includes(q) ||
        o.powerName.toLowerCase().includes(q) ||
        o.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [origins, collection, query]);

  return (
    <div className="space-y-5">
      {/* Abas de Coleção + Busca */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {COLLECTION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-active={collection === tab.id}
              onClick={() => setCollection(tab.id)}
              className="ordem-stamp-btn ordem-typewriter min-h-11 rounded px-3 py-1.5 text-xs font-bold"
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="relative block sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4b453b]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar origem ou perícia..."
            className="min-h-11 w-full rounded border border-[#141311]/30 bg-[#e3dac9]/80 pl-9 pr-3 text-xs text-[#141311] placeholder:text-[#4b453b]/60 focus:border-[#8f131b] focus:outline-none"
          />
        </label>
      </div>

      {/* Folha de Leitura Datilografada (Topo) */}
      <section className="ordem-dashed-box rounded-md p-4">
        {!selected ? (
          <div className="py-4 text-center">
            <p className="ordem-typewriter text-sm font-bold tracking-widest text-[#8f131b]">
              [ORIGEM NÃO SELECIONADA]
            </p>
            <p className="mt-1 text-xs text-[#4b453b]">
              Selecione uma ficha perfurada abaixo para consultar antecedentes, perícias e poder de origem.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="ordem-typewriter text-[11px] uppercase tracking-widest text-[#8f131b]">
                  REGISTRO DE ANTECEDENTE ·{" "}
                  {selected.collection === "sobrevivendo_ao_horror"
                    ? "SOBREVIVENDO AO HORROR"
                    : selected.collection === "homebrew"
                      ? "HOMEBREW"
                      : "LIVRO BASE"}
                </p>
                <h3 className="ordem-typewriter text-lg font-bold text-[#141311]">{selected.name}</h3>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  key={`stamp-${selected.name}`}
                  className="ordem-origin-stamp-in ordem-typewriter rounded border border-[#8f131b] bg-[#8f131b]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8f131b]"
                >
                  ORIGEM SELECIONADA
                </span>
                {(selected.name === "Amnésico" ? amnesicoSkills : selected.skills).map((sk) => (
                  <span
                    key={sk}
                    className="ordem-typewriter rounded bg-[#141311] px-2.5 py-1 text-[11px] font-bold text-[#e3dac9]"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            <p className="ordem-typewriter text-xs leading-relaxed text-[#4b453b]">
              {selected.summary}
            </p>

            <div className="relative overflow-hidden rounded border border-[#141311]/20 bg-[#e3dac9]/70 p-3">
              <div
                key={`redaction-${selected.name}`}
                aria-hidden="true"
                className="ordem-redaction-bar"
              />
              <p className="ordem-typewriter text-xs font-bold text-[#8f131b]">
                Poder de Origem — {selected.powerName}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#141311]">{selected.powerDesc}</p>
            </div>

            {selected.name === "Amnésico" ? (
              <div className="space-y-2 rounded border border-dashed border-[#8f131b]/50 bg-[#e3dac9]/60 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="ordem-typewriter text-xs font-bold text-[#8f131b]">
                    Lembranças Fragmentadas (Escolha 2 Perícias)
                  </span>
                  <div className="flex gap-1.5">
                    {([0, 1] as const).map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        data-active={amnesicoSlot === slot}
                        onClick={() => setAmnesicoSlot(slot)}
                        className="ordem-stamp-btn ordem-typewriter min-h-9 rounded px-2.5 py-1 text-[11px] font-bold"
                      >
                        Slot {slot + 1}: {amnesicoSkills[slot]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex max-h-36 flex-wrap gap-1 overflow-y-auto pt-1">
                  {ORDEM_SKILLS.map((sk) => {
                    const isPicked = amnesicoSkills.includes(sk);
                    const isCurrent = amnesicoSkills[amnesicoSlot] === sk;
                    return (
                      <button
                        key={sk}
                        type="button"
                        disabled={isPicked && !isCurrent}
                        data-active={isCurrent}
                        onClick={() => onChangeAmnesicoSkill(amnesicoSlot, sk)}
                        className="ordem-stamp-btn min-h-8 rounded px-2 py-1 text-[11px] font-medium disabled:opacity-35"
                      >
                        {sk}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </section>

      {/* Grade de Fichas Perfuradas (2 colunas) */}
      {filtered.length === 0 ? (
        <div className="ordem-dashed-box rounded-md p-6 text-center text-xs text-[#4b453b]">
          Nenhuma origem encontrada nesta coleção para o filtro informado.
        </div>
      ) : (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {filtered.map((origin) => {
            const isSelected = origin.name === selectedOrigin;
            return (
              <button
                key={origin.name}
                type="button"
                data-selected={isSelected}
                onClick={() => onSelectOrigin(origin.name)}
                className="ordem-perforated-card flex min-h-14 items-center gap-3 rounded-md px-3.5 py-2.5 text-left"
              >
                <span className="ordem-punch-hole" aria-hidden="true">
                  {isSelected ? <span className="h-2 w-2 rounded-full bg-[#e3dac9]" /> : null}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="ordem-typewriter truncate text-sm font-bold text-[#141311]">
                      {origin.name}
                    </span>
                    <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#8f131b]">
                      {origin.powerName}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[#4b453b]">
                    {origin.name === "Amnésico"
                      ? "2 perícias livres à escolha"
                      : origin.skills.join(" · ")}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
