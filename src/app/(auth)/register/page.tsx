"use client";

import { BookOpenCheck, Lock, Mail, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { FirebaseSetupBanner } from "@/components/ui/FirebaseSetupBanner";
import { formatFirebaseError, registerWithEmail } from "@/lib/firebase/auth";

export default function RegisterPage() {
  const { user, loading, isConfigured } = useAuth();
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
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
    if (displayName.trim().length < 2) {
      setError("Informe seu nome ou apelido na mesa (mínimo 2 caracteres).");
      return;
    }
    setSubmitting(true);
    try {
      await registerWithEmail(email, password, displayName);
      router.replace("/campaigns");
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg-base)] px-4 py-12">
      <img
        src="/images/themes/obsidian.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-35 blur-[2px]"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 50% at 50% 0%, rgba(94, 106, 210, 0.16), rgba(9, 9, 11, 0.85) 75%, #09090b 100%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[420px] space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
            <BookOpenCheck className="h-5 w-5 text-[var(--accent-muted)]" strokeWidth={1.75} />
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Chronicle Hub
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Crie sua conta para mestrar campanhas ou participar de uma mesa.
          </p>
        </div>

        {!isConfigured ? <FirebaseSetupBanner /> : null}

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-6 backdrop-blur-xl sm:p-7">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Criar conta
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Seu nome aparece para o Mestre e demais jogadores da campanha.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="displayName" className="block text-xs font-medium text-[var(--text-secondary)]">
                Nome ou apelido na mesa
              </label>
              <div className="relative">
                <UserIcon
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  strokeWidth={1.75}
                />
                <input
                  id="displayName"
                  type="text"
                  required
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ex.: Alex, Clara, Lucas..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-medium text-[var(--text-secondary)]">
                E-mail
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  strokeWidth={1.75}
                />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-medium text-[var(--text-secondary)]">
                Senha (mínimo 6 caracteres)
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  strokeWidth={1.75}
                />
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="btn-accent h-11 w-full rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Criando conta..." : "Criar conta"}
            </button>
          </form>

          <p className="mt-5 border-t border-[var(--border)] pt-4 text-center text-xs text-[var(--text-secondary)]">
            Já possui conta?{" "}
            <Link
              href="/login"
              className="font-medium text-[var(--accent-muted)] underline-offset-4 hover:underline"
            >
              Fazer login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
