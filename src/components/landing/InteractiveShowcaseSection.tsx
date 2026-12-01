"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Compass, Network, Radio, Shield, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { RpgPanel } from "@/components/rpg";

const SHEET_SYSTEM_TABS = [
  {
    id: "v5",
    label: "Vampiro V5",
    highlight: "Fome 0–5 com dados vermelhos, Humanidade, Ressonância e borda pulsante na Fome 5.",
    image: "/landing/screenshots/01-character-sheet.png",
    tag: "CRÔNICA // V5",
  },
  {
    id: "v20",
    label: "V20",
    highlight: "Parada de Sangue por Geração, 7 níveis de Vitalidade, Virtudes e 30 Habilidades clássicas.",
    image: "/landing/screenshots/01-character-sheet.png",
    tag: "CRÔNICA // V20",
  },
  {
    id: "ordem",
    label: "Ordem Paranormal",
    highlight: "PV, Sanidade, PE, NEX, Rituais do Outro Lado e integração direta com o Arquivo-Ecdise.",
    image: "/landing/screenshots/05-diary-documents.png",
    tag: "OPERAÇÃO // ECDISE",
  },
  {
    id: "generic",
    label: "Genérico",
    highlight: "Barras de status customizáveis, atributos livres e poderes próprios para qualquer cenário.",
    image: "/landing/screenshots/01-character-sheet.png",
    tag: "CAMPANHA // LIVRE",
  },
] as const;

interface LightboxState {
  title: string;
  image: string;
  code: string;
}

