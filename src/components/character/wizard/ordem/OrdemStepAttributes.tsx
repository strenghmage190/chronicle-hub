"use client";

import { Brain, Eye, Flame, HeartPulse, RotateCcw, Zap } from "lucide-react";
import type { OrdemAttributeKey } from "@/lib/systems/ordem";
import { OrdemPentagramSvg } from "./OrdemPentagramSvg";

interface OrdemStepAttributesProps {
  attributes: Record<OrdemAttributeKey, number>;
  budget: number;
  remaining: number;
  maxAttr: number;
  zeroedCount: number;
  onChange: (key: OrdemAttributeKey, value: number) => void;
  onReset: () => void;
}

const LEGEND = [
  {
    key: "agi" as const,
    short: "AGI",
    name: "Agilidade",
    Icon: Zap,
    desc: "Coordenação motora, velocidade e reflexos. Base de Defesa, Acrobacia, Crime, Furtividade, Iniciativa, Pilotagem, Pontaria e Reflexos.",
  },
  {
    key: "for" as const,
    short: "FOR",
    name: "Força",
    Icon: Flame,
    desc: "Potência muscular e capacidade de carga (FOR × 5 espaços). Base de Atletismo, Luta e dano corpo a corpo.",
  },
  {
    key: "int" as const,
    short: "INT",
    name: "Intelecto",
    Icon: Brain,
    desc: "Raciocínio, memória e erudição. Concede perícias treinadas extras e rege Atualidades, Ciências, Investigação, Medicina, Ocultismo, Profissão, Sobrevivência, Tática e Tecnologia.",
  },
  {
    key: "pre" as const,
    short: "PRE",
    name: "Presença",
    Icon: Eye,
    desc: "Força de vontade, magnetismo e foco paranormal. Soma nos Pontos de Esforço/Determinação e rege Adestramento, Artes, Diplomacia, Enganação, Intimidação, Intuição, Percepção, Religião e Vontade.",
  },
  {
    key: "vig" as const,
    short: "VIG",
    name: "Vigor",
    Icon: HeartPulse,
    desc: "Saúde e resistência física. Soma diretamente nos Pontos de Vida por nível de NEX/Estágio e rege Fortitude.",
  },
];

export function OrdemStepAttributes({
  attributes,
  budget,
  remaining,
  maxAttr,
  zeroedCount,
  onChange,
  onReset,
}: OrdemStepAttributesProps) {
  return (
    <div className="space-y-6">
      <div className="ordem-dashed-box flex flex-wrap items-center justify-between gap-3 rounded-md px-4 py-3">
        <div>
          <p className="ordem-typewriter text-xs uppercase tracking-wider text-[#4b453b]">
            Avaliação Física e Psíquica
          </p>
          <p className="text-xs text-[#4b453b]">
            Todos iniciam em <strong className="text-[#141311]">1</strong>. Orçamento:{" "}
            <strong className="text-[#141311]">{budget} pontos</strong> (limite{" "}
            <strong className="text-[#141311]">{maxAttr}</strong>). Reduzir 1 atributo a{" "}
            <strong className="text-[#141311]">0</strong> concede +1 ponto.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`ordem-typewriter rounded px-3 py-1.5 text-xs font-bold ${
              remaining === 0
                ? "bg-[#141311] text-[#e3dac9]"
                : remaining > 0
                  ? "border border-[#8f131b] bg-[#8f131b]/10 text-[#8f131b]"
                  : "bg-[#8f131b] text-[#f8f3eb]"
            }`}
          >
            Restantes: {remaining} pt(s)
          </span>
          <button
            type="button"
            onClick={onReset}
            className="ordem-stamp-btn inline-flex min-h-11 items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Resetar
          </button>
        </div>
      </div>

      {zeroedCount > 1 ? (
        <p className="rounded border border-[#8f131b] bg-[#8f131b]/10 px-3 py-2 text-xs font-semibold text-[#8f131b]">
          Atenção: a regra oficial permite zerar no máximo 1 atributo para ganhar +1 ponto.
        </p>
      ) : null}

      {/* Pentagrama Interativo */}
      <div className="py-2">
        <OrdemPentagramSvg
          attributes={attributes}
          editable
          maxAttr={maxAttr}
          onChange={onChange}
        />
      </div>

      {/* Legenda Editorial dos 5 Atributos */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {LEGEND.map(({ key, short, name, Icon, desc }) => (
          <div
            key={key}
            className="rounded border border-[#141311]/22 bg-[#e3dac9]/70 p-3 text-left"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="ordem-typewriter inline-flex items-center gap-1 text-xs font-bold text-[#141311]">
                <Icon className="h-3.5 w-3.5 text-[#8f131b]" />
                {short} · {name}
              </span>
              <span className="font-mono-num text-sm font-bold text-[#8f131b]">
                {attributes[key]}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-[#4b453b]">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
