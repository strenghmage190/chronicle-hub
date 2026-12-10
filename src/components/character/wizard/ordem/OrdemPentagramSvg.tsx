"use client";

import { Brain, Eye, Flame, HeartPulse, Minus, Plus, Zap } from "lucide-react";
import type { OrdemAttributeKey } from "@/lib/systems/ordem";

interface OrdemPentagramSvgProps {
  attributes: Record<OrdemAttributeKey, number>;
  editable?: boolean;
  maxAttr?: number;
  onChange?: (key: OrdemAttributeKey, nextValue: number) => void;
  compact?: boolean;
}

const VERTICES: Array<{
  key: OrdemAttributeKey;
  short: string;
  label: string;
  x: number;
  y: number;
  Icon: typeof Zap;
}> = [
  { key: "agi", short: "AGI", label: "Agilidade", x: 180, y: 38, Icon: Zap },
  { key: "int", short: "INT", label: "Intelecto", x: 316, y: 136, Icon: Brain },
  { key: "vig", short: "VIG", label: "Vigor", x: 264, y: 292, Icon: HeartPulse },
  { key: "pre", short: "PRE", label: "Presença", x: 96, y: 292, Icon: Eye },
  { key: "for", short: "FOR", label: "Força", x: 44, y: 136, Icon: Flame },
];

export function OrdemPentagramSvg({
  attributes,
  editable = false,
  maxAttr = 5,
  onChange,
  compact = false,
}: OrdemPentagramSvgProps) {
  // Pentagram star order: AGI -> VIG -> FOR -> INT -> PRE -> AGI
  const starPath = "M 180 38 L 264 292 L 44 136 L 316 136 L 96 292 Z";
  const outerPentagon = "M 180 38 L 316 136 L 264 292 L 96 292 L 44 136 Z";

  return (
    <div className={compact ? "relative mx-auto w-full max-w-[270px]" : "relative mx-auto w-full max-w-[360px]"}>
      <svg
        viewBox="0 0 360 330"
        className="h-auto w-full select-none"
        role="img"
        aria-label="Pentagrama de Atributos da Ordo Realitas"
      >
        {/* Outer ritual ring */}
        <circle
          cx="180"
          cy="176"
          r="142"
          fill="none"
          stroke="rgba(20, 19, 17, 0.22)"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <circle
          cx="180"
          cy="176"
          r="128"
          fill="none"
          stroke="rgba(20, 19, 17, 0.14)"
          strokeWidth="1"
        />

        {/* Pentagon perimeter */}
        <path
          d={outerPentagon}
          fill="rgba(20, 19, 17, 0.03)"
          stroke="rgba(20, 19, 17, 0.35)"
          strokeWidth="1.4"
        />

        {/* 5-point pentagram star */}
        <path
          d={starPath}
          fill="none"
          stroke="#141311"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Center seal */}
        <circle cx="180" cy="176" r="24" fill="#ddd3c0" stroke="#141311" strokeWidth="1.5" />
        <text
          x="180"
          y="174"
          textAnchor="middle"
          className="ordem-typewriter fill-[#141311] text-[10px] font-bold tracking-widest"
        >
          ATRIB
        </text>
        <text
          x="180"
          y="186"
          textAnchor="middle"
          className="ordem-typewriter fill-[#8f131b] text-[9px] font-bold"
        >
          ORDO
        </text>
      </svg>

      {/* Interactive Vertex Nodes */}
      {VERTICES.map(({ key, short, label, x, y, Icon }) => {
        const val = attributes[key] ?? 1;
        const leftPct = (x / 360) * 100;
        const topPct = (y / 330) * 100;

        return (
          <div
            key={key}
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            <div className="flex flex-col items-center">
              <div
                className={
                  compact
                    ? "flex h-12 w-12 flex-col items-center justify-center rounded-full border-2 border-[#141311] bg-[#e3dac9] shadow-sm"
                    : "flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-[#141311] bg-[#e3dac9] shadow-md sm:h-16 sm:w-16"
                }
              >
                <div className="flex items-center gap-0.5 text-[9px] font-bold tracking-wider text-[#4b453b]">
                  <Icon className="h-2.5 w-2.5 text-[#8f131b]" aria-hidden="true" />
                  <span className="ordem-typewriter">{short}</span>
                </div>
                <span className="font-mono-num text-lg font-extrabold leading-none text-[#141311] sm:text-xl">
                  {val}
                </span>
              </div>

              {editable && onChange ? (
                <div className="mt-1 flex items-center gap-1 rounded-full border border-[#141311]/35 bg-[#e3dac9]/95 px-1 py-0.5 shadow-sm">
                  <button
                    type="button"
                    aria-label={`Diminuir ${label}`}
                    disabled={val <= 0}
                    onClick={() => onChange(key, Math.max(0, val - 1))}
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[#141311] transition hover:bg-[#141311]/10 disabled:opacity-30"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Aumentar ${label}`}
                    disabled={val >= maxAttr}
                    onClick={() => onChange(key, Math.min(maxAttr, val + 1))}
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[#141311] transition hover:bg-[#141311]/10 disabled:opacity-30"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
