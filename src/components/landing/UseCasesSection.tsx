"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Compass, Flame, Search, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

const ROTATING_AUDIENCES = [
  { label: "Crônicas Noturnas", tone: "border-rose-500/35 bg-rose-500/15 text-rose-200" },
  { label: "Investigações", tone: "border-emerald-500/35 bg-emerald-500/15 text-emerald-200" },
  { label: "Mundos Próprios", tone: "border-amber-500/35 bg-amber-500/15 text-amber-200" },
  { label: "Mesas ao Vivo", tone: "border-sky-500/35 bg-sky-500/15 text-sky-200" },
];

const USE_CASE_CARDS = [
  {
    title: "Vampiro V5 & V20",
    subtitle: "Fome, Ressonância, Clãs e Política da Camarilla em fichas rápidas.",
    tag: "Tema Carmesim Gótico",
    image: "/landing/assets/card-vampire.png",
    icon: Flame,
    badgeColor: "border-rose-500/35 bg-rose-950/80 text-rose-200",
  },
  {
    title: "Ordem Paranormal",
    subtitle: "NEX, Sanidade, rituais e pistas sincronizadas com o Arquivo-Ecdise.",
    tag: "Tema Terminal Ecdise",
    image: "/landing/assets/card-paranormal.png",
    icon: Search,
    badgeColor: "border-emerald-500/35 bg-emerald-950/80 text-emerald-200",
  },
  {
    title: "Cartografia & Domínios",
    subtitle: "Zonas territoriais, pins secretos e Névoa de Guerra no mapa real.",
    tag: "Tema Obsidian",
    image: "/landing/assets/card-worldbuilding.png",
    icon: Compass,
    badgeColor: "border-amber-500/35 bg-amber-950/80 text-amber-200",
  },
  {
    title: "Qualquer Sistema",
    subtitle: "Crie fichas flexíveis, diários compartilhados e teias de facções.",
    tag: "Sistema Genérico",
    image: "/landing/screenshots/04-relations-graph.png",
    icon: Sparkles,
    badgeColor: "border-sky-500/35 bg-sky-950/80 text-sky-200",
  },
];

export function UseCasesSection() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % ROTATING_AUDIENCES.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  const current = ROTATING_AUDIENCES[index];

  return (
    <section id="casos-de-uso" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="landing-heading text-balance text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Feito para quem narra{" "}
            <span className="mt-2 inline-block align-middle sm:mt-0">
              <AnimatePresence mode="wait">
                <motion.span
                  key={current.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28 }}
                  className={`inline-flex items-center rounded-full border px-4 py-1 text-2xl font-medium sm:text-4xl ${current.tone}`}
                >
                  {current.label}
                </motion.span>
              </AnimatePresence>
            </span>
          </h2>
          <p className="mt-4 text-sm text-zinc-400 sm:text-base">
            Cada campanha escolhe seu próprio tema visual, regras e nível de sigilo entre Narrador e jogadores.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASE_CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 bg-[#101016]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#07070A] via-[#07070A]/55 to-transparent"
                />

                <div className="absolute inset-x-0 top-0 p-4">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md ${card.badgeColor}`}
                  >
                    <Icon className="h-3 w-3" />
                    {card.tag}
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className="landing-heading text-balance text-xl font-semibold text-white">{card.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300/90 transition-colors group-hover:text-white">
                    {card.subtitle}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
