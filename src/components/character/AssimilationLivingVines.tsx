"use client";

import type { CSSProperties } from "react";
import "./assim-living.css";

interface AssimilationLivingVinesProps {
  assimilationLevel: number;
  determinationPoints?: number;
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

const STAGES = [
  { id: 1, src: "/images/assimilacao/artes/arte-20.webp" },
  { id: 2, src: "/images/assimilacao/artes/arte-32.webp" },
  { id: 3, src: "/images/assimilacao/artes/arte-33.webp" },
  { id: 4, src: "/images/assimilacao/artes/arte-37.webp" },
];

// Visual progression only. Game thresholds remain in the rules module.
export function livingStage(level: number) {
  return level < 3 ? 0 : level < 5 ? 1 : level < 7 ? 2 : level < 9 ? 3 : 4;
}

export function Mycelium() {
  return (
    <svg className="af-mycelium" aria-hidden="true" viewBox="0 0 240 76" fill="none" stroke="currentColor"
      strokeLinecap="round" strokeLinejoin="round" preserveAspectRatio="none">
      <path pathLength="1" strokeWidth="2" d="M242 2Q216 14 198 10T163 16Q143 28 118 19T73 17L44 14M214 10Q198 20 193 37T160 56L138 69" />
      <path pathLength="1" d="M231 7Q218 19 219 30L203 51L202 69M219 30L228 38L225 54M204 11L180 6L167 9L149 4M192 40L184 34L166 40L148 37L132 50L107 55M162 56L155 47L145 46M122 20L103 31L87 29L74 39L54 38L34 49L12 45M98 15L80 6L49 8L30 2M83 34L85 44L60 58L42 59" />
      <path pathLength="1" strokeWidth=".65" d="M227 5Q218 14 209 13T196 24Q190 33 173 29T146 36M203 51Q200 58 179 61L173 71M215 21L221 26L232 27M164 16Q150 11 139 15T111 11L92 7M145 40Q120 43 112 50L91 55L79 65M73 39Q56 48 38 44M43 14L22 20L6 17" />
      <g fill="currentColor" stroke="none">
        <circle cx="193" cy="37" r="2.6"/><circle cx="118" cy="19" r="2"/>
        <circle cx="74" cy="39" r="1.6"/><circle cx="219" cy="30" r="2"/>
        <circle cx="132" cy="50" r="1.5"/><circle cx="44" cy="14" r="1.4"/>
      </g>
    </svg>
  );
}

export function AssimilationLivingVines({
  assimilationLevel,
  determinationPoints = 5,
  enabled,
}: AssimilationLivingVinesProps) {
  const depth = livingStage(assimilationLevel);
  const activeStage = Math.min(4, depth + 1);
  const showSpores = enabled && depth > 0;
  const showPulse = enabled && assimilationLevel >= 9;
  const detLow = enabled && determinationPoints > 0 && determinationPoints <= 2;
  const detZero = enabled && determinationPoints === 0;

  return (
    <div
      aria-hidden="true"
      className="assim-vines-layer no-print pointer-events-none fixed inset-0 z-[1] overflow-hidden bg-[#090e0b]"
    >
      {/* 4 Estágios de Fundo em Crossfade Suave */}
      {STAGES.map((stage) => {
        const isCurrent = stage.id === activeStage;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={stage.id}
            src={stage.src}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            style={{
              opacity: isCurrent ? 0.72 : 0,
            }}
          />
        );
      })}

      {/* Vinheta central escura para legibilidade impecável da UI */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, rgb(9 14 11 / 30%) 0%, rgb(9 14 11 / 56%) 100%)",
        }}
      />

      {/* Reação em tempo real à Determinação baixa / zerada */}
      {detLow || detZero ? (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            boxShadow: detZero
              ? "inset 0 0 95px rgba(47, 172, 192, 0.28), inset 0 0 140px rgba(196, 69, 54, 0.16)"
              : "inset 0 0 75px rgba(47, 172, 192, 0.18)",
          }}
        />
      ) : null}

      {depth > 0 && (
        <div className="af-fringe">
          <Mycelium /><Mycelium />
        </div>
      )}
      {showSpores
        ? SPORE_PARTICLES.slice(0,assimilationLevel).map((p, idx) => (
            <span
              key={idx}
              className="assim-spore-dot absolute bottom-0 rounded-full"
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  background: idx % 2 === 0 ? "#ebe6d8" : "#78bbc0",
                  boxShadow: "0 0 8px rgba(81, 158, 161, 0.75)",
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
              "inset 0 0 85px rgba(47, 172, 192, 0.26), inset 0 0 130px rgba(196, 69, 54, 0.2)",
          }}
        />
      ) : null}
    </div>
  );
}
