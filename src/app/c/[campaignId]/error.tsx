"use client";

import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function CampaignError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[CampaignError]", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl items-center justify-center px-4 py-10">
      <div className="surface-glass w-full space-y-5 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-6 text-center shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-control)] border border-rose-500/40 bg-rose-950/50 text-rose-300">
          <AlertTriangle className="h-6 w-6" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Não foi possível carregar a campanha
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Ocorreu uma falha de conexão ou permissão ao acessar os dados desta crônica.
          </p>
          {error.message ? (
            <p className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-muted)]">
              {error.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
          >
            <RefreshCw className="h-4 w-4" /> Tentar novamente
          </button>
          <Link
            href="/campaigns"
            className="btn-ghost-glass inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar para Campanhas
          </Link>
        </div>
      </div>
    </div>
  );
}
