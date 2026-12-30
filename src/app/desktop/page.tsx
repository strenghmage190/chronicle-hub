"use client";
import { useAuth } from "@/components/providers/AuthProvider";
import { GoogleSignInButton } from "@/components/ui/GoogleSignInButton";
import { appCheckHeaders } from "@/lib/firebase/clientApp";
import { formatFirebaseError, loginWithEmail, loginWithGoogle } from "@/lib/firebase/auth";
import { useEffect, useState, useRef, type FormEvent } from "react";
type RequestInfo = { state: string; challenge: string; port: number };
function readRequest(): RequestInfo | null {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const state = params.get("state") ?? "",
    challenge = params.get("challenge") ?? "",
    port = Number(params.get("port"));
  if (
    !/^[a-zA-Z0-9_-]{43}$/.test(state) ||
    !/^[a-zA-Z0-9_-]{43}$/.test(challenge) ||
    !Number.isInteger(port) ||
    port < 1024 ||
    port > 65535
  )
    return null;
  return { state, challenge, port };
}
export default function DesktopAuthorization() {
  const { user, loading, isConfigured } = useAuth();
  const account = user
    ? {
        id: user.uid,
        email: user.email,
        headers: async () => ({
          ...(await appCheckHeaders()),
          Authorization: "Bearer " + (await user.getIdToken()),
        }),
      }
    : null;
  const [request, update] = useState<RequestInfo | null | undefined>(undefined);
  const [pending, work] = useState<"google" | "submit" | null>(null),
    [error, show] = useState("");
  const busy = pending !== null;
  const current = useRef(account?.id);
  current.current = account?.id;
  useEffect(() => {
    const reset = () => update(readRequest());
    reset();
    window.addEventListener("hashchange", reset);
    return () => window.removeEventListener("hashchange", reset);
  }, []);
  function finish(code: string) {
    if (!request || readRequest()?.state !== request.state) return;
    const callback = new URL(
      "http://127.0.0.1:" + request.port + "/desktop/return",
    );
    callback.searchParams.set("state", request.state);
    callback.searchParams.set("code", code);
    window.location.replace(callback.href);
  }
  async function enterWithGoogle() {
    if (!request || busy || account) return;
    work("google");
    show("");
    try {
      await loginWithGoogle();
    } catch (err) {
      show(formatFirebaseError(err));
    } finally {
      work(null);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!request || busy) return;
    work("submit");
    show("");
    try {
      if (!account) {
        const form = new FormData(event.currentTarget);
        const email = String(form.get("email")).trim(),
          password = String(form.get("password"));
        event.currentTarget.reset();
        await loginWithEmail(email, password);
        return;
      }
      const headers = await account.headers();
      if (current.current !== account.id) throw Error();
      const result = await fetch("/api/desktop", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ challenge: request.challenge }),
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      });
      if (!result.ok || current.current !== account.id) throw Error();
      const { code } = await result.json();
      if (current.current !== account.id || !/^[a-zA-Z0-9_-]{43}$/.test(code))
        throw Error();
      finish(code);
    } catch {
      show(
        account
          ? "Autorização indisponível. Confira sua conta e a configuração do serviço."
          : "Não foi possível entrar. Confira os dados e tente novamente.",
      );
    } finally {
      work(null);
    }
  }
  return (
    <main className="min-h-screen grid place-items-center p-5">
      <section className="grid min-w-0 gap-5 w-full max-w-md p-6 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)]">
        <div className="text-sm font-semibold">Chronicle Hub</div>
        <h1 className="font-display text-2xl">Conectar ao Chronicle Desktop</h1>
        {loading || request === undefined ? (
          <p>Verificando conta…</p>
        ) : !request ? (
          <p>
            Abra o aplicativo no computador e escolha Entrar pelo navegador.
          </p>
        ) : (
          <form className="grid gap-4" onSubmit={submit}>
            {account ? (
              <>
                <strong className="break-all">{account.email}</strong>
                <p>
                  O aplicativo neste computador terá acesso à sua conta,
                  inclusive para ler e publicar conteúdo com suas permissões. O
                  acesso continuará após fechar o navegador.
                </p>
                <p>Autorize apenas se você iniciou este pedido no Desktop.</p>
              </>
            ) : (
              <>
                <GoogleSignInButton
                  pending={pending === "google"}
                  disabled={busy || !isConfigured}
                  onClick={enterWithGoogle}
                />
                <label className="grid gap-1">
                  E-mail
                  <input
                    className="input-dark min-h-11 min-w-0"
                    type="email"
                    autoComplete="username"
                    name="email"
                    required
                  />
                </label>
                <label className="grid gap-1">
                  Senha
                  <input
                    className="input-dark min-h-11 min-w-0"
                    type="password"
                    autoComplete="current-password"
                    name="password"
                    required
                  />
                </label>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <button
              className="btn-accent min-h-11"
              disabled={busy || !isConfigured}
              type="submit"
            >
              {busy
                ? "Aguarde…"
                : account
                  ? "Autorizar neste computador"
                  : "Entrar"}
            </button>
            <button
              className="min-h-11 underline"
              disabled={busy}
              onClick={() => finish("denied")}
              type="button"
            >
              Cancelar
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
