import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowUpToLine, Lock } from "lucide-react";
import type { CampaignSystem } from "@/lib/systems/types";
import type { DiceLogEntry } from "@/lib/v5/types";
import { rollMillis, v5RollDisplay } from "@/lib/dice/v5RollDisplay";
import "./latest-roll.css";

const seals: Record<CampaignSystem, string> = {
  vtm_v5: "M4 5l12 6 12-6-12 23ZM16 4c-1 4-5 8-5 11a5 5 0 0 0 10 0c0-3-4-7-5-11Z",
  vtm_v20: "M3 6h26L16 28ZM7 3l9 17L25 3M10 16l6-6 6 6",
  ordem_paranormal: "M16 2l11 20H5ZM16 30L5 10h22ZM2 16h28M16 8v16",
  assimilacao:
    "M16 29V15M16 22C6 22 4 15 4 10c8 0 12 5 12 12Zm0-4C16 9 21 5 28 5c0 8-5 13-12 13ZM11 26l-5 3m15-6 6 4M10 6l3-3",
  beyonders:
    "M2 16Q16 0 30 16Q16 32 2 16ZM21 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM16 2v4m0 20v4M5 6l3 3m16 14 3 3M5 26l3-3M24 9l3-3",
  etmos: "M18 2 5 18h9l-2 12 15-18H17ZM3 11l5-5m16 20 5-6",
  generic: "M16 2 29 11 24 26 8 26 3 11ZM3 11h26L16 26ZM16 2v9M8 26l8-15 8 15",
};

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
