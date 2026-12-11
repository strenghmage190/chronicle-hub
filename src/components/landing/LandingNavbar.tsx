"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";

const NAV_LINKS = [
  { href: "#recursos", label: "Recursos" },
  { href: "#casos-de-uso", label: "Para quem é" },
  { href: "#manifesto", label: "Manifesto" },
  { href: "#jornada", label: "Como funciona" },
];

export function LandingNavbar() {
  const { user, loading } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#09090D]/80 backdrop-blur-xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#d4a359]/35 to-transparent"
      />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-8">
          <Link
            href="/"
            className="landing-nav-link flex items-center gap-2.5 text-white transition-opacity hover:opacity-90"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="Chronicle Hub" className="h-7 w-7 rounded-lg ring-1 ring-[#d4a359]/25" />
            <span className="landing-heading truncate text-base font-semibold tracking-tight">Chronicle Hub</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Navegação principal">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="landing-nav-link text-sm text-slate-300/80 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {!loading && user ? (
            <Link
              href="/campaigns"
              className="landing-cta-primary gap-1.5 px-4 py-2 text-xs sm:text-sm"
            >
              Minhas Crônicas
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="landing-nav-link inline-flex min-h-[44px] items-center px-3.5 text-xs font-medium text-zinc-300 hover:text-white sm:text-sm"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="landing-cta-primary gap-1.5 px-4 py-2 text-xs sm:text-sm"
              >
                Começar
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
