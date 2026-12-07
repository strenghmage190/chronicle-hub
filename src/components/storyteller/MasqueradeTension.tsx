"use client";
import { useEffect, useState } from "react";
import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { formatFirebaseError } from "@/lib/firebase/auth";
const complications = [
  "Violação de Máscara",
  "Caçadores alertados",
  "Fome súbita",
  "Presságio de sangue",
  "Sussurro da Besta",
];

export function MasqueradeTension({ campaignId }: { campaignId: string }) {
  const [points, setPoints] = useState(0);
  const [last, setLast] = useState("");
  const [chosen, setChosen] = useState(complications[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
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
          setPoints(snap.data()?.points ?? 0);
          setLast(snap.data()?.last ?? "");
        },
        (err) => setError(formatFirebaseError(err)),
      ),
    [campaignId],
  );
  async function adjust(delta: number, complication?: string) {
    setBusy(true);
    setError("");
    try {
      const db = requireFirebaseDb();
      const ref = doc(db, "campaigns", campaignId, "liveState", "masquerade");
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        const current = snap.data()?.points ?? 0;
        if (complication && current < 1)
          throw Error("A complicação exige 1 ponto de tensão.");
        tx.set(ref, {
          points: Math.max(0, Math.min(10, current + delta)),
          last: complication ?? snap.data()?.last ?? "",
          updatedAt: serverTimestamp(),
        });
      });
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="rounded-xl border border-rose-900/60 bg-[#170d12] p-4">
      <h2 className="font-display text-xl text-amber-100">
        Ameaça da Segunda Inquisição
      </h2>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <strong>Tensão da Máscara · {points}/10</strong>
        <meter aria-label="Tensão da Máscara" value={points} min={0} max={10} />
        <button
          className="codex-filter"
          disabled={busy || points === 0}
          onClick={() => void adjust(-1)}
          aria-label="Reduzir tensão"
        >
          −
        </button>
        <button
          className="codex-filter"
          disabled={busy || points === 10}
          onClick={() => void adjust(1)}
          aria-label="Aumentar tensão"
        >
          +
        </button>
        <select
          className="rounded bg-zinc-900 p-2"
          aria-label="Complicação"
          value={chosen}
          onChange={(e) => setChosen(e.target.value)}
        >
          {complications.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button
          className="codex-filter"
          disabled={busy || points < 1}
          onClick={() => void adjust(-1, chosen)}
        >
          Acionar · 1 tensão
        </button>
      </div>
      {last && <p className="mt-2 text-sm">Última complicação · {last}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
