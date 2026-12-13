"use client";

import type { CSSProperties } from "react";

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

function getActiveStage(level: number): number {
  if (level <= 2) return 1;
  if (level <= 5) return 2;
  if (level <= 8) return 3;
  return 4;
}

export function AssimilationLivingVines({
  assimilationLevel,
  determinationPoints = 5,
  enabled,
}: AssimilationLivingVinesProps) {
  const activeStage = getActiveStage(assimilationLevel);
  const showSpores = enabled && assimilationLevel > 0;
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
        const isCurrent = enabled ? stage.id === activeStage : stage.id === 1;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={stage.id}
            src={stage.src}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            style={{
              opacity: isCurrent ? 0.72 : 0,
              transition: "opacity 1.1s cubic-bezier(0.22, 1, 0.36, 1)",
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
              ? "inset 0 0 95px rgba(82, 183, 136, 0.28), inset 0 0 140px rgba(196, 69, 54, 0.16)"
              : "inset 0 0 75px rgba(82, 183, 136, 0.18)",
          }}
        />
      ) : null}

      {/* Esporos Bioluminescentes (Nível 6+) */}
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
                  background: idx % 2 === 0 ? "#dac593" : "#78bbc0",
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
              "inset 0 0 85px rgba(82, 183, 136, 0.26), inset 0 0 130px rgba(196, 69, 54, 0.2)",
          }}
        />
      ) : null}
    </div>
  );
}
