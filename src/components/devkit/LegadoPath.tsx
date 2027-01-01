import { Fragment, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronDown, ChevronRight, Lock, Search, X } from "lucide-react";
import { LEGADO_ORIGINS, LEGADO_TRAILS, type LegadoEntry, type LegadoTrailDef } from "./legadoCatalog";
import { secondaryPowers, trailIssue } from "./legadoPlaytest";
import { TRAINING_NEX } from "@/lib/systems/ordemLegado";
import { normalizeSkill } from "./ordemRoll";

function isTrail(entry: LegadoEntry): entry is LegadoTrailDef {
  return "requires" in entry;
}

function Portrait({ entry }: { entry: LegadoEntry }) {
  return <span className="rlp-psyche" data-skill={entry.face} data-face={entry.face} aria-hidden>
    <span className="rlp-portrait" />
  </span>;
}

function PowerList({ entry, marks = entry.marks, nex, acquired, term = "", slots }: {
  entry: LegadoEntry; marks?: LegadoEntry["marks"]; nex: number; acquired?: LegadoEntry["marks"]; term?: string; slots?: number[];
}) {
  const exchanges = acquired && isTrail(entry) ? secondaryPowers(entry, 99, TRAINING_NEX) : undefined;
  const [selected, setSelected] = useState(() =>
    term && !normalizeSkill(entry.name).includes(term)
      ? marks.findIndex(m => normalizeSkill(m.label).includes(term)) : -1);
  const power = marks[selected];
  const exchange = exchanges?.indexOf(power) ?? -1;
  // O detalhe entra logo abaixo do par de marcos, sem deslocar o botão tocado.
  const after = Math.min(selected + (selected % 2 === 0 ? 1 : 0), marks.length - 1);
  return <ol className="rlp-marks">
    {marks.map((m, index) => <Fragment key={m.nex}>
      <li data-unlocked={acquired ? acquired.includes(m) : nex >= m.nex}
        aria-current={!acquired && nex === (slots?.[index] ?? m.nex) ? "step" : undefined}>
        <button type="button" aria-expanded={selected === index}
          onClick={() => setSelected(selected === index ? -1 : index)}>
          <span className="font-mono-num">{(slots?.[index] ?? m.nex) + "%"}</span>
          <strong>{m.label}</strong>
        </button>
      </li>
      {power && index === after && <li role="presentation" className="rlp-power" aria-live="polite">
        <b>{power.label}</b> · p. {power.page}
        {slots && <div>Recebido em {slots[selected]}% · Poder de {power.nex}% da trilha original</div>}
        {exchanges && <div>{exchange >= 0 ? (exchange + 1) + "ª troca de Multi-Trilha"
          : power.primaryOnly ? "Exclusivo da trilha principal" : "Fora das cinco trocas de Multi-Trilha"}</div>}
        <p>{power.detail}</p>
      </li>}
    </Fragment>)}
  </ol>;
}

export function LegadoKnownPowers({ origin, trail, other, nex, choices }: {
  origin?: LegadoEntry; trail?: LegadoTrailDef; other: LegadoTrailDef; nex: number; choices: number[];
}) {
  const slots = TRAINING_NEX.filter(n => n <= nex && choices.includes(n));
  function group(kind: string, entry?: LegadoEntry, exchanges?: number[]) {
    if (!entry) return null;
    const marks = exchanges && isTrail(entry) ? secondaryPowers(entry, nex, exchanges)
      : entry.marks.filter(mark => mark.nex <= nex);
    if (!marks.length) return null;
    return <section key={entry.id} className="rlp-path" data-kind={kind} aria-label={kind + " · " + entry.name}>
      <div className="rlp-path-head">
        <span className="rlp-print"><Portrait entry={entry} /></span>
        <span>
          <small>{kind} · {marks.length} {marks.length === 1 ? "poder" : "poderes"}</small>
          <strong>{entry.name}</strong>
          <em>“{entry.summary}”</em>
        </span>
      </div>
      <PowerList entry={entry} marks={marks} nex={nex} slots={exchanges} />
    </section>;
  }
  const groups = [group("Origem", origin), group("Trilha", trail), trail && group("Multi-Trilha", other, slots)];
  return <section className="rlp-known" aria-label="Poderes adquiridos">
    {groups.some(Boolean) ? groups : <p>Nenhum poder adquirido. Confira a origem e a trilha em Evolução.</p>}
  </section>;
}

type Props = {
  kind: "origem" | "trilha" | "trilha secundária";
  current?: LegadoEntry;
  nex: number;
  training: (name: string) => number;
  onPick: (entry: LegadoEntry) => void;
  acquired?: LegadoEntry["marks"];
  exclude?: string;
  resetNotice?: boolean;
};

