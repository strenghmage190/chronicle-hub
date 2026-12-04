"use client";

import Link from "next/link";
import { Compass } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { LandingCta } from "./LandingCta";

export function LandingNavbar() {
  const { user } = useAuth();

  return (
    <header className="molten-header">
      <div className="molten-wrap molten-header-inner">
        <Link href="/" className="molten-brand">
          <Compass size={25} aria-hidden="true" />
          <span className="font-display">Chronicle Hub</span>
        </Link>
        <nav aria-label="Navegação principal" className="molten-nav">
          <a href="#recursos">Ver a mesa</a>
          <a href="#sistemas">Sistemas</a>
          <a href="#jornada">Como funciona</a>
        </nav>
        <div className="molten-header-actions">
          {!user && <Link href="/login" className="molten-login">Entrar</Link>}
          <div className={user ? undefined : "molten-header-create"}>
            <LandingCta compact />
          </div>
        </div>
      </div>
    </header>
  );
}
