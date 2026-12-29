"use client";
import dynamic from "next/dynamic";
import { fogRoll } from "@/lib/dice/rollHistory";
import { RollShortcuts, useShieldRollFeed } from "./RollBridge";
import { Stamp } from "../character/etmos/Stamp";

import { ActingReview } from "@/components/session/ActingReview";
import { useRef, useEffect, useState, type ReactNode } from "react";
import { Award, ChevronRight, Trash2 } from "lucide-react";
import { narrativeFaceSymbols } from "../../../packages/beyonders-sheet/utils/narrativeDice";
import { NarrativeSymbol } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/NarrativeSymbol";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { Modal } from "@/components/ui/Modal";
import { TarotSpread } from "@/components/dice/TarotOracle";
import { subscribeChaosPool } from "@/lib/firebase/beyondersCombat";
import { rollCorruption } from "@/lib/systems/beyondersArena";
import { publishSpotlight } from "@/lib/firebase/live";
import { BEYONDERS_TAROT_DECK, getPathwaySymbolSrc, type TarotDraw } from "@/lib/systems/beyondersAssets";
import { doc, onSnapshot } from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import { spendableAssimilationSymbols, type AssimilationObjectiveClock } from "@/lib/systems/assimilationRollSymbols";
import { AssimilationPressureActions } from "./AssimilationPressureActions";
import { RollRow, useHistorySearch } from "../dice/RollHistory";
import { LatestRoll } from "../dice/LatestRoll";
import { rollMillis } from "@/lib/dice/v5RollDisplay";
import { V5History } from "../dice/v5/V5History";
import { subscribeDiceLogs, subscribeSecretDiceLogs } from "@/lib/firebase/dice";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
import type { CampaignSystem } from "@/lib/systems/types";
import { DiceFace, type DiceFaceKind } from "@/components/dice/DiceFace";

const contextLabels: Partial<Record<CampaignSystem, string>> = {
  beyonders: "Tarô",
  vtm_v5: "Sangue / Rouse",
  assimilacao: "Cartas / Eventos",
  ordem_paranormal: "Rituais / Paranormal",
  vtm_v20: "Disciplinas / Frenesi",
};

function isContextRoll(entry: DiceLogEntry, system: CampaignSystem) {
  if (entry.system !== system) return false;
  switch (system) {
    case "beyonders": return entry.rollType === "tarot";
    case "vtm_v5": return entry.rollType === "v5_rouse" || entry.details?.bloodSurge === true;
    case "assimilacao": return entry.rollType === "assim_event";
    case "ordem_paranormal": return entry.rollType === "ordem_ritual" || entry.details?.paranormal === true;
    case "vtm_v20": return entry.rollType === "v20_frenzy" || entry.rollType === "v20_discipline";
    default: return false;
  }
}

const outcomeLabels: Record<string, string> = {
  success: "Sucesso",
  failure: "Falha",
  critical: "Crítico",
  messy_critical: "Triunfo Brutal",
  bestial_failure: "Falha Bestial",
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
    if (entry.system === "beyonders" && entry.rollType === "narrative") {
      const value = typeof die === "number" ? die : die?.value;
      if (typeof value === "number" && !Array.isArray(die?.symbols) && !("total" in entry.details)) {
        const sides = die?.sides ?? (value <= 6 ? 6 : value <= 10 ? 10 : 12);
        if ([6, 10, 12].includes(sides)) return { ...die, value, sides: die?.sides,
          symbols: narrativeFaceSymbols(sides === 12 ? "d12" : sides === 10 ? "d10" : "d6", value) };
      }
    }
    if (entry.system !== "beyonders" || !die || typeof die !== "object" || !("valorNumerico" in die)) return die;
    return { value: die.valorNumerico, sides: Number(String(die.tipo).slice(1)), symbols: die.simbolos,
      kept: die.selecionado, paid: die.custoCorrupcao };
  });
}

