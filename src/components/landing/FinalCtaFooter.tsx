"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Compass,
  Dices,
  Flame,
  Network,
  Shield,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import { WOD_LOGOS } from "@/lib/v5/wodAssets";

const FEATURE_PILLS = [
  { label: "Vampiro V5", icon: Flame, tone: "border-rose-500/30 bg-rose-500/10 text-rose-200" },
  { label: "V20 Clássico", icon: Shield, tone: "border-amber-500/30 bg-amber-500/10 text-amber-200" },
  { label: "Ordem Paranormal", icon: Terminal, tone: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200" },
  { label: "Névoa de Guerra", icon: Compass, tone: "border-sky-500/30 bg-sky-500/10 text-sky-200" },
  { label: "Grafo de Relações", icon: Network, tone: "border-violet-500/30 bg-violet-500/10 text-violet-200" },
  { label: "Dados ao Vivo", icon: Dices, tone: "border-slate-500/30 bg-white/[0.06] text-slate-200" },
];

const MICRO_BENEFITS = [
  "Grátis para criar suas mesas",
  "Multi-sistema em tempo real",
  "Direto no navegador, sem instalar nada",
];

export function FinalCtaFooter() {
  const { user } = useAuth();
  const ctaHref = user ? "/campaigns" : "/register";
  const ctaLabel = user ? "Ir para minhas campanhas" : "Começar agora gratuitamente";

  return (
    <footer className="relative border-t border-white/[0.08] pt-24 pb-12">
      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="landing-heading text-balance text-3xl font-semibold tracking-tight text-white sm:text-5xl"
        >
          Pronto para abrir sua próxima crônica?
        </motion.h2>

        <p className="mx-auto mt-4 max-w-xl text-sm text-zinc-400 sm:text-base">
          Reúna fichas, mapas, segredos e rolagens em um estúdio pensado para quem leva a narrativa a sério.
        </p>

        {/* Fileira de pills/badges interativos */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-2.5"
        >
          {FEATURE_PILLS.map((pill) => {
            const Icon = pill.icon;
            return (
              <motion.span
                key={pill.label}
                whileHover={{ y: -2 }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium ${pill.tone}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {pill.label}
              </motion.span>
            );
          })}
        </motion.div>

        {/* Botão CTA principal com glow sutil */}
        <div className="mt-10 flex justify-center">
          <Link
            href={ctaHref}
            className="group relative inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-4 text-sm font-semibold text-[#09090D] shadow-[0_0_40px_rgba(212,163,89,0.22)] transition hover:bg-[#d4a359] hover:shadow-[0_0_55px_rgba(212,163,89,0.4)]"
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* 3 micro-benefícios */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs text-zinc-400">
          {MICRO_BENEFITS.map((benefit) => (
            <span key={benefit} className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-[#d4a359]" />
              {benefit}
            </span>
          ))}
        </div>

        {/* Footer minimalista */}
        <div className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 text-xs text-zinc-500 sm:flex-row">
          <div className="flex items-center gap-2.5 text-zinc-300">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="Chronicle Hub" className="h-5 w-5 rounded" />
            <span className="landing-heading font-medium">Chronicle Hub</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#recursos" className="transition hover:text-slate-300">
              Recursos
            </a>
            <a href="#casos-de-uso" className="transition hover:text-slate-300">
              Sistemas
            </a>
            <Link href="/login" className="transition hover:text-slate-300">
              Entrar
            </Link>
            <Link href="/register" className="transition hover:text-slate-300">
              Criar conta
            </Link>
          </div>

          <span>© {new Date().getFullYear()} Chronicle Hub</span>
        </div>

        <div className="mt-6 flex flex-col items-center justify-center gap-3 border-t border-white/[0.05] pt-6 text-center text-[11px] text-zinc-500 sm:flex-row sm:text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={WOD_LOGOS.darkPackBw}
            alt="Dark Pack"
            loading="lazy"
            className="h-8 w-auto shrink-0 opacity-75"
          />
          <p className="max-w-2xl leading-relaxed">
            Chronicle Hub é uma ferramenta independente feita por fãs. Este material não é oficial nem afiliado às editoras dos sistemas apresentados. Portions of the materials are the copyrights and trademarks of Paradox Interactive AB, and are used with permission. All rights reserved. For more information please visit worldofdarkness.com.
          </p>
        </div>
      </div>
    </footer>
  );
}
