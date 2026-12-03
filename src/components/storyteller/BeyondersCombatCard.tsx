"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { doc, onSnapshot, runTransaction } from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { decodeAgent } from "@/lib/systems/beyonders";
import { combatResources } from "../../../packages/beyonders-sheet/combat";

const labels = { vitality: "Vitalidade", spirituality: "Espiritualidade", sanity: "Sanidade" };
type Resource = keyof typeof labels;
type Props = { campaignId: string; characterId: string; name: string; canRead: boolean; onWhisper(): void; onSecret(): void };

export default function BeyondersCombatCard({ campaignId, characterId, name, canRead, onWhisper, onSecret }: Props) {
  const db = requireFirebaseDb();
  const ref = useMemo(() => doc(db, "campaigns", campaignId, "characters", characterId, "beyonders", "sheet"), [db, campaignId, characterId]);
  const [agent, setAgent] = useState<Record<string, unknown>>();
  const [error, setError] = useState("");
  useEffect(() => {
    setAgent(undefined);
    setError("");
    if (!canRead) return;
    return onSnapshot(ref, snap => {
      setAgent(snap.exists() ? decodeAgent(snap.get("agent")) : undefined);
      setError(snap.exists() ? "" : "Ficha Beyonders indisponível.");
    }, err => { setAgent(undefined); setError(formatFirebaseError(err)); });
  }, [ref, canRead]);

  async function adjust(key: Resource, delta: number) {
    setError("");
    try {
      await runTransaction(db, async tx => {
        const snap = await tx.get(ref);
        if (!snap.exists()) throw new Error("Ficha indisponível.");
        const resource = combatResources(decodeAgent(snap.get("agent")))[key];
        tx.update(ref, "agent.character." + key, Math.max(0, Math.min(resource.max, resource.current + delta)));
      });
    } catch (err) { setError(formatFirebaseError(err)); }
  }
  const stats = canRead && agent ? combatResources(agent) : null;
  return <article className="surface-glass space-y-3 rounded-2xl p-4">
    <h3 className="font-display text-lg">{name}</h3>
    {stats && <><p className="text-sm">{stats.primaryPathway || "Mundano"}</p>
      {(Object.keys(labels) as Resource[]).map(key => <div key={key} className="flex items-center gap-3">
        <span className="flex-1">{labels[key]}</span>
        <button aria-label={"Diminuir " + labels[key]} disabled={stats[key].current <= 0} onClick={() => void adjust(key, -1)}>−</button>
        <span>{stats[key].current}/{stats[key].max}</span>
        <button aria-label={"Aumentar " + labels[key]} disabled={stats[key].current >= stats[key].max} onClick={() => void adjust(key, 1)}>+</button>
      </div>)}</>}
    {error && <p role="alert">{error}</p>}
    <footer className="flex flex-wrap gap-3 text-sm">
      {canRead && <Link href={`/c/${campaignId}/characters/${characterId}?aba=combate`}>Abrir combate</Link>}
      {canRead && <Link href={`/c/${campaignId}/characters/${characterId}`}>Abrir ficha</Link>}
      <button onClick={onWhisper}>Sussurrar</button><button onClick={onSecret}>Notas do mestre</button>
    </footer>
  </article>;
}
