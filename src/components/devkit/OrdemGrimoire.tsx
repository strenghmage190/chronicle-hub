import type { Impact } from "@/lib/systems/ordemImpact";
import { emptyImpact, impactType } from "@/lib/systems/ordemImpact";
import { OrdemTarget } from "./OrdemTarget";
import { useStudyField } from "./OrdemField";
import { useOrdemThrow } from "./OrdemThrow";
import {GammaInline} from "../character/GammaInline";
import { elementChoice, elements, powerElement, prepareArt } from "./ordemCatalogEffects";
import { ritualRule, skillDice, bonus, activeEffect, bonusSummary, effectChoices, checkBonus, type BonusSource, type EffectTarget } from "./ordemBonuses";
import type { Weapon } from "./ordemCombat";
import { useId, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { BookOpen, LayoutGrid, List, Star, RotateCcw, Sparkles } from "lucide-react";
import { powerActivation, powerInfo } from "./ordemPowers";
import { OrdemPowerDetails } from "./OrdemPowerDetails";
import { OrdemConjurationResult, OrdemCostBadge, OrdemRitualOverview, type ConjurationBalance } from "./OrdemGrimoireDetails";
import { getOrdemElementTone } from "@/components/rpg/OrdemElementSymbol";
import { Modal } from "@/components/ui/Modal";
import { getOrdemElementCutoutSrc } from "@/lib/systems/ordemAssets";
import { artTheme, powerGroups, studyGrimoire } from "./ordemStudyGrimoire";
import { OrdemRollSeal } from "./OrdemRollSeal";
import { OrdemSigil } from "./OrdemSigil";
import { conjurationDifficulty, consultationReason, conjure, rollEffects, grimoire, restriction, type Art, type CastingStats } from "./ordemCasting";
import { ORDEM_ATTRIBUTES, calcOrdemRitualDt } from "@/lib/systems/ordem";
import { pool, normalizeSkill, rollOmen, type Edition } from "./ordemRoll";
import "./ordem-grimoire.css";

type Props = {
  extraArts?: Art[];
  catalogTools?: (powers: boolean, names: string[]) => ReactNode;
  aim?: string;
  studyElement?: string;
  weapons?: Weapon[];
  readOnly?: boolean;
  ritualDt?: number;
  payCast?: (patch: Partial<CastingStats>, cost: number, minimum: number) => void | Promise<void>;
  onConjure?: (label: string, receipt: ReturnType<typeof conjure>, repeat: boolean, aimed?: Impact) => void;
  edition: Edition;
  host: HTMLElement | null;
  skin: HTMLAttributes<HTMLDivElement>;
  startScene: () => void;
  testPowers?: CastingStats["activePowers"];
  stats: CastingStats;
  update: (patch: Partial<CastingStats>) => void;
  value: (key: string) => number;
  owned?: Art[];
  chapters?: Record<string, ReactNode>;
  powers?: boolean;
  fieldGuide?: boolean;
  favorites?: string[];
  favorite?: (name: string) => void;
};

function artElementStyle(art: Art) {
  const tone = getOrdemElementTone(art.detail.split(" · ")[0]);
  return tone ? { "--ordem-element-color": tone.color } as CSSProperties : undefined;
}

function Seal({ art, spent, element, broken }: { art: Art; spent: boolean; element?: string; broken?: boolean }) {
  if (element) return <div className="og-seal og-manifest" data-ritual={element} data-spent={spent}>
    {broken != null && <OrdemRollSeal element={element} broken={broken} />}
    <svg className="og-marks" viewBox="0 0 400 184" aria-hidden fill="none" stroke="currentColor" strokeLinecap="round">
      {[0, 1].map(side => <g key={side} transform={side ? "translate(400 0) scale(-1 1)" : undefined}>
        {element === "Medo" && <path d="M0 92Q112 7 200 8 M0 92Q119 172 200 176 M13 95Q87 31 143 37 M18 85Q80 139 136 145 M34 75L18 51M68 56L47 27M93 43L82 17" />}
        {element === "Sangue" && <path d="M127 86L83 74 64 53 18 44 0 20M108 82L70 100 46 97 0 143M83 74L76 28 58 10M65 52L35 74 22 71M70 100L77 139 59 180M76 139L107 149 114 169M40 102L19 99 8 67M96 56L89 39 100 22M105 110L92 125 97 147" strokeWidth="1.7" />}
        {element === "Morte" && <path d="M129 69C71 -46 -57 91 40 142C131 190 145 30 64 53C2 71 51 155 88 111C117 73 68 59 64 89 M129 80C83 -24 -45 86 42 139" />}
        {element === "Conhecimento" && <path d="M0 92H117 M16 92L74 34 132 92 74 150Z M42 92L74 60 106 92 74 124Z M74 15V169M26 72V49L39 55 59 30 M26 112V135L39 129 59 154 M10 87L5 92 10 97 M64 92L74 82 84 92 74 102Z" />}
        {element === "Energia" && <path d="M0 32L44 77 37 51 76 109 76 79 130 100M8 161L64 116 46 119 71 93M46 63L72 30 66 60 99 23M78 85L103 125 90 112 100 156" strokeWidth="2" />}
      </g>)}
      <g className="og-orbit">
        <circle cx="200" cy="92" r="85" strokeDasharray="4 5 1 4" />
        <circle cx="200" cy="92" r="78" strokeDasharray="64 5 2 13" />
      </g>
    </svg>
    <OrdemSigil kind={art.group || art.kind} name={art.name} glyph={art.glyph} />
  </div>;
  return <div className="og-seal" data-ritual={art.kind === "Ritual" ? getOrdemElementTone(art.detail.split(" · ")[0])?.label : undefined}
    data-power={art.kind !== "Ritual" || undefined} data-spent={spent} data-erased={spent && art.kind === "Ritual" && !art.circle}>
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

type GrimoireReceipt = {
  name: string; detail: string; label: string;
  result: ReturnType<typeof conjure>;
  balance: ConjurationBalance;
};

export function OrdemGrimoire({ extraArts, catalogTools, aim, testPowers, studyElement, payCast, weapons = [], ritualDt, onConjure, readOnly, edition, host, skin, stats, update, value, startScene, owned, chapters, powers, fieldGuide, favorites, favorite }: Props) {
  const [opened, setActive] = useState<Art | null>(null);
  const active = opened && (owned?.find(art => art.name === opened.name && art.detail === opened.detail) ?? opened);
  const theme = studyElement && active ? artTheme(active, studyElement) : undefined;
  const toss = useOrdemThrow(edition === "arquivo" ? theme : undefined);
  const [formLabel, setForm] = useState<string>();
  const form = Math.max(0, active?.forms.findIndex(option => option.label === formLabel) ?? 0);
  const [latest, setLatest] = useState<GrimoireReceipt>();
  const [aimed,setAimed]=useState(emptyImpact);
  const [showReceipt, setShowReceipt] = useState(false);
  const applying = useRef(false);
  const [castError, setCastError] = useState("");
  const beta = edition === "vigilia";
  const unit = stats.determination ? "PD" : "PE";
  const balance = stats.determination ? stats.pd : stats.pe;
  const [grid, setGrid] = useState(true);
  const [query, setQuery] = useState("");
  const [elementFilter, setElementFilter] = useState("");
  const [chapter, setChapter] = useState("Rituais");
  const panelId = useId();
  const tabs = chapters && ["Rituais", "Poderes", ...Object.keys(chapters)];
  const panel = tabs && { id: panelId, role: "tabpanel", "aria-labelledby": panelId + "-" + tabs.indexOf(chapter) };
  const [powerGroup, setPowerGroup] = useState("");
  const [filter, setFilter] = useState("");
  const field = useStudyField();
  const arts = studyElement && !owned ? studyGrimoire.map(art => {
    const prepared=prepareArt(art,stats);
    const delta=(field?.surcharge??0)-Number(!!field?.discounted(art.name));
    return !delta ? prepared : {...prepared, forms:prepared.forms.map(f=>f.cost?{...f,cost:Math.max(1,f.cost+delta)}:f)};
  }) : [...(owned ?? grimoire[edition])];
  if (extraArts) arts.push(...extraArts);
  const category = (art: Art) => art.group || (art.kind === "Poder" ? "Poder paranormal" : art.kind);
  const tags = (art: Art) => [category(art), art.branch, art.book, ...(favorites?.includes(art.name) ? ["Favoritos"] : []),
    getOrdemElementTone(art.detail.split(" · ")[0])?.label, ...(art.circle ? [art.circle + "º círculo"] : [])].filter((t): t is string => !!t);
  if (favorites) arts.sort((a,b) => Number(favorites.includes(b.name)) - Number(favorites.includes(a.name)));
  const filters = studyElement ? ["Ritual", "Poderes", "Habilidade", "Favoritos"]
    : Array.from(new Set(arts.flatMap(tags)));
  const browsingPowers = studyElement && filter === "Poderes";
  const visible = arts.filter(art => {
    if (chapters) return chapter === (art.kind === "Ritual" ? "Rituais" : "Poderes");
    const matches = browsingPowers ? art.kind !== "Ritual" && (!powerGroup || art.group === powerGroup)
      : studyElement && filter === "Habilidade" ? art.kind === "Habilidade"
      : !filters.includes(filter) || tags(art).includes(filter);
    return matches && (!elementFilter || tags(art).includes(elementFilter)) &&
      normalizeSkill([art.name, art.detail, art.group, art.book].join(" ")).includes(normalizeSkill(query));
  });
  const powerTitle = browsingPowers ? powerGroup || "Poderes" : filter === "Habilidade" ? "Habilidades" : "Poderes e habilidades";
  const sections = new Map<string, Art[]>();
  for (const art of visible) {
    const title = studyElement ? art.kind === "Ritual" ? "Rituais" : powerTitle
      : powers && !fieldGuide ? category(art) : "";
    if (!sections.has(title)) sections.set(title, []);
    sections.get(title)!.push(art);
  }
  const used = [...stats.used, ...(stats.turnUses ?? [])];
  const cost = (art: Art, index = 0) => {
    if (art.reference) {
      const passive = stats.activePowers?.some(e => e.passive && e.name === art.name.replace(/^NEX \d+% [-–—] /, ""));
      if (passive || (studyElement && powerInfo(art.forms[index].text).fields.get("Execução") === "Passivo")) return "Passivo";
      if (elementChoice(art)) return powerElement(art, stats) ?? "Escolher";
      const described = art.kind === "Ritual" ? undefined : powerInfo(art.forms[index].text).cost;
      return described?.match(/^\d+ (PE|PV|SAN|PD)\b/i)?.[0] ?? "Consultar";
    }
    const points = powerActivation(art, index, stats)?.cost ?? art.forms[index].cost;
    return points || !art.once ? `${points} ${unit}` : "1 uso";
  };
  const selected = active?.forms[form];
  const recent = active && latest?.name === active.name && latest.detail === active.detail ? latest : undefined;
  const receipt = showReceipt ? recent?.result : undefined;
  const casting = receipt?.test;
  const specialCast = theme && casting && rollOmen(casting.result, casting.rolls);
  const choiceKey = active && elementChoice(active);
  const passiveName = active && choiceKey === "resist" ? "Resistir a " + powerElement(active, stats) :
    active?.name.replace(/^NEX \d+% [-–—] /, "");
  const passive = stats.activePowers?.find(e => e.passive && passiveName === e.name);
  const consult = passive && active?.reference ? "Passivo aplicado · " + bonusSummary(passive) : active && selected && consultationReason(active, selected, stats);
  const sources: BonusSource[] = [["Ocultismo", value("Ocultismo")]];
  const checks = testPowers ?? stats.activePowers ?? [];
  const check = pool(edition, skillDice(checks, value("int"), "int", true, "Ocultismo"), value("Ocultismo") +
    checkBonus(checks, "Ocultismo", undefined, false, theme ? sources : undefined));
  const completedLabel = active?.kind === "Ritual" ? beta ? "Runa apagada" : "Ritual conjurado" : "Efeito ativado";
  const action = active?.kind === "Ritual" ? beta ? "Invocar" : "Conjurar" : active?.kind === "Relação" ? "Invocar" : "Ativar";
  const activation = active ? powerActivation(active, form, stats) : undefined;
  const power = activation?.info ?? (selected && active?.kind !== "Ritual" ? powerInfo(selected.text) : undefined);
  const visibleCost = selected?.costLabel ?? (active?.reference ? power?.cost ?? "Sob consulta" : `${activation?.cost ?? selected?.cost ?? 0} ${unit}`);
  const [choice, setChoice] = useState<EffectTarget>({});
  const choices = active && effectChoices(active);
  const eligible = weapons.filter(w => !choices?.melee || w.skill === "Luta");
  const weapon = choices?.weapon ? eligible.find(w => (w.key ?? w.name) === choice.weapon) ?? eligible[0] : undefined;
  const screen = active && ritualRule(active) === "Tela de Ruído" && selected?.label !== "Verdadeiro";
  const target = { vigor: value("vig"), reaction: !!screen && choice.reaction, lucky: choice.lucky, other: choice.other, weapon: weapon?.key ?? weapon?.name, weaponName: weapon?.name,
    attribute: choice.attribute ?? choices?.attributes[0] };
  const preview = active && activeEffect(active, form, activation, { ...target, other: false });
  const summary = preview && bonusSummary(preview);
  const block = active && !consult && ((field?.blocked && "Sem ação neste turno.") || restriction(active, form, stats) ||
    (choices?.weapon && !choice.other && !weapon && (choices.melee ? "Equipe uma arma corpo a corpo" : "Equipe uma arma")));
  const healing = receipt?.effects.find(item => item.resource === "PV");
  const drain = receipt?.effects.find(item => item.drain != null)?.drain;
  const [actualDamage, setActualDamage] = useState("");
  const amount = actualDamage === "" ? drain : Math.floor(Number(actualDamage) / 2);
  const gain = Math.max(0, Math.min(healing?.total ?? amount ?? 0, stats.pvMax - stats.pv));
  const canRepeat = receipt?.test && receipt.effects.length > 0 &&
    /sustentad|a cada (rodada|turno)|por (rodada|turno)/i.test([selected?.facts?.duration ?? active?.facts?.duration, selected?.text].join(" "));
  function repeatEffect() {
    if (!active || !recent || readOnly || !canRepeat || !receipt) return;
    const effects = rollEffects(active, form, sides => 1 + Math.floor(Math.random() * sides), bonus(stats.activePowers ?? [], ["maxDamage"]) > 0);
    const result = { ...receipt, patch: {}, restored: 0, effect: effects[0], effects, lines: effects.map(item => item.text) };
    setActualDamage("");
    setLatest({ ...recent, result });
    onConjure?.(active.name + " · " + recent.label, result, true, aimed);
  }
  function applyHealing() {
    if (!recent || !receipt || readOnly || !gain || receipt.patch.pv != null) return;
    const pv = stats.pv + gain;
    update({ pv });
    setLatest({ ...recent, result: { ...receipt, restored: gain, patch: { ...receipt.patch, pv } } });
  }
  async function invoke(art: Art) {
    if (readOnly || block || receipt || consult || applying.current) return;
    applying.current = true;
    setActualDamage("");
    const cost = art.forms[form].cost;
    const concentration = art.circle && field ? field.concentrate(cost) : null;
    if (concentration && !concentration.ok) {
      applying.current=false;
      setCastError(concentration.line+" · ritual perdido · −"+cost+" "+unit);
      return;
    }
    const next = conjure(art, form, stats, check, sides => 1 + Math.floor(Math.random() * sides), target);
    if (concentration) next.lines.unshift(concentration.line);
    const price = next.test && next.failure && field ? field.price("int") : 0;
    if (price) {
      const loss = Math.min(price,next.patch.san??stats.san);
      next.patch.san = (next.patch.san??stats.san)-loss;
      next.expenses.push({amount:loss,resource:"SAN · maldição"});
      next.lines.push("Preço da maldição · −"+loss+" SAN");
    }
    const paid = balance - ((unit === "PE" ? next.patch.pe : next.patch.pd) ?? balance);
    setCastError("");
    if (payCast && paid > 0) {
      try {
        await payCast(next.patch, paid, art.kind === "Ritual" ? art.forms[0].cost : activation?.cost ?? art.forms[0].cost);
      } catch (error) {
        applying.current = false;
        setCastError(error instanceof Error && !("code" in error) ? error.message : "Não foi possível pagar a conjuração.");
        return;
      }
    } else update(next.patch);
    if (next.test) onConjure?.(art.name + " · " + art.forms[form].label, next, false, aimed);
    setLatest({
      name: art.name, detail: art.detail, label: next.power?.linked ? "Afinidade · " + stats.affinity : next.power ? "Normal" : art.forms[form].label, result: next,
      balance: { before: balance, after: (unit === "PE" ? next.patch.pe : next.patch.pd) ?? balance, resource: unit },
    });
    if (next.test) toss.start(next.test.faces, next.test.rolls, next.test.bonus, sources);
    setShowReceipt(true);
  }

  return <section data-study={studyElement || undefined} className={owned ? "og-panel" : "ol-sheet og-panel"} aria-label="Rituais, poderes e habilidades">
    {!owned && <header><BookOpen size={18} />{chapters ? "Grimório" : powers ? "Poderes e habilidades" : beta ? "Livro da Vigília" : edition === "legado" ? "Exemplos da bancada" : "Grimório"}
      {chapters && !chapters[chapter] && <small className="rlp-samples">Exemplos</small>}
      <b>{balance} {unit}</b>
    </header>}
    {tabs && <div className="rlp-chapters" role="tablist" aria-label="Seções do grimório">
      {tabs.map((name, i) => <button key={name} id={panelId + "-" + i} role="tab" aria-controls={panelId}
        type="button" aria-selected={chapter === name} tabIndex={chapter === name ? 0 : -1}
        onClick={() => setChapter(name)} onKeyDown={event => {
          const next = event.key === "ArrowRight" ? (i + 1) % tabs.length
            : event.key === "ArrowLeft" ? (i + tabs.length - 1) % tabs.length
            : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
          if (next === null) return;
          event.preventDefault();
          setChapter(tabs[next]);
          event.currentTarget.parentElement?.querySelectorAll("button")[next].focus();
        }}>{name}</button>)}
    </div>}
    {!chapters?.[chapter] && catalogTools?.(chapter === "Poderes" || !!browsingPowers || filter === "Habilidade" || filter.startsWith("Poder"), arts.map(a => a.name))}
    {chapters?.[chapter] && <div {...panel}>{chapters[chapter]}</div>}
    {studyElement && <div className="og-tabs" role="group" aria-label="Tipo de registro">
      {["", ...filters].map((tag, i) =>
        <button key={tag} type="button" aria-pressed={filter === tag} onClick={() => { setFilter(tag); setPowerGroup(""); }}>
          {["Todos", "Rituais", "Poderes", "Habilidades", "Favoritos"][i]}
        </button>)}
    </div>}
    {browsingPowers && <div className="og-tabs og-families" role="group" aria-label="Categoria de poder">
      {[["", "Todas"], ...powerGroups].map(([group, label]) =>
        <button key={group} type="button" aria-pressed={powerGroup === group} onClick={() => setPowerGroup(group)}>
          {label}
        </button>)}
    </div>}
    {favorite && <input type="search" className="og-search" placeholder={powers ? "Buscar poderes" : "Buscar no grimório"} aria-label={powers ? "Buscar poderes" : "Buscar no grimório"} value={query} onChange={e => setQuery(e.target.value)} />}
    {!arts.length && <p>{powers ? "Nenhum poder registrado." : "Nenhum ritual registrado."} Abra o Compêndio para começar.</p>}
    {favorite && arts.length > 0 && <div className="ordem-art-filter">
      {studyElement ? <select aria-label="Filtrar por elemento" value={elementFilter} onChange={e => setElementFilter(e.target.value)}>
        <option value="">Todos os elementos</option>
        {["Medo", ...elements].map(name => <option key={name}>{name}</option>)}
      </select> : <select aria-label={powers ? "Filtrar poderes" : "Filtrar grimório"} value={filter} onChange={event => setFilter(event.target.value)}>
        <option value="">Todos os registros</option>
        {filters.map(tag => <option key={tag}>{tag}</option>)}
      </select>}
      <button type="button" aria-label={grid ? "Ver lista" : "Ver grade"} onClick={() => setGrid(!grid)}>
        {grid ? <List size={18} /> : <LayoutGrid size={18} />}
      </button>
    </div>}
    {Array.from(sections, ([title, entries]) => <div key={title} {...panel}>
      {title && <h3 className="og-category">{title}<span>{entries.length}</span></h3>}
      <ul data-grid={grid && !!favorite}>
      {entries.map(art => <li key={art.name + art.detail} className={studyElement ? "og-entry" : undefined}
        data-element={studyElement && artTheme(art, studyElement)} style={artElementStyle(art)}>
        <button type="button" aria-haspopup="dialog" data-used={used.includes(art.name)}
          onClick={() => { setChoice({}); setActive(art); setAimed({...emptyImpact,type:impactType(art.facts?.damage ?? art.detail)}); setForm(undefined); setShowReceipt(false); applying.current = false; }}>
          {!fieldGuide && <OrdemSigil kind={art.group || art.kind} name={art.name} glyph={art.glyph} />}
          {fieldGuide ? <span className="gamma-effect"><strong>{art.name}</strong> <GammaInline text={art.forms[0].text || art.detail}/></span> :
          <span className={studyElement ? "og-name" : undefined}>{favorites?.includes(art.name) && <Star size={14} fill="currentColor" aria-label="Favorito" />}<small>{studyElement ? art.detail.split(" · ")[0] : powers ? art.branch || art.book || art.detail : art.group || art.kind}{art.circle && ` · ${art.circle}º círculo`}</small>{art.name}</span>}
          {chapters && art.kind === "Ritual" && <small className="rlp-cast-facts">
            {[art.forms[0].facts?.execution ?? art.facts?.execution, art.forms[0].facts?.range ?? art.facts?.range].filter(Boolean).join(" · ")}
          </small>}
          {(powerActivation(art, 0, stats)?.cost ?? art.forms[0].cost) > balance && !used.includes(art.name) && <small className="og-low">{unit} insuficientes</small>}
          {studyElement && <span aria-hidden className="og-verb">{art.reference || used.includes(art.name) ? "Consultar" : art.kind === "Ritual" ? "Conjurar" : "Ativar"} ↗</span>}
          <b>{used.includes(art.name) ? "Usado" : art.curse && stats.cursed ? "Pronto" : cost(art)}</b>
        </button>
      </li>)}
      </ul>
    </div>)}
    {!chapters && !!arts.length && !visible.length && <button className="og-reset" onClick={() => { setFilter(""); setPowerGroup(""); setElementFilter(""); setQuery(""); }}>Nenhum registro · Limpar filtros</button>}
    {(!chapters || visible.some(art => used.includes(art.name))) && !fieldGuide && !readOnly && used.length > 0 && <button className="og-reset" type="button" onClick={beta ? () => update({ used: [] }) : startScene}>
      <RotateCcw size={15} />{beta ? "Renovar usos da missão" : "Nova cena"}
    </button>}
    {active && selected && host && createPortal(<div {...skin} {...(theme && {
      className: "ordem-lab op1-state op1-grimoire", "data-element": theme,
    })} style={{ ...skin.style, ...artElementStyle(active),
      ...(theme && { "--seal": 'url("' + getOrdemElementCutoutSrc(theme, "light") + '")' }),
    }}>
      <Modal open title={active.name}
        eyebrow={[active.group || active.kind, active.circle && `${active.circle}º círculo`, getOrdemElementTone(active.detail.split(" · ")[0])?.label].filter(Boolean).join(" · ")}
        subtitle={receipt ? recent?.label : undefined}
        onClose={() => { toss.finish(); setCastError(""); setActive(null); }} frameClassName="ol-sheet og-modal" maxWidthClass="max-w-md"
        footer={<div className="ol-actions">
          {castError && <p role="alert">{castError}</p>}
          {toss.skip ?? (readOnly || consult || receipt || block ? <button type="button" onClick={() => setActive(null)}>Fechar</button> :
            <button className="ol-primary" type="button" onClick={() => void invoke(active)}>
              <Sparkles />{action}{activation?.linked && " com afinidade"} · {cost(active, form)}
            </button>)}
        </div>}>
        {toss.stage ?? <>
        <span className="sr-only" role="status" aria-atomic="true">
          {toss.onTotal ? "" : receipt ? receipt.test
            ? `${receipt.test.result.outcome}. Total ${receipt.test.result.total}, DT ${receipt.test.dt}.`
            : completedLabel : ""}
        </span>
        {aim && !readOnly && !consult && !receipt && active.kind==="Ritual" &&
          <OrdemTarget key={aim} cid={aim} value={aimed} change={setAimed}/>}
        {receipt ? <>
          <Seal art={active} spent element={theme} broken={specialCast ? receipt.failure : undefined} />
          {drain != null && !readOnly && receipt.patch.pv == null && <label className="od-check">
            Dano efetivo para cura
            <input type="number" min={0} max={9999} value={actualDamage} placeholder={String(receipt.effect?.total)}
              onChange={e => setActualDamage(e.target.value)} />
          </label>}
          {field && receipt.lines[0]?.startsWith("Vontade ") && <p className="og-requirement">Concentração · {receipt.lines[0]}</p>}
          <OrdemConjurationResult sources={toss.sources} onTotal={toss.onTotal} studyElement={theme} edition={edition} receipt={receipt} completedLabel={completedLabel} balance={recent?.balance}
            ritualDt={ritualDt ?? (edition !== "vigilia" && stats.nex != null ? calcOrdemRitualDt(stats.nex, value("pre")) + bonus(checks, ["ritualDt"]) : undefined)}
            applyHealing={!readOnly && Number.isSafeInteger(gain) && gain && Number(actualDamage) <= 9999 && receipt.patch.pv == null ? applyHealing : undefined}
            repeat={!readOnly && canRepeat ? repeatEffect : undefined} />
          {receipt.restored > 0 && active.name === "Absorver Hemoglobina" &&
            <p className="og-requirement">+{receipt.restored} PV recuperados · {receipt.patch.pv} atuais</p>}
          {receipt.applied && bonusSummary(receipt.applied) && <p className="og-requirement">Efeito ativo · {bonusSummary(receipt.applied)}</p>}
          {receipt.power?.linked && <div className="og-requirement"><b>Afinidade aplicada · {receipt.power.element}</b>
            <p>{receipt.power.info.affinity}</p></div>}
          <details className="og-receipt-details">
            <summary>{active.kind === "Ritual" ? "Detalhes do ritual" : "Detalhes do efeito"}</summary>
            {active.kind === "Ritual"
              ? <OrdemRitualOverview art={active} index={form} />
              : power && <OrdemPowerDetails art={active} info={power} stats={stats} readOnly={readOnly} update={update} activation={activation} />}
          </details>
        </> : <>
          <div className="og-meta">
            {power && active.reference ? <div className="og-cost-status">
              {!passive && power.cost && <span className="og-cost-badge"><small>Custo</small><b>{power.cost}</b></span>}
              <span>{studyElement && !passive ? "Somente consulta" : passive || power.fields.get("Execução") === "Passivo" ? "Passivo" : choiceKey ? "Escolha de elemento" : "Consulta"}</span>
            </div> : <OrdemCostBadge label="Custo" cost={visibleCost} balance={`${balance} ${unit}`} />}
            {favorite && <button className="og-favorite" type="button" aria-pressed={favorites?.includes(active.name)}
              onClick={() => favorite(active.name)}><Star size={16} fill={favorites?.includes(active.name) ? "currentColor" : "none"} />
              {favorites?.includes(active.name) ? "Desfavoritar" : "Favoritar"}</button>}
          </div>
          {active.forms.length > 1 && <div className="og-forms" role="group" aria-label="Versão">
            {active.forms.map((option, i) => <button type="button" key={option.label} aria-pressed={i === form} onClick={() => setForm(option.label)}>
              <span>{option.label === "Determinação" ? "PD" : option.label}</span>
              {(!active.reference || option.costLabel) && <small className="font-mono-num">{option.costLabel ?? cost(active, i)}</small>}
            </button>)}
          </div>}
          <Seal art={active} spent={used.includes(active.name)} element={theme} />
          {choiceKey && <div className="og-target"><label>Elemento do poder
            <select disabled={readOnly} value={stats.powerElements?.[choiceKey] ?? ""}
              onChange={e => update({ powerElements: { ...stats.powerElements, [choiceKey]: e.target.value } })}>
              <option value="">Escolher elemento</option>
              {elements.map(element => <option key={element}>{element}</option>)}
              {choiceKey === "enhancement" && <option>Medo</option>}
            </select>
          </label></div>}
          {!consult && !readOnly && choices && (summary || choices.weapon) && <div className="og-target">
            <label>Aplicar bônus
              <select value={choice.other ? "other" : "self"} onChange={e => setChoice({ ...choice, other: e.target.value === "other" })}>
                <option value="self">Minha ficha</option><option value="other">Outro alvo · sem aplicar aqui</option>
              </select>
            </label>
            {screen && !choice.other && <label>Uso
              <select value={choice.reaction ? "reaction" : "shield"} onChange={e => setChoice({ ...choice, reaction: e.target.value === "reaction" })}>
                <option value="shield">PV temporários · cena</option>
                <option value="reaction">Reação · próximo dano</option>
              </select>
            </label>}
            {!choice.other && weapon && <label>Arma
              <select value={target.weapon} onChange={e => setChoice({ ...choice, weapon: e.target.value })}>
                {eligible.map(w => <option key={w.key ?? w.name} value={w.key ?? w.name}>{w.name}</option>)}
              </select>
            </label>}
            {!choice.other && choices.attributes.length > 0 && <label>Atributo
              <select value={target.attribute} onChange={e => setChoice({ ...choice, attribute: e.target.value })}>
                {ORDEM_ATTRIBUTES.filter(a => choices.attributes.includes(a.key)).map(a => <option key={a.key} value={a.key}>{a.label}</option>)}
              </select>
            </label>}
            {!choice.other && summary && <strong>{summary} · {preview?.duration}</strong>}
          </div>}
          {recent && (
            <div className="or-last-roll">
              <span>{power ? "Última ativação" : "Última conjuração"} <strong>{recent.label}</strong></span>
              <span>{recent.result.test && <><b className="font-mono-num">{recent.result.test.result.total}</b> · {recent.result.test.result.outcome}</>}
                {recent.result.expenses.length > 0 && <small>{recent.result.expenses.map(({ amount, resource }) => `−${amount} ${resource}`).join(" · ")}</small>}
                {!recent.result.test && !recent.result.expenses.length && completedLabel}
              </span>
            </div>
          )}
          {field && <div className="of-panel">
            {field.surcharge > 0 && !!selected?.cost && <small>Alquebrado · +1 {unit} no custo</small>}
            {field.discounted(active.name) && <small>Conjuração · −1 {unit}, mínimo 1</small>}
            {active.circle && field.concentrationBase > 0 && <small>Concentração · Vontade DT {field.concentrationBase+(selected?.cost??0)}. Falha consome o custo e interrompe o ritual.</small>}
          </div>}
          {active.kind === "Ritual"
            ? <OrdemRitualOverview art={active} index={form} />
            : power && <OrdemPowerDetails art={active} info={power} stats={stats} readOnly={readOnly} update={update} activation={activation} />}
          {!readOnly && !consult && active.circle && stats.activePowers?.some(e => e.bonuses?.lucky) && <label className="od-check">
            <input type="checkbox" checked={!!choice.lucky} onChange={e => setChoice({ ...choice, lucky: e.target.checked })} />
            Afortunado · rerrolar um 1 {stats.activePowers.some(e => e.bonuses?.lucky && e.affinity) ? "no teste e efeito" : "no efeito"}
          </label>}
          <div className="og-trace">
            {!consult && active.circle && <>
              <span>Ocultismo {check.formula} · <strong>DT de conjuração {conjurationDifficulty(selected)}</strong></span>
              {!!selected.cost && <small>{stats.determination
                ? `Falha · até ${selected.cost} PD adicionais.`
                : `Falha · até ${selected.cost} SAN. Por 5 ou mais, pode perder 1 SAN máxima.`}</small>}
            </>}
            {passive && active.reference ? <strong>{consult}</strong> : consult && !power && <span>Modo consulta · {consult}</span>}
            {!power && active.once && !block && <span>Uma vez por {active.once}</span>}
            {block && <strong>{block}</strong>}
          </div>
        </>}
        </>}
      </Modal>
    </div>, host)}
  </section>;
}