export function InteractiveShowcaseSection() {
  const [sheetTabId, setSheetTabId] = useState<(typeof SHEET_SYSTEM_TABS)[number]["id"]>("v5");
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const activeSheet = SHEET_SYSTEM_TABS.find((t) => t.id === sheetTabId) ?? SHEET_SYSTEM_TABS[0];

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox]);

  return (
    <section id="recursos" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 border-b border-[rgba(212,163,89,0.14)] pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-mono text-xs tracking-wider text-[#d4a359] uppercase">
              V5 • V20 • ORDEM • GENÉRICO
            </span>
            <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#F3EDE2] sm:text-5xl">
              Grimório tático para toda a mesa.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#C4BAA8]">
            Telas reais do Chronicle Hub em produção. Alterne entre sistemas ou clique em qualquer painel para ampliar.
          </p>
        </div>

        {/* Bento Grid Tático */}
        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Card Grande: Fichas Vivas Multi-Sistema com mini-abas */}
          <RpgPanel className="flex flex-col lg:col-span-7" interactive>
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs text-[#d4a359]">
                  <User className="h-3.5 w-3.5" />
                  01 · FICHAS VIVAS MULTI-SISTEMA
                </span>

                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Sistemas de ficha">
                  {SHEET_SYSTEM_TABS.map((tab) => {
                    const isSelected = tab.id === sheetTabId;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSheetTabId(tab.id)}
                        className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[11px] transition ${
                          isSelected
                            ? "border-[#d4a359]/60 bg-[#d4a359]/15 text-[#e6c488]"
                            : "border-white/10 bg-black/25 text-[#978c7a] hover:border-white/25 hover:text-[#F3EDE2]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <h3 className="font-display mt-4 text-2xl font-semibold text-[#F3EDE2]">
                Sincronizadas ao vivo entre jogador e Mestre
              </h3>
              <p className="mt-2 min-h-[2.75rem] text-sm leading-relaxed text-[#C4BAA8]">{activeSheet.highlight}</p>
            </div>

            <button
              type="button"
              onClick={() =>
                setLightbox({
                  title: `Fichas Vivas — ${activeSheet.label}`,
                  image: activeSheet.image,
                  code: activeSheet.tag,
                })
              }
              className="group relative mt-auto aspect-[16/10] w-full cursor-pointer overflow-hidden border-t border-[rgba(212,163,89,0.14)] bg-[#0D0C10]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeSheet.image}
                alt={`Ficha ${activeSheet.label}`}
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full border border-[#d4a359]/35 bg-[#111014]/90 px-3 py-1 font-mono text-[10px] text-[#e6c488] backdrop-blur-md">
                {activeSheet.tag}
                <ArrowUpRight className="h-3 w-3" />
              </span>
            </button>
          </RpgPanel>

          {/* Card Médio: Mapa Tático & Territórios */}
          <RpgPanel className="flex flex-col lg:col-span-5" interactive>
            <div className="p-6">
              <span className="inline-flex items-center gap-2 font-mono text-xs text-[#d4a359]">
                <Compass className="h-3.5 w-3.5" />
                02 · MAPA TÁTICO & NÉVOA
              </span>
              <h3 className="font-display mt-4 text-xl font-semibold text-[#F3EDE2]">
                Territórios, pins e pincel de Névoa de Guerra
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#C4BAA8]">
                Desenhe zonas de domínio no mapa noturno, mova o token do grupo e revele locais só quando a cena exigir.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setLightbox({
                  title: "Mapa Tático & Névoa de Guerra",
                  image: "/landing/screenshots/03-territory-map.png",
                  code: "MAPA // TERRITÓRIOS",
                })
              }
              className="group relative mt-auto aspect-[16/10] w-full cursor-pointer overflow-hidden border-t border-[rgba(212,163,89,0.14)] bg-[#0D0C10]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/landing/screenshots/03-territory-map.png"
                alt="Mapa Tático & Territórios"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </button>
          </RpgPanel>

          {/* Card Médio: Teia de Relações & Linhagens */}
          <RpgPanel className="flex flex-col lg:col-span-5" interactive>
            <div className="p-6">
              <span className="inline-flex items-center gap-2 font-mono text-xs text-[#d4a359]">
                <Network className="h-3.5 w-3.5" />
                03 · TEIA DE RELAÇÕES
              </span>
              <h3 className="font-display mt-4 text-xl font-semibold text-[#F3EDE2]">
                Grafo interativo de NPCs, facções e linhagens
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#C4BAA8]">
                Conecte alianças, dívidas de sangue e conspirações em React Flow — com conexões ocultas só para o Mestre.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setLightbox({
                  title: "Teia de Relações & Linhagens",
                  image: "/landing/screenshots/04-relations-graph.png",
                  code: "WIKI // GRAFO",
                })
              }
              className="group relative mt-auto aspect-[16/10] w-full cursor-pointer overflow-hidden border-t border-[rgba(212,163,89,0.14)] bg-[#0D0C10]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/landing/screenshots/04-relations-graph.png"
                alt="Teia de Relações & Linhagens"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </button>
          </RpgPanel>

          {/* Card Largo: Mesa Ao Vivo & Investigação */}
          <RpgPanel className="flex flex-col lg:col-span-7" interactive>
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-xs text-[#d4a359]">
                  <Shield className="h-3.5 w-3.5" />
                  04 · MESA AO VIVO & ARQUIVO-ECDISE
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-400">
                  <Radio className="h-3 w-3" />
                  Spotlight · Iniciativa · Rolagens Secretas
                </span>
              </div>
              <h3 className="font-display mt-4 text-2xl font-semibold text-[#F3EDE2]">
                Escudo do Mestre, Handouts e Ponte Arquivo-Ecdise
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#C4BAA8]">
                Ajuste recursos do grupo em tempo real, projete pistas em Spotlight para todos os jogadores e importe
                dossiês do Arquivo-Ecdise com sanitização automática de segredos.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setLightbox({
                  title: "Mesa Ao Vivo — Escudo do Mestre",
                  image: "/landing/screenshots/02-session-dashboard.png",
                  code: "SESSÃO // AO VIVO",
                })
              }
              className="group relative mt-auto aspect-[16/10] w-full cursor-pointer overflow-hidden border-t border-[rgba(212,163,89,0.14)] bg-[#0D0C10]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/landing/screenshots/02-session-dashboard.png"
                alt="Escudo do Mestre e Mesa Ao Vivo"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </button>
          </RpgPanel>
        </div>
      </div>

      {/* Lightbox de ampliação */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-[rgba(212,163,89,0.3)] bg-[#1a171c] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[rgba(212,163,89,0.14)] px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#d4a359]">{lightbox.code}</span>
                  <span className="font-display text-sm font-semibold text-[#F3EDE2]">{lightbox.title}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  aria-label="Fechar visualização"
                  className="rounded-lg border border-white/10 p-1.5 text-[#C4BAA8] transition hover:text-[#F3EDE2]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={lightbox.image} alt={lightbox.title} className="w-full object-contain" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
