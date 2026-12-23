import { LatestRoll } from "../LatestRoll";
import { useRef, useState } from "react";
import { Lock, RotateCcw, Trash2 } from "lucide-react";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { rollMillis, v5RollDisplay } from "@/lib/dice/v5RollDisplay";
import type { DiceLogEntry } from "@/lib/v5/types";
import { V5RollSummary } from "./V5RollSummary";
import "./v5-history.css";

interface HistoryProps {
  entries: DiceLogEntry[];
  uid: string;
  master: boolean;
  campaignId: string;
  authors?: Record<string, string>;
  onDelete?: (entry: DiceLogEntry) => void;
  onBack?: () => void;
  repeat?: boolean;
  error?: string;
}

const clock = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

export function V5History({ entries, uid, master, campaignId, authors, onDelete, onBack, repeat, error }: HistoryProps) {
  const list = useRef<HTMLOListElement>(null);
  const [filter, setFilter] = useState("Todas");
  const visible = entries.filter(e => e.campaignId === campaignId && (master || !e.isSecret));
  const filters = ["Todas", "Minhas", "Sangue", "Besta", ...(master ? ["Secretas"] : [])];
  const selected = filters.includes(filter) ? filter : "Todas";
  const rows = visible.filter(e => {
    if (selected === "Minhas") return e.rollerUid === uid;
    if (selected === "Sangue") return e.rollType === "v5_rouse" || e.details?.bloodSurge === true;
    if (selected === "Besta") return e.outcome === "messy_critical" || e.outcome === "bestial_failure";
    if (selected === "Secretas") return e.isSecret;
    return true;
  }).sort((a, b) => rollMillis(b) - rollMillis(a));

  return (
    <section className="v5-history" aria-label="Histórico da noite">
      {!!visible.length && <div className="v5-history-tabs" role="group" aria-label="Filtrar rolagens">
        {filters.map(f => <button key={f} type="button" aria-pressed={selected === f} onClick={() => setFilter(f)}>{f}</button>)}
      </div>}
      {error && <p role="alert">{error}</p>}
      {!rows.length && !error && <div className="v5-history-empty">
        {visible.length ? "Nenhum resultado neste filtro." : "Nenhuma rolagem registrada nesta sessão."}
        {visible.length ? <button type="button" onClick={() => setFilter("Todas")}>Ver todas</button>
          : onBack && <button type="button" onClick={onBack}>Abrir bandeja</button>}
      </div>}
      <LatestRoll entry={rows[0]} system="vtm_v5" filtered={selected !== "Todas"} key={"latest-" + selected} list={list} />
      <ol className="chronicle-scroll" ref={list} tabIndex={-1} key={selected}>
        {rows.map(entry => {
          const time = rollMillis(entry);
          const author = authors?.[entry.rollerUid];
          const { normal, hunger } = v5RollDisplay(entry);
          const canRepeat = repeat && entry.rollType === "v5_pool" && normal.length + hunger.length > 0 &&
            Array.isArray(entry.details?.normalDice) && Array.isArray(entry.details?.hungerDice) && entry.details?.modo !== "Remorso";
          return (
            <li key={String(!!entry.isSecret) + entry.id} data-v5-secret={entry.isSecret || undefined}>
              <div className="v5-history-meta">
                <b>{entry.rollerName}{author && author !== entry.rollerName && <small> · {author}</small>}</b>
                {entry.isSecret && <span><Lock size={12} /> Secreta</span>}
                {time > 0 && <time dateTime={new Date(time).toISOString()}>{clock.format(time)}</time>}
              </div>
              <p>{entry.label}</p>
              <V5RollSummary entry={entry} />
              {(canRepeat || (master && onDelete)) && <div className="v5-history-actions">
                {canRepeat && <button type="button" onClick={() => requestDiceRoll({
                  label: entry.label, npcRoll: true, v5Pool: normal.length + hunger.length,
                  v5Hunger: hunger.length, secret: !!entry.isSecret, v5Difficulty: Number(entry.details?.difficulty ?? 2),
                })}><RotateCcw size={14} /> Rolar de novo</button>}
                {master && onDelete && <button type="button" aria-label={"Remover " + entry.label + " do histórico"}
                  onClick={() => onDelete(entry)}><Trash2 size={15} /></button>}
              </div>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
