"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import { RpgPanel } from "@/components/rpg";

export function FinalCtaFooter() {
  const { user } = useAuth();
  const ctaHref = user ? "/campaigns" : "/register";
  const ctaLabel = user ? "Ir para minhas crônicas" : "Criar Crônica Gratuita";

  return (
    <footer className="relative pt-14 pb-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RpgPanel className="relative px-6 py-16 text-center sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(212,163,89,0.16),transparent)]"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="font-mono text-xs tracking-wider text-[#d4a359] uppercase">
              Estúdio do Cronista
            </span>
            <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight text-[#F3EDE2] sm:text-5xl">
              Sua próxima crônica começa aqui.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#C4BAA8] sm:text-base">
              Fichas vivas, Escudo do Mestre, Névoa de Guerra e 6 atmosferas prontas direto no navegador.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href={ctaHref}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#d4a359] px-7 py-4 text-sm font-semibold text-[#1a1308] transition hover:bg-[#e0b370]"
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              {!user && (
                <Link
                  href="/login"
                  className="inline-flex items-center rounded-full border border-[rgba(212,163,89,0.3)] bg-black/25 px-6 py-4 text-sm font-medium text-[#F3EDE2] transition hover:border-[#d4a359]"
                >
                  Já tenho conta
                </Link>
              )}
            </div>

            <p className="mt-8 font-mono text-[11px] tracking-wider text-[#978c7a] uppercase">
              Tempo real • 4 sistemas • Exportação Markdown / JSON
            </p>
          </div>
        </RpgPanel>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[rgba(212,163,89,0.14)] pt-8 text-xs text-[#978c7a] sm:flex-row">
          <div className="flex items-center gap-2.5 text-[#F3EDE2]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="Chronicle Hub" className="h-5 w-5 rounded" />
            <span className="font-display font-medium">Chronicle Hub</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#recursos" className="transition hover:text-[#F3EDE2]">
              Recursos
            </a>
            <a href="#nevoa" className="transition hover:text-[#F3EDE2]">
              Névoa de Guerra
            </a>
            <a href="#temas" className="transition hover:text-[#F3EDE2]">
              Temas
            </a>
            <Link href="/login" className="transition hover:text-[#F3EDE2]">
              Entrar
            </Link>
          </div>

          <span>© {new Date().getFullYear()} Chronicle Hub</span>
        </div>
      </div>
    </footer>
  );
}
