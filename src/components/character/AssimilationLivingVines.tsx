"use client";

import type { CSSProperties } from "react";

interface AssimilationLivingVinesProps {
  assimilationLevel: number;
  enabled: boolean;
}

const SPORE_PARTICLES = [
  { left: "2.5%", dur: "10.5s", delay: "0s", size: 4 },
  { left: "5.8%", dur: "13s", delay: "2.4s", size: 3 },
  { left: "9.2%", dur: "11.8s", delay: "5.1s", size: 5 },
  { left: "13%", dur: "14s", delay: "1.2s", size: 3 },
  { left: "86.5%", dur: "12.4s", delay: "0.7s", size: 4 },
  { left: "90.1%", dur: "10.2s", delay: "3.5s", size: 5 },
  { left: "93.8%", dur: "13.5s", delay: "1.9s", size: 3 },
  { left: "96.5%", dur: "11.1s", delay: "4.6s", size: 4 },
  { left: "18%", dur: "15s", delay: "6.2s", size: 3 },
  { left: "81%", dur: "14.5s", delay: "2.8s", size: 3 },
];

function getGrowthPercent(level: number): number {
  const clamped = Math.max(0, Math.min(10, level));
  if (clamped === 0) return 0;
  if (clamped <= 2) return 15;
  if (clamped <= 5) return 55;
  if (clamped <= 8) return 85;
  return 100;
}

/**
 * Camada orgânica reativa ao nível de Assimilação (1..10).
 * Combina overlay botânico, trilhas SVG de vinhas/raízes laterais e esporos bioluminescentes.
 */
export function AssimilationLivingVines({
  assimilationLevel,
  enabled,
}: AssimilationLivingVinesProps) {
  if (!enabled || assimilationLevel <= 0) return null;

  const growthPercent = getGrowthPercent(assimilationLevel);
  const clipTop = Math.max(0, 100 - growthPercent);
  const pathLength = 1200;
  const dashOffset = Math.round(pathLength * (1 - growthPercent / 100));
  const showSpores = assimilationLevel >= 6;
  const showPulse = assimilationLevel >= 9;

  return (
    <div
      aria-hidden="true"
      className="assim-vines-layer no-print pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      {/* Overlay de vinhas fotorealistas nas bordas com blend screen */}
      <div
        className="absolute inset-0 transition-[clip-path,opacity] duration-700 ease-out"
        style={{
          clipPath: `inset(${clipTop}% 0 0 0)`,
          opacity: Math.min(0.82, 0.28 + assimilationLevel * 0.055),
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/assimilacao/scenes/vines-frame-overlay.png"
          alt=""
          className="h-full w-full object-cover mix-blend-screen"
        />
      </div>

      {/* Trilha SVG Esquerda */}
      <svg
        viewBox="0 0 120 900"
        preserveAspectRatio="none"
        className="absolute inset-y-0 left-0 h-full w-16 opacity-80 sm:w-24"
      >
        <path
          d="M18 900 C24 810, 6 730, 26 640 C46 550, 12 460, 30 370 C44 290, 14 200, 28 110 C36 60, 16 25, 22 0"
          fill="none"
          stroke="#52b788"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
        <path
          d="M6 900 C10 830, 34 770, 14 690 C2 620, 36 530, 16 440 C4 360, 34 270, 14 170 C6 105, 24 45, 10 0"
          fill="none"
          stroke="#84cc16"
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={Math.min(pathLength, dashOffset + 90)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>

      {/* Trilha SVG Direita */}
      <svg
        viewBox="0 0 120 900"
        preserveAspectRatio="none"
        className="absolute inset-y-0 right-0 h-full w-16 opacity-80 sm:w-24"
      >
        <path
          d="M102 900 C94 805, 114 725, 92 635 C72 545, 108 455, 88 365 C74 285, 106 195, 92 105 C84 55, 104 20, 98 0"
          fill="none"
          stroke="#52b788"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
        <path
          d="M114 900 C110 825, 86 765, 106 685 C118 615, 84 525, 104 435 C116 355, 86 265, 106 165 C114 100, 96 40, 110 0"
          fill="none"
          stroke="#84cc16"
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={Math.min(pathLength, dashOffset + 90)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>

      {/* Esporos Bioluminescentes (Nível 6+) */}
      {showSpores
        ? SPORE_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="assim-spore-dot absolute bottom-0 rounded-full"
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  background: idx % 2 === 0 ? "#84cc16" : "#52b788",
                  boxShadow: "0 0 8px rgba(132, 204, 22, 0.75)",
                  "--spore-dur": p.dur,
                  "--spore-delay": p.delay,
                } as CSSProperties
              }
            />
          ))
        : null}

      {/* Pulso de Micélio no Perímetro (Nível 9-10) */}
      {showPulse ? (
        <div
          className="assim-mycelium-pulse absolute inset-0"
          style={{
            boxShadow:
              "inset 0 0 70px rgba(82, 183, 136, 0.22), inset 0 0 120px rgba(196, 69, 54, 0.14)",
          }}
        />
      ) : null}
    </div>
  );
}
