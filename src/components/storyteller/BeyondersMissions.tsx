"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, runTransaction, serverTimestamp, where } from "firebase/firestore";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { formatFirebaseError } from "@/lib/firebase/auth";

const boardId = "beyonders-mission-objectives";
const metrics = ["Sucessos", "Atuação", "Corrupção"] as const;
type Objective = { name: string; category: string; goals: number[]; progress: number[] };
type Row = Objective & { id: string };

export function BeyondersMissions({ campaignId }: { campaignId: string }) {
  const { member } = useCampaign();
  const db = requireFirebaseDb();
  const secrets = useMemo(() => collection(db, "campaigns", campaignId, "secrets"), [db, campaignId]);
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => onSnapshot(query(secrets, where("entityId", "==", boardId)), snap => {
    try {
      setRows(snap.docs.map(d => ({ ...JSON.parse(d.get("content")), id: d.id })));
      setError("");
    } catch { setError("Não foi possível ler os objetivos da missão."); }
  }, err => setError(formatFirebaseError(err))), [secrets]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name") ?? "").trim();
    if (!name || saving) return;
    const objective: Objective = { name, category: String(fields.get("category")),
      goals: metrics.map(key => Number(fields.get(key))), progress: [0, 0, 0] };
    setSaving(true);
    try {
      await addDoc(secrets, { entityType: "campaign", entityId: boardId, content: JSON.stringify(objective),
        updatedBy: member.uid, updatedAt: serverTimestamp() });
      form.reset();
    } catch (err) { setError(formatFirebaseError(err)); }
    finally { setSaving(false); }
  }

  async function adjust(id: string, index: number, delta: number) {
    try {
      const ref = doc(secrets, id);
      await runTransaction(db, async tx => {
        const snapshot = await tx.get(ref);
        if (!snapshot.exists()) return;
        const objective: Objective = JSON.parse(snapshot.get("content"));
        objective.progress[index] = Math.max(0, Math.min(objective.goals[index], objective.progress[index] + delta));
        tx.update(ref, { content: JSON.stringify(objective), updatedAt: serverTimestamp(), updatedBy: member.uid });
      });
    } catch (err) { setError(formatFirebaseError(err)); }
  }

  return <section className="surface-glass space-y-4 rounded-2xl p-4">
    <h2 className="font-display text-lg">Quadro de missões</h2>
    <form onSubmit={create} className="flex flex-wrap items-end gap-3 text-sm">
      <label>Objetivo<input name="name" required maxLength={160} className="block rounded border p-2" /></label>
      <label>Tipo<select name="category" className="block rounded border p-2">
        <option>Principal</option><option>Secundário</option><option>Ameaça</option>
      </select></label>
      {metrics.map((key, i) => <label key={key}>{key}<input className="block w-20 rounded border p-2" type="number" min="0" max="9999" required name={key} defaultValue={i === 0 ? 6 : 0} /></label>)}
      <button className="rounded border px-3 py-2" disabled={saving}>Adicionar objetivo</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {rows.map(row => <article key={row.id} className="flex flex-wrap items-center gap-4 rounded-xl border p-3">
      <div className="flex-1"><small>{row.category}</small><h3>{row.name}</h3></div>
      {metrics.map((key, i) => row.goals[i] > 0 && <div key={key} className="flex items-center gap-2">
        <button aria-label={"Diminuir " + key} disabled={!row.progress[i]} onClick={() => void adjust(row.id, i, -1)}>−</button>
        <span>{key} {row.progress[i]}/{row.goals[i]}</span>
        <button aria-label={"Aumentar " + key} disabled={row.progress[i] >= row.goals[i]} onClick={() => void adjust(row.id, i, 1)}>+</button>
      </div>)}
      <button onClick={() => {
        if (window.confirm("Remover este objetivo?")) void deleteDoc(doc(secrets, row.id)).catch(err => setError(formatFirebaseError(err)));
      }}>Remover</button>
    </article>)}
  </section>;
}
