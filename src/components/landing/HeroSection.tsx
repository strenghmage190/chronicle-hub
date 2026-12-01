"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Radio } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";

// Ative para `true` após salvar `public/landing/videos/hero-loop.mp4` (ver FLOW_PROMPTS.md)
const HERO_VIDEO_ENABLED = false;

const AVATARS = [
  "/landing/assets/avatar-1.svg",
  "/landing/assets/avatar-2.svg",
  "/landing/assets/avatar-3.svg",
  "/landing/assets/avatar-4.svg",
];

export function HeroSection() {
  const { user } = useAuth();
  const ctaHref = user ? "/campaigns" : "/register";
  const ctaLabel = user ? "Abrir minhas campanhas" : "Abrir minha primeira crônica";

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 140, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 140, damping: 22 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section className="relative border-b border-[#F3EDE2]/[0.08] px-4 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Coluna esquerda: Tipografia editorial assimétrica */}
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 border border-[#F3EDE2]/12 bg-[#141210] px-3 py-1 font-mono text-[11px] tracking-wider text-[#D4A359] uppercase"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#D4A359]" />
            Estúdio de Campanhas · Tempo Real
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="font-display mt-6 text-4xl leading-[1.06] font-semibold tracking-tight text-[#F3EDE2] sm:text-6xl"
          >
            Sua mesa de RPG, dirigida como uma{" "}
            <span className="text-[#D4A359] italic">crônica</span>.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14 }}
            className="mt-5 max-w-lg text-base leading-relaxed text-[#A89F91] sm:text-lg"
          >
            Fichas vivas, Escudo do Mestre, mapa com Névoa de Guerra e grafo de relações em um estúdio único — feito
            para Vampiro V5, V20, Ordem Paranormal e mundos próprios.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Link
              href={ctaHref}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#D4A359] px-6 py-3.5 text-sm font-semibold text-[#120E08] transition hover:bg-[#E0B370]"
            >
              {ctaLabel}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#recursos"
              className="inline-flex items-center rounded-full border border-[#F3EDE2]/15 bg-[#141210] px-5 py-3.5 text-sm font-medium text-[#F3EDE2] transition hover:border-[#D4A359]/40"
            >
              Explorar módulos
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.32 }}
            className="mt-10 flex items-center gap-3.5 border-t border-[#F3EDE2]/[0.08] pt-6 text-xs text-[#A89F91]"
          >
            <div className="flex -space-x-2">
              {AVATARS.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt={`Narrador ${i + 1}`}
                  className="h-7 w-7 rounded-full border border-[#0C0B0A] object-cover"
                />
              ))}
            </div>
            <span>Para narradores e grupos que jogam toda semana</span>
          </motion.div>
        </div>

        {/* Coluna direita: Moldura editorial com tilt 3D no cursor */}
        <div
          className="lg:col-span-6"
          style={{ perspective: "1100px" }}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            style={{ rotateX, rotateY }}
            className="relative overflow-hidden rounded-2xl border border-[#F3EDE2]/15 bg-[#141210] p-2.5 shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
          >
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[#0C0B0A]">
              {HERO_VIDEO_ENABLED ? (
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  poster="/landing/assets/hero-bg.png"
                  className="h-full w-full object-cover"
                >
                  <source src="/landing/videos/hero-loop.mp4" type="video/mp4" />
                </video>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src="/landing/assets/hero-bg.png"
                  alt="Estúdio noturno do Chronicle Hub"
                  className="h-full w-full object-cover"
                />
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0B0A]/85 via-transparent to-transparent"
              />

              {/* Legenda editorial no rodapé da moldura */}
              <div className="absolute right-3.5 bottom-3.5 left-3.5 flex items-center justify-between gap-3 rounded-xl border border-[#F3EDE2]/12 bg-[#0C0B0A]/85 px-4 py-2.5 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs text-[#F3EDE2]">
                  <Radio className="h-3.5 w-3.5 text-[#D4A359]" />
                  <span className="font-medium">Mesa conectada</span>
                </div>
                <span className="font-mono text-[11px] text-[#A89F91]">V5 · V20 · ORDEM · GENÉRICO</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
