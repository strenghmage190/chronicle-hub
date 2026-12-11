"use client";

import { memo, useId, useState, type ReactNode } from "react";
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
        onClick={() => setRevealed(!revealed)}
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
      <div id={id} hidden={!revealed} className="arcana-rules">
        {revealed ? children : null}
      </div>
      {actions && <div className="arcana-actions">{actions}</div>}
    </article>
  );
});
