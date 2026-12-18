"use client";

import { AlertTriangle, CheckSquare, Square } from "lucide-react";
import { ORDEM_BRAND_ASSETS } from "@/lib/systems/ordemAssets";
import { ORDEM_VALID_NEX } from "@/lib/systems/wizardRules";
import type { OrdemOptionalRules } from "@/lib/systems/ordem";
import { getOrdemNexExposureTier } from "./ordemWizardMotion";

interface OrdemStepIntroProps {
  name: string;
  playerName: string;
  protocolNumber: string;
  nex: number;
  survivorStage: number;
  optionalRules: OrdemOptionalRules;
  onNameChange: (val: string) => void;
  onPlayerNameChange: (val: string) => void;
  onNexChange: (nex: number) => void;
  onSurvivorStageChange: (stage: number) => void;
  onToggleOptionalRule: (key: keyof OrdemOptionalRules) => void;
}

const DIRECTIVES = [
  "Eliminar ameaças sobrenaturais antes que rompam a Membrana.",
  "Apoiar as equipes de campo com sigilo, logística e cobertura.",
  "Registrar tudo* — mesmo o que desafia a razão ou a sanidade.",
  "Desmantelar grupos ocultistas e conter artefatos anômalos.",
  "Proteger civis da verdade sempre que a exposição for evitável.",
];

const OPTIONAL_RULES_LIST: Array<{
  key: keyof OrdemOptionalRules;
  label: string;
  note: string;
}> = [
  {
    key: "nexAndXp",
    label: "NEX & Experiência",
    note: "Separa exposição paranormal de evolução de nível por missões.",
  },
  {
    key: "determinationPoints",
    label: "Sobrevivendo ao Horror (PD)",
    note: "Unifica Sanidade e Pontos de Esforço em Pontos de Determinação.",
  },
  {
    key: "ammoTracking",
    label: "Contagem de Munição",
    note: "Controle rígido de cartuchos, pentes e recargas em campo.",
  },
];

