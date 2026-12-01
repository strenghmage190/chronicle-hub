"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";

export function FinalCtaFooter() {
  const { user } = useAuth();
  const ctaHref = user ? "/campaigns" : "/register";
  const ctaLabel = user ? "Ir para minhas campanhas" : "Criar conta gratuita";

  return (
    <footer className="relative pt-10 pb-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Banner CTA de largura total */}
        <div className="relative overflow-hidden rounded-3xl border border-[#D4A359]/25 bg-[#141210] px-6 py-16 text-center sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(212,163,89,0.16),transparent)]"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="font-mono text-xs tracking-wider text-[#D4A359] uppercase">
              Pronto para a próxima sessão?
            </span>
            <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight text-[#F3EDE2] sm:text-5xl">
              Abra sua mesa no Chronicle Hub.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#A89F91] sm:text-base">
              Fichas, Escudo do Mestre, mapa com Névoa de Guerra e grafo de relações sincronizados direto no navegador.
            </p>

            <div className="mt-9 flex justify-center">
              <Link
                href={ctaHref}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#F3EDE2] px-7 py-4 text-sm font-semibold text-[#0C0B0A] transition hover:bg-[#D4A359]"
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <p className="mt-7 font-mono text-[11px] tracking-wider text-[#A89F91] uppercase">
              Grátis para começar · Multi-sistema em tempo real · Sem instalações
            </p>
          </div>
        </div>

        {/* Footer minimalista */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#F3EDE2]/[0.08] pt-8 text-xs text-[#A89F91] sm:flex-row">
          <div className="flex items-center gap-2.5 text-[#F3EDE2]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="Chronicle Hub" className="h-5 w-5 rounded" />
            <span className="font-display font-medium">Chronicle Hub</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#recursos" className="transition hover:text-[#F3EDE2]">
              Módulos
            </a>
            <a href="#casos-de-uso" className="transition hover:text-[#F3EDE2]">
              Sistemas
            </a>
            <Link href="/login" className="transition hover:text-[#F3EDE2]">
              Entrar
            </Link>
            <Link href="/register" className="transition hover:text-[#F3EDE2]">
              Criar conta
            </Link>
          </div>

          <span>© {new Date().getFullYear()} Chronicle Hub</span>
        </div>
      </div>
    </footer>
  );
}