function MiniDice({ entry }: { entry: DiceLogEntry }) {
  const d = entry.details;
  const kind: DiceFaceKind =
    entry.system === "vtm_v20" ? "v20" : entry.system === "ordem_paranormal" ? "ordem" : "generic";
  const difficulty = kind === "v20" && typeof d?.difficulty === "number" ? d.difficulty : undefined;
  function faces(raw: unknown, kind: DiceFaceKind) {
    if (!Array.isArray(raw)) return null;
    return raw.map((v, i) => {
      if (typeof v === "string")
        return (
          <span key={i} className="rounded bg-zinc-800 px-2 py-1 text-xs">
            {v}
          </span>
        );
      if (typeof v === "number") return <DiceFace key={i} kind={kind} value={v} difficulty={difficulty} size="sm" />;
      if (typeof v?.value !== "number") return null;
      return (
        <span key={i} className={v.kept === false ? "feed-die-discarded opacity-50" : ""}>
          <DiceFace
            kind={entry.system === "beyonders" ? "beyonders" : kind}
            value={v.value}
            difficulty={difficulty}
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
      {typeof d?.die === "number" && <DiceFace kind={entry.rollType === "v5_rouse" ? "v5-hunger" : "v5-normal"} value={d.die} size="sm" />}
    </div>
  );
}

const OrdemLiveRolls = dynamic(() => import("./OrdemLiveRolls"));

type FeedProps = { masked?: boolean; campaignId: string; characters: CharacterData[]; openRoster?: () => void };

export function SessionRollFeed(props: FeedProps) {
  const { member, isStoryteller } = useCampaign();
  return <ScopedRollFeed key={JSON.stringify([props.campaignId, member.uid, isStoryteller])} {...props} />;
}

function ScopedRollFeed({ campaignId, characters, openRoster, masked }: FeedProps) {
  const [shared, setShared] = useState<DiceLogEntry[]>([]),
    [secret, setSecret] = useState<DiceLogEntry[]>([]);
  const [error, setError] = useState("");
  const { campaign, member, isStoryteller } = useCampaign();
  const authors = useShieldRollFeed(shared.find(entry => entry.campaignId === campaignId && !entry.isSecret));
  const shortcuts = (entry: DiceLogEntry) => isStoryteller && (
    <RollShortcuts entry={entry} characters={characters} openRoster={openRoster} />
  );
  const [acting,setActing]=useState<DiceLogEntry|null>(null);
  const isBeyonders = campaign.system === "beyonders";
  const canApplyPressure = campaign.system === "assimilacao" && isStoryteller;
  const [pressureBank, setPressureBank] = useState<number | null>(null);
  const [clocks, setClocks] = useState<AssimilationObjectiveClock[]>([]);
  useEffect(() => {
    if (!canApplyPressure) return;
    const db = requireFirebaseDb();
    const stopBank = onSnapshot(doc(db, "campaigns", campaignId, "liveState", "collapsePressure"),
      (snapshot) => setPressureBank(snapshot.data()?.value ?? 0),
      () => setPressureBank(null));
    const stopClocks = onSnapshot(doc(db, "campaigns", campaignId, "liveState", "assimilationClocks"),
      (snapshot) => {
        const items = snapshot.data()?.items;
        setClocks(Array.isArray(items) ? items.filter((clock) => clock.successes < clock.target) : []);
      },
      () => setClocks([]));
    return () => {
      stopBank();
      stopClocks();
    };
  }, [campaignId, canApplyPressure]);

  const [credits, setCredits] = useState<{ campaignId: string; rollIds: Set<string> }>();
  useEffect(() => {
    if (!isBeyonders) return;
    return subscribeChaosPool(campaignId, (pool) => {
      setCredits({ campaignId, rollIds: new Set(pool.processedRollIds) });
    }, () => setCredits(undefined));
  }, [campaignId, isBeyonders]);
  useEffect(() => {
    const fail = (e: Error) => setError(e.message);
    const off = subscribeDiceLogs(campaignId, setShared, e => { setShared([]); fail(e); });
    const offSecret = isStoryteller && subscribeSecretDiceLogs(campaignId, setSecret, e=>{
      setSecret([]);
      fail(e);
    }, campaign.system === "ordem_paranormal" || (campaign.system ?? "vtm_v5")==="vtm_v5");
    return () => {
      off();
      if (offSecret) offSecret();
    };
  }, [campaignId, isStoryteller, campaign.system]);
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
  if ((campaign.system ?? "vtm_v5") === "vtm_v5") {
    return <V5History renderRollActions={shortcuts} characters={characters} campaignId={campaignId} master={isStoryteller} uid={member.uid}
      authors={authors} entries={[...shared, ...(isStoryteller ? secret : [])]} error={error} />;
  }
  const entries = [...shared, ...(isStoryteller ? secret : [])].filter(entry => entry.campaignId === campaignId);
  const feed = (
    <>{isBeyonders && <ActingReview campaign={campaignId} characters={characters} source={acting} close={()=>setActing(null)}/>}<RollFeed
      system={campaign.system ?? "vtm_v5"}
      onMark={isBeyonders ? roll => setActing(entries.find(e => e.id === roll.id && !!e.isSecret === !!roll.isSecret) ?? null) : undefined}
      project={project}
      characters={characters}
      title="Rolagens da mesa"
      key={masked ? "fog" : "table"}
      authors={masked ? undefined : authors}
      entries={masked ? entries.map(entry => fogRoll(entry, characters, authors)) : entries}
      error={error}
      renderRollActions={canApplyPressure ? (entry) => {
        const { adaptations, pressures } = spendableAssimilationSymbols(entry);
        if (adaptations === 0 && pressures === 0) return shortcuts(entry);
        const character = pressures > 0 ? characters.find((candidate) =>
          (candidate.system ?? campaign.system) === "assimilacao" && candidate.id === entry.details?.characterId,
        ) : undefined;
        const equipment = character
          ? normalizeAssimilacaoData(character.systemData).equipment.filter((item) => item.quality !== "Quebrado")
          : [];
        return (
          <>
            {shortcuts(entry)}
            {adaptations > 0 && <p className="text-xs text-[var(--text-secondary)]">
              Adaptações gastas <span className="font-mono-num">{entry.adaptationsSpent ?? 0}/{adaptations}</span>
            </p>}
            {pressures > 0 && <AssimilationPressureActions entry={entry} uid={member.uid} total={pressures}
              bank={pressureBank} clocks={clocks} equipment={equipment} />}
          </>
        );
      } : shortcuts}
      creditedRollIds={isBeyonders && credits?.campaignId === campaignId ? credits.rollIds : undefined}
    /></>
  );
  return campaign.system === "ordem_paranormal" && isStoryteller ?
    <OrdemLiveRolls entries={entries} characters={characters} error={error}>{feed}</OrdemLiveRolls> : feed;
}

export function RollFeed({
  title,
  authors,
  entries,
  error,
  project,
  characters,
  onDelete,
  limit = 30,
  modal = false,
  secretFilter = false,
  system,
  creditedRollIds, onMark, renderRollActions,
}: {
  limit?: number;
  onDelete?: (entry: DiceLogEntry) => void;
  modal?: boolean;
  secretFilter?: boolean;
  system: CampaignSystem;
  creditedRollIds?: ReadonlySet<string>;
  renderRollActions?: (entry: DiceLogEntry) => ReactNode;
  onMark?(entry:DiceLogEntry):void;
  characters?: import("@/lib/dice/rollHistory").HistoryCharacter[];
  title: string;
  authors?: Record<string, string>;
  entries: DiceLogEntry[];
  error?: string;
  project?: (cards: TarotDraw[], title: string) => void;
}) {
  const [filter, setFilter] = useState("Todas");
  const [preview, setPreview] = useState<TarotDraw | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const search = useHistorySearch(characters, authors);
  const contextLabel = contextLabels[system];
  const filters = ["Todas", "Dados", ...(contextLabel ? [contextLabel] : []),
    ...(project || secretFilter ? ["Secretas"] : [])];
  const activeFilter = filters.includes(filter) ? filter : "Todas";
  const rolls = entries.filter(search.matches)
    .filter(entry => {
      if (activeFilter === "Todas") return true;
      if (activeFilter === "Secretas") return entry.isSecret;
      const contextual = isContextRoll(entry, system);
      if (activeFilter === contextLabel) return contextual;
      return !contextual && entry.rollType !== "tarot" && entry.rollType !== "ritual";
    })
    .sort((a, b) => rollMillis(b) - rollMillis(a))
    .slice(0, limit);
  return (
    <section aria-label={title} data-system={system} className={`roll-journal session-type font-sans ${modal ? "loom-history" : "roll-journal-panel"}`}>
      <header className={modal ? "loom-view-title" : undefined}><h2 className="font-display tracking-wide text-base">{title}</h2></header>
      {(modal || project || secretFilter || Boolean(contextLabel)) && (
        <div role="group" aria-label="Filtrar rolagens" className={modal ? "loom-segments" : "feed-filters my-2 flex flex-wrap gap-1"}>
          {filters.map((f) => (
            <button
              key={f}
              aria-pressed={f === activeFilter}
              className={`btn-ghost-glass shrink-0 whitespace-nowrap rounded px-2.5 py-1 text-xs ${modal ? "" : "min-h-11"}`}
              onClick={() => setFilter(f)}
            >
              {system === "etmos" && !modal && <Stamp kind={f === "Secretas" ? "olho" : f === "Dados" ? "dado" : "lista"} />}
              {f}
            </button>
          ))}
        </div>
      )}
      {!!entries.length && search.controls}
      {preview && (
        <Modal open title="Carta da tiragem" onClose={() => setPreview(null)}>
          <TarotSpread cards={[preview]} />
        </Modal>
      )}
      {error && <p role="alert">{error}</p>}
      {!rolls.length && !error && <p className="mt-2 text-sm text-zinc-400">{entries.length ? "Nenhum resultado neste filtro." : "As rolagens da mesa aparecerão aqui."}</p>}
      <LatestRoll key={"latest-" + activeFilter + search.key} entry={rolls[0]} system={system} list={list} filtered={activeFilter !== "Todas" || search.active} />
      <ol key={activeFilter + search.key} ref={list} tabIndex={-1} className="chronicle-scroll max-h-[460px] overflow-auto divide-y divide-white/10">
        {rolls.map((r,index) => {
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
          const legacy = r.system === "beyonders" && r.summary.match(/(\d+) sucessos?\s*·\s*(\d+) (?:de )?corrupção\s*·\s*(\d+) (?:de )?atuação/i);
          const totals = {
            successes: storedTotals?.successes ?? storedTotals?.sucessos ?? (legacy ? Number(legacy[1]) : undefined),
            corruption: storedTotals?.corruption ?? storedTotals?.corrupcao ?? (legacy ? Number(legacy[2]) : undefined),
            performance: storedTotals?.performance ?? storedTotals?.atuacao ?? (legacy ? Number(legacy[3]) : undefined),
          };
          const noNarrativeResults = totals.successes === 0 && totals.corruption === 0 && totals.performance === 0;
          const absorbed = r.system === "beyonders" && !r.isSecret && creditedRollIds?.has(r.id)
            ? rollCorruption({ id: r.id, details: r.details ?? {} })
            : 0;
          const narrative =
            r.system === "beyonders" &&
            Object.values(totals).some(value => typeof value === "number");
          return (
            <li
              data-v5-secret={r.system==="vtm_v5" && r.isSecret || undefined} key={String(!!r.isSecret) + r.id}
              className={ritual ? "border-l-2 border-amber-300/60" : undefined}
            >
              <RollRow entry={r} characters={characters} authors={authors} latest={index === 0}>
              {ritual && (medal ? <img src={medal} alt={String(path)} className="size-9 object-contain" /> :
                <Award aria-label="Ascensão" className="size-8 text-amber-300" />)}
              {cards.length > 0 && <div className="flex flex-wrap gap-2">
                {cards.map((draw, position) => {
                  const card = BEYONDERS_TAROT_DECK.find((c) => c.id === draw.id);
                  return (
                    card && (
                      <button
                        key={`${card.id}:${position}`}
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
              </div>}
              {(absorbed > 0 || typeof r.details?.damageTotal === "number" || typeof r.details?.absorptionReduction === "number" || r.details?.corruptionOverflow === true) && (
                <div className="flex flex-wrap gap-1 text-xs">
                  {typeof r.details.damageTotal === "number" && <span className="rounded border border-red-500/50 px-2 py-1" title={String(r.details.damageFormula ?? "")}>Dano {r.details.damageTotal}</span>}
                  {typeof r.details.absorptionReduction === "number" && <span className="rounded border border-blue-500/50 px-2 py-1">Absorção −{r.details.absorptionReduction}</span>}
                  {absorbed > 0 && <span className="rounded border border-[var(--border-strong)] bg-[var(--accent-soft)] px-2 py-1 text-[var(--text-primary)]">Corrupção absorvida <b className="font-mono-num">{absorbed}</b></span>}
                  {r.details.corruptionOverflow === true && <strong className="rounded border border-rose-500 bg-rose-950 px-2 py-1 text-rose-200">Sobrecarga de Corrupção</strong>}
                </div>
              )}
              {narrative ? (
                <>
                  <div className="flex flex-wrap gap-1">
                    {noNarrativeResults ? (
                      <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-zinc-400">Sem resultados</span>
                    ) : (
                      [
                        ["successes", "Sucessos", "S", "border-amber-400/40 bg-amber-950/60 text-amber-200"],
                        ["corruption", "Corrupção", "C", "border-rose-400/60 bg-rose-950/70 text-rose-200"],
                        ["performance", "Atuação", "A", "border-violet-400/45 bg-violet-950/60 text-violet-200"],
                      ] as const
                    ).map(
                      ([key, label, symbol, color]) =>
                        typeof totals[key] === "number" && (
                          <span
                            key={key}
                            title={label}
                            aria-label={`${totals[key]} ${label}`}
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs ${totals[key] === 0 ? "border-white/10 bg-white/5 text-zinc-400" : color}`}
                          >
                            {totals[key] !== 0 && <NarrativeSymbol simbolo={symbol} size={14} />}
                            <span className="font-mono-num tabular-nums whitespace-nowrap">{totals[key]}</span> {label}
                          </span>
                        ),
                    )}
                    {typeof r.details?.total === "number" && (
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
                        <ChevronRight size={14} className="feed-chevron" aria-hidden="true" />
                      </span>
                    </summary>
                    {Array.isArray(r.details?.dice) && r.details.dice.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {readDice(r).map(
                          (die, index) =>
                            die &&
                            typeof die.value === "number" && (
                              <li key={index} className="flex items-center justify-between gap-2">
                                <span className="font-mono-num">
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
                    {!legacy && <p className="mt-2">{r.summary}</p>}
                  </details>
                </>
              ) : (
                <>
                  <p className="text-sm">
                    {r.outcome && !["concluída", "normal", "neutral", "free"].includes(r.outcome) && <b className="journal-verdict" data-result={r.outcome}>{outcomeLabels[r.outcome] ?? r.outcome} · </b>}{r.summary}
                  </p>
                  <MiniDice entry={r} />
                </>
              )}
              {cards.length > 0 && project && (
                <button className="btn-ghost-glass rounded px-2 py-1 text-xs" onClick={() => project(cards, r.label)}>
                  Projetar na mesa
                </button>
              )}
              {renderRollActions?.(r)}
              {onMark && <button type="button" className="btn-ghost-glass rounded px-2 py-1 text-xs" onClick={()=>onMark(r)}>Marcar atuação</button>}
              {onDelete && <button type="button" className="journal-remove" aria-label={`Remover ${r.label} do log`} onClick={() => onDelete(r)}><Trash2 size={15} /></button>}
              </RollRow>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
