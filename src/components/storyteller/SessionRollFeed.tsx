"use client";

import { useEffect, useState } from "react";
import { Award, ChevronDown } from "lucide-react";
import { NarrativeSymbol } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/NarrativeSymbol";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { Modal } from "@/components/ui/Modal";
import { TarotSpread } from "@/components/dice/TarotOracle";
import { publishSpotlight } from "@/lib/firebase/live";
import { BEYONDERS_TAROT_DECK, getPathwaySymbolSrc, type TarotDraw } from "@/lib/systems/beyondersAssets";
import { Timestamp } from "firebase/firestore";
import { subscribeDiceLogs, subscribeSecretDiceLogs } from "@/lib/firebase/dice";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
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

// Sheet and workshop logs store the same faces under different field names.
function readDice(entry: DiceLogEntry) {
  if (!Array.isArray(entry.details?.dice)) return [];
  return entry.details.dice.map(die => {
    if (entry.system !== "beyonders" || !die || typeof die !== "object" || !("valorNumerico" in die)) return die;
    return { value: die.valorNumerico, sides: Number(String(die.tipo).slice(1)), symbols: die.simbolos,
      kept: die.selecionado, paid: die.custoCorrupcao };
  });
}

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
      {faces(readDice(entry), kind)}
      {faces(d?.normalDice, "v5-normal")}
      {faces(d?.hungerDice, "v5-hunger")}
      {typeof d?.die === "number" && <DiceFace kind="v5-normal" value={d.die} size="sm" />}
    </div>
  );
}

