import {useGamma,GammaTest} from "../character/GammaPanel";
import {aptitudeFields,skills,legacySkills,skillCap,tier,grades} from "../character/gamma";
import { skillDice, bonus, checkBonus } from "./ordemBonuses";
import { fieldReflexes, type ActivePower } from "./ordemPowers";
import { needsTraining, orderStudySkills, skillCatalog, trainingLevels } from "./ordemSkillCatalog";
import { betaList, vigiliaAttributes } from "./ordemVigilia";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Effect } from "./ordemEffects";
import type { Bag } from "./ordemInventory";
import { OrdemTraces } from "./OrdemTraces";
import { OrdemCombat } from "./OrdemCombat";
import { createPortal } from "react-dom";
import { OrdemRollModal, Ritual, vertices, type OrdemRollRecord, type SpecialistEffort } from "./OrdemRollModal";
import { pool, normalizeSkill as normalize, type Edition } from "./ordemRoll";
import {
  Anvil, Atom, BadgeCheck, BicepsFlexed, BookOpen, Brain, BriefcaseBusiness, Car, ChevronDown,
  Compass, Crosshair, Dices, Drama, Eye, EyeOff, Feather, Flame, Footprints, Handshake,
  HeartPulse, History, KeyRound, Laptop, List, Pentagon, Newspaper, Palette, PawPrint, Plane, ScanEye, Search,
  Shield, Ship, Sparkles, Star, Swords, Target, Wrench, Zap, type LucideIcon,
} from "lucide-react";
import { ORDEM_ATTRIBUTES } from "@/lib/systems/ordem";
import { getOrdemRitualSymbolSrc } from "@/lib/systems/ordemAssets";
import { useStress } from "./stress";
import { LegadoSkillFields } from "./LegadoSkillFields";
import { LEGADO_SKILLS, scenarioSeed, skillFace } from "./legadoPlaytest";
import "./ordem-skills.css";

type Surface = {
  host: HTMLElement | null;
  skin: React.HTMLAttributes<HTMLDivElement>;
};
export const skillIcons: Record<string, LucideIcon> = {
  Acrobacia: Feather, Adestramento: PawPrint, Animais: PawPrint, Aptidão: Wrench,
  Artes: Palette, Atletismo: Footprints, Atualidades: Newspaper, Bruxaria: Sparkles,
  Ciências: Atom, Crime: KeyRound, Diplomacia: Handshake, Disciplina: Shield,
  Enganação: Drama, Fortitude: Shield, Furtividade: EyeOff, Iniciativa: Zap,
  Inspecionar: Search, Intimidação: Flame, Intimidar: Flame, Intuição: Brain,
  Investigação: Search, Luta: Swords, Medicina: HeartPulse, Metalurgia: Anvil,
  Ocultismo: ScanEye, Percepção: Eye, Persuasão: Handshake, Pilotagem: Car,
  "Pilotagem · Aérea": Plane, "Pilotagem · Aquática": Ship, "Pilotagem · Terrestre": Car,
  Pontaria: Crosshair, Profissão: BriefcaseBusiness, Reflexos: Zap, Religião: BookOpen,
  Sobrevivência: Compass, Tática: Target, Tecnologia: Laptop, Vigor: BicepsFlexed, Vontade: Brain,
};

type IndexOptions = {
  legadoCheck?: Parameters<typeof OrdemRollModal>[0]["legadoCheck"];
  blocked?: string[];
  available?: Parameters<typeof OrdemCombat>[0]["available"];
  studyElement?: string;
  entendido?: string[];
  specialist?: SpecialistEffort;
  scarDanger?: string;
  empenho?: Parameters<typeof OrdemRollModal>[0]["empenho"];
  activePowers?: ActivePower[];
  readOnly?: boolean;
  recent?: string[];
  quickRoll?: string;
  clearQuickRoll?: () => void;
  quickSkill?: string;
  part?: "attributes" | "skills";
  startCompact?: boolean;
  favorites?: string[];
  toggleFavorite?: (skill: string) => void;
  onRoll?: Parameters<typeof OrdemRollModal>[0]["onRoll"];
  lastRoll?: OrdemRollRecord;
  attributeFilter?: string;
  changeFilter?: (key: string) => void;
};

