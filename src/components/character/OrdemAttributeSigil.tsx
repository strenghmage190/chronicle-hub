"use client";

import { Dices, Minus, Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ORDEM_ATTRIBUTES,
  type OrdemAttributeKey,
  type OrdemElement,
} from "@/lib/systems/ordem";
import { getOrdemElementCutoutSrc } from "@/lib/systems/ordemAssets";
import { cn } from "@/lib/utils";

interface OrdemAttributeSigilProps {
  attributes: Record<OrdemAttributeKey, number>;
  affinity?: Exclude<OrdemElement, "Nenhum"> | "";
  isEditMode?: boolean;
  canEdit?: boolean;
  onRollAttribute: (
    key: OrdemAttributeKey,
    label: string,
    value: number,
    shiftKey?: boolean
  ) => void;
  onChangeAttribute?: (key: OrdemAttributeKey, nextValue: number) => void;
}

const CX = 140;
const CY = 140;
const MAX_R = 96;

const VERTEX_ORDER: Array<{
  key: OrdemAttributeKey;
  short: string;
  label: string;
  angleDeg: number;
}> = [
  { key: "agi", short: "AGI", label: "Agilidade", angleDeg: -90 },
  { key: "for", short: "FOR", label: "Força", angleDeg: -18 },
  { key: "int", short: "INT", label: "Intelecto", angleDeg: 54 },
  { key: "pre", short: "PRE", label: "Presença", angleDeg: 126 },
  { key: "vig", short: "VIG", label: "Vigor", angleDeg: 198 },
];

function polarPoint(angleDeg: number, radius: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [
    Number((CX + radius * Math.cos(rad)).toFixed(2)),
    Number((CY + radius * Math.sin(rad)).toFixed(2)),
  ];
}

function attributeRadius(val: number): number {
  const clamped = Math.max(0, Math.min(5, Number.isFinite(val) ? val : 0));
  return (0.18 + (clamped / 5) * 0.77) * MAX_R;
}

function shouldReduceMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.fx === "off") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function OrdemAttributeSigil({
  attributes,
  affinity,
  isEditMode = false,
  canEdit = false,
  onRollAttribute,
  onChangeAttribute,
}: OrdemAttributeSigilProps) {
  const [hovered, setHovered] = useState<OrdemAttributeKey | null>(null);
  const [pulsed, setPulsed] = useState<{
    key: OrdemAttributeKey;
    tick: number;
  } | null>(null);

  const concentricRings = useMemo(
    () =>
      [1, 2, 3, 4, 5].map((lvl) =>
        VERTEX_ORDER.map((v) =>
          polarPoint(v.angleDeg, (lvl / 5) * MAX_R).join(",")
        ).join(" ")
      ),
    []
  );

  const initialRadii = useMemo(
    () => VERTEX_ORDER.map((v) => attributeRadius(attributes[v.key] ?? 1)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const polygonRef = useRef<SVGPolygonElement | null>(null);
  const dotRefs = useRef<Array<SVGCircleElement | null>>([]);
  const currentRadiiRef = useRef<number[]>(initialRadii);

  useEffect(() => {
    const targetRadii = VERTEX_ORDER.map((v) =>
      attributeRadius(attributes[v.key] ?? 1)
    );

    const applyRadii = (radii: number[]) => {
      const pts = VERTEX_ORDER.map((v, idx) =>
        polarPoint(v.angleDeg, radii[idx] ?? MAX_R * 0.2)
      );
      if (polygonRef.current) {
        polygonRef.current.setAttribute(
          "points",
          pts.map((p) => p.join(",")).join(" ")
        );
      }
      pts.forEach(([px, py], idx) => {
        const dot = dotRefs.current[idx];
        if (dot) {
          dot.setAttribute("cx", String(px));
          dot.setAttribute("cy", String(py));
        }
      });
    };

    if (shouldReduceMotion()) {
      currentRadiiRef.current = targetRadii;
      applyRadii(targetRadii);
      return;
    }

    const startRadii = [...currentRadiiRef.current];
    const duration = 240;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startRadii.map(
        (from, idx) => from + (targetRadii[idx] - from) * eased
      );
      currentRadiiRef.current = next;
      applyRadii(next);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [attributes]);

  const initialPoints = initialRadii.map((r, idx) =>
    polarPoint(VERTEX_ORDER[idx].angleDeg, r)
  );
  const affinityLogo = affinity
    ? getOrdemElementCutoutSrc(affinity, "light")
    : null;

  const triggerPulse = (key: OrdemAttributeKey) => {
    setPulsed((prev) => ({ key, tick: (prev?.tick ?? 0) + 1 }));
  };

  return (
    <div className="ordem-attribute-sigil relative mx-auto w-full max-w-[280px] select-none py-1">
      <svg
        viewBox="0 0 280 280"
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Sigilo-Radar de Atributos da Ordo Realitas"
      >
        {/* Subtle outer ritual ring */}
        <circle
          cx={CX}
          cy={CY}
          r={MAX_R + 14}
          fill="none"
          stroke="color-mix(in srgb, var(--accent, #c5a059) 22%, transparent)"
          strokeWidth="1"
          strokeDasharray="3 5"
          className={affinity === "Sangue" ? "ordem-sigil-blood-ring" : undefined}
        />

        {/* Morte: espiral geométrica minimalista atrás do pentagrama */}
        {affinity === "Morte" ? (
          <path
            d="M 140 140 m -4 0 a 4 4 0 1 1 8 0 a 8 8 0 1 1 -16 0 a 14 14 0 1 1 28 0 a 22 22 0 1 1 -44 0 a 32 32 0 1 1 64 0"
            fill="none"
            stroke="var(--accent, #9a978e)"
            strokeOpacity="0.22"
            strokeWidth="1.1"
            className="ordem-death-spiral"
          />
        ) : null}

        {/* Conhecimento: marcas geométricas douradas nos cantos do sigilo */}
        {affinity === "Conhecimento" ? (
          <g stroke="var(--accent, #d4af37)" strokeOpacity="0.45" strokeWidth="1.2" fill="none">
            <path d="M 18 30 V 18 H 30 M 250 18 H 262 V 30 M 18 250 V 262 H 30 M 250 262 H 262 V 250" />
          </g>
        ) : null}

        {/* 5 Concentric Pentagons */}
        {concentricRings.map((pts, idx) => (
          <polygon
            key={idx}
            points={pts}
            fill="none"
            stroke="var(--sigil-grid, color-mix(in srgb, var(--accent, #c5a059) 16%, transparent))"
            strokeWidth={idx === 4 ? "1.1" : "0.8"}
          />
        ))}

        {/* 5 Radial Spokes */}
        {VERTEX_ORDER.map((v) => {
          const [vx, vy] = polarPoint(v.angleDeg, MAX_R);
          const isActive = hovered === v.key;
          return (
            <line
              key={v.key}
              x1={CX}
              y1={CY}
              x2={vx}
              y2={vy}
              stroke="var(--accent, #c5a059)"
              strokeOpacity={isActive ? 0.9 : 0.22}
              strokeWidth={isActive ? 2 : 1}
              style={{
                transition: "stroke-opacity 180ms ease, stroke-width 180ms ease",
              }}
            />
          );
        })}

        {/* Data-Driven Radar Polygon */}
        <polygon
          ref={polygonRef}
          points={initialPoints.map((p) => p.join(",")).join(" ")}
          fill="color-mix(in srgb, var(--accent, #c5a059) 22%, transparent)"
          stroke="var(--accent, #c5a059)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {initialPoints.map(([px, py], idx) => (
          <circle
            key={VERTEX_ORDER[idx].key}
            ref={(el) => {
              dotRefs.current[idx] = el;
            }}
            cx={px}
            cy={py}
            r="3.2"
            fill="var(--accent, #c5a059)"
            stroke="var(--sigil-surface, #111115)"
            strokeWidth="1.2"
          />
        ))}

        {/* Anchored Central Medallion */}
        <circle
          cx={CX}
          cy={CY}
          r="24"
          fill="var(--sigil-surface, #111115)"
          stroke="var(--accent, #c5a059)"
          strokeOpacity="0.65"
          strokeWidth="1.4"
        />
        <circle
          cx={CX}
          cy={CY}
          r="20"
          fill="none"
          stroke="var(--accent, #c5a059)"
          strokeOpacity="0.25"
          strokeWidth="0.9"
        />
      </svg>

      {/* Central Logo / Sigil Overlay */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
        aria-hidden="true"
      >
        {affinityLogo ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={affinityLogo}
            alt=""
            className="h-7 w-7 object-contain opacity-90 drop-shadow-[0_0_6px_rgba(197,160,89,0.28)]"
          />
        ) : (
          <svg
            viewBox="0 0 32 32"
            className="h-6 w-6 text-[var(--accent,#c5a059)] opacity-85 drop-shadow-[0_0_6px_rgba(197,160,89,0.3)]"
            fill="none"
          >
            <polygon
              points="16,4 27,24 5,24"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle
              cx="16"
              cy="17.5"
              r="4.5"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <circle cx="16" cy="17.5" r="1.6" fill="currentColor" />
          </svg>
        )}
      </div>

      {/* 5 Circular Double-Ring Brass Medallions */}
      {VERTEX_ORDER.map((v) => {
        const meta = ORDEM_ATTRIBUTES.find((a) => a.key === v.key);
        const label = meta?.label ?? v.label;
        const val = attributes[v.key] ?? 1;
        const [vx, vy] = polarPoint(v.angleDeg, MAX_R + 4);
        const leftPct = (vx / 280) * 100;
        const topPct = (vy / 280) * 100;
        const isHovered = hovered === v.key;
        const isPulsed = pulsed?.key === v.key;
        const diceBadge = val <= 0 ? "2d20↓" : `${val}d20`;

        return (
          <div
            key={v.key}
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            onMouseEnter={() => setHovered(v.key)}
            onMouseLeave={() =>
              setHovered((prev) => (prev === v.key ? null : prev))
            }
          >
            <div className="relative flex flex-col items-center">
              {/* Hover Dice Pill */}
              {isHovered && !isEditMode ? (
                <span className="font-mono-num pointer-events-none absolute -top-5 z-20 inline-flex items-center gap-0.5 whitespace-nowrap rounded-full border border-[var(--accent)]/60 bg-[var(--sigil-surface,#111115)] px-1.5 py-0.5 text-[9px] font-bold text-[var(--sigil-value,#e6dfd3)] shadow-md">
                  <Dices className="h-2.5 w-2.5 text-[var(--accent)]" />
                  {diceBadge}
                </span>
              ) : null}

              <button
                type="button"
                disabled={!canEdit}
                onClick={(e) => {
                  triggerPulse(v.key);
                  onRollAttribute(v.key, label, val, e.shiftKey);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (canEdit) {
                    triggerPulse(v.key);
                    onRollAttribute(v.key, label, val, true);
                  }
                }}
                title={`Rolar ${label} (${diceBadge}) · Shift+Clique ou botão direito para modificadores`}
                className={cn(
                  "group relative flex h-12 w-12 flex-col items-center justify-center rounded-full border-2 bg-[var(--sigil-surface,#141418)] shadow-lg transition-transform duration-150 active:scale-95",
                  isHovered
                    ? "scale-110 border-[var(--accent)] shadow-[0_0_14px_rgba(197,160,89,0.35)]"
                    : "border-[var(--accent)]/65 hover:border-[var(--accent)]"
                )}
              >
                {isPulsed ? (
                  <span
                    key={`pulse-${pulsed.tick}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1 rounded-full border-2 border-[var(--accent)] opacity-0 motion-safe:animate-ping"
                    style={{ animationIterationCount: 1, animationDuration: "260ms" }}
                  />
                ) : null}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[3px] rounded-full border border-[var(--accent)]/25"
                />
                <span className="text-[9px] font-bold tracking-widest text-[var(--sigil-label,#b8b0a2)]">
                  {v.short}
                </span>
                <span className="font-mono-num text-lg font-extrabold leading-none text-[var(--sigil-value,#ece7de)]">
                  {val}
                </span>
              </button>

              {isEditMode && canEdit && onChangeAttribute ? (
                <div className="mt-1 flex items-center gap-0.5 rounded-full border border-[var(--border)] bg-[var(--sigil-surface,#111115)] px-1 py-0.5 shadow">
                  <button
                    type="button"
                    aria-label={`Diminuir ${label}`}
                    disabled={val <= 0}
                    onClick={() => {
                      triggerPulse(v.key);
                      onChangeAttribute(v.key, Math.max(0, val - 1));
                    }}
                    className="flex h-5 w-5 items-center justify-center rounded-full text-[var(--sigil-label,#c9c1b4)] hover:bg-white/10 disabled:opacity-30"
                  >
                    <Minus className="h-2.5 w-2.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Aumentar ${label}`}
                    disabled={val >= 8}
                    onClick={() => {
                      triggerPulse(v.key);
                      onChangeAttribute(v.key, Math.min(8, val + 1));
                    }}
                    className="flex h-5 w-5 items-center justify-center rounded-full text-[var(--sigil-label,#c9c1b4)] hover:bg-white/10 disabled:opacity-30"
                  >
                    <Plus className="h-2.5 w-2.5" />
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