export function SessionRollFeed({ campaignId, characters }: { campaignId: string; characters: CharacterData[] }) {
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
      characters={characters}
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
  characters,
  modal = false,
  secretFilter = false,
}: {
  modal?: boolean;
  secretFilter?: boolean;
  characters?: CharacterData[];
  title: string;
  entries: DiceLogEntry[];
  error?: string;
  project?: (cards: TarotDraw[], title: string) => void;
}) {
  const [filter, setFilter] = useState("Todas");
  const [preview, setPreview] = useState<TarotDraw | null>(null);
  const millis = (entry: DiceLogEntry) => (entry.createdAt instanceof Timestamp ? entry.createdAt.toMillis() : 0);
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
    <section aria-label={title} className={modal ? "loom-history" : "rounded-xl border border-white/10 bg-[#11131d] p-4"}>
      <header className={modal ? "loom-view-title" : undefined}><h2 className="font-display text-xl">{title}</h2></header>
      {(modal || project) && (
        <div className={modal ? "loom-segments" : "my-2 flex flex-wrap gap-1"}>
          {["Todas", "Dados", "Tarô", ...(project || secretFilter ? ["Secretas"] : [])].map((f) => (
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
      {!rolls.length && !error && <p className="mt-2 text-sm text-zinc-400">As rolagens da mesa aparecerão aqui.</p>}
      <ol className="mt-2 max-h-[460px] overflow-auto divide-y divide-white/10">
        {rolls.map((r) => {
          const cards: TarotDraw[] = Array.isArray(r.details?.cards)
            ? r.details.cards.filter((c) => c && typeof c.id === "string" && typeof c.reversed === "boolean")
            : [];
          const ritual = r.system === "beyonders" && r.rollType === "ritual";
          const path = ritual
            ? (r.details?.pathway ?? characters?.find((c) => c.id === r.details?.characterId)?.systemData?.pathway)
            : null;
          const medal = typeof path === "string" && getPathwaySymbolSrc(path);
          const nested = r.details?.totals;
          const storedTotals =
            nested && typeof nested === "object" && !Array.isArray(nested)
              ? (nested as Record<string, unknown>)
              : r.details;
          const totals = {
            successes: storedTotals?.successes ?? storedTotals?.sucessos,
            corruption: storedTotals?.corruption ?? storedTotals?.corrupcao,
            performance: storedTotals?.performance ?? storedTotals?.atuacao,
          };
          const narrative =
            r.system === "beyonders" &&
            Object.values(totals).some(value => typeof value === "number");
          return (
            <li
              key={String(!!r.isSecret) + r.id}
              className={
                ritual
                  ? "space-y-2 rounded border-l-2 border-amber-300/60 bg-gradient-to-r from-amber-300/10 to-transparent p-3"
                  : "space-y-2 py-3"
              }
            >
              <div className="flex flex-wrap items-center gap-2">
                {ritual &&
                  (medal ? (
                    <img src={medal} alt={String(path)} className="size-9 object-contain" />
                  ) : (
                    <Award aria-label="Ascensão" className="size-8 text-amber-300" />
                  ))}
                {cards.map((draw) => {
                  const card = BEYONDERS_TAROT_DECK.find((c) => c.id === draw.id);
                  return (
                    card && (
                      <button
                        key={card.id}
                        onClick={() => setPreview(draw)}
                        title={card.name}
                        aria-label={card.name + (draw.reversed ? " · Invertida" : "")}
                      >
                        <img
                          loading="lazy"
                          width={36}
                          height={56}
                          className={`h-14 w-9 rounded-sm object-contain ${draw.reversed ? "rotate-180" : ""}`}
                          src={card.src}
                          alt=""
                        />
                      </button>
                    )
                  );
                })}
                <div className="min-w-24 flex-1">
                  <strong className={ritual ? "font-display text-amber-200" : ""}>{r.label}</strong>
                  <p className="text-xs text-zinc-400">
                    {r.rollerName}
                    {typeof r.details?.characterName === "string" && ` · ${r.details.characterName}`}
                  </p>
                </div>
                {r.isSecret && <span className="rounded bg-violet-950 px-2 text-xs text-violet-200">Secreta</span>}
              </div>
              {narrative ? (
                <>
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        ["successes", "Sucessos", "S", "text-amber-200"],
                        ["corruption", "Corrupção", "C", "text-rose-300"],
                        ["performance", "Atuação", "A", "text-violet-300"],
                      ] as const
                    ).map(
                      ([key, label, symbol, color]) =>
                        typeof totals[key] === "number" && (
                          <span
                            key={key}
                            title={label}
                            aria-label={`${totals[key]} ${label}`}
                            className={`inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-1 text-sm tabular-nums ${color}`}
                          >
                            <NarrativeSymbol simbolo={symbol} size={19} />
                            {totals[key]} {modal && label}
                          </span>
                        ),
                    )}
                    {typeof r.details.total === "number" && (
                      <span className="self-center text-xs">Total {r.details.total}</span>
                    )}
                  </div>
                  <details className="group text-xs text-zinc-300">
                    <summary
                      aria-label={`Detalhes de ${r.label}`}
                      className="flex cursor-pointer list-none items-center justify-between gap-1 rounded hover:bg-white/5"
                    >
                      <MiniDice entry={r} />
                      <span className="inline-flex items-center gap-1">
                        Detalhes
                        <ChevronDown size={12} className="group-open:rotate-180" />
                      </span>
                    </summary>
                    {Array.isArray(r.details.dice) && r.details.dice.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {readDice(r).map(
                          (die, index) =>
                            die &&
                            typeof die.value === "number" && (
                              <li key={index} className="flex items-center justify-between gap-2">
                                <span>
                                  D{die.sides ?? "?"} · Face {die.value}
                                </span>
                                <span>
                                  {die.kept === false || die.discarded ? "Descartado" : "Mantido"}
                                  {die.paid && " · Custo de corrupção"}
                                </span>
                              </li>
                            ),
                        )}
                      </ul>
                    )}
                    <p className="mt-2">
                      {r.summary.replace(/✦/g, "Sucessos").replace(/👁️?/gu, "Corrupção").replace(/🎭/gu, "Atuação")}
                    </p>
                  </details>
                </>
              ) : (
                <>
                  <p className="text-sm">
                    {outcomeLabels[r.outcome] ?? r.outcome} · {r.summary}
                  </p>
                  <MiniDice entry={r} />
                </>
              )}
              {cards.length > 0 && project && (
                <button className="btn-ghost-glass rounded px-2 py-1 text-xs" onClick={() => project(cards, r.label)}>
                  Projetar na mesa
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
