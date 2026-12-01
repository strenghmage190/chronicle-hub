"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Compass, Network, Shield, User } from "lucide-react";
import { useRef, useState } from "react";

const STAGES = [
  {
    step: "01",
    eyebrow: "Começa com um personagem",
    title: "Crie a ficha e entre na mesa em segundos.",
    description:
      "Escolha entre Vampiro V5, V20, Ordem Paranormal ou Genérico. Atributos, perícias, fome e sanidade sincronizam automaticamente com o Escudo do Mestre.",
    icon: User,
    accent: "text-rose-300 border-rose-500/30 bg-rose-500/15",
    image: "/landing/screenshots/01-character-sheet.png",
    cardTag: "Ficha V5 · Sincronização ativa",
    cardDetail: "Parada pronta com dados de Fome e atualização imediata.",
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
    <section ref={containerRef} id="jornada" className="relative py-24 sm:py-32">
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
          <div className="space-y-12 lg:col-span-5 lg:py-8">
            {STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isActive = idx === activeStage;
              return (
                <motion.div
                  key={stage.step}
                  onViewportEnter={() => setActiveStage(idx)}
                  viewport={{ amount: 0.6 }}
                  onClick={() => setActiveStage(idx)}
                  className={`cursor-pointer rounded-2xl border p-6 transition-all duration-300 ${
                    isActive
                      ? "border-[#d4a359]/35 bg-white/[0.05] opacity-100 shadow-lg"
                      : "border-white/[0.06] bg-white/[0.02] opacity-55 hover:opacity-85"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${stage.accent}`}>
                      <Icon className="h-3 w-3" />
                      Etapa {stage.step}
                    </span>
                    <span className="text-xs font-medium text-zinc-400">{stage.eyebrow}</span>
                  </div>
                  <h3 className="landing-heading text-balance mt-3 text-xl font-semibold text-white">{stage.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300/90">{stage.description}</p>
                </motion.div>
              );
            })}
          </div>

          {/* Coluna direita sticky: card 3D com tilt/parallax */}
          <div className="lg:sticky lg:top-28 lg:col-span-7" style={{ perspective: "1200px" }}>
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
                    alt={stage.title}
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
