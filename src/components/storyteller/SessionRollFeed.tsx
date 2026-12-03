"use client";

import { useEffect, useState } from "react";
import { Timestamp } from "firebase/firestore";
import { subscribeDiceLogs, subscribeSecretDiceLogs } from "@/lib/firebase/dice";
import type { DiceLogEntry } from "@/lib/v5/types";
import { DiceFace, type DiceFaceKind } from "@/components/dice/DiceFace";

const outcomeLabels: Record<string, string> = {
  success: "Sucesso", failure: "Falha", critical: "Crítico", messy_critical: "Crítico bagunçado",
  bestial_failure: "Falha bestial", botch: "Falha crítica", fumble: "Desastre", normal: "Normal",
  pressure: "Pressão", neutral: "Neutro",
};

function MiniDice({ entry }: { entry: DiceLogEntry }) {
  const d = entry.details;
  const kind: DiceFaceKind =
    entry.system === "vtm_v20" ? "v20" : entry.system === "ordem_paranormal" ? "ordem" : "generic";
  function faces(raw: unknown, kind: DiceFaceKind) {
    if (!Array.isArray(raw)) return null;
    return raw.map((v, i) => {
      if (typeof v === "string")
        return (
          <span key={i} className="rounded bg-zinc-800 px-2 py-1 text-xs">
            {v}
          </span>
        );
      if (typeof v === "number") return <DiceFace key={i} kind={kind} value={v} size="sm" />;
      if (typeof v?.value !== "number") return null;
      return (
        <span key={i} className={v.kept === false ? "opacity-50" : ""}>
          <DiceFace
            kind={entry.system === "beyonders" ? "beyonders" : kind}
            value={v.value}
            sides={v.sides}
            symbols={Array.isArray(v.symbols) ? v.symbols : undefined}
            size="sm"
          />
        </span>
      );
    });
  }
  return (
    <div className="flex flex-wrap items-center gap-1">
      {faces(d?.dice, kind)}
      {faces(d?.normalDice, "v5-normal")}
      {faces(d?.hungerDice, "v5-hunger")}
      {typeof d?.die === "number" && <DiceFace kind="v5-normal" value={d.die} size="sm" />}
    </div>
  );
}

export function SessionRollFeed({ campaignId }: { campaignId: string }) {
  const [shared, setShared] = useState<DiceLogEntry[]>([]),
    [secret, setSecret] = useState<DiceLogEntry[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    const fail = (e: Error) => setError(e.message);
    const off = subscribeDiceLogs(campaignId, setShared, fail);
    const offSecret = subscribeSecretDiceLogs(campaignId, setSecret, fail);
    return () => {
      off();
      offSecret();
    };
  }, [campaignId]);
  return <RollFeed title="Rolagens da Mesa em Tempo Real" entries={[...shared, ...secret]} error={error} />;
}

export function RollFeed({ title, entries, error }: {
  title: string;
  entries: DiceLogEntry[];
  error?: string;
}) {
  const millis = (entry: DiceLogEntry) =>
    entry.createdAt instanceof Timestamp ? entry.createdAt.toMillis() : 0;
  const rolls = [...entries].sort((a, b) => millis(b) - millis(a)).slice(0, 30);
  return (
    <section
      aria-label={title}
      className="rounded-xl border border-white/10 bg-[#11131d] p-4"
    >
      <h2 className="font-display text-xl">{title}</h2>
      {error && <p role="alert">{error}</p>}
      {!rolls.length && !error && (
        <p className="mt-2 text-sm text-zinc-400">As rolagens da mesa aparecerão aqui.</p>
      )}
      <ol className="mt-2 max-h-80 overflow-auto divide-y divide-white/10">
        {rolls.map((r) => (
          <li key={String(!!r.isSecret) + r.id} className="space-y-1 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <strong>{r.label}</strong>
              {r.isSecret && (
                <span className="rounded bg-violet-950 px-2 text-xs text-violet-200">Secreta</span>
              )}
              <span className="text-sm text-zinc-400">{r.rollerName}</span>
            </div>
            <p className="text-sm">
              {outcomeLabels[r.outcome] ?? r.outcome} · {r.summary}
            </p>
            <MiniDice entry={r} />
          </li>
        ))}
      </ol>
    </section>
  );
}
