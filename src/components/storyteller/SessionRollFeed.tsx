"use client";

import { useEffect, useState } from "react";
import { Eye, Sparkles, Theater } from "lucide-react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { Modal } from "@/components/ui/Modal";
import { TarotSpread } from "@/components/dice/TarotOracle";
import { publishSpotlight } from "@/lib/firebase/live";
import {
  BEYONDERS_TAROT_DECK,
  type TarotDraw,
} from "@/lib/systems/beyondersAssets";
import { Timestamp } from "firebase/firestore";
import {
  subscribeDiceLogs,
  subscribeSecretDiceLogs,
} from "@/lib/firebase/dice";
import type { DiceLogEntry } from "@/lib/v5/types";
import { DiceFace, type DiceFaceKind } from "@/components/dice/DiceFace";

const outcomeLabels: Record<string, string> = {
  success: "Sucesso",
  failure: "Falha",
  critical: "Crítico",
  messy_critical: "Crítico bagunçado",
  bestial_failure: "Falha bestial",
  botch: "Falha crítica",
  fumble: "Desastre",
  normal: "Normal",
  pressure: "Pressão",
  neutral: "Neutro",
};

function MiniDice({ entry }: { entry: DiceLogEntry }) {
  const d = entry.details;
  const kind: DiceFaceKind =
    entry.system === "vtm_v20"
      ? "v20"
      : entry.system === "ordem_paranormal"
        ? "ordem"
        : "generic";
  function faces(raw: unknown, kind: DiceFaceKind) {
    if (!Array.isArray(raw)) return null;
    return raw.map((v, i) => {
      if (typeof v === "string")
        return (
          <span key={i} className="rounded bg-zinc-800 px-2 py-1 text-xs">
            {v}
          </span>
        );
      if (typeof v === "number")
        return <DiceFace key={i} kind={kind} value={v} size="sm" />;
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
      {typeof d?.die === "number" && (
        <DiceFace kind="v5-normal" value={d.die} size="sm" />
      )}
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
  const { member } = useCampaign();
  const { pushToast } = useToast();
  async function project(cards: TarotDraw[], title: string) {
    try {
      await publishSpotlight(campaignId, {
        kind: "custom",
        triggeredBy: member.uid,
        title,
        tarot: cards,
      });
    } catch {
      pushToast({ title: "Falha ao projetar a tiragem", variant: "error" });
    }
  }
  return (
    <RollFeed
      project={project}
      title="Rolagens da Mesa em Tempo Real"
      entries={[...shared, ...secret]}
      error={error}
    />
  );
}

export function RollFeed({
  title,
  entries,
  error,
  project,
}: {
  title: string;
  entries: DiceLogEntry[];
  error?: string;
  project?: (cards: TarotDraw[], title: string) => void;
}) {
  const [filter, setFilter] = useState("Todas");
  const [preview, setPreview] = useState<TarotDraw | null>(null);
  const millis = (entry: DiceLogEntry) =>
    entry.createdAt instanceof Timestamp ? entry.createdAt.toMillis() : 0;
  const rolls = entries
    .filter(
      (r) =>
        filter === "Todas" ||
        (filter === "Secretas"
          ? r.isSecret
          : filter === "Tarô"
            ? r.rollType === "tarot"
            : r.rollType !== "tarot" && r.rollType !== "ritual"),
    )
    .sort((a, b) => millis(b) - millis(a))
    .slice(0, 30);
  return (
    <section
      aria-label={title}
      className="rounded-xl border border-white/10 bg-[#11131d] p-4"
    >
      <h2 className="font-display text-xl">{title}</h2>
      {project && (
        <div className="my-2 flex flex-wrap gap-1">
          {["Todas", "Dados", "Tarô", "Secretas"].map((f) => (
            <button
              key={f}
              aria-pressed={f === filter}
              className="rounded px-2 py-1 text-xs aria-pressed:bg-amber-200/15 aria-pressed:text-amber-100"
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      )}
      {preview && (
        <Modal open title="Carta da tiragem" onClose={() => setPreview(null)}>
          <TarotSpread cards={[preview]} />
        </Modal>
      )}
      {error && <p role="alert">{error}</p>}
      {!rolls.length && !error && (
        <p className="mt-2 text-sm text-zinc-400">
          As rolagens da mesa aparecerão aqui.
        </p>
      )}
      <ol className="mt-2 max-h-[460px] overflow-auto divide-y divide-white/10">
        {rolls.map((r) => {
          const cards: TarotDraw[] = Array.isArray(r.details?.cards)
            ? r.details.cards.filter(
                (c) =>
                  c &&
                  typeof c.id === "string" &&
                  typeof c.reversed === "boolean",
              )
            : [];
          return (
            <li
              key={String(!!r.isSecret) + r.id}
              className={
                r.rollType === "ritual"
                  ? "space-y-2 border-l-2 border-amber-300 bg-amber-200/10 p-3"
                  : "space-y-2 py-3"
              }
            >
              <div className="flex flex-wrap items-center gap-2">
                <strong>{r.label}</strong>
                {r.isSecret && (
                  <span className="rounded bg-violet-950 px-2 text-xs text-violet-200">
                    Secreta
                  </span>
                )}
                <span className="text-sm text-zinc-400">{r.rollerName}</span>
              </div>
              <p className="text-sm">
                {outcomeLabels[r.outcome] ?? r.outcome} · {r.summary}
              </p>
              {r.system === "beyonders" && (
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      ["successes", "Sucessos", Sparkles, "text-amber-200"],
                      ["corruption", "Corrupção", Eye, "text-rose-300"],
                      ["performance", "Atuação", Theater, "text-violet-300"],
                    ] as const
                  ).map(
                    ([key, label, Icon, color]) =>
                      typeof r.details?.[key] === "number" && (
                        <span
                          key={key}
                          className={`inline-flex items-center gap-1 rounded bg-white/5 px-2 py-1 text-xs ${color}`}
                        >
                          <Icon size={12} />
                          {r.details[key]} {label}
                        </span>
                      ),
                  )}
                </div>
              )}
              <MiniDice entry={r} />
              {cards.length > 0 && (
                <div className="flex items-center gap-2">
                  {cards.map((draw) => {
                    const card = BEYONDERS_TAROT_DECK.find(
                      (c) => c.id === draw.id,
                    );
                    return (
                      card && (
                        <button
                          key={card.id}
                          onClick={() => setPreview(draw)}
                          title={card.name}
                        >
                          <img
                            loading="lazy"
                            className={`h-14 rounded-sm ${draw.reversed ? "rotate-180" : ""}`}
                            src={card.src}
                            alt={card.name}
                          />
                        </button>
                      )
                    );
                  })}
                  {project && (
                    <button
                      className="btn-ghost-glass rounded px-2 py-1 text-xs"
                      onClick={() => project(cards, r.label)}
                    >
                      Projetar na mesa
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