export { vigiliaAttributes } from "./ordemVigilia";
export { skillCatalog };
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

export function ritualStyle(element: string) {
  const symbol = getOrdemRitualSymbolSrc(rituals[element], element);
  return symbol ? { "--ritual": `url("${symbol}")` } as CSSProperties : {};
}

export function useSkillSample(edition: Edition, effects: Effect[], activePowers: ActivePower[] = [], study = false, blocked: string[] = []) {
  const stress = useStress();
  const [samples, setSamples] = useState<Record<Edition, Record<string, number>>>(() => ({
    arquivo: study ? { ...example, for: 2 } : example, vigilia: betaExample,
    legado: {
      ...example, ...scenarioSeed(stress).attrs,
      ...Object.fromEntries(LEGADO_SKILLS.map(skill => [skill.name, skill.training])),
    },
  }));
  const [fixed, setFixed] = useState<Record<string, number>>({});
  const empty = stress === "Vazio";
  const fixedBonus = (name: string) => edition === "legado" && !empty ? fixed[name] ?? 0 : 0;
  const setFixedBonus = (name: string, amount: number) => setFixed(prev => ({ ...prev, [name]: amount }));
  const base = (key: string) => (empty || blocked.includes(key) ? undefined : samples[edition][key]) ?? (edition === "vigilia" ? 4 : 0);
  const value = (key: string) => fixedBonus(key) + Math.max(0, base(key) - effects.filter(e => e.attribute === key).length +
    (key === "Reflexos" ? fieldReflexes(activePowers) : ORDEM_ATTRIBUTES.some(a => a.key === key) ? bonus(activePowers, [key]) : 0));
  const update = (key: string, n: number) =>
    setSamples(prev => ({ ...prev, [edition]: { ...prev[edition], [key]: n } }));
  return { value, update, base, activePowers, fixedBonus, setFixedBonus };
}

export function OrdemSkills({ omitCombat, includeCombat, combatActions, quickAttack, clearAttack, edition, element, host, skin, bag, value, base, update, consumeCurse, ...options }:
  Surface & Pick<ReturnType<typeof useSkillSample>, "value" | "update" | "base"> & IndexOptions & {
    omitCombat?: boolean; includeCombat?: boolean; combatActions?: React.ReactNode; quickAttack?: string; clearAttack?: () => void;
    edition: Edition; element: string; bag: Bag; consumeCurse?: () => void;
  }) {
  const { part } = options;
  const [compact, setCompact] = useState(options.startCompact ?? false);
  const style = options.studyElement ? { "--ritual": "var(--seal)" } as CSSProperties : ritualStyle(element);
  const surface = { host, skin: { ...skin, style: { ...skin.style, ...style } } };
  return <>
    <section className="ol-sheet os-panel" aria-label={part === "skills" ? "Perícias" : part === "attributes" ? "Atributos" : "Atributos e perícias"}
      data-layout={compact ? "linha" : "ritual"} style={style}>
      <SkillIndex {...options} showEmblem={!("--ritual" in style)} base={base} {...surface} compact={compact} toggle={() => setCompact(!compact)} key={edition} edition={edition} value={value}
        update={update} />
    </section>
    {!omitCombat && (!part || includeCombat) && <OrdemCombat legadoCheck={options.legadoCheck} available={options.available} studyElement={options.studyElement} actions={combatActions} quickAttack={quickAttack} clearAttack={clearAttack} activePowers={options.activePowers} {...surface} consumeCurse={consumeCurse} bag={bag} edition={edition} value={value} />}
  </>;
}