export function OrdemStepIntro({
  name,
  playerName,
  protocolNumber,
  nex,
  survivorStage,
  optionalRules,
  onNameChange,
  onPlayerNameChange,
  onNexChange,
  onSurvivorStageChange,
  onToggleOptionalRule,
}: OrdemStepIntroProps) {
  const nexTier = getOrdemNexExposureTier(nex);

  return (
    <div className="space-y-6">
      {/* Termo de Boas-Vindas */}
      <section className="ordem-dashed-box rounded-md p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <p className="ordem-typewriter text-xs uppercase tracking-[0.18em] text-[#8f131b]">
              MEMORANDO DE ADMISSÃO ·{" "}
              <span className="ordem-doc-glitch" data-nex-tier={nexTier}>
                DOC. {protocolNumber}
              </span>
            </p>
            <h2 className="ordem-typewriter text-xl font-bold text-[#141311] sm:text-2xl">
              Termo de Boas-Vindas da Ordo Realitas
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[#4b453b]">
              Ao abrir este dossiê confidencial, o(a) recrutado(a) reconhece a existência do Outro Lado e
              compromete-se com as cinco diretrizes fundamentais da Ordem:
            </p>
          </div>
          <img
            src={ORDEM_BRAND_ASSETS.ordoLogo}
            alt="Brasão da Ordo Realitas"
            className="h-14 w-auto shrink-0 object-contain opacity-90 drop-shadow-sm"
          />
        </div>

        <ol className="mt-4 grid gap-2 sm:grid-cols-2">
          {DIRECTIVES.map((item, idx) => (
            <li
              key={item}
              className="flex items-start gap-2.5 rounded border border-[#141311]/18 bg-[#e3dac9]/65 px-3 py-2 text-xs leading-snug text-[#141311]"
            >
              <span className="ordem-typewriter inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-[#141311] text-[11px] font-bold text-[#e3dac9]">
                {idx + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Identificação Básica */}
      <section className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="ordem-typewriter text-xs uppercase tracking-wider text-[#4b453b]">
            Nome do Agente *
          </span>
          <input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Ex.: Arthur Cervero"
            className="ordem-typewriter min-h-11 w-full border-b-2 border-dashed border-[#141311]/45 bg-[#e3dac9]/50 px-3 py-2 text-sm text-[#141311] placeholder:text-[#4b453b]/55 focus:border-[#8f131b] focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="ordem-typewriter text-xs uppercase tracking-wider text-[#4b453b]">
            Jogador / Responsável
          </span>
          <input
            type="text"
            value={playerName}
            onChange={(e) => onPlayerNameChange(e.target.value)}
            placeholder="Seu nome"
            className="ordem-typewriter min-h-11 w-full border-b-2 border-dashed border-[#141311]/45 bg-[#e3dac9]/50 px-3 py-2 text-sm text-[#141311] placeholder:text-[#4b453b]/55 focus:border-[#8f131b] focus:outline-none"
          />
        </label>
      </section>

      {/* Seletor Tátil de NEX Inicial (Zero <select>) */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="ordem-typewriter text-xs uppercase tracking-wider text-[#4b453b]">
            Nível de Exposição Paranormal (NEX Inicial)
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {nexTier === "clean" && nex > 0 ? (
              <span className="ordem-typewriter rounded border border-[#141311]/35 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#141311]">
                RECRUTA
              </span>
            ) : null}
            {nexTier === "strained" ? (
              <span className="ordem-typewriter rounded border border-[#8f131b]/45 bg-[#8f131b]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8f131b]">
                EXPOSIÇÃO MODERADA
              </span>
            ) : null}
            {nexTier === "high" ? (
              <span className="ordem-typewriter inline-flex items-center gap-1 rounded bg-[#8f131b] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f8f3eb]">
                <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                EXPOSIÇÃO PARANORMAL ELEVADA
              </span>
            ) : null}
            <span className="ordem-typewriter rounded bg-[#141311] px-2 py-0.5 text-xs font-bold text-[#e3dac9]">
              {nex === 0 ? `0% · Sobrevivente (Estágio ${survivorStage})` : `${nex}% NEX`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ORDEM_VALID_NEX.map((value) => {
            const active = nex === value;
            return (
              <button
                key={value}
                type="button"
                data-active={active}
                onClick={() => onNexChange(value)}
                className="ordem-stamp-btn ordem-typewriter min-h-11 rounded px-2.5 py-1.5 text-xs font-bold"
              >
                {value === 0 ? "0% Sobrevivente" : `${value}%`}
              </button>
            );
          })}
        </div>

        {nex === 0 ? (
          <div className="ordem-dashed-box mt-3 rounded-md p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="ordem-typewriter text-xs font-bold uppercase tracking-wider text-[#8f131b]">
                Estágio de Sobrevivente (Sobrevivendo ao Horror)
              </span>
              <span className="text-xs text-[#4b453b]">
                Cada estágio concede +2+VIG PV e +2+PRE PD/PE
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((stage) => (
                <button
                  key={stage}
                  type="button"
                  data-active={survivorStage === stage}
                  onClick={() => onSurvivorStageChange(stage)}
                  className="ordem-stamp-btn ordem-typewriter min-h-11 rounded px-3.5 py-1.5 text-xs font-bold"
                >
                  Estágio {stage}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* Regras Opcionais (Caneta / Carimbo) */}
      <section className="space-y-2.5">
        <span className="ordem-typewriter text-xs uppercase tracking-wider text-[#4b453b]">
          Regras Opcionais da Operação
        </span>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {OPTIONAL_RULES_LIST.map((rule) => {
            const checked = Boolean(optionalRules[rule.key]);
            return (
              <button
                key={rule.key}
                type="button"
                aria-pressed={checked}
                onClick={() => onToggleOptionalRule(rule.key)}
                className="ordem-perforated-card flex min-h-11 items-start gap-2.5 rounded p-3 text-left"
                data-selected={checked}
              >
                {checked ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#8f131b]" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#4b453b]" />
                )}
                <div className="min-w-0">
                  <p className="ordem-typewriter text-xs font-bold text-[#141311]">{rule.label}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#4b453b]">{rule.note}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
