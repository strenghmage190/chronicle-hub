"use client";

import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { GoogleSignInButton } from "@/components/ui/GoogleSignInButton";
import { authDestination } from "@/lib/authDestination";
import {
  formatFirebaseError,
  loginWithEmail,
  loginWithGoogle,
  registerWithEmail,
  requestPasswordReset,
} from "@/lib/firebase/auth";
import "@/styles/landing.css";
import styles from "./auth.module.css";

type AuthProps = { mode: "login" | "register" };

export function AuthForm({ mode }: AuthProps) {
  return <Suspense><AccountAccess mode={mode} /></Suspense>;
}

function AccountAccess({ mode }: AuthProps) {
  const register = mode === "register";
  const { user, loading, isConfigured } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const { target, suffix } = authDestination(params);
  const invite = params?.get("invite")?.trim();
  const email = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState<"email" | "google" | "reset" | null>(null);
  const [error, setError] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const disabled = !isConfigured || loading || pending !== null || !!user;

  useEffect(() => {
    if (!loading && user && !pending) router.replace(target);
  }, [user, loading, pending, target, router]);

  async function run(action: NonNullable<typeof pending>, execute: () => Promise<unknown>) {
    if (disabled) return;
    setError("");
    setResetSent(false);
    setPending(action);
    try {
      await execute();
      if (action === "reset") setResetSent(true);
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      setPending(null);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const address = String(data.get("email"));
    const password = String(data.get("password"));
    const name = String(data.get("displayName") ?? "").trim();
    if (register && name.length < 2) {
      setError("Informe um nome ou apelido com pelo menos 2 caracteres.");
      return;
    }
    void run("email", () => register
      ? registerWithEmail(address, password, name)
      : loginWithEmail(address, password));
  }

  function resetPassword() {
    const input = email.current;
    if (!input?.reportValidity()) return;
    void run("reset", () => requestPasswordReset(input.value));
  }

  return (
    <main data-theme="obsidian" className={`landing-dot-grid ${styles.page}`}>
      <Link href="/" className="landing-nav-link inline-flex min-h-11 w-fit items-center gap-2 text-sm text-zinc-300 hover:text-white">
        <ArrowLeft size={16} aria-hidden /> Voltar ao início
      </Link>

      <section className={styles.panel} aria-labelledby="access-title">
        <header className="mb-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" width={48} height={48} alt="" className="mx-auto mb-3" />
          <h1 id="access-title" className="font-display text-[clamp(1.375rem,6.5vw,1.875rem)] leading-tight font-medium text-balance">
            {register ? "Criar sua conta" : "Entrar no Chronicle Hub"}
          </h1>
          {invite && <p className="mt-2 text-sm text-zinc-300">Continue para aceitar o convite da mesa.</p>}
        </header>

        {!isConfigured && <p role="alert" className="mb-4 text-sm text-amber-200">O acesso está indisponível neste ambiente.</p>}
        <GoogleSignInButton
          pending={pending === "google"}
          disabled={disabled}
          onClick={() => run("google", loginWithGoogle)}
        />
        <div className={styles.divider}>ou use seu e-mail</div>

        <form onSubmit={submit} className="grid gap-4">
          {register && (
            <div>
              <label htmlFor="displayName">Nome ou apelido na mesa</label>
              <div className={styles.field}>
                <User aria-hidden size={17} />
                <input className="input-dark" id="displayName" name="displayName" autoComplete="nickname"
                  required minLength={2} maxLength={80} placeholder="Como quer ser chamado?" />
              </div>
            </div>
          )}
          <div>
            <label htmlFor="email">E-mail</label>
            <div className={styles.field}>
              <Mail aria-hidden size={17} />
              <input ref={email} className="input-dark" id="email" name="email" type="email" autoComplete="email"
                required maxLength={254} placeholder="voce@exemplo.com" />
            </div>
          </div>
          <div>
            <div className="relative flex items-center justify-between gap-2">
              <label htmlFor="password">Senha</label>
              {register ? (
                <span id="password-hint" className="text-xs text-zinc-400">Mínimo de 6 caracteres</span>
              ) : (
                <button type="button" className={styles.link} onClick={resetPassword} disabled={disabled}>
                  {pending === "reset" ? "Enviando…" : "Esqueci minha senha"}
                </button>
              )}
            </div>
            <div className={styles.field}>
              <Lock aria-hidden size={17} />
              <input className="input-dark" id="password" name="password" type={visible ? "text" : "password"}
                autoComplete={register ? "new-password" : "current-password"} required minLength={register ? 6 : undefined}
                aria-describedby={register ? "password-hint" : undefined} placeholder="••••••••" />
              <button type="button" onClick={() => setVisible(!visible)}
                className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-[var(--radius-control)] text-zinc-400 hover:text-white"
                aria-label={visible ? "Ocultar senha" : "Mostrar senha"}>
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {resetSent && <p role="status" className="text-sm text-green-200">Se este e-mail estiver cadastrado, você receberá um link para redefinir sua senha.</p>}
          {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
          <button type="submit" disabled={disabled} className="landing-cta-primary mt-2 w-full gap-2 text-sm">
            {pending === "email"
              ? (register ? "Criando conta…" : "Entrando…")
              : (register ? "Criar conta" : "Entrar")}
            <ArrowRight size={17} aria-hidden />
          </button>
        </form>

        <p className="mt-3 flex flex-wrap items-center justify-center gap-x-1.5 text-sm text-zinc-300">
          {register ? "Já tem conta?" : "Ainda não tem conta?"}
          <Link href={`${register ? "/login" : "/register"}${suffix}`} className={styles.link}>
            {register ? "Entrar" : "Criar conta"}
          </Link>
        </p>
      </section>
    </main>
  );
}
