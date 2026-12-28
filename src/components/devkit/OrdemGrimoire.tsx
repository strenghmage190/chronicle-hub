import { useState, type CSSProperties, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { BookOpen, LayoutGrid, List, Star, RotateCcw, Sparkles } from "lucide-react";
import { renderCompendiumRuleText } from "@/components/compendium/CompendiumMechanics";
import { OrdemRitualDescription } from "@/components/character/OrdemRitualDescription";
import { getOrdemElementTone } from "@/components/rpg/OrdemElementSymbol";
import { Modal } from "@/components/ui/Modal";
import { OrdemSigil } from "./OrdemSigil";
import { cast, grimoire, restriction, type Art, type CastingStats } from "./ordemCasting";
import { pool, resolve, normalizeSkill, type Edition } from "./ordemRoll";
import "./ordem-grimoire.css";

type Props = {
  readOnly?: boolean;
  edition: Edition;
  host: HTMLElement | null;
  skin: HTMLAttributes<HTMLDivElement>;
  startScene: () => void;
  stats: CastingStats;
  update: (patch: Partial<CastingStats>) => void;
  value: (key: string) => number;
  owned?: Art[];
  powers?: boolean;
  favorites?: string[];
  favorite?: (name: string) => void;
};

function artElementStyle(art: Art) {
  const tone = getOrdemElementTone(art.detail.split(" · ")[0]);
  return tone ? { "--ordem-element-color": tone.color } as CSSProperties : undefined;
}

function Seal({ art, spent }: { art: Art; spent: boolean }) {
  return <div className="og-seal" data-spent={spent} data-erased={spent && art.kind === "Ritual" && !art.circle}>
    <svg className="og-rings os-rings" aria-hidden="true" viewBox="0 0 200 200" fill="none" stroke="currentColor">
      <circle cx="100" cy="100" r="95" strokeWidth="5" strokeDasharray="1 5" />
      <circle cx="100" cy="100" r="89" strokeWidth="2" />
      <circle cx="100" cy="100" r="84" />
      <circle cx="100" cy="100" r="64" />
      {Array.from({ length: 8 }, (_, i) => <g key={i} transform={`rotate(${i * 45} 100 100)`}>
        <path d="M90 17L100 4L110 17L100 35Z M92 19H108 M100 6V35 M65 22L77 40L100 35L123 40L135 22" />
        <circle cx="68" cy="28" r="3" fill="currentColor" />
      </g>)}
    </svg>
    <OrdemSigil kind={art.group || art.kind} name={art.name} glyph={art.glyph} />
  </div>;
}

export function OrdemGrimoire({ readOnly, edition, host, skin, stats, update, value, startScene, owned, powers, favorites, favorite }: Props) {
  const [active, setActive] = useState<Art | null>(null);
  const [form, setForm] = useState(0);
  const [receipt, setReceipt] = useState<string[] | null>(null);
  const beta = edition === "vigilia";
  const unit = stats.determination ? "PD" : "PE";
  const balance = stats.determination ? stats.pd : stats.pe;
  const [grid, setGrid] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const arts = [...(owned ?? grimoire[edition])];
  const category = (art: Art) => art.group || (art.kind === "Poder" ? "Poder paranormal" : art.kind);
  const tags = (art: Art) => [category(art), art.branch, art.book, ...(favorites?.includes(art.name) ? ["Favoritos"] : []),
    ...(art.circle ? [art.circle + "º círculo", art.detail.split(" · ")[0]] : [])].filter((t): t is string => !!t);
  if (favorites) arts.sort((a,b) => Number(favorites.includes(b.name)) - Number(favorites.includes(a.name)));
  const filters = Array.from(new Set(arts.flatMap(tags)));
  const visible = arts.filter(art => (!filters.includes(filter) || tags(art).includes(filter)) &&
    normalizeSkill([art.name, art.detail, art.group, art.book].join(" ")).includes(normalizeSkill(query)));
  const sections = new Map<string, Art[]>();
  for (const art of visible) {
    const title = powers ? category(art) : "";
    if (!sections.has(title)) sections.set(title, []);
    sections.get(title)!.push(art);
  }
  const used = stats.used;
  const cost = (art: Art, index = 0) => {
    if (art.reference) return "Consultar";
    const points = art.forms[index].cost;
    return points || !art.once ? `${points} ${unit}` : "1 uso";
  };
  const check = pool(edition, value("int"), value("Ocultismo"));
  const action = active?.kind === "Ritual" ? beta ? "Invocar" : "Conjurar" : active?.kind === "Relação" ? "Invocar" : "Ativar";
  const block = active && !active.reference && restriction(active, form, stats);
  function invoke(art: Art) {
    if (block || receipt || art.reference) return;
    const roll = (sides: number) => 1 + Math.floor(Math.random() * sides);
    const dt = 20 + art.forms[form].cost;
    const rolls = art.circle ? check.faces.map(roll) : [];
    const test = art.circle ? resolve(check, rolls, dt) : null;
    const { patch, lines } = cast(art, form, stats, test, roll);
    if (test) lines.unshift(`Ocultismo · ${rolls.join(" / ")} + ${check.bonus} = ${test.total} · DT ${dt} · ${test.outcome}`);
    update(patch);
    setReceipt(lines);
  }

  return <section className={owned ? "og-panel" : "ol-sheet og-panel"} aria-label="Rituais, poderes e habilidades">
    {!owned && <header><BookOpen size={18} />{powers ? "Poderes e habilidades" : beta ? "Livro da Vigília" : edition === "legado" ? "Códice legado" : "Grimório"}
      <b>{balance} {unit}</b>
    </header>}
    {favorite && <input type="search" className="og-search" placeholder={powers ? "Buscar poderes" : "Buscar no grimório"} aria-label={powers ? "Buscar poderes" : "Buscar no grimório"} value={query} onChange={e => setQuery(e.target.value)} />}
    {!arts.length && <p>{powers ? "Nenhum poder registrado." : "Nenhum ritual registrado."} Abra o Compêndio para começar.</p>}
    {favorite && arts.length > 0 && <div className="ordem-art-filter">
      <select aria-label={powers ? "Filtrar poderes" : "Filtrar grimório"} value={filter} onChange={event => setFilter(event.target.value)}>
        <option value="">Todos os registros</option>
        {filters.map(tag => <option key={tag}>{tag}</option>)}
      </select>
      <button type="button" aria-label={grid ? "Ver lista" : "Ver grade"} onClick={() => setGrid(!grid)}>
        {grid ? <List size={18} /> : <LayoutGrid size={18} />}
      </button>
    </div>}
    {Array.from(sections, ([title, entries]) => <div key={title}>
      {title && <h3 className="og-category">{title}<span>{entries.length}</span></h3>}
      <ul data-grid={grid && !!favorite}>
      {entries.map(art => <li key={art.name} style={artElementStyle(art)}>
        <button type="button" aria-haspopup="dialog" data-used={used.includes(art.name)}
          onClick={() => { setActive(art); setForm(0); setReceipt(null); }}>
          <OrdemSigil kind={art.group || art.kind} name={art.name} glyph={art.glyph} />
          <span>{favorites?.includes(art.name) && <Star size={14} fill="currentColor" aria-label="Favorito" />}<small>{powers ? art.branch || art.book || art.detail : art.group || art.kind}{art.circle && ` · ${art.circle}º círculo`}</small>{art.name}</span>
          {art.forms[0].cost > balance && !used.includes(art.name) && <small className="og-low">{unit} insuficientes</small>}
          <b>{used.includes(art.name) ? "Usado" : art.curse && stats.cursed ? "Pronto" : cost(art)}</b>
        </button>
      </li>)}
      </ul>
    </div>)}
    {!!arts.length && !visible.length && <button className="og-reset" onClick={() => { setFilter(""); setQuery(""); }}>Nenhum registro · Limpar filtros</button>}
    {!readOnly && used.length > 0 && <button className="og-reset" type="button" onClick={beta ? () => update({ used: [] }) : startScene}>
      <RotateCcw size={15} />{beta ? "Renovar usos da missão" : "Nova cena"}
    </button>}
    {active && host && createPortal(<div {...skin} style={{ ...skin.style, ...artElementStyle(active) }}>
      <Modal open title={active.name} eyebrow={(active.group || active.kind) + (active.circle ? ` · ${active.circle}º círculo` : "")}
        onClose={() => setActive(null)} frameClassName="ol-sheet og-modal" maxWidthClass="max-w-md"
        footer={!readOnly && <div className="ol-actions">
          {active.reference || receipt || block ? <button type="button" onClick={() => setActive(null)}>Fechar</button> :
            <button className="ol-primary" type="button" onClick={() => invoke(active)}>
              <Sparkles />{action} · {cost(active, form)}
            </button>}
        </div>}>
        <div className="og-meta"><span>{active.detail}</span><b>{balance} {unit}</b></div>
        {favorite && <button className="og-reset" type="button" aria-pressed={favorites?.includes(active.name)}
          onClick={() => favorite(active.name)}><Star size={16} fill={favorites?.includes(active.name) ? "currentColor" : "none"} />
          {favorites?.includes(active.name) ? "Remover dos favoritos" : "Favoritar"}</button>}
        <Seal art={active} spent={!!receipt || used.includes(active.name)} />
        {active.forms.length > 1 && !receipt && <div className="og-forms">
          {active.forms.map(({ label }, i) => <button type="button" key={label} aria-pressed={i === form}
            onClick={() => setForm(i)}>{label === "Determinação" ? "PD" : label === "Vida" ? "PV" : label}</button>)}
        </div>}
        {active.kind === "Ritual" ? <OrdemRitualDescription text={active.forms[form].text} />
          : <p className="whitespace-pre-wrap">{renderCompendiumRuleText(active.forms[form].text)}</p>}
        <div className="og-trace" role="status">
          {receipt ? <>
            <strong>{active.kind === "Ritual" ? beta ? "Runa apagada" : "Ritual conjurado" : "Efeito ativado"}</strong>
            {receipt.map(line => <span key={line}>{line}</span>)}
          </> : <>
            {!active.reference && active.circle && <>
              <span>Ocultismo {check.formula} · DT {20 + active.forms[form].cost}</span>
              <small>Falha · −{active.forms[form].cost} {stats.determination ? "PD adicionais" : "SAN. Por 5 ou mais, −1 SAN máxima."}</small>
            </>}
            {active.reference && <span>Consulta · Resolva os efeitos e custos na mesa.</span>}
            {active.once && !block && <span>Uma vez por {active.once}</span>}
            {block && <strong>{block}</strong>}
          </>}
        </div>
      </Modal>
    </div>, host)}
  </section>;
}
