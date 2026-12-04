"use client";
import { useStress, longName } from "./stress";
import { useState } from "react";
import type { CampaignSystem } from "@/lib/systems/types";
import { ORDEM_ELEMENT_TONES } from "@/components/rpg/OrdemElementSymbol";
export function PaletteSample({ system }: { system: CampaignSystem }) {
  const stress = useStress();
  const [notice, setNotice] = useState("");
  return (
    <div className="dk-stack">
      <h3 className="font-display">
        {stress === "Texto Longo" ? longName : "Pigmentos do livro"}
      </h3>
      <p className="rpg-prose">
        Cores de superfície, inscrição e destaque do tema ativo.
      </p>
      <div className="dk-swatches">
        {[
          "bg-base",
          "bg-surface",
          "accent",
          "accent-muted",
          "text-primary",
          "text-secondary",
          ...(system === "assimilacao"
            ? ["assim-moss", "assim-rust", "assim-blood", "assim-teal"]
            : system === "beyonders"
              ? ["gold-old", "occult-purple", "blood-primary"]
              : system.startsWith("vtm")
                ? ["blood-primary", "blood-bright"]
                : []),
        ].map((name) => (
          <button
            key={name}
            onClick={async (e) => {
              const value = getComputedStyle(e.currentTarget)
                .getPropertyValue("--" + name)
                .trim();
              try {
                await navigator.clipboard.writeText(
                  `var(--${name}) /* ${value} */`,
                );
                setNotice(`${value} copiado`);
              } catch {
                setNotice(value);
              }
            }}
          >
            <i style={{ background: `var(--${name})` }} />
            <code>--{name}</code>
          </button>
        ))}
      </div>
      {system === "ordem_paranormal" && (
        <div className="dk-swatches">
          {Object.entries(ORDEM_ELEMENT_TONES).map(([n, t]) => (
            <button
              key={n}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(t.color);
                  setNotice(n + " copiado");
                } catch {
                  setNotice(t.color);
                }
              }}
            >
              <i style={{ background: t.color }} />
              {n}
            </button>
          ))}
        </div>
      )}
      <p className="font-mono-num">0123456789 · 11 / 16</p>
      <output className="font-mono-num">{notice}</output>
    </div>
  );
}
