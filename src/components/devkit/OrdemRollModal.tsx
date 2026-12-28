import { useRef, useState } from "react";
import { Check, ChevronDown, Dices, Minus, Plus, Search } from "lucide-react";
import { ShieldSeal } from "./OrdemShieldSeal";
import { recordTest, type TableRoll } from "./ordemTable";
import { Modal } from "@/components/ui/Modal";
import { adjustPool, normalizeSkill, pool, resolve, type Edition } from "./ordemRoll";
import "./ordem-roll.css";

export const vertices: Record<string, [number, number]> = {
  agi: [120, 24], for: [211, 90], int: [176, 198], pre: [64, 198], vig: [29, 90],
  fis: [120, 24], men: [203, 168], emo: [37, 168],
};

export function Ritual({ edition, selected, showEmblem }: { edition: Edition; selected?: string; showEmblem?: boolean }) {
  const beta = edition === "vigilia";
  const legacy = edition === "legado";
  return <svg aria-hidden="true" viewBox="0 0 240 240" fill="none" stroke="currentColor">
    <g className="os-rings">
      <circle cx="120" cy="120" r="97" strokeWidth="2" />
      <circle cx="120" cy="120" r="104" strokeDasharray="1 5" strokeWidth="6" />
      <circle cx="120" cy="120" r="86" />
      <path strokeWidth="1.5" d={beta ? "M120 24 203 168H37Z M120 216 37 72H203Z"
        : legacy ? "M120 24 211 90 176 198 64 198 29 90Z M29 90 176 198 120 24 64 198 211 90"
        : "M120 24 176 198 29 90H211L64 198Z"} />
      {legacy && <path strokeWidth="3" d="M38 212 85 136 76 142 164 56 151 86 205 14 M35 220 89 142" />}
    </g>
    {selected && <line x1="120" y1="120" x2={vertices[selected][0]} y2={vertices[selected][1]}
      strokeWidth="5" strokeLinecap="round" />}
    <circle cx="120" cy="120" r="35" strokeWidth={selected ? 3 : 1} fill={selected ? "var(--stamp)" : "var(--stock)"} />
    {showEmblem && <g transform="translate(120 120)" strokeWidth="2" strokeLinejoin="round"
      color={selected ? "var(--stamp-ink)" : "var(--stamp)"}>
      <circle r="30" strokeDasharray="1 4" />
      {beta ? <>
        <path d="M-24 0Q0-24 24 0Q0 24-24 0ZM-15-12 0-23 15-12M-15 12 0 23 15 12" />
        <circle r="9" fill="currentColor" />
        <path d="M0-8 4 0 0 8-4 0Z" stroke="none" fill={selected ? "var(--stamp)" : "var(--stock)"} />
      </> : legacy ? <>
        <path d="M-22 14-12-15 0-23 14-14 22 4 8 21-10 20-16 11M-10 6-6-8 5-13 14 1 5 12-4 13" />
        <path d="M-17 24 1-5-2 3 19-24 4 5 6-3Z" fill="currentColor" />
      </> : <>
        <path d="M0-24 14 19-23-7H23L-14 19ZM0-24 23-7 14 19H-14L-23-7Z" />
        <path d="M0-5 4 0 0 5-4 0Z" fill="currentColor" />
      </>}
    </g>}
  </svg>;
}

export function DiceTrade({ count, trade, change }: { count: number; trade: number; change: (n: number) => void }) {
  const used = Math.min(trade, count - 1);
  return <div className="or-convert" role="group" aria-label="Sacrificar dados">
    <span>Sacrificar d20<small>{count - used}d20 {count - used === 1 ? "restante" : "restantes"} · +{used * 3}</small></span>
    <button type="button" disabled={!used} aria-label="Devolver um d20" onClick={() => change(used - 1)}><Minus size={17} /></button>
    <output>{used}</output>
    <button type="button" disabled={used >= count - 1} aria-label="Sacrificar um d20" onClick={() => change(used + 1)}><Plus size={17} /></button>
  </div>;
}

type Props = {
  edition: Edition;
  attribute: { key: string; label: string };
  skill?: string;
  attrs: { key: string; label: string; short: string }[];
  skills: { name: string; attr: string }[];
  value: (key: string) => number;
  table?: {
    actors: string[];
    privateActors?: boolean[];
    selected?: number;
    select?: (index: number) => void;
    busy?: boolean;
    secret: boolean;
    value: (index: number, key: string) => number;
    log: (roll: TableRoll) => void;
  };
  close: () => void;
  onRoll?: (roll: { skill?: boolean; label: string; formula: string; dice: number[]; total: number; outcome: string; difficulty: number }) => void;
};

