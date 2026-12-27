import { useState, type CSSProperties } from "react";
import type { Effect } from "./ordemEffects";
import type { Bag } from "./ordemInventory";
import { OrdemCombat } from "./OrdemCombat";
import { createPortal } from "react-dom";
import { OrdemRollModal, Ritual, vertices } from "./OrdemRollModal";
import { pool, normalizeSkill as normalize, type Edition } from "./ordemRoll";
import { ChevronDown, Dices, Search, Star } from "lucide-react";
import { ORDEM_ATTRIBUTES, ORDEM_SKILLS, ORDEM_SKILL_ATTRIBUTE } from "@/lib/systems/ordem";
import { getOrdemRitualSymbolSrc } from "@/lib/systems/ordemAssets";
import { useStress } from "./stress";
import "./ordem-skills.css";

type Surface = {
  host: HTMLElement | null;
  skin: React.HTMLAttributes<HTMLDivElement>;
};
export const vigiliaAttributes = [
  { key: "fis", label: "Físico", short: "FÍS" },
  { key: "men", label: "Mente", short: "MEN" },
  { key: "emo", label: "Emoção", short: "EMO" },
];
const vigiliaSkills = {
  fis: ["Acrobacia", "Atletismo", "Crime", "Furtividade", "Luta", "Pontaria", "Vigor"],
  men: ["Aptidão", "Bruxaria", "Inspecionar", "Medicina", "Metalurgia", "Percepção", "Sobrevivência"],
  emo: ["Animais", "Disciplina", "Enganação", "Intimidar", "Intuição", "Persuasão"],
};
export const betaList = Object.entries(vigiliaSkills)
  .flatMap(([attr, names]) => names.map(name => ({ name, attr })))
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
const baseList = ORDEM_SKILLS.map(name => ({ name: String(name), attr: ORDEM_SKILL_ATTRIBUTE[name] }));
export const legacyList = baseList.flatMap(skill => skill.name === "Pilotagem"
  ? ["Aérea", "Aquática", "Terrestre"].map(type => ({ ...skill, name: "Pilotagem · " + type }))
  : [skill]);

const example: Record<string, number> = {
  agi: 2, for: 1, int: 3, pre: 2, vig: 1, fis: 6, men: 10, emo: 8,
  Investigação: 10, Medicina: 5, Ocultismo: 10, Percepção: 5, Pontaria: 5, Reflexos: 5,
};
const betaExample: Record<string, number> = {
  ...example, Bruxaria: 8, Disciplina: 6, Inspecionar: 10, Medicina: 8, Percepção: 6, Pontaria: 6,
};
const dice = [4, 6, 8, 10, 12];

const rituals: Record<string, string> = {
  Conhecimento: "Aprimoramento Mental", Morte: "Âncora Temporal", Sangue: "Armadura de Sangue",
  Energia: "Chamas do Caos", Medo: "Cinerária",
};

export function useSkillSample(edition: Edition, effects: Effect[]) {
  const [samples, setSamples] = useState({ arquivo: example, vigilia: betaExample, legado: example });
  const empty = useStress() === "Vazio";
  const base = (key: string) => (empty ? undefined : samples[edition][key]) ?? (edition === "vigilia" ? 4 : 0);
  const value = (key: string) => Math.max(0, base(key) - effects.filter(e => e.attribute === key).length);
  const update = (key: string, n: number) =>
    setSamples(prev => ({ ...prev, [edition]: { ...prev[edition], [key]: n } }));
  return { value, update, base };
}

export function OrdemSkills({ edition, element, host, skin, bag, value, base, update, consumeCurse, part, onRoll, favorites, toggleFavorite }:
  Surface & ReturnType<typeof useSkillSample> & { edition: Edition; element: string; bag: Bag; consumeCurse?: () => void; part?: "attributes" | "skills"; onRoll?: Parameters<typeof OrdemRollModal>[0]["onRoll"]; favorites?: string[]; toggleFavorite?: (skill: string) => void }) {
  const [compact, setCompact] = useState(false);
  const symbol = getOrdemRitualSymbolSrc(rituals[element], element);
  const style = { "--ritual": `url("${symbol}")` } as CSSProperties;
  const surface = { host, skin: { ...skin, style: { ...skin.style, ...style } } };
  const [converted, setConverted] = useState(false);
  return <>
    <section className="ol-sheet os-panel" aria-label={part === "skills" ? "Perícias" : part === "attributes" ? "Atributos" : "Atributos e perícias"}
      data-layout={compact ? "linha" : "ritual"} style={style}>
      <SkillIndex part={part} favorites={favorites} toggleFavorite={toggleFavorite} onRoll={onRoll} base={base} {...surface} convert={converted} setConvert={setConverted} compact={compact} toggle={() => setCompact(!compact)} key={edition} edition={edition} value={value}
        update={update} />
    </section>
    {!part && <OrdemCombat {...surface} consumeCurse={consumeCurse} bag={bag} edition={edition} value={value} convert={converted} />}
  </>;
}

