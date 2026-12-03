"use client";

import { History } from "lucide-react";
import { BeyondersTraitIcon } from "./BeyondersTraitIcon";
import { createDiceId } from "@/lib/dice/createDiceId";
import { Timestamp } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  beyondersMastery,
  evaluateBeyonders,
  weaveBeyonders,
  rollBeyondersPool,
  rerollBeyondersDice,
  selectBeyondersDie,
  type BeyondersDie,
} from "@/lib/dice/engine";
import { useActiveCharacter } from "@/lib/dice/activeCharacter";
import { subscribeSecretDiceLogs } from "@/lib/firebase/dice";
import { confirmWovenRoll, recordBeyondersClue } from "@/lib/firebase/beyondersDice";
import { BEYONDERS_TAROT_DECK, getPathwaySymbolSrc } from "@/lib/systems/beyondersAssets";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import type { DiceLogEntry } from "@/lib/v5/types";
import { DiceFace } from "./DiceFace";
import { TarotOracle } from "./TarotOracle";
import type { DiceDrawerPanelProps } from "./DiceDrawerPanel";

import { Sacola, OrdemDeIniciativa } from "./TecelaoAuxiliar";
import { obterNomeMaestria } from "../../../packages/beyonders-sheet/utils/narrativeDiceSystem";
import type { ResultadoLivre } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/types";
import "./tecelao.css";

