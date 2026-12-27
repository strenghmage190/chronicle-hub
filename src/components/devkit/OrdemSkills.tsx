import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { ORDEM_ATTRIBUTES, ORDEM_SKILLS, ORDEM_SKILL_ATTRIBUTE } from "@/lib/systems/ordem";
import { useStress } from "./stress";
import "./ordem-skills.css";

type Edition = "arquivo" | "vigilia" | "legado";
const vigiliaAttributes = [
  { key: "fis", label: "Físico", short: "FÍS" },
  { key: "men", label: "Mente", short: "MEN" },
  { key: "emo", label: "Emoção", short: "EMO" },
];
const vigiliaSkills = {
  fis: ["Acrobacia", "Atletismo", "Crime", "Furtividade", "Luta", "Pontaria", "Vigor"],
  men: ["Aptidão", "Bruxaria", "Inspecionar", "Medicina", "Metalurgia", "Percepção", "Sobrevivência"],
  emo: ["Animais", "Disciplina", "Enganação", "Intimidar", "Intuição", "Persuasão"],
};
const betaList = Object.entries(vigiliaSkills)
  .flatMap(([attr, names]) => names.map(name => ({ name, attr })))
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
const baseList = ORDEM_SKILLS.map(name => ({ name: String(name), attr: ORDEM_SKILL_ATTRIBUTE[name] }));
const legacyList = baseList.flatMap(skill => skill.name === "Pilotagem"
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
const normalize = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export function OrdemSkills({ edition }: { edition: Edition }) {
  const [samples, setSamples] = useState({ arquivo: example, vigilia: betaExample, legado: example });
  return <SkillIndex key={edition} edition={edition} values={samples[edition]}
    update={(key, n) => setSamples(prev => ({ ...prev, [edition]: { ...prev[edition], [key]: n } }))} />;
}

function SkillIndex({ edition, values, update }: {
  edition: Edition;
  values: Record<string, number>;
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
  const [convert, setConvert] = useState(false);
  const selected = attrs.find(a => a.key === filter);
  const value = (key: string) => (stress === "Vazio" ? undefined : values[key]) ?? (beta ? 4 : 0);
  const q = normalize(query);
  const matching = list.filter(({ name, attr }) => (!selected || attr === selected.key) && normalize(name).includes(q));
  const initial = beta ? betaExample : example;
  const visible = all || selected || q ? matching :
    [...matching].sort((a, b) => (initial[b.name] ?? 0) - (initial[a.name] ?? 0)).slice(0, 6);

  function picker(key: string, label: string, attribute = false) {
    const choices = beta ? dice : attribute ? [0, 1, 2, 3, 4, 5] : [0, 5, 10, 15];
    return <select aria-label={label} value={value(key)} disabled={stress === "Vazio"}
      onChange={e => update(key, Number(e.target.value))}>
      {choices.map(n => <option key={n} value={n}>{beta ? "d" : attribute ? "" : "+"}{n}</option>)}
    </select>;
  }

  function test(attr: string, name: string) {
    const n = value(attr);
    const bonus = value(name);
    if (beta) return `d${n} + d${bonus}`;
    if (!n) return `2d20 ↓ +${bonus}`;
    return legacy && convert ? `1d20 +${bonus + 3 * (n - 1)}` : `${n}d20 +${bonus}`;
  }

  return <section className="ol-sheet os-panel" aria-label="Atributos e perícias">
    <header><strong>Atributos</strong><span>Filtrar por atributo</span></header>
    <div className="os-attrs">
      {attrs.map(a => <button type="button" key={a.key} aria-pressed={selected === a}
        aria-label={a.label + " " + (beta ? "d" : "") + value(a.key)}
        onClick={() => setFilter(selected === a ? "" : a.key)}>
        <b>{beta && "d"}{value(a.key)}</b><span>{beta ? a.label : a.short}</span>
      </button>)}
    </div>
    {selected && <div className="os-edit">{selected.label}{picker(selected.key, selected.label, true)}
      <button type="button" onClick={() => setFilter("")}>Limpar filtro</button></div>}
    <header><strong>Perícias</strong>
      <label><Search size={16} aria-hidden /><input type="search" aria-label="Buscar perícia"
        placeholder="Buscar" value={query} onChange={e => setQuery(e.target.value)} /></label>
    </header>
    {legacy && <label className="os-convert"><input type="checkbox" checked={convert}
      onChange={e => setConvert(e.target.checked)} />Trocar cada d20 extra por +3</label>}
    <ul>
      {visible.map(({ name, attr }) => <li key={name}>
        <small>{attrs.find(a => a.key === attr)?.short}</small>
        <span>{name}{name === "Profissão" && stress === "Texto Longo" && " · Perita em documentoscopia forense"}
          <output>{test(attr, name)}</output></span>
        {picker(name, name)}
      </li>)}
    </ul>
    {!visible.length && <p role="status">Nenhuma perícia encontrada.</p>}
    {!selected && !q && <button className="os-more" type="button" aria-expanded={all} onClick={() => setAll(!all)}>
      {all ? "Recolher" : `Ver todas as ${list.length} perícias`} <ChevronDown size={14} aria-hidden />
    </button>}
  </section>;
}
