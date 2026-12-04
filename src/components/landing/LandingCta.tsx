"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

export function LandingCta({ compact = false }: { compact?: boolean }) {
  const { user } = useAuth();

  return (
    <Link href={user ? "/campaigns" : "/register"} className="molten-action btn-accent">
      {user ? "Minhas campanhas" : compact ? "Criar conta" : "Criar minha mesa"}
      <ArrowUpRight size={17} aria-hidden="true" />
    </Link>
  );
}
