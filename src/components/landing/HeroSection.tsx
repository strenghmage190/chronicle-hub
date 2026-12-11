"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useAuth } from "@/components/providers/AuthProvider";

// Ative para `true` após salvar `public/landing/videos/hero-loop.mp4` (ver FLOW_PROMPTS.md)
const HERO_VIDEO_ENABLED = false;

const AVATARS = [
  "/landing/assets/avatar-1.svg",
  "/landing/assets/avatar-2.svg",
  "/landing/assets/avatar-3.svg",
  "/landing/assets/avatar-4.svg",
];

const HERO_SYSTEMS = [
  { name: "Vampiro V5", dotClass: "bg-rose-500" },
  { name: "V20 Clássico", dotClass: "bg-amber-400" },
  { name: "Ordem Paranormal", dotClass: "bg-cyan-400" },
  { name: "Beyonders", dotClass: "bg-[#c89b3c]" },
  { name: "Assimilação", dotClass: "bg-[#d99b26]" },
  { name: "Sistema Livre", dotClass: "bg-zinc-300" },
];

function AmbientEmbersCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const particles = Array.from({ length: 26 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.4,
      vy: 0.00018 + Math.random() * 0.00028,
      vx: (Math.random() - 0.5) * 0.00012,
      alpha: 0.12 + Math.random() * 0.28,
    }));

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -0.05) p.y = 1.05;
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 163, 89, ${p.alpha})`;
        ctx.fill();
      }
      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;
  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

export function HeroSection() {
  const { user } = useAuth();
  const prefersReducedMotion = useReducedMotion();
  const ctaHref = user ? "/campaigns" : "/register";
  const ctaLabel = user ? "Abrir minhas campanhas" : "Criar minha primeira mesa";

  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden bg-[#09090D] px-4 pt-12 pb-20 sm:px-6 sm:pt-16 sm:pb-24">
      {/* Fundo cinematográfico (vídeo do Flow se habilitado, ou imagem + movimento sutil) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {HERO_VIDEO_ENABLED ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/landing/assets/hero-bg.png"
            className="h-full w-full object-cover opacity-50"
          >
            <source src="/landing/videos/hero-loop.mp4" type="video/mp4" />
          </video>
        ) : (
          <motion.img
            src="/landing/assets/hero-bg.png"
            alt=""
            initial={{ scale: 1.04 }}
            animate={prefersReducedMotion ? { scale: 1.04 } : { scale: [1.04, 1.08, 1.04] }}
            transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-full object-cover opacity-50"
          />
        )}

        <div className="landing-hero-grid-overlay absolute inset-0" />
        <AmbientEmbersCanvas />

        {/* Vinheta editorial com halo dourado/carmesim e fusão suave com #09090D */}
        <div className="landing-hero-spotlight absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#09090D] via-[#09090D]/90 to-transparent" />
      </div>

      {/* Cantoneiras editoriais sutis no palco desktop */}
      <div className="pointer-events-none absolute inset-x-6 top-6 bottom-10 mx-auto hidden max-w-6xl sm:block" aria-hidden="true">
        <span className="absolute top-0 left-0 h-5 w-5 border-t border-l border-[#d4a359]/25" />
        <span className="absolute top-0 right-0 h-5 w-5 border-t border-r border-[#d4a359]/25" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-[#d4a359]/20" />
        <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-[#d4a359]/20" />
      </div>

      {/* Conteúdo central */}
      <div className="relative z-10 mx-auto flex w-full max-w-3xl min-w-0 flex-col items-center text-center">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="landing-hero-badge mb-6 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-xs font-medium tracking-wide text-zinc-200"
        >
          <span className="relative flex h-2 w-2">
            {!prefersReducedMotion && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#d4a359] opacity-60" />
            )}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#d4a359]" />
          </span>
          Estúdio em tempo real para mesas de RPG
        </motion.div>

        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="landing-heading text-balance text-4xl font-semibold tracking-tight text-white sm:text-6xl sm:leading-[1.06]"
        >
          Sua crônica inteira,{" "}
          <span className="landing-gold-text">viva</span> na mesma mesa.
        </motion.h1>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.16 }}
          className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300/90 sm:text-lg"
        >
          Fichas sincronizadas, Escudo do Mestre, mapa com Névoa de Guerra e grafo de relações. Tudo em um só lugar para
          Vampiro V5, V20, Ordem Paranormal e sistemas próprios.
        </motion.p>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.24 }}
          className="mt-9 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center"
        >
          <Link
            href={ctaHref}
            className="landing-cta-primary group gap-2.5 px-6 py-3 text-sm"
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#recursos"
            className="landing-cta-secondary px-6 py-3 text-sm font-medium"
          >
            Ver por dentro
          </a>
        </motion.div>

        {/* Prova social discreta */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.36 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3 text-xs text-zinc-400"
        >
          <div className="flex -space-x-2">
            {AVATARS.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src}
                src={src}
                alt={`Narrador ${i + 1}`}
                className="h-7 w-7 rounded-full border border-[#09090D] object-cover ring-1 ring-white/10"
              />
            ))}
          </div>
          <span>Feito para narradores e grupos que jogam semanalmente</span>
        </motion.div>

        {/* Faixa de sistemas suportados */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.44 }}
          className="mt-10 w-full max-w-2xl border-t border-white/[0.08] pt-6"
        >
          <div className="flex flex-wrap items-center justify-center gap-2">
            {HERO_SYSTEMS.map((sys) => (
              <span key={sys.name} className="landing-system-pill">
                <span className={`h-1.5 w-1.5 rounded-full ${sys.dotClass}`} aria-hidden="true" />
                {sys.name}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Indicador sutil de rolagem */}
      <a
        href="#recursos"
        aria-label="Explorar recursos"
        className="landing-nav-link absolute bottom-4 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-1.5 text-[11px] tracking-widest text-zinc-500 uppercase hover:text-[#d4a359] sm:inline-flex"
      >
        <span>Explorar</span>
        <ChevronDown className="h-3.5 w-3.5" />
      </a>
    </section>
  );
}
