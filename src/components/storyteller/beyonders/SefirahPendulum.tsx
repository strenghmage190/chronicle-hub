"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { cn } from "@/lib/utils";

export type PendulumVerdict = "sim" | "nao" | "interferencia" | "perigo";

interface PendulumState {
  question: string;
  verdict: PendulumVerdict | null;
}

const VERDICT_META: Record<PendulumVerdict, { label: string; hint: string; tone: string; spin: string }> = {
  sim: {
    label: "Sim (Horário)",
    hint: "O pêndulo gira no sentido horário com firmeza.",
    tone: "border-emerald-500/60 bg-emerald-950/40 text-emerald-200",
    spin: "animate-[spin_2.2s_linear_infinite]",
  },
  nao: {
    label: "Não (Anti-horário)",
    hint: "O pêndulo gira no sentido anti-horário.",
    tone: "border-rose-500/60 bg-rose-950/40 text-rose-200",
    spin: "animate-[spin_2.2s_linear_infinite_reverse]",
  },
  interferencia: {
    label: "Interferência",
    hint: "O fio oscila de forma errática; algo oculta a verdade.",
    tone: "border-amber-500/60 bg-amber-950/40 text-amber-200",
    spin: "animate-pulse",
  },
  perigo: {
    label: "Perigo",
    hint: "O pêndulo estaca e vibra — ameaça imediata detectada.",
    tone: "border-red-500/75 bg-red-950/60 text-red-100",
    spin: "animate-bounce",
  },
};

export function SefirahPendulum({ campaignId }: { campaignId: string }) {
  const [state, setState] = useState<PendulumState>({ question: "", verdict: null });
  const [questionInput, setQuestionInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return onSnapshot(
      doc(requireFirebaseDb(), "campaigns", campaignId, "liveState", "sefirahPendulum"),
      (snap) => {
        const data = snap.data();
        if (data) {
          setState({
            question: typeof data.question === "string" ? data.question : "",
            verdict: (data.verdict as PendulumVerdict | null) ?? null,
          });
        }
      },
      (err) => setError(formatFirebaseError(err))
    );
  }, [campaignId]);

  const sendVerdict = async (verdict: PendulumVerdict | null) => {
    setBusy(true);
    setError("");
    try {
      await setDoc(
        doc(requireFirebaseDb(), "campaigns", campaignId, "liveState", "sefirahPendulum"),
        {
          question: questionInput.trim() || state.question,
          verdict,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  const activeMeta = state.verdict ? VERDICT_META[state.verdict] : null;

  return (
    <section className="space-y-2.5 rounded-xl border border-amber-500/30 bg-[#0d1018]/80 p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-amber-200">
          Pêndulo de Adivinhação
        </h3>
        {state.verdict ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void sendVerdict(null)}
            className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            Limpar
          </button>
        ) : null}
      </div>

      <input
        type="text"
        value={questionInput}
        onChange={(e) => setQuestionInput(e.target.value)}
        placeholder={state.question || "Pergunta fechada para o pêndulo..."}
        className="input-dark w-full rounded-lg px-2.5 py-1.5 text-xs"
      />

      <div className="grid grid-cols-2 gap-1.5">
        {(Object.entries(VERDICT_META) as [PendulumVerdict, (typeof VERDICT_META)[PendulumVerdict]][]).map(
          ([key, meta]) => (
            <button
              key={key}
              type="button"
              disabled={busy}
              aria-pressed={state.verdict === key}
              onClick={() => void sendVerdict(key)}
              className={cn(
                "rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition",
                state.verdict === key
                  ? meta.tone
                  : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-secondary)] hover:border-amber-500/40"
              )}
            >
              {meta.label}
            </button>
          )
        )}
      </div>

      {activeMeta ? (
        <div className={cn("flex items-center gap-2.5 rounded-lg border px-2.5 py-2 text-xs", activeMeta.tone)}>
          <div
            aria-hidden="true"
            className={cn("grid size-6 shrink-0 place-items-center rounded-full border border-current/50", activeMeta.spin)}
          >
            <span className="size-2 rounded-full bg-current" />
          </div>
          <div className="min-w-0">
            <p className="font-bold">{activeMeta.label}</p>
            <p className="text-[11px] opacity-85">{activeMeta.hint}</p>
          </div>
        </div>
      ) : null}
      {error ? <p className="text-[11px] text-rose-300">{error}</p> : null}
    </section>
  );
}
