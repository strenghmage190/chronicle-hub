"use client";

import { BookOpenCheck, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { FirebaseSetupBanner } from "@/components/ui/FirebaseSetupBanner";
import { formatFirebaseError, loginWithEmail } from "@/lib/firebase/auth";

export default function LoginPage() {
  const { user, loading, isConfigured } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/campaigns");
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      router.replace("/campaigns");
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      {/* Bespoke generated nocturnal neo-gothic backdrop */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
        style={{ backgroundImage: "url('/images/auth-backdrop.jpg')" }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-[#0d0d0d]/75 to-[#0d0d0d]/85"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md space-y-5">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-700/80 bg-zinc-900/90 shadow-lg">
            <BookOpenCheck className="h-6 w-6 text-zinc-200" />
          </div>
          <h1 className="font-display text-3xl font-bold tracking-wider text-zinc-100">
            CHRONICLE HUB
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Fichas em Tempo Real · Escudo do Mestre · Multi-Sistema
          </p>
        </div>

        {!isConfigured ? <FirebaseSetupBanner /> : null}

        <div className="rounded-2xl border border-[#2a2a2e] bg-[#161618]/90 p-6 shadow-2xl backdrop-blur-md">
          <h2 className="font-display mb-5 text-lg font-semibold text-zinc-100">
            Entrar na Mesa
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-medium text-zinc-300">
                E-mail
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-zinc-500" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] py-2.5 pr-3 pl-9 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-red-700 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-xs font-medium text-zinc-300">
                Senha
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-zinc-500" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] py-2.5 pr-3 pl-9 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-red-700 focus:outline-none"
                />
              </div>
            </div>

            {error ? (
              <div className="rounded-xl border border-red-700/60 bg-red-950/60 px-3 py-2 text-xs text-red-200">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="w-full rounded-xl bg-[#8a0303] py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-950/50 transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Entrando..." : "Entrar"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-zinc-400">
            Ainda não tem conta?{" "}
            <Link href="/register" className="font-semibold text-red-400 hover:text-red-300">
              Criar conta de Mestre ou Jogador
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
