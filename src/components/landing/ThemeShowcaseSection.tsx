"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { OrnamentDivider, RpgPanel } from "@/components/rpg";
import { CAMPAIGN_THEMES } from "@/lib/systems/catalog";
import type { CampaignTheme } from "@/lib/systems/types";

export function ThemeShowcaseSection() {
  const [selectedTheme, setSelectedTheme] = useState<CampaignTheme>("obsidian");
  const activeMeta = CAMPAIGN_THEMES.find((t) => t.id === selectedTheme) ?? CAMPAIGN_THEMES[0];
  const isOrdem = selectedTheme === "terminal-ecdise";

  return (
    <section id="temas" className="relative border-t border-[rgba(212,163,89,0.14)] py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="font-mono text-xs tracking-wider text-[#d4a359] uppercase">
            Um Hub, 6 Atmosferas
          </span>
          <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#F3EDE2] sm:text-5xl">
            A interface inteira veste o clima da sua campanha.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#C4BAA8] sm:text-base">
            Clique nos 6 temas reais do Chronicle Hub abaixo e veja os painéis, bordas, divisores e selos de névoa se
            transformarem ao vivo.
          </p>
        </div>

        {/* Seletor dos 6 temas */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CAMPAIGN_THEMES.map((theme) => {
            const isActive = theme.id === selectedTheme;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedTheme(theme.id)}
                className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                  isActive
                    ? "border-[#d4a359] bg-[#1a171c] shadow-[0_0_24px_rgba(212,163,89,0.15)]"
                    : "border-white/10 bg-[#161419] hover:border-white/25"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-4 w-4 shrink-0 rounded-full border border-white/20"
                    style={{ background: theme.swatchPrimary }}
                  />
                  <span className="truncate text-xs font-semibold text-[#F3EDE2]">{theme.name}</span>
                </div>
                <div className="mt-1.5 font-mono text-[10px] text-[#978c7a]">{theme.fontLabel}</div>
              </button>
            );
          })}
        </div>

        {/* Palco ao vivo aplicando data-theme={selectedTheme} */}
        <div
          data-theme={selectedTheme}
          className="relative mt-8 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-base)] p-6 text-[var(--text-primary)] transition-colors duration-300 sm:p-10"
        >
          {/* Fundo temático real de /public/images/themes/*.jpg */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeMeta.defaultBackdrop}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 transition-opacity duration-500"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: "var(--bg-pattern)" }}
          />

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] text-[var(--accent-muted)]">
                <Sparkles className="h-3 w-3" />
                {activeMeta.category}
              </span>
              <h3 className="font-display mt-4 text-3xl font-semibold text-[var(--text-primary)]">
                {activeMeta.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{activeMeta.description}</p>

              <OrnamentDivider className="my-6" />

              <div className="flex flex-wrap gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                <span>Tipografia: {activeMeta.fontLabel}</span>
                <span>·</span>
                <span>Acento: {activeMeta.swatchPrimary}</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <RpgPanel dossierLabel={isOrdem ? "ARQUIVO #04" : undefined} className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-[11px] text-[var(--accent)] uppercase">
                      {isOrdem ? "REGISTRO DE CAMPO" : "CRÔNICA ATIVA"}
                    </div>
                    <h4 className="font-display mt-1 text-xl font-semibold text-[var(--text-primary)]">
                      {isOrdem ? "Incidente da Subestação 09" : "O Decreto da Meia-Noite"}
                    </h4>
                  </div>

                  <span className="fog-seal" data-state="partial">
                    <span className="fog-seal-label">{isOrdem ? "[PARCIAL]" : "Parcial"}</span>
                  </span>
                </div>

                <OrnamentDivider className="my-4" />

                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  Os painéis <code className="font-mono text-xs text-[var(--accent-muted)]">.rpg-panel</code>,
                  divisores e selos <code className="font-mono text-xs text-[var(--accent-muted)]">.fog-seal</code>{" "}
                  mudam automaticamente — de borda dupla dourada no gótico para pasta{" "}
                  <span className="font-mono text-xs">DOSSIÊ //</span> no Terminal Ecdise.
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    data-theme=&quot;{selectedTheme}&quot;
                  </span>
                  <span className="rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-foreground)]">
                    Botão de Ação do Tema
                  </span>
                </div>
              </RpgPanel>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
