"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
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

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 motion-safe:transition-colors ${
        scrolled
          ? "border-b border-white/10 bg-[#090a0d]/95 shadow-lg backdrop-blur-xl"
          : "bg-[#090a0d]/80 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-8">
          <Link
            href="/"
            className="landing-nav-link flex min-h-11 items-center gap-2.5 text-white transition-opacity hover:opacity-90"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="Chronicle Hub" className="h-7 w-7 rounded-lg ring-1 ring-[#d4a359]/25" />
            <span className="landing-heading hidden min-[370px]:inline truncate text-base font-semibold tracking-tight">Chronicle Hub</span>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Navegação principal">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="landing-nav-link inline-flex min-h-11 items-center text-sm text-zinc-100 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          {!loading && user ? (
            <Link
              href="/campaigns"
              className="landing-cta-primary gap-1.5 px-3 py-2 sm:px-4 text-xs sm:text-sm"
            >
              Minhas Crônicas
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="landing-nav-link inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2.5 text-xs font-medium text-zinc-300 hover:text-white sm:text-sm"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="landing-cta-primary gap-1.5 px-3 py-2 sm:px-4 text-xs sm:text-sm"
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
