"use client";

import { useEffect, useRef, useState } from "react";
import {
  Dices,
  Maximize,
  Minimize,
  Radio,
  Tv,
  ArrowRight,
  AudioLines,
} from "lucide-react";
import "./tv.css";
import dynamic from "next/dynamic";
import { tvRequest, TvRejected } from "@/lib/tv/client";
import type { TvFrame } from "@/lib/tv/projection";
import { resolveHubSystemSkin } from "@/lib/systems/hubSkin";

const SpotlightView = dynamic(() => import("@/components/live/SpotlightOverlay").then(m => m.SpotlightView));

type Link = { local: string } | { id: string; token: string; pin: string };

function TvHeader({ live = false }: { live?: boolean }) {
  const [full, setFull] = useState(false);
  const [available, setAvailable] = useState(false);
  const [focus, setFocus] = useState(false);

  useEffect(() => {
    const sync = () => setFull(Boolean(document.fullscreenElement));
    sync();
    setAvailable(document.fullscreenEnabled);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  async function toggle() {
    if (focus || !available) return setFocus(!focus);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setFocus(true);
    }
  }

  const label = focus
    ? "Sair do modo foco"
    : full
      ? "Sair da tela cheia"
      : available
        ? "Tela cheia"
        : "Modo foco";
  return (
    <header className="tv-header" data-immersive={focus || full || undefined}>
      <span className="tv-brand">
        <Tv aria-hidden size={21} /> Chronicle Hub
      </span>
      {live && (
        <span className="tv-live">
          <Radio aria-hidden size={18} /> Ao vivo
        </span>
      )}
      <button
        className="tv-full"
        onClick={toggle}
        aria-label={label}
        title={label}
      >
        {full || focus ? <Minimize size={19} /> : <Maximize size={19} />}
        <span>{label}</span>
      </button>
      {focus && (
        <span className="sr-only" role="status">
          Modo foco ativado
        </span>
      )}
    </header>
  );
}

function Seal() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="tv-seal"
      aria-hidden
      fill="none"
      stroke="currentColor"
    >
      <circle cx="60" cy="60" r="49" strokeDasharray="1 4.13" strokeWidth="4" />
      <circle cx="60" cy="60" r="44" />
      <path
        d="M60 0l4 12-4 11-4-11zM60 120l4-12-4-11-4 11zM0 60l12-4 11 4-11 4zM120 60l-12-4-11 4 11 4z"
        fill="currentColor"
      />
      <path
        d="M60 27 89 44V76L60 93 31 76V44ZM60 27 38 72H82ZM31 44 60 39 89 44 82 72 60 93 38 72 31 44M38 72 60 39 82 72"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
      className="tv-stage tv-screen"
    >
      <TvHeader live />
      <div className="tv-program">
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
          <section aria-label="Iniciativa">
            <p className="tv-caption">Rodada {frame.turn.round}</p>
            <h1 className="tv-title">{frame.turn.title || "Iniciativa"}</h1>
            <ol className="tv-order">
              {frame.turn.names.map((name, index) => (
                <li
                  key={index}
                  aria-current={
                    index === frame.turn?.current ? "step" : undefined
                  }
                >
                  <span className="tv-index">
                    {index === frame.turn?.current
                      ? "Vez de"
                      : String(index + 1).padStart(2, "0")}
                  </span>
                  <strong>{name}</strong>
                </li>
              ))}
            </ol>
          </section>
        )}
        {frame.roll && (
          <section className="tv-roll" aria-live="polite">
            <h2>
              <Dices aria-hidden />
              {frame.roll.label || "Última rolagem"}
            </h2>
            <p>{frame.roll.summary}</p>
          </section>
        )}
        {!frame.roll && !frame.turn && (
          <div>
            <Seal />
            <p className="tv-title">Aguardando a próxima cena</p>
          </div>
        )}
        {frame.audio &&
          (broken === frame.audio ? (
            <p>Trilha indisponível neste aparelho.</p>
          ) : (
            <div className="tv-audio">
              <AudioLines aria-hidden />
              <audio
                controls
                loop
                preload="none"
                key={frame.audio}
                src={frame.audio}
                className="min-w-0 max-w-full"
                aria-label="Trilha da cena"
                onError={() => setBroken(frame.audio ?? "")}
              />
            </div>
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
    <main className="tv-stage tv-pair" data-theme="obsidian">
      <TvHeader />
      <div className="tv-connect">
        <Seal />
        <h1 className="tv-title">Tela da mesa</h1>
        <p role="status">
          {message ||
            (link
              ? "Conectando…"
              : "Digite o código que o Mestre gerou para esta TV.")}
        </p>
        {!link && (
          <form
            className="tv-form"
            onSubmit={(e) => {
              e.preventDefault();
              void pair(code);
            }}
          >
            <label>
              <span className="tv-caption">Código da TV</span>
              <input
                className="input-dark font-mono-num"
                placeholder="XXXX XXXX XXXX"
                disabled={busy}
                autoComplete="off"
                spellCheck={false}
                maxLength={16}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
            <button
              className="btn-accent"
              disabled={
                busy || !/^[a-f0-9]{12}$/i.test(code.replace(/\s/g, ""))
              }
            >
              {busy ? "Conectando…" : "Parear aparelho"}{" "}
              <ArrowRight size={18} aria-hidden />
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