function SkillIndex({ edition, value, base, convert, setConvert, update, compact, toggle, host, skin, part, onRoll, favorites, toggleFavorite }: Surface & {
  part?: "attributes" | "skills";
  favorites?: string[];
  toggleFavorite?: (skill: string) => void;
  onRoll?: Parameters<typeof OrdemRollModal>[0]["onRoll"];
  compact: boolean;
  toggle: () => void;
  edition: Edition;
  base: (key: string) => number;
  value: (key: string) => number;
  convert: boolean;
  setConvert: (next: boolean) => void;
  update: (key: string, n: number) => void;
}) {
  const stress = useStress();
  const beta = edition === "vigilia";
  const legacy = edition === "legado";
  const attrs = beta ? vigiliaAttributes : ORDEM_ATTRIBUTES;
  const list = beta ? betaList : legacy ? legacyList : baseList;
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const selected = attrs.find(a => a.key === filter);
  const q = normalize(query);
  const matching = list.filter(({ name, attr }) => (!selected || attr === selected.key) && normalize(name).includes(q));
  const initial = beta ? betaExample : example;
  const ordered = favorites ? [...matching].sort((a, b) => Number(favorites.includes(b.name)) - Number(favorites.includes(a.name))) : matching;
  const visible = part || all || selected || q ? ordered :
    [...matching].sort((a, b) => (initial[b.name] ?? 0) - (initial[a.name] ?? 0)).slice(0, 6);

  function picker(key: string, label: string, attribute = false) {
    const choices = beta ? dice : attribute ? [0, 1, 2, 3, 4, 5] : [0, 5, 10, 15];
    return <select aria-label={label} value={base(key)} disabled={stress === "Vazio"}
      onChange={e => update(key, Number(e.target.value))}>
      {choices.map(n => <option key={n} value={n}>{beta ? "d" : attribute ? "" : "+"}{n}</option>)}
    </select>;
  }

  const [target, setTarget] = useState<{ attr: string; name?: string } | null>(null);
  const attribute = attrs.find(a => a.key === target?.attr);

  return <div className="os-grid" data-part={part}>
    {part !== "skills" && <div className="os-diagram">
      <header><strong>Atributos</strong>
        <button type="button" onClick={toggle}>{compact ? "Ver ritual" : "Ver em linha"}</button>
      </header>
      <div className="os-attrs">
        {!compact && <Ritual edition={edition} selected={selected?.key} />}
        {attrs.map(a => <button type="button" key={a.key}
          style={compact ? undefined : { left: vertices[a.key][0] / 2.4 + "%", top: vertices[a.key][1] / 2.4 + "%" }} aria-pressed={selected === a}
          aria-label={a.label + " " + (beta ? "d" : "") + value(a.key)}
          onClick={() => setFilter(selected === a ? "" : a.key)}>
          <b>{beta && "d"}{value(a.key)}</b><span>{beta ? a.label : a.short}</span>
        </button>)}
      </div>
      {selected && <div className="os-edit">{selected.label}{base(selected.key) !== value(selected.key) && " (base)"}{picker(selected.key, selected.label, true)}
        <button type="button" className="os-roll" aria-haspopup="dialog" aria-label={`Rolar ${selected.label}`}
          onClick={() => setTarget({ attr: selected.key })}><Dices size={16} />Rolar</button>
        <button type="button" onClick={() => setFilter("")}>Limpar</button></div>}
      {!selected && <p>Toque no atributo para filtrar</p>}
    </div>}
    {part !== "attributes" && <div className="os-list">
      <header><strong>Perícias</strong>
        <label><Search size={16} aria-hidden /><input type="search" aria-label="Buscar perícia"
          placeholder="Buscar" value={query} onChange={e => setQuery(e.target.value)} /></label>
      </header>
      {legacy && <label className="os-convert"><input type="checkbox" checked={convert}
        onChange={e => setConvert(e.target.checked)} />Trocar cada d20 extra por +3</label>}
      <ul className={part === "skills" ? "chronicle-scroll" : undefined}>
        {visible.map(({ name, attr }) => <li key={name}>
          {toggleFavorite && <button type="button" className="os-favorite" aria-label={`Favoritar ${name}`}
            aria-pressed={favorites?.includes(name) ?? false} onClick={() => toggleFavorite(name)}>
            <Star size={15} fill={favorites?.includes(name) ? "currentColor" : "none"} aria-hidden />
          </button>}
          <small>{attrs.find(a => a.key === attr)?.short}</small>
          <button type="button" className="os-skill" aria-label={`Rolar ${name}`} aria-haspopup="dialog"
            onClick={() => setTarget({ name, attr })}>
            <Dices size={15} />{name}{name === "Profissão" && stress === "Texto Longo" && " · Perita em documentoscopia forense"}
            <span>{pool(edition, value(attr), value(name), convert ? value(attr) - 1 : 0).formula}</span>
          </button>
          {picker(name, name)}
        </li>)}
      </ul>
      {!visible.length && <p role="status">Nenhuma perícia encontrada.</p>}
      {!part && !selected && !q && <button className="os-more" type="button" aria-expanded={all} onClick={() => setAll(!all)}>
        {all ? "Recolher" : `Ver todas as ${list.length} perícias`} <ChevronDown size={14} aria-hidden />
      </button>}
    </div>}
    {host && target && attribute && createPortal(
      <div {...skin}>
        <OrdemRollModal onRoll={onRoll} edition={edition} attribute={attribute} skill={target.name}
          skills={list} attrs={attrs} value={value} convert={convert} close={() => setTarget(null)} />
      </div>, host)}
  </div>;
}
