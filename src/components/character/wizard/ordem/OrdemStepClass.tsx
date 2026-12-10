"use client";

import { Lock } from "lucide-react";
import { useState } from "react";
import {
  ORDEM_CLASSES,
  ORDEM_ELEMENTS,
  ORDEM_TRILHAS_BY_CLASS,
  type OrdemClass,
  type OrdemElement,
} from "@/lib/systems/ordem";
import { getOrdemElementSymbolSrc } from "@/lib/systems/ordemAssets";
import { ORDEM_CLASS_METADATA } from "@/lib/systems/ordemCatalogData";

interface OrdemStepClassProps {
  classe: OrdemClass;
  trilha: string;
  nex: number;
  survivorStage: number;
  usePd: boolean;
  affinity: Exclude<OrdemElement, "Nenhum"> | "";
  onSelectClass: (cls: OrdemClass) => void;
  onSelectTrilha: (trilha: string) => void;
  onSelectAffinity: (affinity: Exclude<OrdemElement, "Nenhum"> | "") => void;
}

type ClassSubTab = "progressao" | "habilidades" | "trilhas";

export function OrdemStepClass({
  classe,
  trilha,
  nex,
  survivorStage,
  usePd,
  affinity,
  onSelectClass,
  onSelectTrilha,
  onSelectAffinity,
}: OrdemStepClassProps) {
  const [subTab, setSubTab] = useState<ClassSubTab>("progressao");
  const meta = ORDEM_CLASS_METADATA[classe];
  const trilhas = ORDEM_TRILHAS_BY_CLASS[classe] ?? [];
  const trilhaUnlocked = classe === "Sobrevivente" ? survivorStage >= 2 : nex >= 10;
  const affinityUnlocked = classe !== "Sobrevivente" && nex >= 50;

  return (
    <div className="space-y-5">
      {/* 4 Botões Carimbo no Topo */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ORDEM_CLASSES.map((cls) => (
          <button
            key={cls}
            type="button"
            data-active={classe === cls}
            onClick={() => onSelectClass(cls)}
            className="ordem-stamp-btn ordem-typewriter min-h-12 rounded px-3 py-2 text-xs font-bold tracking-wider uppercase"
          >
            {cls}
          </button>
        ))}
      </div>

      {/* Bloco de Fórmulas em Caixas Pontilhadas */}
      <section className="space-y-3">
        <p className="text-xs italic text-[#4b453b]">{meta.tagline}</p>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="ordem-dashed-box rounded p-3">
            <p className="ordem-typewriter text-[10px] uppercase tracking-wider text-[#8f131b]">
              Pontos de Vida (PV)
            </p>
            <p className="ordem-typewriter mt-1 text-xs font-bold text-[#141311]">{meta.pvFormula}</p>
          </div>

          {usePd ? (
            <div className="ordem-dashed-box rounded p-3 sm:col-span-1">
              <p className="ordem-typewriter text-[10px] uppercase tracking-wider text-[#8f131b]">
                Pontos de Determinação (PD)
              </p>
              <p className="ordem-typewriter mt-1 text-xs font-bold text-[#141311]">{meta.pdFormula}</p>
            </div>
          ) : (
            <>
              <div className="ordem-dashed-box rounded p-3">
                <p className="ordem-typewriter text-[10px] uppercase tracking-wider text-[#8f131b]">
                  Pontos de Esforço (PE)
                </p>
                <p className="ordem-typewriter mt-1 text-xs font-bold text-[#141311]">{meta.peFormula}</p>
              </div>
              <div className="ordem-dashed-box rounded p-3">
                <p className="ordem-typewriter text-[10px] uppercase tracking-wider text-[#8f131b]">
                  Sanidade (SAN)
                </p>
                <p className="ordem-typewriter mt-1 text-xs font-bold text-[#141311]">{meta.sanFormula}</p>
              </div>
            </>
          )}

          <div className="ordem-dashed-box rounded p-3">
            <p className="ordem-typewriter text-[10px] uppercase tracking-wider text-[#8f131b]">
              Perícias & Proficiências
            </p>
            <p className="mt-1 text-[11px] font-semibold text-[#141311]">{meta.skillsFormula}</p>
            <p className="mt-0.5 text-[11px] text-[#4b453b]">{meta.proficiencies}</p>
          </div>
        </div>
      </section>

      {/* 3 Sub-Abas Internas */}
      <div className="flex flex-wrap gap-1.5 border-b border-dashed border-[#141311]/30 pb-2.5">
        {(
          [
            { id: "progressao", label: "PROGRESSÃO" },
            { id: "habilidades", label: "HABILIDADES" },
            { id: "trilhas", label: "TRILHAS" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-active={subTab === tab.id}
            onClick={() => setSubTab(tab.id)}
            className="ordem-stamp-btn ordem-typewriter min-h-11 rounded px-4 py-1.5 text-xs font-bold"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Conteúdo das Sub-Abas */}
      {subTab === "progressao" ? (
        <div className="ordem-dashed-box overflow-x-auto rounded">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#141311]/25 bg-[#141311]/8">
                <th className="ordem-typewriter px-3 py-2 font-bold text-[#141311]">
                  {classe === "Sobrevivente" ? "Estágio" : "NEX"}
                </th>
                <th className="ordem-typewriter px-3 py-2 font-bold text-[#141311]">
                  Habilidades & Marcos Desbloqueados
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dashed divide-[#141311]/18">
              {meta.progression.map((row) => {
                const isCurrent =
                  classe === "Sobrevivente" ? row.nexValue === survivorStage : row.nexValue === nex;
                return (
                  <tr
                    key={row.level}
                    className={
                      isCurrent
                        ? "bg-[#8f131b]/14 font-bold text-[#141311]"
                        : "text-[#4b453b]"
                    }
                  >
                    <td className="ordem-typewriter whitespace-nowrap px-3 py-2 text-[#141311]">
                      {isCurrent ? `▶ ${row.level}` : row.level}
                    </td>
                    <td className="px-3 py-2">{row.features}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {subTab === "habilidades" ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {meta.abilities.map((ab) => (
            <div key={ab.name} className="ordem-perforated-card rounded p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="ordem-typewriter text-xs font-bold text-[#141311]">{ab.name}</span>
                <span className="ordem-typewriter rounded bg-[#141311] px-2 py-0.5 text-[10px] font-bold text-[#e3dac9]">
                  {ab.nex}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4b453b]">{ab.description}</p>
            </div>
          ))}
        </div>
      ) : null}

      {subTab === "trilhas" ? (
        <div className="space-y-4">
          {!trilhaUnlocked ? (
            <div className="ordem-dashed-box flex items-center gap-2.5 rounded p-3 text-xs text-[#4b453b]">
              <Lock className="h-4 w-4 shrink-0 text-[#8f131b]" />
              <span>
                {classe === "Sobrevivente"
                  ? "Trilhas de Sobrevivente são desbloqueadas a partir do Estágio 2."
                  : "Trilhas de Classe são desbloqueadas a partir de NEX 10%."}
              </span>
            </div>
          ) : null}

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {trilhas.map((t) => {
              const selected = trilha === t;
              return (
                <button
                  key={t}
                  type="button"
                  disabled={!trilhaUnlocked}
                  data-selected={selected}
                  onClick={() => onSelectTrilha(selected ? "" : t)}
                  className="ordem-perforated-card flex min-h-12 items-center gap-3 rounded px-3.5 py-2.5 text-left disabled:opacity-45"
                >
                  <span className="ordem-punch-hole" aria-hidden="true">
                    {selected ? <span className="h-2 w-2 rounded-full bg-[#e3dac9]" /> : null}
                  </span>
                  <span className="ordem-typewriter text-xs font-bold text-[#141311]">{t}</span>
                </button>
              );
            })}
          </div>

          {/* Afinidade Elemental (NEX >= 50%) */}
          {affinityUnlocked ? (
            <div className="ordem-dashed-box space-y-2.5 rounded p-3.5">
              <p className="ordem-typewriter text-xs font-bold uppercase tracking-wider text-[#8f131b]">
                Afinidade Elemental (NEX 50%+)
              </p>
              <div className="flex flex-wrap gap-2">
                {ORDEM_ELEMENTS.filter((el) => el !== "Nenhum").map((el) => {
                  const active = affinity === el;
                  const src = getOrdemElementSymbolSrc(el, "light");
                  return (
                    <button
                      key={el}
                      type="button"
                      data-active={active}
                      onClick={() => onSelectAffinity(active ? "" : el)}
                      className="ordem-stamp-btn inline-flex min-h-11 items-center gap-2 rounded px-3 py-1.5 text-xs font-bold"
                    >
                      {src ? <img src={src} alt="" className="h-5 w-5 object-contain" /> : null}
                      <span className="ordem-typewriter">{el}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
