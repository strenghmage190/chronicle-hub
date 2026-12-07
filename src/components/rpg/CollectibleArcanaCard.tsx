"use client";

import { useId, useState, type ReactNode } from "react";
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
  cost?: string;
  children: ReactNode;
  actions?: ReactNode;
}

export function CollectibleArcanaCard({ theme, title, subtitle, inscription, art, cost, children, actions }: CardProps) {
  const [revealed, setRevealed] = useState(false);
  const id = useId();
  return (
    <article className="arcana" data-system={theme.system}
      data-suit={theme.system === "assimilacao" ? theme.suit : undefined}
      data-element={theme.system === "ordem" ? theme.element?.toLowerCase() : undefined}>
      <button type="button" className="arcana-cover" aria-expanded={revealed} aria-controls={id}
        aria-label={`${revealed ? "Fechar" : "Ler"} ${title}`} onClick={() => setRevealed(!revealed)}>
        <span className="arcana-index">{inscription}<RotateCw size={14}/></span>
        <span className="arcana-art" aria-hidden="true">{art}</span>
        <strong>{title}</strong>
        {subtitle && <em>{subtitle}</em>}
        {cost && <span className="arcana-cost">{cost}</span>}
      </button>
      <div id={id} hidden={!revealed} className="arcana-rules">{children}</div>
      {actions && <div className="arcana-actions">{actions}</div>}
    </article>
  );
}
