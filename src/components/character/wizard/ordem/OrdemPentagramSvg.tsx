"use client";

import { Brain, Eye, Flame, HeartPulse, Minus, Plus, Zap } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { OrdemAttributeKey } from "@/lib/systems/ordem";
import {
  computeOrdemPentagramPoints,
  computeOrdemPentagramRatio,
  formatPentagramPointsAttr,
  ORDEM_PENTAGRAM_CENTER,
  ORDEM_PENTAGRAM_VERTICES,
} from "./ordemWizardMotion";

interface OrdemPentagramSvgProps {
  attributes: Record<OrdemAttributeKey, number>;
  editable?: boolean;
  maxAttr?: number;
  onChange?: (key: OrdemAttributeKey, nextValue: number) => void;
  compact?: boolean;
}

const VERTEX_ICONS: Record<OrdemAttributeKey, typeof Zap> = {
  agi: Zap,
  int: Brain,
  vig: HeartPulse,
  pre: Eye,
  for: Flame,
};

const VERTICES = ORDEM_PENTAGRAM_VERTICES.map((v) => ({
  ...v,
  Icon: VERTEX_ICONS[v.key],
}));

function shouldReduceMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.fx === "off") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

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

  const initialPoints = useMemo(
    () => computeOrdemPentagramPoints(attributes, maxAttr),
    // Only used for initial SSR/first paint; live updates are driven by RAF ref below
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const polygonRef = useRef<SVGPolygonElement | null>(null);
  const dotRefs = useRef<Array<SVGCircleElement | null>>([]);
  const currentRatiosRef = useRef<number[]>(initialPoints.map((p) => p.ratio));

  const [pulsedVertex, setPulsedVertex] = useState<{
    key: OrdemAttributeKey;
    tick: number;
  } | null>(null);

  useEffect(() => {
    const targetRatios = VERTICES.map((v) =>
      computeOrdemPentagramRatio(attributes[v.key] ?? 0, maxAttr)
    );

    const applyRatios = (ratios: number[]) => {
      const pts = VERTICES.map((v, idx) => {
        const r = ratios[idx] ?? 0.18;
        return {
          x: ORDEM_PENTAGRAM_CENTER.x + (v.x - ORDEM_PENTAGRAM_CENTER.x) * r,
          y: ORDEM_PENTAGRAM_CENTER.y + (v.y - ORDEM_PENTAGRAM_CENTER.y) * r,
        };
      });
      if (polygonRef.current) {
        polygonRef.current.setAttribute("points", formatPentagramPointsAttr(pts));
      }
      pts.forEach((p, idx) => {
        const dot = dotRefs.current[idx];
        if (dot) {
          dot.setAttribute("cx", p.x.toFixed(1));
          dot.setAttribute("cy", p.y.toFixed(1));
        }
      });
    };

    if (shouldReduceMotion()) {
      currentRatiosRef.current = targetRatios;
      applyRatios(targetRatios);
      return;
    }

    const startRatios = [...currentRatiosRef.current];
    const duration = 240;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out matching --ordem-ease-out feel
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startRatios.map(
        (from, idx) => from + (targetRatios[idx] - from) * eased
      );
      currentRatiosRef.current = next;
      applyRatios(next);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [attributes, maxAttr]);

  const triggerStep = (key: OrdemAttributeKey, nextValue: number) => {
    setPulsedVertex((prev) => ({ key, tick: (prev?.tick ?? 0) + 1 }));
    onChange?.(key, nextValue);
  };

  return (
    <div
      className={
        compact
          ? "relative mx-auto w-full max-w-[270px]"
          : "relative mx-auto w-full max-w-[360px]"
      }
    >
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

        {/* Dynamic attribute radar polygon */}
        <polygon
          ref={polygonRef}
          points={formatPentagramPointsAttr(initialPoints)}
          fill="rgba(166, 38, 38, 0.24)"
          stroke="#a62626"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {initialPoints.map((pt, idx) => (
          <circle
            key={pt.key}
            ref={(el) => {
              dotRefs.current[idx] = el;
            }}
            cx={pt.x.toFixed(1)}
            cy={pt.y.toFixed(1)}
            r="3.5"
            fill="#a62626"
            stroke="#e3dac9"
            strokeWidth="1.2"
          />
        ))}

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
        const isPulsed = pulsedVertex?.key === key;

        return (
          <div
            key={key}
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            <div className="flex flex-col items-center">
              <div
                key={isPulsed ? `med-${pulsedVertex.tick}` : "med-idle"}
                className={`relative flex flex-col items-center justify-center rounded-full border-2 border-[#141311] bg-[#e3dac9] ${
                  compact
                    ? "h-12 w-12 shadow-sm"
                    : "h-14 w-14 shadow-md sm:h-16 sm:w-16"
                } ${isPulsed ? "ordem-vertex-medallion-pop" : ""}`}
              >
                {isPulsed ? (
                  <span
                    key={`ring-${pulsedVertex.tick}`}
                    aria-hidden="true"
                    className="ordem-vertex-pulse-ring"
                  />
                ) : null}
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
                    onClick={() => triggerStep(key, Math.max(0, val - 1))}
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[#141311] transition hover:bg-[#141311]/10 disabled:opacity-30"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Aumentar ${label}`}
                    disabled={val >= maxAttr}
                    onClick={() => triggerStep(key, Math.min(maxAttr, val + 1))}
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
