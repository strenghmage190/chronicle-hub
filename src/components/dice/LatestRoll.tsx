import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowUpToLine, Lock } from "lucide-react";
import type { CampaignSystem } from "@/lib/systems/types";
import type { DiceLogEntry } from "@/lib/v5/types";
import { rollMillis, v5RollDisplay } from "@/lib/dice/v5RollDisplay";
import "./latest-roll.css";

import { seals } from "./rollSeals";

const clock = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
export function RollTime({ entry }: { entry: DiceLogEntry }) {
  const time = rollMillis(entry);
  return time > 0 ? (
    <time title={new Date(time).toLocaleString("pt-BR")} dateTime={new Date(time).toISOString()}>
      {clock.format(time)}
    </time>
  ) : null;
}

export function LatestRoll({
  entry,
  system,
  list,
  filtered,
}: {
  entry?: DiceLogEntry;
  system: CampaignSystem;
  list: RefObject<HTMLOListElement | null>;
  filtered: boolean;
}) {
  const id = entry ? JSON.stringify([entry.campaignId, !!entry.isSecret, entry.id]) : "";
  const time = entry ? rollMillis(entry) : 0;
  const previous = useRef({ id, time });
  const [arrival, setArrival] = useState("");
  useEffect(() => {
    const last = previous.current;
    // An empty feed may still be waiting for its first snapshot.
    previous.current = {id, time: id ? time : Date.now()};
    if (id && last.id !== id && time > last.time) {
      setArrival(id);
      const timer = window.setTimeout(() => setArrival(""), 400);
      return () => window.clearTimeout(timer);
    }
  }, [id, time]);

  if (!entry) return null;
  const name = entry.details?.characterName;
  const actor = typeof name === "string" && name.trim() ? name : entry.rollerName || "Autor desconhecido";
  const outcome = system === "vtm_v5" ? v5RollDisplay(entry).outcome : entry.outcome;
  return (
    <button
      type="button"
      className="latest-roll"
      data-system={system}
      data-result={outcome}
      data-arrival={arrival === id || undefined}
      title="Ir para a rolagem mais recente"
      onClick={() => {
        list.current?.scrollTo({ top: 0, behavior: "instant" });
        list.current?.focus({ preventScroll: true });
      }}
    >
      <svg
        key={id}
        width="36"
        height="36"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden
      >
        <path d={seals[system]} />
      </svg>
      <span aria-live="polite" aria-atomic="true">
        <small>
          {filtered ? "Última do filtro" : "Última rolagem"}
          {entry.isSecret && (
            <>
              <Lock size={12} /> Secreta
            </>
          )}
        </small>
        <strong>{actor}</strong>
      </span>
      <ArrowUpToLine size={17} aria-hidden />
    </button>
  );
}
