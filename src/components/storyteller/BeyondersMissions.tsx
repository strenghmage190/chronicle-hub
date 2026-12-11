"use client";

import { CrystalMeter } from "./beyonders/BeyondersShieldOrnaments";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { formatFirebaseError } from "@/lib/firebase/auth";

const boardId = "beyonders-mission-objectives";
const glyphs = ["✦", "🎭", "👁"];
const tones = ["#e8bd67", "#c7a1ef", "#fb7891"];
const metrics = ["Sucessos", "Atuação", "Corrupção"] as const;
type Objective = { name: string; category: string; goals: number[]; progress: number[]; completed?: boolean };
type Row = Objective & { id: string };

export function advanceMission<T extends Objective>(objective: T, index: number | "complete", delta: number): T {
  if (objective.completed) return objective;
  if (index === "complete") return { ...objective, completed: true, progress: [...objective.goals] };
  const progress = [...objective.progress];
  progress[index] = Math.max(0, Math.min(objective.goals[index], progress[index] + delta));
  return { ...objective, progress };
}

export function BeyondersMissions({ campaignId }: { campaignId: string }) {
  const { member } = useCampaign();
  const db = requireFirebaseDb();
  const secrets = useMemo(() => collection(db, "campaigns", campaignId, "secrets"), [db, campaignId]);
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const adjustQueueRef = useRef<Promise<void>>(Promise.resolve());
  useEffect(
    () =>
      onSnapshot(
        query(secrets, where("entityId", "==", boardId)),
        (snap) => {
          try {
            setRows(snap.docs.map((d) => ({ ...JSON.parse(d.get("content")), id: d.id })));
            setError("");
          } catch {
            setError("Não foi possível ler os objetivos da missão.");
          }
        },
        (err) => setError(formatFirebaseError(err)),
      ),
    [secrets],
  );

  async function create(objective: Objective) {
    if (saving) return false;
    setSaving(true);
    try {
      await addDoc(secrets, {
        entityType: "campaign",
        entityId: boardId,
        content: JSON.stringify(objective),
        updatedBy: member.uid,
        updatedAt: serverTimestamp(),
      });
      return true;
    } catch (err) {
      setError(formatFirebaseError(err));
      return false;
    } finally {
      setSaving(false);
    }
  }

  function adjust(id: string, index: number | "complete", delta = 0) {
    setError("");
    setRows((prev) =>
      prev.map((row) => (row.id === id ? advanceMission(row, index, delta) : row))
    );
    adjustQueueRef.current = adjustQueueRef.current.then(async () => {
      try {
        const ref = doc(secrets, id);
        await runTransaction(db, async (tx) => {
          const snapshot = await tx.get(ref);
          if (!snapshot.exists()) return;
          const objective: Objective = JSON.parse(snapshot.get("content"));
          const updated = advanceMission(objective, index, delta);
          if (updated === objective) return;
          tx.update(ref, {
            content: JSON.stringify(updated),
            updatedAt: serverTimestamp(),
            updatedBy: member.uid,
          });
        });
      } catch (err) {
        setError(formatFirebaseError(err));
      }
    });
  }

  return <BeyondersMissionBoard rows={rows} error={error} saving={saving} onCreate={create} onAdjust={adjust}
    onRemove={(id) => {
      if (window.confirm("Remover este objetivo?"))
        void deleteDoc(doc(secrets, id)).catch((err) => setError(formatFirebaseError(err)));
    }} />;
}

export function BeyondersMissionBoard({ rows, error, saving = false, onCreate, onAdjust, onRemove }: {
  rows: Row[];
  error?: string;
  saving?: boolean;
  onCreate: (objective: Objective) => Promise<boolean>;
  onAdjust: (id: string, index: number | "complete", delta?: number) => void;
  onRemove: (id: string) => void;
}) {
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name") ?? "").trim();
    if (!name || saving) return;
    if (await onCreate({
      name,
      category: String(fields.get("category")),
      goals: metrics.map((key) => Number(fields.get(key))),
      progress: [0, 0, 0],
    })) form.reset();
  }

  return (
    <section className="shield-missions surface-glass space-y-4 rounded-[var(--radius-card)] p-4">
      <h2 className="font-display text-lg">Quadro de missões</h2>
      <form onSubmit={submit} className="grid gap-3 text-xs text-[var(--text-secondary)] sm:grid-cols-2">
        <label className="grid gap-1">
          Objetivo
          <input
            name="name"
            required
            maxLength={160}
            placeholder="Nome do objetivo"
            className="input-dark min-h-11 min-w-0 rounded-lg px-3 py-2"
          />
        </label>
        <label className="grid gap-1">
          Tipo
          <select name="category" className="input-dark min-h-11 rounded-lg px-3 py-2">
            <option>Principal</option>
            <option>Secundário</option>
            <option>Ameaça</option>
          </select>
        </label>
        <div className="grid grid-cols-3 gap-2 sm:col-span-2">
          {metrics.map((key, i) => (
            <label className="grid gap-1" key={key}>
              <span>
                <span style={{ color: tones[i] }}>{glyphs[i]}</span> {key}
              </span>
              <input
                className="input-dark font-mono-num min-h-11 w-full rounded-lg px-2 py-2"
                type="number"
                min="0"
                max="9999"
                required
                name={key}
                defaultValue={i === 0 ? 6 : 0}
              />
            </label>
          ))}
        </div>
        <button className="btn-ghost-glass min-h-11 justify-self-start rounded-lg px-4 py-2 text-sm" disabled={saving}>
          Adicionar objetivo
        </button>
      </form>
      {error && (
        <p role="alert" className="text-rose-300">
          {error}
        </p>
      )}
      {!rows.length && !error && <p className="text-sm text-[var(--text-secondary)]">Nenhum objetivo registrado.</p>}
      {rows.map((row) => (
        <article
          key={row.id}
          className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3"
        >
          <header>
            <small className="text-[var(--accent-muted)]">
              {row.category}
              {row.completed && " · Concluído"}
            </small>
            <h3 className="font-display break-words">{row.name}</h3>
          </header>
          {metrics.map(
            (key, i) =>
              row.goals[i] > 0 && (
                <div key={key} className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 text-xs">
                  <span>
                    {glyphs[i]} {key}
                  </span>
                  <button
                    className="btn-ghost-glass size-11 rounded"
                    aria-label={"Diminuir " + key}
                    disabled={row.completed || !row.progress[i]}
                    onClick={() => onAdjust(row.id, i, -1)}
                  >
                    −
                  </button>
                  <span className="font-mono-num">
                    {row.progress[i]}/{row.goals[i]}
                  </span>
                  <button
                    className="btn-ghost-glass size-11 rounded"
                    aria-label={"Aumentar " + key}
                    disabled={row.completed || row.progress[i] >= row.goals[i]}
                    onClick={() => onAdjust(row.id, i, 1)}
                  >
                    +
                  </button>
                  <CrystalMeter label="Meta" value={row.progress[i]} max={row.goals[i]}/>
                </div>
              ),
          )}
          <footer className="flex gap-3 text-xs">
            {!row.completed && (
              <button
                className="btn-accent min-h-11 rounded-lg px-3 py-2"
                onClick={() => onAdjust(row.id, "complete")}
              >
                Concluir
              </button>
            )}
            <button
              className="btn-danger ml-auto min-h-11 rounded-lg px-3 py-2"
              onClick={() => onRemove(row.id)}
            >
              Remover
            </button>
          </footer>
        </article>
      ))}
    </section>
  );
}
