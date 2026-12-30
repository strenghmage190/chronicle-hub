"use client";

import {
  BookOpen,
  CloudFog,
  Compass,
  Dices,
  Droplet,
  Eye,
  EyeOff,
  FileText,
  Network,
  Radio,
  Shield,
  Terminal,
  User,
} from "lucide-react";
import { useState } from "react";
import { PreviewFrame, TraceArrow } from "./PreviewFrame";
import styles from "./preview.module.css";

interface ShowcaseItem {
  id: string;
  title: string;
  routeLabel: string;
  screenshot: string;
  descriptionLead: string;
  badge1: { label: string; icon: React.ComponentType<{ className?: string }>; tone: string };
  descriptionMid: string;
  badge2: { label: string; icon: React.ComponentType<{ className?: string }>; tone: string };
  descriptionEnd: string;
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: "sheets",
    title: "Fichas vivas multi-sistema",
    routeLabel: "c/sao-paulo/characters/helena",
    screenshot: "/landing/screenshots/01-character-sheet.webp",
    descriptionLead: "Cada jogador edita sua ficha com ",
    badge1: {
      label: "Sincronização ao vivo",
      icon: User,
      tone: "border-rose-500/30 bg-rose-500/15 text-rose-200",
    },
    descriptionMid:
      " em Assimilação, Etmos, Beyonders, Vampiro V5 e V20, Ordem Paranormal e Sistema Livre. Na V5, acompanhe ",
    badge2: {
      label: "Fome, Vitalidade & Disciplinas",
      icon: Droplet,
      tone: "border-amber-500/30 bg-amber-500/15 text-amber-200",
    },
    descriptionEnd: " e role os dados direto da ficha.",
  },
  {
    id: "session",
    title: "Escudo do Mestre & Sessão",
    routeLabel: "c/sao-paulo/session",
    screenshot: "/landing/screenshots/02-session-dashboard.png",
    descriptionLead: "Ajuste vida, vontade e fome do grupo sem lag usando ",
    badge1: {
      label: "Controle Otimista",
      icon: Shield,
      tone: "border-amber-500/30 bg-amber-500/15 text-amber-200",
    },
    descriptionMid: ", organize a ",
    badge2: {
      label: "Iniciativa & Dados",
      icon: Dices,
      tone: "border-sky-500/30 bg-sky-500/15 text-sky-200",
    },
    descriptionEnd: " e dispare Spotlight de cena para toda a mesa.",
  },
  {
    id: "map",
    title: "Mapa de Territórios & Névoa",
    routeLabel: "c/sao-paulo/map",
    screenshot: "/landing/screenshots/03-territory-map.png",
    descriptionLead: "Desenhe zonas de domínio e pins interativos com ",
    badge1: {
      label: "Névoa de Guerra",
      icon: EyeOff,
      tone: "border-slate-500/30 bg-slate-500/20 text-slate-200",
    },
    descriptionMid: " pintada no canvas, revelando ",
    badge2: {
      label: "Territórios & Pings",
      icon: Compass,
      tone: "border-emerald-500/30 bg-emerald-500/15 text-emerald-200",
    },
    descriptionEnd: " somente quando o grupo descobre.",
  },
  {
    id: "relations",
    title: "Wiki & Grafo de Relações",
    routeLabel: "c/sao-paulo/relations",
    screenshot: "/landing/screenshots/04-relations-graph.png",
    descriptionLead: "Mapeie NPCs, facções e locais em uma ",
    badge1: {
      label: "Teia Visual",
      icon: Network,
      tone: "border-violet-500/30 bg-violet-500/15 text-violet-200",
    },
    descriptionMid: " clara, mantendo ",
    badge2: {
      label: "Segredos do Mestre",
      icon: Radio,
      tone: "border-amber-500/30 bg-amber-500/15 text-amber-200",
    },
    descriptionEnd: " invisíveis para quem ainda não investigou.",
  },
  {
    id: "diary",
    title: "Diário, Pistas & Ponte Ecdise",
    routeLabel: "c/operacao-ecdise/diary",
    screenshot: "/landing/screenshots/05-diary-documents.png",
    descriptionLead: "Registre o ",
    badge1: {
      label: "Diário de Sessões",
      icon: BookOpen,
      tone: "border-emerald-500/30 bg-emerald-500/15 text-emerald-200",
    },
    descriptionMid: ", distribua handouts e conecte pistas via ",
    badge2: {
      label: "Arquivo-Ecdise",
      icon: Terminal,
      tone: "border-sky-500/30 bg-sky-500/15 text-sky-200",
    },
    descriptionEnd: " com sanitização automática de segredos.",
  },
];

