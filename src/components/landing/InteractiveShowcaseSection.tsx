"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BookOpen, Compass, Network, Shield, User, X } from "lucide-react";
import { useEffect, useState } from "react";

interface BentoCard {
  id: string;
  index: string;
  title: string;
  description: string;
  image: string;
  span: string;
  icon: React.ComponentType<{ className?: string }>;
  horizontal?: boolean;
}

const BENTO_CARDS: BentoCard[] = [
  {
    id: "sheets",
    index: "01",
    title: "Fichas vivas multi-sistema",
    description:
      "Atributos, perícias, Fome, Vitalidade e Sanidade sincronizados ao vivo entre jogador e Narrador, com rolagem direta da parada.",
    image: "/landing/screenshots/01-character-sheet.png",
    span: "lg:col-span-7",
    icon: User,
  },
  {
    id: "session",
    index: "02",
    title: "Escudo do Mestre",
    description:
      "Ajuste recursos do grupo com atualização otimista, ordene iniciativa e dispare Spotlight de cena.",
    image: "/landing/screenshots/02-session-dashboard.png",
    span: "lg:col-span-5",
    icon: Shield,
  },
  {
    id: "map",
    index: "03",
    title: "Mapa & Névoa de Guerra",
    description:
      "Domínios desenhados sobre mapa escuro com pincel de névoa, pins sigilosos e token do grupo.",
    image: "/landing/screenshots/03-territory-map.png",
    span: "lg:col-span-5",
    icon: Compass,
  },
  {
    id: "relations",
    index: "04",
    title: "Wiki & Grafo de Relações",
    description:
      "Teia visual de NPCs, facções e locais com camadas de segredo visíveis somente para quem narra.",
    image: "/landing/screenshots/04-relations-graph.png",
    span: "lg:col-span-7",
    icon: Network,
  },
  {
    id: "diary",
    index: "05",
    title: "Diário, Handouts & Ponte Arquivo-Ecdise",
    description:
      "Linha do tempo das sessões, documentos compartilhados por permissão e importação sanitizada do Arquivo-Ecdise sem vazar segredos do Mestre.",
    image: "/landing/screenshots/05-diary-documents.png",
    span: "lg:col-span-12",
    icon: BookOpen,
    horizontal: true,
  },
];

export function InteractiveShowcaseSection() {
  const [selected, setSelected] = useState<BentoCard | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <section id="recursos" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 border-b border-[#F3EDE2]/[0.08] pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-mono text-xs tracking-wider text-[#D4A359] uppercase">
              Módulos da Aplicação
            </span>
            <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#F3EDE2] sm:text-5xl">
              Tudo o que a mesa usa, desenhado para rodar junto.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#A89F91]">
            Telas reais do Chronicle Hub. Clique em qualquer módulo para ampliar o print em alta resolução.
          </p>
        </div>

        {/* Bento Grid assimétrico */}
        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {BENTO_CARDS.map((card, i) => {
            const Icon = card.icon;

            if (card.horizontal) {
              return (
                <motion.button
                  key={card.id}
                  type="button"
                  onClick={() => setSelected(card)}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.45, delay: 0.1 }}
                  className={`group grid cursor-pointer overflow-hidden rounded-2xl border border-[#F3EDE2]/[0.08] bg-[#141210] text-left transition-colors hover:border-[#D4A359]/40 lg:grid-cols-12 ${card.span}`}
                >
                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 font-mono text-xs text-[#D4A359]">
                          <Icon className="h-3.5 w-3.5" />
                          {card.index}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[#A89F91] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D4A359]" />
                      </div>
                      <h3 className="font-display mt-5 text-2xl font-semibold text-[#F3EDE2]">{card.title}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#A89F91]">{card.description}</p>
                    </div>
                    <span className="mt-6 font-mono text-[11px] text-[#A89F91]/80 uppercase">
                      Clique para ampliar
                    </span>
                  </div>

                  <div className="relative aspect-[16/10] overflow-hidden border-t border-[#F3EDE2]/[0.08] bg-[#0C0B0A] lg:col-span-7 lg:border-t-0 lg:border-l">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.image}
                      alt={card.title}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </motion.button>
              );
            }

            return (
              <motion.button
                key={card.id}
                type="button"
                onClick={() => setSelected(card)}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.06 }}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#F3EDE2]/[0.08] bg-[#141210] text-left transition-colors hover:border-[#D4A359]/40 ${card.span}`}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-mono text-xs text-[#D4A359]">
                      <Icon className="h-3.5 w-3.5" />
                      {card.index}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#A89F91] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D4A359]" />
                  </div>
                  <h3 className="font-display mt-4 text-xl font-semibold text-[#F3EDE2]">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A89F91]">{card.description}</p>
                </div>

                <div className="relative mt-auto aspect-[16/10] w-full overflow-hidden border-t border-[#F3EDE2]/[0.08] bg-[#0C0B0A]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Lightbox limpo para ampliar print real */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-[#F3EDE2]/15 bg-[#141210] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#F3EDE2]/10 px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#D4A359]">{selected.index}</span>
                  <span className="font-display text-sm font-semibold text-[#F3EDE2]">{selected.title}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Fechar visualização"
                  className="rounded-lg border border-[#F3EDE2]/10 p-1.5 text-[#A89F91] transition hover:text-[#F3EDE2]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={selected.image} alt={selected.title} className="w-full object-contain" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
