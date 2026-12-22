"use client";

import type { RadarAxis } from "@/lib/wiki/wikiBlocks";

interface RadarChartBlockProps {
  title: string;
  axes: RadarAxis[];
}

export function RadarChartBlock({ title, axes }: RadarChartBlockProps) {
  if (axes.length < 3) {
    return (
      <section className="vvd-widget-card p-4" aria-label={title}>
        <p className="text-xs font-semibold text-[var(--text-primary)]">{title}</p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Adicione ao menos 3 eixos no formato <code>Nome: valor/5</code>.
        </p>
      </section>
    );
  }

  const cx = 130;
  const cy = 120;
  const radius = 78;
  const count = axes.length;

  const pointAt = (index: number, ratio: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
    };
  };

  const dataPoints = axes
    .map((axis, i) => {
      const ratio = axis.max > 0 ? Math.max(0.06, Math.min(1, axis.value / axis.max)) : 0;
      const p = pointAt(i, ratio);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <section className="vvd-widget-card p-4" aria-label={title}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">{title}</h4>
        <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
          {axes.length} eixos
        </span>
      </div>

      <div className="grid items-center gap-4 sm:grid-cols-[260px_minmax(0,1fr)]">
        <svg
          viewBox="0 0 260 240"
          className="mx-auto h-52 w-full max-w-[260px]"
          role="img"
          aria-label={`Gráfico de radar: ${title}`}
        >
          {[0.25, 0.5, 0.75, 1].map((ring) => {
            const pts = axes
              .map((_, i) => {
                const p = pointAt(i, ring);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(" ");
            return (
              <polygon
                key={ring}
                points={pts}
                fill="none"
                stroke="var(--vvd-border-subtle)"
                strokeWidth="1"
              />
            );
          })}

          {axes.map((axis, i) => {
            const edge = pointAt(i, 1);
            const labelPos = pointAt(i, 1.2);
            const anchor =
              labelPos.x < cx - 12 ? "end" : labelPos.x > cx + 12 ? "start" : "middle";
            return (
              <g key={axis.label}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={edge.x}
                  y2={edge.y}
                  stroke="var(--vvd-border-subtle)"
                  strokeWidth="1"
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y + 4}
                  textAnchor={anchor}
                  fill="var(--text-secondary)"
                  fontSize="10"
                  fontWeight="600"
                >
                  {axis.label.slice(0, 14)}
                </text>
              </g>
            );
          })}

          <polygon
            points={dataPoints}
            fill="var(--vvd-accent-soft)"
            stroke="var(--vvd-accent)"
            strokeWidth="2"
          />

          {axes.map((axis, i) => {
            const ratio = axis.max > 0 ? Math.max(0.06, Math.min(1, axis.value / axis.max)) : 0;
            const p = pointAt(i, ratio);
            return (
              <circle
                key={`${axis.label}-dot`}
                cx={p.x}
                cy={p.y}
                r="3.2"
                fill="var(--vvd-accent)"
              />
            );
          })}
        </svg>

        <dl className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {axes.map((axis) => (
            <div
              key={axis.label}
              className="flex items-center justify-between gap-2 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/55 px-2.5 py-1.5 text-xs"
            >
              <dt className="min-w-0 truncate text-[var(--text-secondary)]">{axis.label}</dt>
              <dd className="font-mono-num shrink-0 font-semibold text-[var(--text-primary)]">
                {axis.value}/{axis.max}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
