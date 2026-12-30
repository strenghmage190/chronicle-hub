import {GammaInline} from "../character/GammaInline";
import { elementChoice, elements, powerElement } from "./ordemCatalogEffects";
import { ritualRule, skillDice, bonus, activeEffect, bonusSummary, effectChoices, checkBonus, type EffectTarget } from "./ordemBonuses";
import type { Weapon } from "./ordemCombat";
import { useRef, useState, type CSSProperties, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { BookOpen, LayoutGrid, List, Star, RotateCcw, Sparkles } from "lucide-react";
import { powerActivation, powerInfo } from "./ordemPowers";
import { OrdemPowerDetails } from "./OrdemPowerDetails";
import { OrdemConjurationResult, OrdemCostBadge, OrdemRitualOverview, type ConjurationBalance } from "./OrdemGrimoireDetails";
import { getOrdemElementTone } from "@/components/rpg/OrdemElementSymbol";
import { Modal } from "@/components/ui/Modal";
import { OrdemSigil } from "./OrdemSigil";
import { conjurationDifficulty, consultationReason, conjure, rollEffects, grimoire, restriction, type Art, type CastingStats } from "./ordemCasting";
import { ORDEM_ATTRIBUTES, calcOrdemRitualDt } from "@/lib/systems/ordem";
import { pool, normalizeSkill, type Edition } from "./ordemRoll";
import "./ordem-grimoire.css";

type Props = {
  weapons?: Weapon[];
  readOnly?: boolean;
  ritualDt?: number;
  payCast?: (patch: Partial<CastingStats>, cost: number, minimum: number) => void | Promise<void>;
  onConjure?: (label: string, receipt: ReturnType<typeof conjure>, repeat: boolean) => void;
  edition: Edition;
  host: HTMLElement | null;
  skin: HTMLAttributes<HTMLDivElement>;
  startScene: () => void;
  stats: CastingStats;
  update: (patch: Partial<CastingStats>) => void;
  value: (key: string) => number;
  owned?: Art[];
  powers?: boolean;
  fieldGuide?: boolean;
  favorites?: string[];
  favorite?: (name: string) => void;
};

function artElementStyle(art: Art) {
  const tone = getOrdemElementTone(art.detail.split(" · ")[0]);
  return tone ? { "--ordem-element-color": tone.color } as CSSProperties : undefined;
}

function Seal({ art, spent }: { art: Art; spent: boolean }) {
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

export function OrdemGrimoire({ payCast, weapons = [], ritualDt, onConjure, readOnly, edition, host, skin, stats, update, value, startScene, owned, powers, fieldGuide, favorites, favorite }: Props) {
  const [opened, setActive] = useState<Art | null>(null);
  const active = opened && (owned?.find(art => art.name === opened.name && art.detail === opened.detail) ?? opened);
  const [formLabel, setForm] = useState<string>();
  const form = Math.max(0, active?.forms.findIndex(option => option.label === formLabel) ?? 0);
  const [latest, setLatest] = useState<GrimoireReceipt>();
  const [showReceipt, setShowReceipt] = useState(false);
  const applying = useRef(false);
  const [castError, setCastError] = useState("");
  const beta = edition === "vigilia";
  const unit = stats.determination ? "PD" : "PE";
  const balance = stats.determination ? stats.pd : stats.pe;
  const [grid, setGrid] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const arts = [...(owned ?? grimoire[edition])];
  const category = (art: Art) => art.group || (art.kind === "Poder" ? "Poder paranormal" : art.kind);
  const tags = (art: Art) => [category(art), art.branch, art.book, ...(favorites?.includes(art.name) ? ["Favoritos"] : []),
    getOrdemElementTone(art.detail.split(" · ")[0])?.label, ...(art.circle ? [art.circle + "º círculo"] : [])].filter((t): t is string => !!t);
  if (favorites) arts.sort((a,b) => Number(favorites.includes(b.name)) - Number(favorites.includes(a.name)));
  const filters = Array.from(new Set(arts.flatMap(tags)));
  const visible = arts.filter(art => (!filters.includes(filter) || tags(art).includes(filter)) &&
    normalizeSkill([art.name, art.detail, art.group, art.book].join(" ")).includes(normalizeSkill(query)));
  const sections = new Map<string, Art[]>();
  for (const art of visible) {
    const title = powers && !fieldGuide ? category(art) : "";
    if (!sections.has(title)) sections.set(title, []);
    sections.get(title)!.push(art);
  }
  const used = [...stats.used, ...(stats.turnUses ?? [])];
  const cost = (art: Art, index = 0) => {
    if (art.reference) {
      const passive = stats.activePowers?.some(e => e.passive && e.name === art.name.replace(/^NEX \d+% [-–—] /, ""));
      if (passive) return "Passivo";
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
  const choiceKey = active && elementChoice(active);
  const passiveName = active && choiceKey === "resist" ? "Resistir a " + powerElement(active, stats) :
    active?.name.replace(/^NEX \d+% [-–—] /, "");
  const passive = stats.activePowers?.find(e => e.passive && passiveName === e.name);
  const consult = passive && active?.reference ? "Passivo aplicado · " + bonusSummary(passive) : active && selected && consultationReason(active, selected, stats);
  const check = pool(edition, skillDice(stats.activePowers ?? [], value("int")), value("Ocultismo") + checkBonus(stats.activePowers ?? [], "Ocultismo"));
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
  const block = active && !consult && (restriction(active, form, stats) ||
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
    onConjure?.(active.name + " · " + recent.label, result, true);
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
    const next = conjure(art, form, stats, check, sides => 1 + Math.floor(Math.random() * sides), target);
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
    if (next.test) onConjure?.(art.name + " · " + art.forms[form].label, next, false);
    setLatest({
      name: art.name, detail: art.detail, label: next.power?.linked ? "Afinidade · " + stats.affinity : next.power ? "Normal" : art.forms[form].label, result: next,
      balance: { before: balance, after: (unit === "PE" ? next.patch.pe : next.patch.pd) ?? balance, resource: unit },
    });
    setShowReceipt(true);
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
      {entries.map(art => <li key={art.name + art.detail} style={artElementStyle(art)}>
        <button type="button" aria-haspopup="dialog" data-used={used.includes(art.name)}
          onClick={() => { setChoice({}); setActive(art); setForm(undefined); setShowReceipt(false); applying.current = false; }}>
          {!fieldGuide && <OrdemSigil kind={art.group || art.kind} name={art.name} glyph={art.glyph} />}
          {fieldGuide ? <span className="gamma-effect"><strong>{art.name}</strong> <GammaInline text={art.forms[0].text || art.detail}/></span> :
          <span>{favorites?.includes(art.name) && <Star size={14} fill="currentColor" aria-label="Favorito" />}<small>{powers ? art.branch || art.book || art.detail : art.group || art.kind}{art.circle && ` · ${art.circle}º círculo`}</small>{art.name}</span>}
          {(powerActivation(art, 0, stats)?.cost ?? art.forms[0].cost) > balance && !used.includes(art.name) && <small className="og-low">{unit} insuficientes</small>}
          <b>{used.includes(art.name) ? "Usado" : art.curse && stats.cursed ? "Pronto" : cost(art)}</b>
        </button>
      </li>)}
      </ul>
    </div>)}
    {!!arts.length && !visible.length && <button className="og-reset" onClick={() => { setFilter(""); setQuery(""); }}>Nenhum registro · Limpar filtros</button>}
    {!fieldGuide && !readOnly && used.length > 0 && <button className="og-reset" type="button" onClick={beta ? () => update({ used: [] }) : startScene}>
      <RotateCcw size={15} />{beta ? "Renovar usos da missão" : "Nova cena"}
    </button>}
    {active && selected && host && createPortal(<div {...skin} style={{ ...skin.style, ...artElementStyle(active) }}>
      <Modal open title={active.name}
        eyebrow={[active.group || active.kind, active.circle && `${active.circle}º círculo`, getOrdemElementTone(active.detail.split(" · ")[0])?.label].filter(Boolean).join(" · ")}
        subtitle={receipt ? recent?.label : undefined}
        onClose={() => { setCastError(""); setActive(null); }} frameClassName="ol-sheet og-modal" maxWidthClass="max-w-md"
        footer={<div className="ol-actions">
          {castError && <p role="alert">{castError}</p>}
          {readOnly || consult || receipt || block ? <button type="button" onClick={() => setActive(null)}>Fechar</button> :
            <button className="ol-primary" type="button" onClick={() => void invoke(active)}>
              <Sparkles />{action}{activation?.linked && " com afinidade"} · {cost(active, form)}
            </button>}
        </div>}>
        <span className="sr-only" role="status" aria-atomic="true">
          {receipt ? receipt.test
            ? `${receipt.test.result.outcome}. Total ${receipt.test.result.total}, DT ${receipt.test.dt}.`
            : completedLabel : ""}
        </span>
        {receipt ? <>
          <Seal art={active} spent />
          {drain != null && !readOnly && receipt.patch.pv == null && <label className="od-check">
            Dano efetivo para cura
            <input type="number" min={0} max={9999} value={actualDamage} placeholder={String(receipt.effect?.total)}
              onChange={e => setActualDamage(e.target.value)} />
          </label>}
          <OrdemConjurationResult edition={edition} receipt={receipt} completedLabel={completedLabel} balance={recent?.balance}
            ritualDt={ritualDt ?? (edition !== "vigilia" && stats.nex != null ? calcOrdemRitualDt(stats.nex, value("pre")) + bonus(stats.activePowers ?? [], ["ritualDt"]) : undefined)}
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
              <span>{passive || power.fields.get("Execução") === "Passivo" ? "Passivo" : choiceKey ? "Escolha de elemento" : "Consulta"}</span>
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
          <Seal art={active} spent={used.includes(active.name)} />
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
      </Modal>
    </div>, host)}
  </section>;
}
