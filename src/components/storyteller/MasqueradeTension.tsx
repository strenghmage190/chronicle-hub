"use client";
import { useEffect, useRef, useState } from "react";
import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Modal } from "@/components/ui/Modal";
import { nightThreats, triggerNightThreat } from "@/lib/firebase/dice";
export function MasqueradeTension({
  campaignId,
  uid,
  characters,
}: {
  campaignId: string;
  uid: string;
  characters: { id: string; name: string }[];
}) {
  const [points, setPoints] = useState(0);
  const [last, setLast] = useState("");
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pointsRef = useRef(0);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  useEffect(
    () =>
      onSnapshot(
        doc(
          requireFirebaseDb(),
          "campaigns",
          campaignId,
          "liveState",
          "masquerade",
        ),
        (snap) => {
          const next = snap.data()?.points ?? 0;
          pointsRef.current = next;
          setPoints(next);
          setLast(snap.data()?.last ?? "");
        },
        (err) => setError(formatFirebaseError(err)),
      ),
    [campaignId],
  );
  function adjust(delta: number) {
    setError("");
    const optimistic = Math.max(0, Math.min(10, pointsRef.current + delta));
    pointsRef.current = optimistic;
    setPoints(optimistic);
    queueRef.current = queueRef.current.then(async () => {
      try {
        const db = requireFirebaseDb();
        const ref = doc(db, "campaigns", campaignId, "liveState", "masquerade");
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(ref);
          const current = snap.data()?.points ?? 0;
          tx.set(ref, {
            points: Math.max(0, Math.min(10, current + delta)),
            last: snap.data()?.last ?? "",
            updatedAt: serverTimestamp(),
          });
        });
      } catch (err) {
        setError(formatFirebaseError(err));
      }
    });
  }
  const stage = points >= 9 ? "Caçada Aberta" : points >= 6 ? "Rastreio FIRSTLIGHT"
    : points >= 3 ? "Atenção Policial" : "Máscara Intacta";
  const stageClass =
    points >= 9
      ? "border-red-500/70 bg-red-950/85 text-red-100"
      : points >= 6
        ? "border-orange-500/60 bg-orange-950/70 text-orange-100"
        : points >= 3
          ? "border-amber-500/60 bg-amber-950/70 text-amber-100"
          : "border-emerald-500/40 bg-emerald-950/50 text-emerald-100";
  return (
    <section className="rounded-xl border border-rose-900/60 bg-[#170d12] p-4">
      <h2 className="font-display text-xl text-amber-100">
        Ameaça da Segunda Inquisição
      </h2>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <strong className="font-mono-num">Tensão da Máscara · {points}/10</strong>
        <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${stageClass}`}>{stage}</span>
        <span className="grid min-w-20 flex-1 grid-cols-10 gap-0.5" aria-hidden="true">
          {Array.from({ length: 10 }, (_, index) => <span key={index} data-filled={index < points}
            className="h-1.5 rounded-sm bg-rose-200/20 data-[filled=true]:bg-rose-400" />)}
        </span>
        <button
          className="codex-filter min-h-11 min-w-11"
          disabled={busy || points === 0}
          onClick={() => void adjust(-1)}
          aria-label="Reduzir tensão"
        >
          −
        </button>
        <button
          className="codex-filter min-h-11 min-w-11"
          disabled={busy || points === 10}
          onClick={() => void adjust(1)}
          aria-label="Aumentar tensão"
        >
          +
        </button>
        <button
          type="button"
          className="codex-filter min-h-11"
          onClick={() => {
            setError("");
            setOpen(true);
          }}
        >
          Ameaça da noite
        </button>
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title="Quebra de Máscara"
          subtitle={points + " pontos de tensão"}
        >
          <ChoiceChips label="Ficha afetada" value={target} onChange={setTarget} scroll
            choices={[{ value: "", label: "Sem alvo" }, ...characters.map(character => ({ value: character.id, label: character.name }))]}
          />
          <div className="grid gap-2">
            {nightThreats.map((t, i) => (
              <button
                type="button"
                className="codex-entry"
                key={t.name}
                disabled={busy || points < t.cost || ("target" in t && !target)}
                onClick={async () => {
                  setBusy(true);
                  setError("");
                  try {
                    await triggerNightThreat(campaignId, uid, i, target);
                    setOpen(false);
                  } catch (e) {
                    setError(formatFirebaseError(e));
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                {t.name}
                <strong>{t.cost} tensão</strong>
              </button>
            ))}
          </div>
          {error && <p role="alert">{error}</p>}
        </Modal>
      </div>
      {last && <p className="mt-2 text-sm">Última complicação · {last}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
