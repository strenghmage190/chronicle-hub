"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";

const NAV_LINKS = [
  { href: "#recursos", label: "Recursos" },
  { href: "#nevoa", label: "Névoa de Guerra" },
  { href: "#temas", label: "Temas" },
  { href: "#manifesto", label: "Manifesto" },
];

export function LandingNavbar() {
  const { user, loading } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-[rgba(212,163,89,0.14)] bg-[#111014]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-9">
          <Link href="/" className="flex items-center gap-2.5 text-[#F3EDE2] transition-opacity hover:opacity-90">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="Chronicle Hub" className="h-7 w-7 rounded-lg" />
            <span className="font-display text-base font-semibold tracking-tight">Chronicle Hub</span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Navegação principal">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-[#C4BAA8] transition-colors hover:text-[#F3EDE2]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {!loading && user ? (
            <Link
              href="/campaigns"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#d4a359] px-4 py-2 text-xs font-semibold text-[#1a1308] transition hover:bg-[#e0b370] sm:text-sm"
            >
              Minhas Crônicas
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-2 text-xs font-medium text-[#C4BAA8] transition hover:text-[#F3EDE2] sm:text-sm"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#d4a359] px-4 py-2 text-xs font-semibold text-[#1a1308] transition hover:bg-[#e0b370] sm:text-sm"
              >
                Criar Crônica
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
