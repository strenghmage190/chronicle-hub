"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";

const AVATARS = [
  "/landing/assets/avatar-1.svg",
  "/landing/assets/avatar-2.svg",
  "/landing/assets/avatar-3.svg",
  "/landing/assets/avatar-4.svg",
];

function AmbientEmbersCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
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
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

export function HeroSection() {
  const { user } = useAuth();
  const [hasVideo, setHasVideo] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/landing/videos/hero-loop.mp4", { method: "HEAD" })
      .then((res) => {
        if (active && res.ok) setHasVideo(true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const ctaHref = user ? "/campaigns" : "/register";
  const ctaLabel = user ? "Abrir minhas campanhas" : "Criar minha primeira mesa";

  return (
    <section className="relative flex min-h-[88vh] items-center justify-center overflow-hidden bg-[#0B111B] px-4 pt-12 pb-24 sm:px-6">
      {/* Fundo cinematográfico (vídeo do Flow se disponível, ou imagem + movimento sutil) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {hasVideo ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/landing/assets/hero-bg.png"
            className="h-full w-full object-cover opacity-55"
          >
            <source src="/landing/videos/hero-loop.mp4" type="video/mp4" />
          </video>
        ) : (
          <motion.img
            src="/landing/assets/hero-bg.png"
            alt=""
            initial={{ scale: 1.04 }}
            animate={{ scale: [1.04, 1.08, 1.04] }}
            transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-full object-cover opacity-55"
          />
        )}

        <AmbientEmbersCanvas />

        {/* Vinheta e fusão suave com #0B111B */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 55% at 50% 35%, rgba(11, 17, 27, 0.25) 0%, rgba(11, 17, 27, 0.78) 72%, #0B111B 100%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0B111B] via-[#0B111B]/85 to-transparent" />
      </div>

      {/* Conteúdo central */}
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#D4A359]" />
          Estúdio em tempo real para mesas de RPG
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="font-display text-4xl font-semibold tracking-tight text-white sm:text-6xl sm:leading-[1.08]"
        >
          Sua crônica inteira,{" "}
          <span className="font-editorial-italic font-normal text-[#E6C488]">viva</span> na mesma mesa.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.16 }}
          className="mt-5 max-w-xl text-base leading-relaxed text-slate-300/90 sm:text-lg"
        >
          Fichas sincronizadas, Escudo do Mestre, mapa com Névoa de Guerra e grafo de relações. Tudo em um só lugar para
          Vampiro V5, V20, Ordem Paranormal e sistemas próprios.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.24 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <Link
            href={ctaHref}
            className="group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#0B111B] shadow-[0_12px_40px_rgba(255,255,255,0.16)] transition hover:bg-slate-100"
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#recursos"
            className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-slate-200 backdrop-blur-md transition hover:border-white/25 hover:bg-white/[0.08]"
          >
            Ver por dentro
          </a>
        </motion.div>

        {/* Prova social discreta */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.36 }}
          className="mt-10 flex items-center gap-3 text-xs text-slate-400"
        >
          <div className="flex -space-x-2">
            {AVATARS.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src}
                src={src}
                alt={`Narrador ${i + 1}`}
                className="h-7 w-7 rounded-full border border-[#0B111B] object-cover"
              />
            ))}
          </div>
          <span>Feito para narradores e grupos que jogam semanalmente</span>
        </motion.div>
      </div>
    </section>
  );
}
