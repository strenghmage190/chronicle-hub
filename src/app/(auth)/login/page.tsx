"use client";

import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { FirebaseSetupBanner } from "@/components/ui/FirebaseSetupBanner";
import {
  formatFirebaseError,
  loginWithEmail,
  requestPasswordReset,
} from "@/lib/firebase/auth";

export default function LoginPage() {
  const { user, loading, isConfigured } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [inviteParam, setInviteParam] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const code = new URLSearchParams(window.location.search).get("invite");
    if (code?.trim()) setInviteParam(code.trim());
  }, []);

  const targetAfterAuth = inviteParam
    ? `/campaigns?invite=${encodeURIComponent(inviteParam)}`
    : "/campaigns";

  useEffect(() => {
    if (!loading && user) {
      router.replace(targetAfterAuth);
    }
  }, [user, loading, router, targetAfterAuth]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetMessage(null);
    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      router.replace(targetAfterAuth);
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setResetMessage(null);
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Informe seu e-mail acima para receber o link de redefinição.");
      return;
    }
    setResetting(true);
    try {
      await requestPasswordReset(cleanEmail);
      setResetMessage(
        "Se este e-mail estiver cadastrado, enviaremos um link para redefinir sua senha."
      );
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      setResetting(false);
    }
  };

  return (
    <div
      data-theme="obsidian"
      className="landing-dot-grid relative flex min-h-screen flex-col justify-between overflow-hidden px-4 py-8 text-zinc-100 sm:px-6"
    >
      {/* Fundo atmosférico escurecido sem chuvisco */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/landing/assets/hero-bg.png"
          alt=""
          className="h-full w-full object-cover opacity-20"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 65% 50% at 50% 0%, rgba(212, 163, 89, 0.1), rgba(9, 9, 13, 0.88) 68%, #09090D 100%)",
          }}
        />
      </div>

      {/* Topo discreto com link de volta para a Landing */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition hover:text-white sm:text-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para o início
        </Link>
        <Link href="/" className="flex items-center gap-2 text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="Chronicle Hub" className="h-6 w-6 rounded-md" />
          <span className="landing-heading text-sm font-semibold tracking-tight">Chronicle Hub</span>
        </Link>
      </div>

      {/* Card centralizado */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-[420px] py-10">
        <div className="mb-7 flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" className="mb-4 h-11 w-11 rounded-xl shadow-lg" />
          <h1 className="landing-heading text-balance text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Entrar no Chronicle Hub
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Acesse suas campanhas como Mestre ou Jogador.
          </p>
        </div>

        {!isConfigured ? <FirebaseSetupBanner /> : null}

        <div className="rounded-2xl border border-white/10 bg-[#101016]/85 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-medium text-zinc-300">
                E-mail
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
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
                  className="w-full rounded-xl border border-white/10 bg-[#09090D] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-zinc-500 transition focus:border-[#d4a359] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-xs font-medium text-zinc-300">
                  Senha
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={resetting || submitting || !isConfigured}
                  className="text-xs font-medium text-[#d4a359] transition hover:text-[#e6be7d] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {resetting ? "Enviando..." : "Esqueci minha senha"}
                </button>
              </div>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
                  strokeWidth={1.75}
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-[#09090D] py-2.5 pr-10 pl-10 text-sm text-white placeholder:text-zinc-500 transition focus:border-[#d4a359] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-500 transition hover:text-zinc-300"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>

            {resetMessage ? (
              <div
                role="status"
                className="rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-3.5 py-2.5 text-xs text-emerald-200"
              >
                {resetMessage}
              </div>
            ) : null}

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
              className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-[#09090D] transition hover:bg-[#d4a359] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Entrando..." : "Entrar"}
              {!submitting && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
            </button>
          </form>

          <p className="mt-5 border-t border-white/10 pt-4 text-center text-xs text-zinc-400">
            Ainda não tem conta?{" "}
            <Link
              href={inviteParam ? `/register?invite=${encodeURIComponent(inviteParam)}` : "/register"}
              className="font-medium text-[#d4a359] underline-offset-4 hover:underline"
            >
              Criar conta
            </Link>
          </p>
        </div>
      </div>

      <div className="relative z-10 text-center text-[11px] text-zinc-500">
        Estúdio multi-sistema · Vampiro V5, V20, Ordem Paranormal e Genérico
      </div>
    </div>
  );
}