export function LegadoPath({ kind, current, nex, training, onPick, acquired, exclude, resetNotice }: Props) {
  const [query, setQuery] = useState("");
  const [browsing, setBrowsing] = useState(false);
  const [preview, setPreview] = useState<LegadoEntry>();
  const toggle = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const secondary = kind === "trilha secundária";
  const choices = kind === "origem" ? LEGADO_ORIGINS : LEGADO_TRAILS;
  const entry = preview ?? current ?? choices[0];
  const trail = isTrail(entry) ? entry : undefined;
  const term = normalizeSkill(query);
  const count = trail && !secondary && !preview && current
    ? trail.marks.filter(mark => mark.nex <= nex).length + "/" : "";
  const powers = <PowerList key={entry.id} entry={entry} nex={nex} term={term}
    acquired={secondary ? (entry === current ? acquired ?? [] : []) : undefined} />;
  const issue = trail && trailIssue(trail, training);
  const last = entry.marks.at(-1)!.page;
  const results = browsing ? choices.filter(item => item.id !== exclude && normalizeSkill([
    item.name, ...item.marks.map(m => m.label),
    ...(isTrail(item) ? item.requires : []),
  ].join(" ")).includes(term)).sort((a, b) => a.name.localeCompare(b.name, "pt-BR")) : [];
  function close() {
    setBrowsing(false);
    setPreview(undefined);
    setQuery("");
    toggle.current?.focus({ preventScroll: true });
  }
  function browse() {
    setPreview(undefined);
    setBrowsing(true);
    requestAnimationFrame(() => search.current?.focus({ preventScroll: true }));
  }
  return <div className="rlp-path" data-kind={kind} onKeyDown={event => {
    if (event.key === "Escape" && (browsing || preview)) { event.preventDefault(); close(); }
  }}>
    <button className="rlp-path-head" type="button" ref={toggle} aria-expanded={browsing}
      aria-label={"Escolher " + kind} onClick={browsing ? close : browse}>
      <span className="rlp-print"><Portrait entry={entry} /></span>
      <span>
        <small>{preview ? "Prévia" : !current ? "Exemplo" : kind}
          {trail && <> · {count}{entry.marks.length} poderes</>}
          {" · "}{last === entry.page ? "p." : "pp."} {entry.page}{last !== entry.page && "–" + last}
        </small>
        <strong>{entry.name}</strong>
        {!browsing && (!secondary || preview) && <em>“{entry.summary}”</em>}
      </span>
      <span className="rlp-path-toggle">{browsing ? <X size={18} /> : <ChevronDown size={18} />}
        {browsing ? "Fechar" : "Trocar"}</span>
    </button>
    {browsing ? <>
      <label className="rlp-path-search">
        <Search size={16} aria-hidden />
        <input ref={search} value={query} type="search" aria-label={"Buscar " + kind}
          placeholder={trail ? "Nome, poder ou perícia" : "Nome ou poder"} onChange={e => setQuery(e.target.value)} />
        <span role="status">{results.length}</span>
      </label>
      <div className="rlp-path-index chronicle-scroll">
        {results.map(item => {
          const requirement = isTrail(item) ? item : undefined;
          const missing = requirement && trailIssue(requirement, training);
          return <button type="button" key={item.id} aria-label={"Ver " + item.name}
            aria-current={item === current} aria-description={missing || item.marks[0].label} onClick={() => {
              setBrowsing(false);
              setPreview(item);
              toggle.current?.focus({ preventScroll: true });
            }}>
            <Portrait entry={item} />
            <span><strong>{item.name}</strong>
              <small>{requirement ? requirement.requires.join(" ou ") : item.marks[0].label}</small>
            </span>
            {item === current ? <Check size={16} aria-label="Em uso" /> : missing
              ? <Lock size={14} aria-label="Falta treino" /> : <ChevronRight size={16} aria-hidden />}
          </button>;
        })}
        {!results.length && <p>Nenhum resultado. Tente outro nome ou poder.</p>}
      </div>
    </> : <>
      {(!secondary || preview) && <div className="rlp-card-meta">
        {trail ? <>
          <span>{issue || "Treino em " + trail.requires.join(" ou ")}</span>
          <span className="rlp-blocked-pill"><Lock size={13} aria-hidden /> Sem treino em {trail.blockedSkillName}</span>
        </> : <span>{entry.note ?? "Ofício · " + entry.name}</span>}
      </div>}
      {preview && <div className="rlp-path-actions">
        <button type="button" onClick={browse}><ArrowLeft size={16} /> Lista</button>
        <button type="button" disabled={!!issue && preview !== current} onClick={() => {
          if (preview !== current) onPick(preview);
          close();
        }}>{preview === current ? "Manter" : "Usar " + kind}</button>
        {resetNotice && preview !== current && <small>A troca desfaz as escolhas de Multi-Trilha.</small>}
      </div>}
      {secondary && !preview ? <details>
        <summary>Ver os {entry.marks.length} poderes da trilha</summary>
        {powers}
      </details> : powers}
    </>}
  </div>;
}
