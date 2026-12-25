"use client";

import { useEffect, useRef, useState } from "react";
import { SpotlightView } from "@/components/live/SpotlightOverlay";
import { tvRequest, TvRejected } from "@/lib/tv/client";
import type { TvFrame } from "@/lib/tv/projection";
import { resolveHubSystemSkin } from "@/lib/systems/hubSkin";

type Link = { local: string } | { id: string; token: string; pin: string };

function Screen({ frame }: { frame: TvFrame }) {
  const [dismissed, setDismissed] = useState("");
  const [broken, setBroken] = useState("");
  const key = JSON.stringify(frame.scene);
  useEffect(() => setDismissed(""), [key]);
  return (
    <main
      data-theme={frame.theme}
      data-edition={frame.system}
      data-system={resolveHubSystemSkin(frame.system)}
      className="grid min-h-dvh place-items-center bg-[var(--bg-base)] p-6 text-center text-[var(--text-primary)] [overflow-wrap:anywhere]"
    >
      <div className="grid w-full max-w-5xl gap-8">
        {frame.scene &&
          (dismissed !== key ? (
            <SpotlightView
              spotlight={frame.scene}
              isStoryteller={false}
              theme={frame.theme}
              onDismiss={() => setDismissed(key)}
            />
          ) : (
            <button
              className="btn-ghost-glass min-h-11"
              onClick={() => setDismissed("")}
            >
              Rever destaque
            </button>
          ))}
        {frame.turn && (
          <section>
            <p className="font-mono-num text-lg">Rodada {frame.turn.round}</p>
            <h1 className="font-display my-4 text-3xl">{frame.turn.title}</h1>
            <ol className="flex flex-wrap items-center justify-center gap-4 text-xl">
              {frame.turn.names.map((name, index) => (
                <li key={index} className="min-w-0">
                  {index === frame.turn?.current ? (
                    <strong className="block bg-[var(--accent)] p-4 text-[var(--accent-foreground)]">
                      Vez de {name}
                    </strong>
                  ) : (
                    name
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}
        {frame.roll && (
          <section
            className="border-t border-[var(--border)] pt-6"
            aria-live="polite"
          >
            <h2 className="font-display text-xl">{frame.roll.label}</h2>
            <p className="font-mono-num mt-3 text-3xl">{frame.roll.summary}</p>
          </section>
        )}
        {!frame.roll && !frame.turn && (
          <p className="font-display text-2xl">Aguardando a próxima cena</p>
        )}
        {frame.audio &&
          (broken === frame.audio ? (
            <p>Trilha indisponível neste aparelho.</p>
          ) : (
            <audio
              controls
              loop
              preload="none"
              key={frame.audio}
              src={frame.audio}
              className="mx-auto max-w-full"
              aria-label="Trilha da cena"
              onError={() => setBroken(frame.audio ?? "")}
            />
          ))}
      </div>
    </main>
  );
}

export default function TvPage() {
  const [link, setLink] = useState<Link | null>(null);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [frame, setFrame] = useState<TvFrame | null>(null);
  const [busy, setBusy] = useState(false);
  const initial = useRef(false);
  async function pair(value: string) {
    setBusy(true);
    setMessage("");
    try {
      const device = await tvRequest<Extract<Link, { id: string }>>(
        "exchange",
        { code: value.toUpperCase().replace(/\s/g, "") },
      );
      setLink(device);
      setCode("");
      setMessage("Aguardando aprovação · " + device.pin);
    } catch (err) {
      setMessage(
        err instanceof TvRejected
          ? "Código inválido, usado ou expirado. Peça outro código."
          : "Pareamento indisponível. Tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (initial.current) return;
    initial.current = true;
    const hash = location.hash.slice(1);
    if (hash) history.replaceState(history.state, "", location.pathname);
    if (/^local-[a-f0-9]{32}$/.test(hash)) setLink({ local: hash.slice(6) });
    else if (/^[A-F0-9]{12}$/.test(hash)) void pair(hash);
  }, []);
  useEffect(() => {
    if (!link) return;
    let stopped = false;
    let timer: number;
    let expiry: number;
    let channel: BroadcastChannel | undefined;
    function clear() {
      if (stopped) return;
      setFrame(null);
      setMessage("Reconectando…");
    }
    function end() {
      if (stopped) return;
      stopped = true;
      setFrame(null);
      setMessage("Projeção encerrada.");
      setLink(null);
    }
    function receive(next: TvFrame | null) {
      if (stopped) return;
      clearTimeout(expiry);
      if (!navigator.onLine) return clear();
      setFrame(next);
      if (!next)
        setMessage(
          link && "pin" in link
            ? "Aguardando aprovação · " + link.pin
            : "Aguardando a mesa…",
        );
      expiry = window.setTimeout(clear, 8000);
    }
    async function poll() {
      if (stopped || !link || !("id" in link)) return;
      try {
        const result = await tvRequest<{ frame: TvFrame | null }>("read", {
          id: link.id,
          token: link.token,
        });
        receive(result.frame);
      } catch (err) {
        if (err instanceof TvRejected) return end();
        clear();
      }
      if (!stopped) timer = window.setTimeout(poll, 3500);
    }
    if ("local" in link) {
      channel = new BroadcastChannel(link.local);
      channel.onmessage = ({ data }) =>
        data.ended ? end() : receive(data.frame);
      channel.postMessage("ready");
    } else void poll();
    window.addEventListener("offline", clear);
    function leave() {
      channel?.postMessage("closed");
      end();
    }
    window.addEventListener("pagehide", leave);
    return () => {
      stopped = true;
      channel?.close();
      clearTimeout(timer);
      clearTimeout(expiry);
      window.removeEventListener("offline", clear);
      window.removeEventListener("pagehide", leave);
    };
  }, [link]);
  if (frame && link) return <Screen frame={frame} />;
  return (
    <main
      className="grid min-h-dvh place-items-center p-6"
      data-theme="obsidian"
    >
      <div className="grid w-full max-w-md gap-5 text-center">
        <h1 className="font-display text-3xl">Tela da mesa</h1>
        <p role="status" className="text-xl">
          {message || (link ? "Conectando…" : "Peça o código ao Mestre.")}
        </p>
        {!link && (
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              void pair(code);
            }}
          >
            <label>
              Código da TV
              <input
                className="input-dark font-mono-num mt-2 min-h-11 w-full text-center text-lg uppercase"
                autoComplete="off"
                spellCheck={false}
                maxLength={16}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
            <button
              className="btn-accent min-h-11"
              disabled={
                busy || !/^[a-f0-9]{12}$/i.test(code.replace(/\s/g, ""))
              }
            >
              {busy ? "Conectando…" : "Parear aparelho"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
