"use client";
import { ChevronDown, ShieldAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { doc, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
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
  const [expanded, setExpanded] = useState(false);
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
        doc(requireFirebaseDb(), "campaigns", campaignId, "liveState", "masquerade"),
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
  const stage = [
    "Sombras seguras",
    "Rumores",
    "Boatos na polícia",
    "Caçadores na região",
    "Cerco",
    "Expurgo da SI!",
  ][Math.ceil(points / 2)];
  return (
    <section className="ns-alert" data-open={expanded}>
      <button type="button" className="ns-fold" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <span className="flex items-center gap-2">
          <ShieldAlert size={17} aria-hidden /> Máscara · {points}/10 · {stage}
          <ChevronDown size={16} aria-hidden className={expanded ? "ml-auto rotate-180" : "ml-auto"} />
        </span>
      </button>
      <div className="nb-tools">
        <strong>SI / Máscara · {points}/10</strong>
        <div role="group" aria-label="Nível da Segunda Inquisição">
          {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
            <button key={n} disabled={busy} type="button"
              aria-label={`Tensão ${n} de 10 · definir em ${points === n ? n - 1 : n}`}
              aria-pressed={points >= n}
              onClick={() => adjust((points === n ? n - 1 : n) - points)}>
              <span aria-hidden="true">{n}</span>
            </button>
          ))}
        </div>
        <span aria-live="polite">{stage}</span>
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
          <ChoiceChips
            label="Ficha afetada"
            value={target}
            onChange={setTarget}
            scroll
            choices={[
              { value: "", label: "Sem alvo" },
              ...characters.map((character) => ({ value: character.id, label: character.name })),
            ]}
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
