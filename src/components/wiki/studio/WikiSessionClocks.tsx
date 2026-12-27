import { useEffect, useState } from "react";
import { loadDesk, writeCards } from "@/lib/firebase/wikiWorkspace";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { Card } from "./WikiDesk";
import { ClockControl } from "./ClockControl";

export function WikiSessionClocks({ campaign }: { campaign: string }) {
  const [rows, setRows] = useState<Card[]>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [version, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    loadDesk<Card>(campaign, undefined, "clock").then(cards => {
      if (active) setRows(cards.filter(c => !c.deleted && !c.done));
    }).catch(e => { if (active) setError(formatFirebaseError(e)); });
    return () => { active = false; };
  }, [campaign, version]);

  async function save(card: Card) {
    if (!rows || busy) return;
    setBusy(true);
    const next = { ...card, updated: Date.now(), revision: (card.revision ?? 0) + 1 };
    try {
      await writeCards(campaign, rows, [next]);
      setRows(rows.map(r => r.id === next.id ? next : r));
    } catch (e) {
      setError(formatFirebaseError(e));
    } finally { setBusy(false); }
  }

  return <fieldset className="wiki-clocks" disabled={busy} aria-label="Relógios de ameaça">
    {error ? <p role="alert">{error} <button type="button" className="world-shortcut" onClick={() => {
      setError(""); setRows(undefined); refresh(v => v + 1);
    }}>Recarregar relógios</button></p> : !rows ? <p role="status">Carregando relógios…</p> :
      rows.length === 0 ? <p>Nenhum relógio ativo. Crie um na aba Mesa de um verbete.</p> :
      rows.map(r => <div key={r.id}><strong>{r.title}</strong><ClockControl card={r} save={save} /></div>)}
  </fieldset>;
}