export function OrdemRollModal({ edition, attribute: initial, skill, skills, attrs, value: sheetValue, onRoll, close, table }: Props) {
  const beta = edition === "vigilia";
  const [localActor, setActor] = useState(0);
  const actor = table?.selected ?? localActor;
  const [base, setBase] = useState(initial);
  const value = (key: string) => table ? table.value(actor, key) : sheetValue(key);
  const [choosing, setChoosing] = useState(false);
  const [query, setQuery] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const [paired, setPaired] = useState(skill ?? (beta ? skills.find(s => s.attr === initial.key)?.name : undefined));
  const current = skills.find(s => s.name === paired);
  const attribute = table ? base : (skill && attrs.find(a => a.key === current?.attr)) || initial;
  const n = value(attribute.key);
  const search = normalizeSkill(query);
  const matches = skills.filter(s => normalizeSkill(s.name).includes(search));
  const groups = [...attrs].sort((a, b) => Number(b.key === attribute.key) - Number(a.key === attribute.key));
  const [trade, setTrade] = useState(0);
  const [dt, setDt] = useState(beta ? "7" : "15");
  const [attempt, setAttempt] = useState({ id: 0, rolls: [] as number[] });
  const [modifier, setModifier] = useState("0");
  const dice = adjustPool(pool(edition, n, paired ? value(paired) : 0, trade), Number(modifier));
  const valid = Number.isSafeInteger(Number(modifier)) && Number.isInteger(Number(dt)) && Number(dt) > 0 && Number(dt) <= 999;
  const result = attempt.rolls.length ? resolve(dice, attempt.rolls, Number(dt)) : null;
  function reset() {
    setAttempt({ id: 0, rolls: [] });
  }
  function roll() {
    const rolls = dice.faces.map(sides => 1 + Math.floor(Math.random() * sides));
    setAttempt({ id: attempt.id + 1, rolls });
    if (onRoll) {
      const result = resolve(dice, rolls, Number(dt));
      onRoll({ skill: !!paired, label: paired ?? attribute.label, formula: dice.formula, dice: rolls, total: result.total, outcome: result.outcome, difficulty: Number(dt) });
    }
    if (table) table.log(recordTest({ actor: table.actors[actor], secret: table.secret,
      attribute: attribute.label, skill: paired, dt: Number(dt), dice, rolls }));
  }

  function back() {
    setChoosing(false);
    setQuery("");
    requestAnimationFrame(() => trigger.current?.focus());
  }

  function choose(name?: string) {
    if (paired !== name) {
      setPaired(name);
      if (table && name) {
        const selected = skills.find(s => s.name === name);
        setBase(attrs.find(a => a.key === selected?.attr) ?? base);
      }
      setTrade(0);
      reset();
    }
    back();
  }

  const title = table ? (table.secret ? "Teste secreto" : "Teste público") : attribute.label;
  const eyebrow = choosing ? (skill ? "Atributo-base" : "Atributo fixo · " + initial.label)
    : paired ? "Teste de perícia" : "Teste de atributo";
  const label = table ? (table.secret ? "Rolar em segredo" : "Rolar para a mesa") : result ? "Rolar de novo" : "Rolar dados";
  return <Modal open onClose={close} title={choosing ? "Escolher perícia" : title}
    emblem={table && <ShieldSeal name={table.secret ? "segredo" : "rolagem"}/>}
    eyebrow={table ? (table.secret ? "Somente o mestre" : "Visível à mesa") : eyebrow}
    frameClassName={table ? "ol-sheet or-modal ot-modal" + (table.secret ? " ot-secret" : "") : "ol-sheet or-modal"} maxWidthClass="max-w-md"
    footer={<div className="ol-actions">
      {choosing ? <button type="button" onClick={back}>Voltar ao teste</button> :
        <button type="button" className="ol-primary" disabled={!valid || table?.busy || (!!table && !table.secret && table.privateActors?.[actor])} onClick={roll}>
          <Dices />{label}
        </button>}
    </div>}>
    {choosing ? <div className="or-picker" onKeyDown={e => {
      if (e.key === "Escape") { e.preventDefault(); back(); }
    }}>
      <label><Search size={17} /><input type="search" autoFocus value={query} aria-label="Buscar perícia"
        placeholder="Buscar perícia" onChange={e => setQuery(e.target.value)} /></label>
      {(!skill || table) && !beta && !query && <button type="button" onClick={() => choose()}>Só atributo</button>}
      {groups.map(a => {
        const items = matches.filter(s => s.attr === a.key);
        if (!items.length) return null;
        return <section key={a.key}>
          <h3>{a.label}</h3>
          {items.map(s => <button key={s.name} type="button" aria-pressed={paired === s.name}
            onClick={() => choose(s.name)}>
            {paired === s.name && <Check size={15} />}{s.name}
            <small>{pool(edition, (skill || table) ? value(a.key) : n, value(s.name), paired === s.name ? trade : 0).formula}</small>
          </button>)}
        </section>;
      })}
      {!matches.length && <p role="status">Nenhuma perícia encontrada.</p>}
    </div> : <>
      {table && <div className="ot-select">
        <label>Quem rola<select aria-label="Quem rola" value={actor} onChange={e => { (table.select ?? setActor)(Number(e.target.value)); setTrade(0); reset(); }}>
          {table.actors.map((name, index) => <option disabled={!table.secret && table.privateActors?.[index]} key={index} value={index}>{name}{table.privateActors?.[index] ? " · privada" : ""}</option>)}
        </select></label>
        <label>Atributo<select aria-label="Atributo" value={base.key} onChange={e => {
          const key = e.target.value;
          setBase(attrs.find(a => a.key === key) ?? initial);
          setPaired(beta ? skills.find(s => s.attr === key)?.name : undefined);
          setTrade(0);
          reset();
        }}>
          {attrs.map(a => <option key={a.key} value={a.key}>{a.label} · {beta && "d"}{value(a.key)}</option>)}
        </select></label>
      </div>}
      <div className="or-options">
        <button type="button" ref={trigger} className="or-choose" aria-label={`Escolher perícia, ${paired ?? "só atributo"}`} onClick={() => setChoosing(true)}>
          {paired ?? "Só atributo"}<ChevronDown size={16} />
        </button>
        <label title="Modificador temporário">±<input type="number" aria-label="Modificador temporário" step="1"
          value={modifier} onFocus={e => e.currentTarget.select()} onChange={e => { setModifier(e.target.value); reset(); }} /></label>
        <label>DT<input aria-label="Dificuldade" type="number" min="1" max="999" required value={dt}
          aria-invalid={!valid} onChange={e => { setDt(e.target.value); reset(); }} /></label>
      </div>
      {edition === "legado" && n > 1 && <DiceTrade count={n} trade={trade} change={next => { setTrade(next); reset(); }} />}
      {!valid && <small role="alert">Use um modificador inteiro e uma DT de 1 a 999.</small>}
      <RollStage key={attempt.id} edition={edition} attr={attribute.key} faces={dice.faces}
        rolls={attempt.rolls} result={result} />
      <div className="or-verdict" role="status">
        <strong>{result ? result.outcome : beta ? "Somar dados" : dice.low ? "Manter menor" : "Manter maior"}</strong>
        <span>{dice.formula}{result && ` = ${result.total}`}</span>
        {result && <span className="sr-only">Dados {attempt.rolls.join(", ")}. DT {dt}.</span>}
      </div>
    </>}
  </Modal>;
}

export function RollStage({ edition, attr, faces, rolls, result }: {
  edition: Edition;
  attr: string;
  faces: number[];
  rolls: number[];
  result: { total: number; keptIndex: number | null } | null;
}) {
  return <div className="or-stage" data-rolled={!!result}>
    <div className="or-seal" aria-hidden="true" style={{ "--roll-die": `url("/images/ordem/icons/dices/d${faces[0] ?? 20}.svg")` } as React.CSSProperties}>
      <Ritual edition={edition} selected={attr} />
      {result && <b>{result.total}</b>}
    </div>
    <div className="or-dice" aria-hidden="true">
      {faces.map((face, i) => <span key={i} data-kept={result && (result.keptIndex === null || result.keptIndex === i)}>
        {rolls[i] ?? "?"}<small>d{face}</small>
      </span>)}
    </div>
  </div>;
}