function SkillIndex({ legadoCheck, blocked, studyElement, specialist, entendido, scarDanger, empenho, activePowers = [], showEmblem, edition, value, base, update, compact, toggle, host, skin,
  part, readOnly, recent, quickRoll, clearQuickRoll, quickSkill, onRoll, lastRoll, favorites, toggleFavorite, attributeFilter, changeFilter }: Surface & IndexOptions & {
  showEmblem: boolean;
  compact: boolean;
  toggle: () => void;
  edition: Edition;
  base: (key: string) => number;
  value: (key: string) => number;
  update: (key: string, n: number) => void;
}) {
  const [localLastRoll, setLocalLastRoll] = useState<OrdemRollRecord>();
  const stress = useStress();
  const beta = edition === "vigilia";
  const skillValue = (name: string) => value(name) + checkBonus(activePowers, name);
  const { attrs, list:catalog } = skillCatalog(edition);
  const gamma=useGamma();
  const [selectedAttrs,pick]=useState<Record<string,string>>({});
  const list=gamma?[...skills,...legacySkills.filter(s=>Object.hasOwn(gamma.values,s.name))]:catalog;
  const [localFilter, setLocalFilter] = useState("");
  const filter = attributeFilter ?? localFilter;
  const setFilter = changeFilter ?? setLocalFilter;
  const [aptitude, specialize] = useState("");
  const [expanded, setExpanded] = useState("");
  const layoutLabel = compact ? "Ver ritual" : "Ver em linha";
  const LayoutIcon = compact ? Pentagon : List;
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const selected = attrs.find(a => a.key === filter);
  const q = normalize(query);
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [recentOnly, setRecentOnly] = useState(false);
  const [trained, setTrained] = useState(false);
  const matching = list.filter(({ name, attr }) => (!selected || (gamma ? selectedAttrs[name] || attr : attr) === selected.key) &&
    (!recentOnly || recent?.includes(name)) && (!favoriteOnly || favorites?.includes(name)) && (!trained || (gamma ? value(name) : base(name)) > (beta ? 4 : 0)) && normalize(name).includes(q));
  const filters = [selected, q, favoriteOnly, recentOnly, trained].filter(Boolean).length;
  function clearFilters() {
    setFilter(""); setQuery(""); setFavoriteOnly(false); setRecentOnly(false); setTrained(false);
  }
  const initial = beta ? betaExample : example;
  const legadoList = !!legadoCheck && part === "skills";
  const ordered = legadoList && recentOnly ? orderStudySkills(matching, base, recent)
    : studyElement ? orderStudySkills(matching, base, recentOnly ? recent : undefined)
    : gamma ? matching.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    : favorites ? [...matching].sort((a, b) => Number(favorites.includes(b.name)) - Number(favorites.includes(a.name))
      || (legadoCheck ? base(b.name) - base(a.name) : 0))
    : matching;
  const grouped = !gamma && beta && part === "skills";
  const canCollapse = !part && !selected && !q && !trained && !recentOnly && !favoriteOnly;
  const visible = grouped ? attrs.flatMap(a => ordered.filter(skill => skill.attr === a.key))
    : !canCollapse || all ? ordered
    : studyElement ? ordered.slice(0, 6)
    : [...matching].sort((a, b) => (initial[b.name] ?? 0) - (initial[a.name] ?? 0)).slice(0, 6);

  function picker(key: string, label: string, attribute = false) {
    const choices = beta ? dice : attribute ? (edition==="legado" ? [0,1,2,3,4,5,6] : [0,1,2,3,4,5]) : [0, 5, 10, 15];
    if(gamma?.g.vocation==="Perito" && gamma.g.specialty===key) return <strong>Perito · d{value(key)}</strong>;
    const levels = studyElement && !attribute ? trainingLevels : null;
    return <select aria-label={label} title={levels?.[base(key) / 5]} value={base(key)} disabled={readOnly || stress === "Vazio" || blocked?.includes(key)}
      onChange={e => update(key, Number(e.target.value))}>
      {choices.map(n => <option key={n} disabled={!!gamma && n>(attribute?(gamma.m.level<6?10:12):skillCap(tier(gamma.m.level),gamma.g.vocation==="Perito"&&gamma.g.specialty===key))} value={n}>{beta ? "d" : attribute ? "" : "+"}{n}{levels && " · " + levels[n / 5]}</option>)}
    </select>;
  }

  const [target, setTarget] = useState<{ attr: string; name?: string } | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const index = useRef<HTMLUListElement>(null);
  const gammaList = !!gamma && part === "skills";
  useEffect(() => {
    if (!gammaList && !studyElement && !legadoList) return;
    const input = search.current!, ul = index.current!;
    const focus = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey ||
        (event.target as HTMLElement)?.closest?.("input,select,textarea,[contenteditable],dialog") ||
        !input.getClientRects().length || document.querySelector('dialog[open], [role="dialog"]')) return;
      event.preventDefault();
      input.focus();
    };
    window.addEventListener("keydown", focus);
    if (!gammaList) return () => window.removeEventListener("keydown", focus);
    const measure = () => ul.toggleAttribute("data-more", ul.scrollHeight - ul.clientHeight - ul.scrollTop > 2);
    const observer = new ResizeObserver(measure);
    observer.observe(ul);
    ul.querySelectorAll("li").forEach(li => observer.observe(li));
    ul.addEventListener("scroll", measure);
    return () => {
      observer.disconnect();
      ul.removeEventListener("scroll", measure);
      window.removeEventListener("keydown", focus);
    };
  }, [gammaList, studyElement, legadoList, visible.length, expanded]);
  const requested = list.find(s => s.name === quickSkill);
  const attribute = attrs.find(a => a.key === (quickRoll || requested?.attr || target?.attr));

  return <div className="os-grid" data-part={part}>
    {part !== "skills" && <div className="os-diagram">
      <header><strong>Atributos</strong>
        {studyElement && <i className="op1-title" aria-hidden />}
        <button type="button" aria-label={layoutLabel} title={layoutLabel} onClick={toggle}>
          <LayoutIcon size={18} aria-hidden />
        </button>
      </header>
      <div className="os-attrs">
        {!compact && (studyElement ? <OrdemTraces element={studyElement} selected={selected?.key} />
          : <Ritual edition={edition} selected={selected?.key} showEmblem={showEmblem} />)}
        {attrs.map(a => <button type="button" key={a.key}
          style={compact ? undefined : { left: vertices[a.key][0] / 2.4 + "%", top: vertices[a.key][1] / 2.4 + "%" }} aria-pressed={selected === a}
          aria-label={a.label + " " + (beta ? "d" : "") + value(a.key)}
          onClick={() => {
            if (selected === a && !readOnly) setTarget({ attr: a.key });
            else setFilter(selected === a ? "" : a.key);
          }}>
          <b data-step={beta ? value(a.key) : undefined}>{value(a.key)}</b><span>{beta ? a.label : a.short}</span>
        </button>)}
      </div>
      {selected && <div className="os-edit">{selected.label}{base(selected.key) !== value(selected.key) && " (base)"}{picker(selected.key, selected.label, true)}
        <button type="button" className="os-roll" disabled={readOnly} aria-haspopup="dialog" aria-label={`Rolar ${selected.label}`}
          onClick={() => setTarget({ attr: selected.key })}><Dices size={16} />Rolar</button>
        <button type="button" onClick={() => setFilter("")}>Limpar</button></div>}
      {part && selected && <div className="omob-related">
        <h3>Perícias relacionadas</h3>
        {matching.map(({ name, attr }) => <button key={name} type="button" disabled={readOnly} onClick={() => setTarget({ name, attr })}>
          {name}<span>{beta ? <b data-step={skillValue(name)}>{skillValue(name)}</b> : "+" + skillValue(name)}</span><Dices size={17} aria-hidden />
        </button>)}
      </div>}
      {!selected && <p>Toque para filtrar{!readOnly && " · Toque de novo para rolar"}</p>}
      {studyElement && !target && !quickRoll && !requested && localLastRoll && <div className="op1-slip" role="status">
        <span>Último teste · DT {localLastRoll.difficulty}</span>
        <strong>{localLastRoll.label}</strong><b>{localLastRoll.total}</b>
        <span>{localLastRoll.outcome}</span>
      </div>}
    </div>}
    {part !== "attributes" && <div className="os-list">
      <header><strong>Perícias{(studyElement || legadoList) && <small aria-live="polite"> {matching.length}</small>}</strong>
        <label><Search size={16} aria-hidden /><input ref={search} type="search" aria-label="Buscar perícia"
          placeholder={gammaList || studyElement || legadoList ? "Buscar  /" : "Buscar"} value={query} onChange={e => setQuery(e.target.value)}
          onKeyDown={studyElement || legadoList ? e => {
            if (e.key === "Enter" && visible.length === 1 && !readOnly && !e.nativeEvent.isComposing) {
              e.preventDefault();
              setTarget(visible[0]);
            }
          } : undefined} /></label>
        {gammaList && query && <button className="gx-clear" aria-label="Limpar busca" onClick={()=>{setQuery("");search.current?.focus();}}>×</button>}
      </header>
      {studyElement && <>
        <div className="op1-scope" role="group" aria-label="Filtrar perícias">
          {Object.entries({ Todas: !trained && !favoriteOnly && !recentOnly, Treinadas: trained, Favoritas: favoriteOnly, Recentes: recentOnly })
            .map(([label, active]) => <button type="button" key={label} aria-pressed={active} onClick={() => {
              setTrained(label === "Treinadas");
              setFavoriteOnly(label === "Favoritas");
              setRecentOnly(label === "Recentes");
            }}>{label}</button>)}
        </div>
        {selected && <button type="button" className="op1-selected" onClick={() => setFilter("")}
          aria-label={"Remover filtro de " + selected.label}>{selected.label} ×</button>}
      </>}
      {part && <div className="omob-filter" data-filtered={trained || favoriteOnly}>
        <select aria-label="Filtrar por atributo" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">Todos</option>
          {attrs.map(a => <option key={a.key} value={a.key}>{a.label}</option>)}
        </select>
        <button type="button" aria-pressed={trained} onClick={() => setTrained(!trained)}>{beta ? "Acima de d4" : "Treinadas"}</button>
        <button type="button" aria-label="Somente favoritas" aria-pressed={!!favoriteOnly}
          onClick={() => setFavoriteOnly(!favoriteOnly)}><Star size={17} /></button>
        {legadoList && <button type="button" aria-label="Recentes" title="Perícias recentes" aria-pressed={recentOnly}
          onClick={() => setRecentOnly(!recentOnly)}><History size={17} aria-hidden /></button>}
      </div>}
      {part && (!!filters || (!legadoList && !!recent?.length)) && <div className="os-filter-summary">
        {!legadoList && !!recent?.length && <button type="button" aria-pressed={recentOnly}
          onClick={() => setRecentOnly(!recentOnly)}>Recentes</button>}
        {!!filters && <button type="button" onClick={clearFilters}>Limpar filtros ({filters})</button>}
      </div>}
      {gamma && part && <div className="gx-skill-summary">
        {attrs.map(a => <span key={a.key}>{a.short} <b>{value(a.key)}</b></span>)}
      </div>}
      {gammaList && selected && <button className="gx-filter" onClick={()=>setFilter("")}>Filtrando · {selected.label} ×</button>}
      {gammaList && !q && !selected && !!favorites?.length && <div className="gx-stars" aria-label="Favoritas">
        {ordered.filter(s=>favorites.includes(s.name)).map(({name,attr})=><button key={name} disabled={readOnly}
          onClick={()=>setTarget({name,attr:selectedAttrs[name] || attr})}>★ {name}</button>)}
      </div>}
      <ul ref={index} className={part ? "chronicle-scroll os-index" : undefined}>
        {visible.map(({ name, attr }, index) => {
          const chosen = selectedAttrs[name] || attr;
          const short = attrs.find(a => a.key === chosen)?.short;
          const { formula, faces, bonus, low } = pool(edition, skillDice(activePowers, value(chosen), chosen, true, name), skillValue(name));
          const Icon = skillIcons[name] ?? BadgeCheck;
          const favorite = favorites?.includes(name);
          const open = expanded === name;
          if (studyElement) return <li key={name} data-trained={base(name) > 0}>
            <button className="op1-pin" type="button" aria-label={"Favoritar " + name} aria-pressed={!!favorite}
              title={favorite ? "Remover das favoritas" : "Favoritar"} onClick={() => toggleFavorite?.(name)}>
              <Star size={16} fill={favorite ? "currentColor" : "none"} aria-hidden />
            </button>
            <button type="button" className="os-skill" aria-label={"Rolar " + name} aria-haspopup="dialog"
              title={name + " · " + formula} onClick={() => setTarget({ name, attr })}>
              <small>{short}</small>
              <strong>{name}{name === "Profissão" && stress === "Texto Longo" && " · Perita em documentoscopia forense"}
                {needsTraining(name, base(name)) && <em>Exige treino</em>}
              </strong>
              <span>{bonus === base(name) ? faces.length + "d20" + (low ? " ↓" : "") : formula}</span>
              <i aria-hidden />
            </button>
            <div className="op1-rank">
              <b aria-hidden>+{base(name)}</b><ChevronDown size={13} aria-hidden />{picker(name, name)}
            </div>
          </li>;
          if (legadoList) {
            const face = skillFace(name, chosen);
            const locked = blocked?.includes(name);
            return <li key={name} data-open={open} data-trained={base(name) > 0}>
              <button type="button" className="rlp-skill-roll" aria-label={"Rolar " + name} aria-haspopup="dialog"
                aria-description={formula} title={name + " · " + formula} disabled={readOnly} onClick={() => setTarget({ name, attr: chosen })}>
                <span className="rlp-psyche" data-skill={face} data-face={face} aria-hidden><span className="rlp-portrait" /></span>
                <strong>{favorite && <Star size={12} fill="currentColor" aria-label="Favorita" />}{name}</strong>
                <small>{short}</small>
                <span className="rlp-skill-dice">{faces.length}d20{low && "↓"}</span>
              </button>
              <button type="button" className="rlp-skill-rank" aria-label={"Ajustar " + name} title="Treino, bônus fixo e favorita" aria-description={formula}
                aria-expanded={open} onClick={() => setExpanded(open ? "" : name)}>
                <b>{bonus >= 0 && "+"}{bonus}</b><ChevronDown size={14} aria-hidden />
              </button>
              {open && <div className="os-training rlp-skill-fields">
                <LegadoSkillFields name={name} skills={legadoCheck.skills} locked={locked} disabled={readOnly || stress === "Vazio"} />
                <button type="button" aria-label={"Favoritar " + name} title="Favoritar" aria-pressed={!!favorite}
                  onClick={() => toggleFavorite?.(name)}>
                  <Star size={17} fill={favorite ? "currentColor" : "none"} aria-hidden />
                </button>
                {locked && <small>Treino vedado pela trilha</small>}
              </div>}
            </li>;
          }
          if (part) return <li key={name} data-step={gamma?skillValue(name):undefined} data-open={open} data-trained={base(name) > (beta ? 4 : 0)}>
            {grouped && visible[index - 1]?.attr !== attr && <h3 className="gamma-group">
              {attrs.find(a => a.key === attr)?.label}<b data-step={value(attr)}>{value(attr)}</b>
            </h3>}
            <button type="button" className="os-entry" aria-expanded={open}
              onClick={() => setExpanded(open ? "" : name)}>
              {favorite ? <Star size={17} fill="currentColor" aria-label="Favorita" /> : <Icon size={17} aria-hidden />}
              <span>{name}</span>
              {beta ? <span className="sr-only">{short} d{skillValue(name)}</span> : <><small>{short}</small>
                <b className="font-mono-num">+{skillValue(name)}</b></>}
            </button>
            {gamma&&<label className="gx-attr"><b data-step={value(chosen)}>{value(chosen)}</b>
              <select aria-label={"Atributo de "+name} value={chosen} onChange={e=>pick({...selectedAttrs,[name]:e.target.value})}>
              {attrs.map(a=><option key={a.key} value={a.key}>{a.short}</option>)}</select></label>}
            <button type="button" className="os-die" disabled={readOnly} aria-label={`Rolar ${name}`} title={`${name} · ${formula}`}
              aria-haspopup="dialog" onClick={() => setTarget({ name, attr:chosen })}>
              {beta ? <b data-step={skillValue(name)}>{skillValue(name)}</b> :
                <i aria-hidden style={{ maskImage: 'url("/images/ordem/icons/dices/d20.svg")' }} />}
            </button>
            {open && <div className="os-training">
              {gamma && name === "Aptidão" && <div className="gx-aptitude">
                <label>Especialidade<select value={aptitude} onChange={e => specialize(e.target.value)}>
                  <option value="">Geral</option>
                  {aptitudeFields.map(f => <option key={f}>{f}</option>)}
                </select></label>
                {aptitude && <label>Treino {picker("Aptidão · " + aptitude, "Dado de " + aptitude)}</label>}
              </div>}
              <label>{gamma?grades[(skillValue(name)-4)/2]:beta ? "Dado" : "Treino"}{picker(name, name)}</label>
              {gamma ? <button className="gx-roll-skill" type="button" disabled={readOnly} aria-haspopup="dialog"
                onClick={() => setTarget({ name, attr: chosen })}>Rolar · {name==="Aptidão" && aptitude ? "d"+value(chosen)+" + d"+value("Aptidão · "+aptitude) : formula}</button> :
                <span className="font-mono-num">{formula}</span>}
              <button type="button" aria-label={`Favoritar ${name}`} title="Favoritar" aria-pressed={favorite}
                onClick={() => toggleFavorite?.(name)}>
                <Star size={17} fill={favorite ? "currentColor" : "none"} aria-hidden />
              </button>
            </div>}
          </li>;
          return <li key={name}>
            <small>{short}</small>
            <button type="button" className="os-skill" aria-label={`Rolar ${name}`} aria-haspopup="dialog"
              onClick={() => setTarget({ name, attr })}>
              <Dices size={15} />{name}{name === "Profissão" && stress === "Texto Longo" && " · Perita em documentoscopia forense"}
              <span>{formula}</span>
            </button>
            {picker(name, name)}
          </li>;
        })}
      </ul>
      {!visible.length && <p role="status">{(studyElement || legadoList) && !q && !selected && !trained && (favoriteOnly || recentOnly)
        ? favoriteOnly ? "Marque a estrela de uma perícia para encontrá-la aqui." : "As perícias testadas nesta sessão aparecem aqui."
        : "Nenhuma perícia encontrada."}</p>}
      {studyElement && !visible.length && <button className="os-more" type="button" onClick={clearFilters}>Limpar filtros</button>}
      {canCollapse && <button className="os-more" type="button" aria-expanded={all} onClick={() => setAll(!all)}>
        {all ? "Recolher" : `Ver todas as ${list.length} perícias`} <ChevronDown size={14} aria-hidden />
      </button>}
    </div>}
    {host && (target || quickRoll || requested) && attribute && createPortal(
      <div {...skin}>
        {gamma?<GammaTest field={aptitude} attribute={attribute.key} skill={requested?.name??target?.name} close={()=>{setTarget(null);clearQuickRoll?.()}}/>:<OrdemRollModal legadoCheck={legadoCheck} studyElement={studyElement} specialist={specialist} entendido={entendido} scarDanger={scarDanger} empenho={empenho} activePowers={activePowers} lastRoll={lastRoll ?? localLastRoll} onRoll={roll => {
          setLocalLastRoll(roll);
          onRoll?.(roll);
        }} edition={edition} attribute={attribute} skill={requested?.name ?? target?.name}
          skills={list} attrs={attrs} value={value} close={() => { setTarget(null); clearQuickRoll?.(); }} />}
      </div>, host)}
  </div>;
}