const tabs = {
  padrao: "Padrão",
  controle: "Controle",
  livre: "Livre",
  iniciativa: "Iniciativa",
  tarot: "Oráculo de Tarô",
} as const;
type Mode = keyof typeof tabs;
function Tiles({
  title,
  items,
  selected,
  choose,
  sides,
}: {
  title: string;
  items: { key: string; label: string; value: number | null }[];
  selected: string;
  choose: (key: string) => void;
  sides: number;
}) {
  return (
    <fieldset className="loom-panel">
      <legend>{title}</legend>
      <div className={sides === 10 ? "loom-tiles skills" : "loom-tiles"}>
        {items.map((v) => (
          <button
            key={v.key}
            title={v.label}
            data-sides={sides}
            aria-pressed={selected === v.key}
            onClick={() => choose(v.key)}
          >
            <BeyondersTraitIcon name={v.label} />
            <span className="loom-trait-name">{v.label}</span>
            <small>
              {v.value ?? 0}
              {sides ? "D" + sides : " pts"}
            </small>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
function Quantity({
  label,
  value,
  change,
  min = 0,
  max = 30,
}: {
  label: string;
  value: number;
  change: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <div className="loom-counter">
      <span>{label}</span>
      <div>
        <button aria-label={"Diminuir " + label} disabled={value <= min} onClick={() => change(value - 1)}>
          −
        </button>
        <output>{value}</output>
        <button aria-label={"Aumentar " + label} disabled={value >= max} onClick={() => change(value + 1)}>
          +
        </button>
      </div>
    </div>
  );
}
function HistoryEntry({ entry }: { entry: DiceLogEntry }) {
  const raw = entry.details?.dice;
  return (
    <li className="border-t border-amber-200/15 py-3">
      <strong>
        {entry.isSecret ? "Secreta · " : ""}
        {entry.label}
      </strong>
      <p className="text-xs text-slate-300">
        {entry.rollerName} · {entry.summary}
      </p>
      {Array.isArray(raw) && (
        <div className="mt-1 flex flex-wrap gap-1">
          {raw.map(
            (d, i) =>
              typeof d?.value === "number" && (
                <DiceFace
                  key={i}
                  value={d.value}
                  size="sm"
                  sides={d.sides}
                  symbols={Array.isArray(d.symbols) ? d.symbols : undefined}
                  kind={d.sides === 12 ? "beyonders-arcane" : "beyonders"}
                />
              ),
          )}
        </div>
      )}
      <span className="destiny-badge">{entry.outcome}</span>
    </li>
  );
}

export function TecelaoDoDestinoModal(props: DiceDrawerPanelProps) {
  const active = useActiveCharacter();
  const linked =
    !props.rollRequest?.detail.npcRoll &&
    active?.campaignId === props.campaign.id &&
    active.system === "beyonders"
      ? active
      : null;
  return <Tray key={linked?.id ?? "free"} {...props} linked={linked} />;
}
function Tray({
  campaign,
  member,
  logs,
  rollRequest,
  onClose,
  linked,
}: DiceDrawerPanelProps & { linked: ReturnType<typeof useActiveCharacter> }) {
  const ctx = linked?.beyonders;
  const req = rollRequest?.detail;
  const gm = isCampaignStoryteller(campaign, member, member.uid);
  const [tab, setTab] = useState<Mode>(req?.beyondersMode ?? "padrao");
  const [secret, setSecret] = useState(Boolean(gm && (req?.secret ?? ctx?.secret)));
  const [hiddenLogs, setHiddenLogs] = useState<DiceLogEntry[]>([]);
  const [label, setLabel] = useState(req?.label ?? "Teste narrativo");
  const [attr, setAttr] = useState(req?.beyondersAttribute ?? ctx?.attrs[0]?.value ?? 2);
  const [skill, setSkill] = useState(req?.beyondersSkill ?? 0);
  const [attrKey, setAttrKey] = useState(
    req?.attributeKey ?? (req?.beyondersAttribute !== undefined ? "" : (ctx?.attrs[0]?.key ?? "")),
  );
  const [skillKey, setSkillKey] = useState(req?.skillKey ?? "");
  const [penalty, setPenalty] = useState(Math.max(0, -(req?.beyondersModifier ?? 0)));
  const mod = Math.max(0, req?.beyondersModifier ?? 0) - penalty;
  const [difficulty, setDifficulty] = useState(1);
  const [sequence, setSequence] = useState(ctx?.sequence ?? 9);
  const [buffs, setBuffs] = useState<string[]>([]);
  const appliedBuffs = (req?.beyondersBuffs ?? []).filter((b) => buffs.includes(b.id));
  const [power, setPower] = useState(false);
  const [analysis, setAnalysis] = useState(false);
  const [extraSuccess, setExtraSuccess] = useState(0);
  const [mitigation, setMitigation] = useState(0);
  const [advantages, setAdvantages] = useState<string[]>([]);
  const [advName, setAdvName] = useState("");
  const [history, setHistory] = useState(false);
  const [review, setReview] = useState(false);
  const [second, setSecond] = useState("");
  const [freeSecond, setFreeSecond] = useState(0);
  const [mental, setMental] = useState("raciocinio");
  const [bonus6, setBonus6] = useState(0),
    [bonus10, setBonus10] = useState(0),
    [keep, setKeep] = useState(0);
  const [free, setFree] = useState<{ raw: ResultadoLivre[]; numeric: number; bonus: number } | null>(null);
  const rollId = useRef("");
  const [shadow, setShadow] = useState(0);
  const [pe, setPe] = useState(0);
  const [reserve, setReserve] = useState(
    ctx?.reserves.find((s) => s.key === req?.skillKey)?.key ?? ctx?.reserves[0]?.key ?? "",
  );
  const [dice, setDice] = useState<BeyondersDie[]>([]);

  const [rerollIds, setRerollIds] = useState<string[] | null>(null);
  const [rerolled, setRerolled] = useState(false);
  const [verdict, setVerdict] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const skills = [
    ...new Map([...(ctx?.skills ?? []), ...(ctx?.reserves ?? [])].map((s) => [s.key, s])).values(),
  ];
  const mastery = beyondersMastery(ctx?.sequence ?? sequence);
  const [rolledLimit, setRolledLimit] = useState(0);
  const limit = free ? dice.length : dice.length ? rolledLimit : mastery + keep;
  const evaluated = evaluateBeyonders(dice);
  const base = {
    ...evaluated,
    sucessos: Math.max(0, evaluated.sucessos + (free?.bonus ?? 0)),
    corrupcao: evaluated.corrupcao + shadow,
  };
  const result = weaveBeyonders(base, mitigation, extraSuccess, advantages.length);
  const remaining = result.atuacao;
  const catastrophe = base.dadosSelecionados.some((d) => d.tipo === "d12" && d.valorNumerico === 12);
  const roller = { rollerUid: member.uid, rollerName: member.displayName.trim().slice(0, 80) || "Mesa" };
  function value(key: string, fallback = 0) {
    return ctx?.attrs.find((s) => s.key === key)?.value ?? fallback;
  }
  const attribute =
    (tab === "controle" ? value(mental, ctx ? 0 : attr) : value(attrKey, attr)) +
    (ctx ? value(second) : freeSecond);
  const ability =
    tab === "controle"
      ? 0
      : skillKey === req?.skillKey && req?.beyondersSkill !== undefined
        ? req.beyondersSkill
        : (skills.find((s) => s.key === skillKey)?.value ?? skill);
  const instinct =
    attribute +
    bonus6 +
    appliedBuffs.reduce((n, b) => n + (b.attributeBonus ?? 0), ctx?.sefirah.autoBonusAtrib ?? 0);
  const reason =
    ability +
    bonus10 +
    appliedBuffs.reduce((n, b) => n + (b.skillBonus ?? 0), ctx?.sefirah.autoBonusPericia ?? 0) +
    (analysis ? 2 : 0);
  const mythic = tab === "padrao" && power;
  const active = dice.length > 0 || !!free;
  function clearSpending() {
    setExtraSuccess(0);
    setMitigation(0);
    setAdvantages([]);
    setAdvName("");
  }
  function reset() {
    setDice([]);
    setFree(null);
    setShadow(0);
    setReview(false);
    setVerdict("");
    setError("");
    setRerollIds(null);
    setRerolled(false);
    clearSpending();
  }
  useEffect(() => {
    const d = dialog.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  useEffect(() => (gm ? subscribeSecretDiceLogs(campaign.id, setHiddenLogs) : undefined), [campaign.id, gm]);
  async function perform(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível concluir a ação.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function roll() {
    if (mythic && instinct < 1) throw Error("Sincronia exige um dado de Instinto.");
    const pool = rollBeyondersPool(instinct, reason, mod, mythic);
    if (!pool.length) throw Error("A parada precisa de pelo menos um dado.");
    if (ctx && (analysis ? 1 : 0) + (mythic && ctx.whispers < 1 ? 2 : 0) > ctx.willpower)
      throw Error("Vontade insuficiente.");
    reset();
    rollId.current = createDiceId();
    setShadow(ctx?.sefirah.extraCorrupcao ?? 0);
    setRolledLimit(mastery + keep);
    setDice(pool);
  }
  const launched = useRef(false);
  useEffect(() => {
    if (req?.autoRoll && !launched.current) {
      launched.current = true;
      void perform(roll);
    }
  }, [req?.autoRoll]);
  async function reroll() {
    if (!linked || !rerollIds || rerolled) return;
    const replacement = rerollBeyondersDice(dice, rerollIds);
    setDice(replacement);
    setRerollIds(null);
    setRerolled(true);
    setExtraSuccess(0);
    setMitigation(0);
    setAdvantages([]);
  }
  async function finish() {
    const numericOnly = free && !dice.length;
    const outcome = numericOnly ? "Concluída" : result.sucessos >= difficulty ? "Sucesso" : "Falha";
    const summary = [
      ...(free?.raw.some((d) => d.categoria === "normal") ? ["Total numérico " + free.numeric] : []),
      ...(!numericOnly
        ? [
            `${result.sucessos} ${result.sucessos === 1 ? "sucesso" : "sucessos"} · ${result.corrupcao} corrupção · ${remaining} atuação`,
          ]
        : []),
    ].join(" · ");
    await confirmWovenRoll(
      campaign.id,
      rollId.current,
      linked?.id,
      secret && gm,
      { power: !free && mythic, pe: free ? 0 : pe, will: free ? 0 : Number(analysis) + Number(rerolled) },
      {
        ...roller,
        rollType: free ? "free" : "narrative",
        label: free ? "Sacola de dados" : label,
        summary,
        outcome,
        details: {
          dice: [
            ...dice.map((d) => ({
              value: d.valorNumerico,
              sides: Number(d.tipo.slice(1)),
              kept: d.selecionado,
              symbols: d.simbolos,
              cost: d.custoCorrupcao,
            })),
            ...(free?.raw
              .filter((d) => d.categoria === "normal")
              .map((d) => ({ value: d.valorNumerico, sides: Number(d.tipo.slice(1)), kept: true })) ?? []),
          ],
          difficulty,
          modifier: mod,
          successes: result.sucessos,
          corruption: result.corrupcao,
          performance: remaining,
          performanceSpent: result.spent,
          advantages,
          extraSuccess,
          mitigation,
          catastrophe,
          ...(free && { numeric: free.numeric, narrativeBonus: free.bonus }),
          ...(linked && { characterId: linked.id, characterName: linked.name }),
        },
      },
    );
    setVerdict(outcome);
  }
  const emblem = getPathwaySymbolSrc(ctx?.pathway) || BEYONDERS_TAROT_DECK[0].src;
  function pick(d: BeyondersDie) {
    if (rerollIds) {
      setRerollIds(
        rerollIds.includes(d.id)
          ? rerollIds.filter((id) => id !== d.id)
          : rerollIds.length < 3
            ? [...rerollIds, d.id]
            : rerollIds,
      );
      return;
    }
    const next = selectBeyondersDie(dice, d.id, limit);
    if (next.novoDados) {
      clearSpending();
      setDice(next.novoDados);
    }
    setError(next.erro ?? "");
  }
  const names = { S: "Sucesso", C: "Corrupção", A: "Atuação", null: "Vazio" };

  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        if (busy) e.preventDefault();
        else onClose();
      }}
      aria-label="Tecelão do Destino"
      className="destiny-tray tecelao"
    >
      <header>
        <img src={emblem} alt="" />
        <div className="loom-heading">
          <h2>Tecelão do Destino</h2>
          <p>
            {linked ? linked.name + " · " : "Mesa livre · "}Maestria{" "}
            {obterNomeMaestria(ctx?.sequence ?? sequence)} · {mastery}{" "}
            {mastery === 1 ? "dado gratuito" : "dados gratuitos"}
          </p>
        </div>
        <div className="loom-tools">
          {!!req?.beyondersBuffs?.length && (
            <span className="destiny-badge">{buffs.length} buffs selecionados</span>
          )}
          {gm && (
            <label className="destiny-check">
              <input
                type="checkbox"
                disabled={active}
                checked={secret}
                onChange={(e) => setSecret(e.target.checked)}
              />{" "}
              Rolagem secreta
            </label>
          )}
          <button
            aria-label="Histórico"
            title="Histórico da Mesa"
            aria-expanded={history}
            onClick={() => setHistory(!history)}
          >
            <History size={19} aria-hidden />
          </button>
          <button disabled={busy} aria-label="Fechar rolador" onClick={onClose}>
            ×
          </button>
        </div>
      </header>
      <nav aria-label="Modo de rolagem">
        {(Object.keys(tabs) as Mode[]).map((key, i) => (
          <button
            key={key}
            aria-label={tabs[key]}
            aria-pressed={tab === key}
            disabled={busy}
            onClick={() => {
              if (tab !== key) {
                reset();
                setSecond("");
                setTab(key);
              }
              setHistory(false);
            }}
          >
            <span aria-hidden>{["✦", "◉", "◇", "⚑", "☾"][i]}</span>
            {tabs[key]}
          </button>
        ))}
      </nav>
      <main className="loom-body">
        <div hidden={tab !== "tarot"}>
          <TarotOracle secret={secret && gm} />
        </div>
        {tab === "iniciativa" && (
          <OrdemDeIniciativa
            campaignId={campaign.id}
            gm={gm}
            characterId={linked?.id}
            name={linked?.name ?? member.displayName}
            rac={value("raciocinio", 2)}
            per={value("percepcao", 1)}
          />
        )}
        {tab === "livre" && !active && (
          <Sacola
            onRoll={(raw, numeric, bonus) => {
              reset();
              rollId.current = createDiceId();
              setFree({ raw, numeric, bonus });
              const pool = raw
                .filter((d) => d.categoria === "narrativo")
                .map((d) => ({
                  ...d,
                  tipo: d.tipo as BeyondersDie["tipo"],
                  selecionado: true,
                  custoCorrupcao: false,
                }));
              setDice(pool);
              setReview(!pool.length);
            }}
          />
        )}
        {(tab === "padrao" || tab === "controle") && !active && (
          <>
            <div className="loom-row">
              <Quantity label="Vantagem · dados mantidos" value={keep} change={setKeep} />
              <Quantity label="Penalidade · dados rolados" value={penalty} change={setPenalty} />
              <span>Gratuitos · {limit}</span>
            </div>
            <div className="loom-columns">
              <div>
                {tab === "controle" && (
                  <fieldset className="loom-panel">
                    <legend>Base mental · D6</legend>
                    <div className="loom-tiles">
                      {[
                        ["Vontade (RAC + AUT)", "raciocinio", "autocontrole"],
                        ["Alma (ESP + AUT)", "espiritualidade", "autocontrole"],
                        ["Raciocínio", "raciocinio", ""],
                        ["Espiritualidade", "espiritualidade", ""],
                      ].map(([name, key, aux]) => (
                        <button
                          key={name}
                          aria-pressed={mental === key && second === aux}
                          onClick={() => {
                            setMental(key);
                            setSecond(aux);
                            if (!ctx) setFreeSecond(aux ? 1 : 0);
                          }}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}
                {ctx ? (
                  <>
                    {tab === "padrao" && (
                      <Tiles
                        title="Instinto · D6"
                        sides={6}
                        items={ctx.attrs.filter((a) => a.key !== "espiritualidade")}
                        selected={attrKey}
                        choose={(k) => {
                          setAttrKey(k);
                          if (second === k) setSecond("");
                        }}
                      />
                    )}
                    <Tiles
                      title="Segundo atributo · D6"
                      sides={6}
                      items={ctx.attrs.filter((a) => a.key !== (tab === "controle" ? mental : attrKey))}
                      selected={second}
                      choose={(k) => setSecond(k === second ? "" : k)}
                    />
                  </>
                ) : (
                  <>
                    <Quantity
                      label={tab === "controle" ? "Base mental · D6" : "Instinto · D6"}
                      value={attr}
                      change={setAttr}
                    />
                    <Quantity label="Segundo atributo · D6" value={freeSecond} change={setFreeSecond} />
                    <Quantity label="Sequência" value={sequence} max={9} change={setSequence} />
                  </>
                )}
              </div>
              <div>
                {tab === "padrao" && (
                  <>
                    <label className="loom-sync destiny-check">
                      <input type="checkbox" checked={power} onChange={(e) => setPower(e.target.checked)} />
                      <span>
                        Sincronia Mítica<small>Instinto vira Arcano D12 · 1 Sussurro ou 2 Vontade</small>
                      </span>
                    </label>
                    {ctx ? (
                      <Tiles
                        title="Perícia · D10"
                        sides={10}
                        items={skills}
                        selected={skillKey}
                        choose={(k) => {
                          setSkillKey(k === skillKey ? "" : k);
                          setSkill(0);
                        }}
                      />
                    ) : (
                      <Quantity label="Razão · D10" value={skill} change={setSkill} />
                    )}
                  </>
                )}
                <div className="loom-row">
                  <Quantity label="Dados bônus · D6" value={bonus6} change={setBonus6} />
                  <Quantity label="Dados bônus · D10" value={bonus10} change={setBonus10} />
                </div>
              </div>
            </div>
            <details>
              <summary>Detalhes do teste e recursos</summary>
              <div className="loom-options">
                <label>
                  Nome do teste
                  <input value={label} maxLength={160} onChange={(e) => setLabel(e.target.value)} />
                </label>
                <Quantity label="Dificuldade" min={1} value={difficulty} change={setDifficulty} />
                {ctx && (
                  <>
                    <Quantity label="Custo da ação em PE" value={pe} max={ctx.spirituality} change={setPe} />
                    <label className="destiny-check">
                      <input
                        type="checkbox"
                        checked={analysis}
                        onChange={(e) => setAnalysis(e.target.checked)}
                      />
                      Análise Fria · 1 Vontade por 2d10
                    </label>
                    <p>
                      Vontade {ctx.willpower} · Sussurros {ctx.whispers} · Espiritualidade {ctx.spirituality}
                    </p>
                  </>
                )}
                {req?.beyondersBuffs?.map((b) => (
                  <label className="destiny-check" key={b.id}>
                    <input
                      type="checkbox"
                      checked={buffs.includes(b.id)}
                      onChange={(e) =>
                        setBuffs(e.target.checked ? [...buffs, b.id] : buffs.filter((id) => id !== b.id))
                      }
                    />
                    {b.name}
                  </label>
                ))}
                {ctx?.sefirah.notes.map((note) => (
                  <p key={note}>{note}</p>
                ))}
              </div>
            </details>
            {ctx && linked && ctx.reserves.length > 0 && (
              <details>
                <summary>Reserva investigativa</summary>
                <Tiles
                  title="Reservas"
                  sides={0}
                  items={ctx.reserves}
                  selected={reserve}
                  choose={setReserve}
                />
                <div className="loom-row">
                  {[false, true].map((spend) => (
                    <button
                      disabled={busy}
                      key={String(spend)}
                      onClick={() =>
                        void perform(() =>
                          recordBeyondersClue(campaign.id, linked.id, reserve, spend, secret && gm, roller),
                        )
                      }
                    >
                      {spend ? "Aprofundar · 1 ponto" : "Obter pista fundamental"}
                    </button>
                  ))}
                </div>
              </details>
            )}
            <footer className="loom-launch">
              <p className="loom-formula">
                {Math.max(0, instinct + Math.min(0, reason + mod))}D{mythic ? 12 : 6}{" "}
                {mythic ? "Arcano" : "Instinto"}　+　{Math.max(0, reason + mod)}D10 Razão
              </p>
              <button
                className="loom-primary"
                disabled={busy || !label.trim()}
                onClick={() => void perform(roll)}
              >
                Rolar dados
              </button>
            </footer>
          </>
        )}
        {active && (
          <section aria-label="Resultado">
            <h3>{review ? "Destino Tecido" : free ? "Sacola de dados" : label}</h3>
            {free?.raw.some((d) => d.categoria === "normal") && (
              <p className="loom-formula">
                {free.raw
                  .filter((d) => d.categoria === "normal")
                  .map((d) => d.tipo + " · " + d.valorNumerico)
                  .join("　")}
                　 Total numérico · {free.numeric}
              </p>
            )}
            {!review && (
              <>
                <p>
                  Você pode manter {limit} dado(s) gratuitamente. Gratuitos restantes ·{" "}
                  {Math.max(0, limit - base.dadosSelecionados.filter((d) => !d.custoCorrupcao).length)}　
                  Selecionados · {base.dadosSelecionados.length}/{dice.length}
                </p>
                <p className="loom-key">
                  <span>■ Grátis</span>　<span>■ Com custo de Corrupção</span>
                </p>
                {[false, true].map((selected) => (
                  <fieldset className="loom-zone" key={String(selected)}>
                    <legend>{selected ? "Destino Tecido" : "Dados rolados"}</legend>
                    <div>
                      {dice
                        .filter((d) => d.selecionado === selected)
                        .map((d) => (
                          <button
                            key={d.id}
                            data-cost={d.custoCorrupcao}
                            aria-pressed={rerollIds ? rerollIds.includes(d.id) : d.selecionado}
                            aria-label={
                              d.tipo +
                              " face " +
                              d.valorNumerico +
                              " · " +
                              d.simbolos.map((s) => names[s]).join(", ")
                            }
                            onClick={() => pick(d)}
                          >
                            <DiceFace
                              value={d.valorNumerico}
                              kind={d.tipo === "d12" ? "beyonders-arcane" : "beyonders"}
                              symbols={d.simbolos}
                              sides={Number(d.tipo.slice(1))}
                              animate
                            />
                          </button>
                        ))}
                    </div>
                  </fieldset>
                ))}
                {linked &&
                  !free &&
                  !rerolled &&
                  (rerollIds ? (
                    <div className="loom-row">
                      <button disabled={!rerollIds.length || busy} onClick={() => void perform(reroll)}>
                        Relançar {rerollIds.length} · 1 Vontade
                      </button>
                      <button onClick={() => setRerollIds(null)}>Cancelar seleção</button>
                    </div>
                  ) : (
                    <button
                      disabled={
                        !ctx || ctx.willpower <= Number(analysis) + (mythic && ctx.whispers < 1 ? 2 : 0)
                      }
                      onClick={() => setRerollIds([])}
                    >
                      Resistir ao Destino · escolher até 3 dados
                    </button>
                  ))}
              </>
            )}
            {dice.length > 0 && (
              <div className="loom-counts" aria-live="polite">
                {[
                  ["✦ Sucessos", result.sucessos],
                  ["👁︎ Corrupção", result.corrupcao],
                  ["🎭︎ Atuação", remaining],
                ].map(([name, n]) => (
                  <div key={name}>
                    <strong>{n}</strong>
                    <span>{name}</span>
                  </div>
                ))}
              </div>
            )}
            {catastrophe && <p>Catástrofe arcana · face 12</p>}
            {review ? (
              <>
                <div className="loom-panel">
                  <h3>Atos do Tecelão</h3>
                  <p>
                    {result.spent} atos gastos · {base.corrupcao} → {result.corrupcao} corrupção
                  </p>
                  {mitigation > 0 && <p>Mitigou {mitigation} de corrupção.</p>}
                  {extraSuccess > 0 && <p>Acrescentou {extraSuccess} sucesso(s).</p>}
                  {advantages.map((a, i) => (
                    <p key={i}>Vantagem · {a}</p>
                  ))}
                </div>
                {verdict ? (
                  <p role="status">Rolagem registrada · {verdict}</p>
                ) : (
                  <>
                    <button disabled={busy} className="loom-primary" onClick={() => void perform(finish)}>
                      Confirmar rolagem
                    </button>
                    {dice.length > 0 && (
                      <button disabled={busy} onClick={() => setReview(false)}>
                        Voltar
                      </button>
                    )}
                  </>
                )}
              </>
            ) : (
              <>
                <fieldset className="loom-panel">
                  <legend>Gastar Atuação</legend>
                  <div className="loom-row">
                    <button
                      disabled={!remaining || !result.corrupcao}
                      onClick={() => setMitigation(mitigation + 1)}
                    >
                      Mitigar corrupção · 1 A
                    </button>
                    <button disabled={remaining < 2} onClick={() => setExtraSuccess(extraSuccess + 1)}>
                      +1 sucesso · 2 A
                    </button>
                    <label>
                      Vantagem narrativa
                      <input value={advName} maxLength={80} onChange={(e) => setAdvName(e.target.value)} />
                    </label>
                    <button
                      disabled={!remaining || !advName.trim()}
                      onClick={() => {
                        setAdvantages([...advantages, advName.trim()]);
                        setAdvName("");
                      }}
                    >
                      + Vantagem · 1 A
                    </button>
                    {result.spent > 0 && <button onClick={clearSpending}>Restituir Atuação</button>}
                  </div>
                </fieldset>
                <button
                  className="loom-primary"
                  disabled={!!rerollIds || !base.dadosSelecionados.length}
                  onClick={() => setReview(true)}
                >
                  Confirmar realidade
                </button>
              </>
            )}
            <button disabled={busy} onClick={reset}>
              Nova rolagem
            </button>
          </section>
        )}
        {error && <p role="alert">{error}</p>}
      </main>
      {history && (
        <aside aria-label="Histórico da Mesa">
          <header>
            <h3>Histórico da Mesa</h3>
            <button aria-label="Fechar histórico" onClick={() => setHistory(false)}>
              ×
            </button>
          </header>
          <ul>
            {[...logs, ...(gm ? hiddenLogs : [])]
              .sort(
                (a, b) =>
                  (b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : 0) -
                  (a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : 0),
              )
              .map((entry) => (
                <HistoryEntry key={String(entry.isSecret) + entry.id} entry={entry} />
              ))}
          </ul>
          {!logs.length && !hiddenLogs.length && <p>Nenhuma rolagem registrada.</p>}
        </aside>
      )}
    </dialog>
  );
}
