"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Compass, Leaf, Network, Shield } from "lucide-react";
import { useRef, useState } from "react";

const STAGES = [
  {
    step: "01",
    eyebrow: "Começa com um personagem",
    title: "Crie a ficha e entre na mesa em segundos.",
    description:
      "Escolha Assimilação, Etmos, Beyonders, Vampiro V5 ou V20, Ordem Paranormal ou Sistema Livre. Cada ficha traz os recursos do seu sistema.",
    icon: Leaf,
    accent: "text-lime-200 border-lime-200/30 bg-lime-900/30",
    image: "/landing/screenshots/06-assimilacao.webp",
    cardTag: "Assimilação · Ficha de Lia Semente",
    cardDetail: "Saúde, mutações e o equilíbrio entre Determinação e Assimilação.",
  },
  {
    step: "02",
    eyebrow: "Ganha forma no mapa e na wiki",
    title: "Territórios, facções e segredos conectados.",
    description:
      "Desenhe domínios no mapa escuro com Névoa de Guerra e organize NPCs em um grafo visual de relações. O que é confidencial fica visível apenas para quem narra.",
    icon: Compass,
    accent: "text-emerald-300 border-emerald-500/30 bg-emerald-500/15",
    image: "/landing/screenshots/03-territory-map.png",
    cardTag: "Mapa & Névoa de Guerra",
    cardDetail: "Zonas de domínio, pins e visibilidade controlada por papel.",
  },
  {
    step: "03",
    eyebrow: "Escala para uma crônica viva",
    title: "Conduza a sessão ao vivo sem fricção.",
    description:
      "Controle iniciativa, aplique dano ou recupere força de vontade com um clique no Escudo do Mestre, destaque cenas com Spotlight e registre tudo no Diário.",
    icon: Shield,
    accent: "text-amber-300 border-amber-500/30 bg-amber-500/15",
    image: "/landing/screenshots/02-session-dashboard.png",
    cardTag: "Escudo do Mestre · Ao vivo",
    cardDetail: "Iniciativa, dados compartilhados e Spotlight em tempo real.",
  },
];

export function ScrollytellingSection() {
  const containerRef = useRef<HTMLElement | null>(null);
  const [activeStage, setActiveStage] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [6, 0, -5]);
  const rotateY = useTransform(scrollYProgress, [0, 0.5, 1], [-8, -2, 6]);
  const floatY = useTransform(scrollYProgress, [0, 1], [16, -16]);

  const current = STAGES[activeStage] ?? STAGES[0];
  const CurrentIcon = current.icon;

  return (
    <section ref={containerRef} id="jornada" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-14 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-300">
            <Network className="h-3.5 w-3.5 text-[#D4A359]" />
            Da primeira sessão ao arco final
          </div>
          <h2 className="landing-heading text-balance mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Uma estrutura que acompanha o ritmo da sua história.
          </h2>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* Coluna esquerda: 3 etapas ligadas ao scroll */}
          <div className="space-y-5 lg:col-span-5 lg:py-8">
            {STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isActive = idx === activeStage;
              return (
                <motion.div
                  key={stage.step}
                  onViewportEnter={() => setActiveStage(idx)}
                  viewport={{ amount: 0.35, margin: "-64px 0px -28% 0px" }}
                  className={`relative rounded-2xl border p-5 sm:p-6 motion-safe:transition-colors ${
                    isActive
                      ? "border-white/10 bg-white/[0.03] lg:border-[#d4a359]/35 lg:bg-white/[0.05]"
                      : "border-white/10 bg-white/[0.03] lg:hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${stage.accent}`}>
                      <Icon className="h-3 w-3" />
                      Etapa {stage.step}
                    </span>
                    <span className="text-xs font-medium text-zinc-400">{stage.eyebrow}</span>
                  </div>
                  <h3 className="landing-heading mt-3 text-xl font-semibold text-white">
                    <span className="lg:hidden">{stage.title}</span>
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveStage(idx)}
                      className="hidden cursor-pointer text-left text-balance after:absolute after:inset-0 lg:block"
                    >
                      {stage.title}
                    </button>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300/90">{stage.description}</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={stage.image}
                    alt={stage.cardTag}
                    className="mt-4 aspect-[16/10] w-full rounded-md object-cover object-top lg:hidden"
                  />
                </motion.div>
              );
            })}
          </div>

          {/* Coluna direita sticky: card 3D com tilt/parallax */}
          <div className="hidden lg:sticky lg:top-28 lg:col-span-7 lg:block" style={{ perspective: "1200px" }}>
            <motion.div
              style={{ rotateX, rotateY, y: floatY }}
              className="relative rounded-2xl border border-white/15 bg-[#101016] p-3 shadow-[0_32px_90px_rgba(0,0,0,0.7)]"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[#09090D]">
                {STAGES.map((stage, idx) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={stage.step}
                    src={stage.image}
                    alt={stage.cardTag}
                    aria-hidden={idx !== activeStage}
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 ${
                      idx === activeStage ? "opacity-100" : "pointer-events-none opacity-0"
                    }`}
                  />
                ))}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070A]/90 via-transparent to-transparent"
                />

                {/* Card sobreposto com detalhe real */}
                <div className="absolute right-4 bottom-4 left-4 rounded-xl border border-white/15 bg-[#09090D]/90 p-4 backdrop-blur-xl sm:left-auto sm:w-80">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex h-6 w-6 items-center justify-center rounded-lg border ${current.accent}`}>
                      <CurrentIcon className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-xs font-semibold text-white">{current.cardTag}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300">{current.cardDetail}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
