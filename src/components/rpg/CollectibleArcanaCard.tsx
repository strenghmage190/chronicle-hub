"use client";

import { memo, useId, useRef, useState, type ReactNode } from "react";
import { RotateCw } from "lucide-react";
import "./arcana.css";

export type ArcanaTheme =
  | { system: "vtm" | "lotm" }
  | { system: "assimilacao"; suit: "hearts" | "spades" | "diamonds" | "clubs" }
  | { system: "ordem"; element?: string };

interface CardProps {
  theme: ArcanaTheme;
  title: string;
  subtitle?: string;
  inscription?: string;
  art: ReactNode;
  meta?: ReactNode;
  cost?: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
  initiallyRevealed?: boolean;
}

export const CollectibleArcanaCard = memo(function CollectibleArcanaCard({
  theme,
  title,
  subtitle,
  inscription,
  art,
  meta,
  cost,
  children,
  actions,
  initiallyRevealed = false,
}: CardProps) {
  const [revealed, setRevealed] = useState(initiallyRevealed);
  const rulesRef = useRef<HTMLDivElement>(null);
  const id = useId();
  return (
    <article
      className="arcana"
      data-revealed={revealed}
      data-system={theme.system}
      data-suit={theme.system === "assimilacao" ? theme.suit : undefined}
      data-element={
        theme.system === "ordem" ? theme.element?.toLowerCase() : undefined
      }
    >
      <button
        type="button"
        className="arcana-cover"
        aria-expanded={revealed}
        aria-controls={id}
        aria-label={`${revealed ? "Fechar" : "Ler"} ${title}`}
        onClick={() => {
          const next = !revealed;
          setRevealed(next);
          if (next && rulesRef.current) {
            rulesRef.current.scrollTop = 0;
          }
        }}
      >
        <span className="arcana-index">
          {inscription}
          <RotateCw aria-hidden="true" size={14} />
        </span>
        <span className="arcana-art" aria-hidden="true">
          {art}
        </span>
        <strong>{title}</strong>
        {subtitle && <em>{subtitle}</em>}
        {meta && <span className="arcana-meta">{meta}</span>}
        {cost && <span className="arcana-cost">{cost}</span>}
      </button>
      <div ref={rulesRef} id={id} hidden={!revealed} className="arcana-rules">
        <div className="mb-1.5 flex shrink-0 items-center justify-between gap-2 border-b border-white/10 pb-1 text-[11px] font-bold text-[var(--ink)]">
          <span>{title}</span>
          {inscription ? <span className="font-mono-num">{inscription}</span> : null}
        </div>
        {revealed ? children : null}
      </div>
      {actions && <div className="arcana-actions">{actions}</div>}
    </article>
  );
});
