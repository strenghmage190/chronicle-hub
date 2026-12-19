"use client";

import { useCallback, useEffect, useRef } from "react";
import type { OrdemClass } from "@/lib/systems/ordem";
import { ORDEM_BRAND_ASSETS } from "@/lib/systems/ordemAssets";

interface OrdemCredentialCutInProps {
  protocolNumber: string;
  name: string;
  classe: OrdemClass;
  trilha: string;
  patente: string;
  nex: number;
  survivorStage: number;
  avatarUrl: string;
  signature: string;
  onComplete: () => void;
}

function isMotionReduced(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.fx === "off") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function OrdemCredentialCutIn({
  protocolNumber,
  name,
  classe,
  trilha,
  patente,
  nex,
  survivorStage,
  avatarUrl,
  signature,
  onComplete,
}: OrdemCredentialCutInProps) {
  const completedRef = useRef(false);

  const finishOnce = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    const delay = isMotionReduced() ? 750 : 1350;
    const timer = window.setTimeout(finishOnce, delay);
    return () => window.clearTimeout(timer);
  }, [finishOnce]);

  const nexLabel =
    classe === "Sobrevivente" ? `ESTÁGIO ${survivorStage} (0% NEX)` : `${nex}% NEX`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Credencial Ordo Realitas Ativa"
      className="ordem-cutin-stage fixed inset-0 z-[var(--z-spotlight)] flex items-center justify-center p-4"
    >
      <div aria-hidden="true" className="ordem-cutin-scanlines" />

      <button
        type="button"
        autoFocus
        onClick={finishOnce}
        onKeyDown={(e) => {
          if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            finishOnce();
          }
        }}
        className="relative flex w-full max-w-4xl cursor-pointer flex-col items-center gap-5 text-left focus:outline-none"
      >
        <p className="ordem-cutin-terminal ordem-typewriter w-full text-center text-xs uppercase tracking-[0.22em] text-[#e3dac9]/85 sm:text-sm">
          REGISTRANDO AGENTE // DOC. {protocolNumber} {"//"} {nexLabel}
        </p>

        <div className="ordem-cutin-shake relative w-full">
          <div className="ordem-cutin-banner relative flex flex-col gap-4 rounded-sm px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6">
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
              <div className="h-24 w-20 shrink-0 overflow-hidden rounded-sm border-2 border-[#e3dac9] bg-[#1b191d] shadow-md sm:h-28 sm:w-22">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-2">
                    <img
                      src={ORDEM_BRAND_ASSETS.ordoLogo}
                      alt="Brasão da Ordo Realitas"
                      className="h-12 w-12 object-contain opacity-85"
                    />
                  </div>
                )}
              </div>

              <div className="min-w-0 space-y-1">
                <p className="ordem-typewriter text-[11px] uppercase tracking-[0.2em] text-[#fca5a5]">
                  {patente} · {classe}
                  {trilha ? ` · ${trilha}` : ""}
                </p>
                <h2 className="ordem-typewriter truncate text-2xl font-bold text-[#f8f3eb] sm:text-3xl">
                  {name}
                </h2>
                <p className="ordem-signature-ink truncate text-2xl text-[#f8f3eb]/90">
                  {signature || name}
                </p>
              </div>
            </div>

            <div className="ordem-cutin-stamp ordem-typewriter shrink-0 self-start rounded px-4 py-2 text-center text-xs font-extrabold uppercase tracking-[0.18em] sm:self-center sm:text-sm">
              CREDENCIAL ORDO REALITAS ATIVA
            </div>
          </div>
        </div>

        <span className="ordem-typewriter text-[11px] uppercase tracking-widest text-[#e3dac9]/60">
          Clique ou pressione Esc para abrir a ficha
        </span>
      </button>
    </div>
  );
}