export function InteractiveShowcaseSection() {
  const [activeId, setActiveId] = useState<string>(SHOWCASE_ITEMS[0].id);
  const [fogView, setFogView] = useState<"gm" | "player">("gm");
  const activeItem = SHOWCASE_ITEMS.find((i) => i.id === activeId) ?? SHOWCASE_ITEMS[0];
  const supportsFogToggle = activeItem.id === "map" || activeItem.id === "relations";
  const isPlayerFogActive = supportsFogToggle && fogView === "player";

  return (
    <section id="recursos" data-tone={activeId} className={`${styles.surface} pt-10 pb-8 sm:pt-16 sm:pb-12`}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Esquerda: título + accordion interativo */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d4a359]/25 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#d4a359]">
              <FileText className="h-3.5 w-3.5" />
              Estúdio completo
            </div>

            <h2 className="landing-heading text-balance mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Tudo o que sua mesa precisa, em um só lugar.
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Chega de alternar entre PDFs, planilhas e cinco abas diferentes. Selecione um módulo abaixo para
              ver a ferramenta real em ação.
            </p>

            <div className="mt-8 space-y-2.5">
              {SHOWCASE_ITEMS.map((item, idx) => {
                const isOpen = item.id === activeId;
                const Badge1Icon = item.badge1.icon;
                const Badge2Icon = item.badge2.icon;

                return (
                  <div key={item.id} data-tone={item.id} className={styles.option}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-disabled={isOpen}
                      aria-controls={`details-${item.id}`}
                      onClick={() => setActiveId(item.id)}
                      className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-num text-xs text-[var(--light)]">0{idx + 1}</span>
                        <span className={`text-base font-semibold ${isOpen ? "text-white" : "text-slate-300"}`}>
                          {item.title}
                        </span>
                      </div>
                      <TraceArrow />
                    </button>

                    <div id={`details-${item.id}`} aria-hidden={!isOpen} className={styles.detail}>
                      <div className="overflow-hidden">
                        <div className="px-5 pb-5 text-sm leading-relaxed text-slate-300">
                          {item.descriptionLead}
                          <span
                            className={`mx-0.5 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium align-baseline ${item.badge1.tone}`}
                          >
                            <Badge1Icon className="h-3 w-3" />
                            {item.badge1.label}
                          </span>
                          {item.descriptionMid}
                          <span
                            className={`mx-0.5 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium align-baseline ${item.badge2.tone}`}
                          >
                            <Badge2Icon className="h-3 w-3" />
                            {item.badge2.label}
                          </span>
                          {item.descriptionEnd}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <PreviewFrame className="relative lg:sticky lg:top-24 lg:col-span-7">
            <div className="p-2">
              {/* Barra de janela estilo estúdio */}
              <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2.5">
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <div className="min-w-0 max-w-[180px] truncate rounded-full border border-white/10 bg-black/30 px-3 py-0.5 font-mono text-[11px] text-zinc-400 sm:max-w-none">
                  chroniclehub.app/{activeItem.routeLabel}
                </div>
                {supportsFogToggle ? (
                  <button
                    type="button"
                    onClick={() => setFogView((prev) => (prev === "gm" ? "player" : "gm"))}
                    className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                      isPlayerFogActive
                        ? "border-[#d4a359]/45 bg-[#d4a359]/15 text-[#e6c488]"
                        : "border-white/15 bg-white/[0.04] text-zinc-300 hover:border-white/30"
                    }`}
                  >
                    {isPlayerFogActive ? <CloudFog className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    <span>{isPlayerFogActive ? "Visão do Jogador" : "Visão do Mestre"}</span>
                  </button>
                ) : (
                  <div className="hidden w-10 sm:block" />
                )}
              </div>

              {/* Print real com transição crossfade */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-b-xl bg-[#09090D]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={activeItem.id}
                  src={activeItem.screenshot}
                  alt={activeItem.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />

                {/* Névoa de Guerra sutil quando alternado para Visão do Jogador */}
                {isPlayerFogActive && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#09090D]/55 backdrop-blur-[5px]">
                    <div className="flex items-center gap-2 rounded-full border border-[#d4a359]/40 bg-[#09090D]/90 px-4 py-2 text-xs font-medium text-zinc-200 shadow-xl">
                      <CloudFog className="h-4 w-4 text-[#d4a359]" />
                      <span>Névoa de Guerra ativa · Segredos do Mestre ocultos</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </PreviewFrame>
        </div>
      </div>
    </section>
  );
}
