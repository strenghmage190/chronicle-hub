import { forces } from "@/lib/systems/ordemCurses";
import { useStudyField } from "./OrdemField";
import { MasterDice, masterElement } from "./OrdemMasterDice";
import { useOrdemThrow } from "./OrdemThrow";
import { eclecticOptions, peritoOptions } from "@/lib/systems/ordemEffort";
import { safeUuid } from "@/lib/utils";
import type { InspirationPool } from "@/lib/systems/ordemInspiration";
import { fieldReflexes, type ActivePower } from "./ordemPowers";
import { luckyRoll } from "./ordemCatalogEffects";
import { bonus, skillDice, checkBonus, type BonusSource } from "./ordemBonuses";
import { useCallback, useRef, useState } from "react";
import { Check, ChevronDown, Dices, Minus, Plus, Search } from "lucide-react";
import { ShieldSeal } from "./OrdemShieldSeal";
import { recordTest, type TableRoll } from "./ordemTable";
import { Modal } from "@/components/ui/Modal";
import { checkFace, LegadoCheckVoice, LegadoHand, LegadoVerdict } from "./LegadoRoll";
import type { LegadoSkillEdit } from "./LegadoSkillFields";
import { needsTraining, trainingLevels } from "./ordemSkillCatalog";
import { OrdemElementDice } from "./OrdemElementDie";
import { OrdemNumeral } from "./OrdemNumeral";
import { OrdemRollSeal } from "./OrdemRollSeal";
import { OrdemTraces, vertices } from "./OrdemTraces";
import { adjustPool, normalizeSkill, pool, resolve, rollOmen, type Edition } from "./ordemRoll";
import "./ordem-roll.css";

export { vertices } from "./OrdemTraces";

export function Ritual({ edition, selected, showEmblem }: { edition: Edition; selected?: string; showEmblem?: boolean }) {
  const beta = edition === "vigilia";
  const legacy = edition === "legado";
  return <svg aria-hidden="true" viewBox="0 0 240 240" fill="none" stroke="currentColor">
    <g className="os-rings">
      <circle cx="120" cy="120" r="97" strokeWidth="2" />
      <circle cx="120" cy="120" r="104" strokeDasharray="1 5" strokeWidth="6" />
      <circle cx="120" cy="120" r="86" />
      {beta ? ["fis", "men", "emo"].map((key, i) => (
        <g key={key} transform={`rotate(${120*i} 120 120)`} opacity={!selected || selected === key ? 1 : 0.45}>
          <path d="M120 24 C203 61 179 149 132 153" strokeWidth={selected === key ? 4 : 1.8} />
          <path d="M142 45 C193 87 158 139 147 142 M150 40 Q183 66 181 108" />
          <path d="M120 76 A44 44 0 0 1 163 130" strokeDasharray="1 4" strokeWidth="3" />
          <path d="M191 79 l-2 -6 6 3 2 6Z" fill="currentColor" />
        </g>
      )) : <path strokeWidth="1.5" d={legacy ? "M120 24 211 90 176 198 64 198 29 90Z M29 90 176 198 120 24 64 198 211 90"
        : "M120 24 176 198 29 90H211L64 198Z"} />}
      {legacy && <path strokeWidth="3" d="M38 212 85 136 76 142 164 56 151 86 205 14 M35 220 89 142" />}
    </g>
    {selected && !beta && <line x1="120" y1="120" x2={vertices[selected][0]} y2={vertices[selected][1]}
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

export type OrdemRollRecord = { inspirationBonus?: number; inspirationPool?: InspirationPool & { id:string; expires:number }; skill?: boolean; label: string; formula: string; diceSides?: number[]; dice: number[]; total: number; outcome: string; difficulty: number };

export type SkillEffort = { balance: number; unit: string; spend: () => void | Promise<void> };
export type SpecialistEffort = {
  balance?: number;
  nex: number; skills: string[]; training: (skill: string) => number;
  unit: string; spend: (cost: number, minimum: number) => Promise<void>;
};

export type LegadoCheck = {
  skills: LegadoSkillEdit;
  san: number;
  sanMax: number;
};

type Props = {
  legadoCheck?: LegadoCheck;
  studyElement?: string;
  empenho?: SkillEffort;
  specialist?: SpecialistEffort;
  entendido?: string[];
  scarDanger?: string;
  activePowers?: ActivePower[];
  edition: Edition;
  attribute: { key: string; label: string };
  skill?: string;
  attrs: { key: string; label: string; short: string }[];
  skills: { name: string; attr: string }[];
  value: (key: string) => number;
  table?: {
    element?: string;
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
  lastRoll?: Pick<OrdemRollRecord, "label" | "total" | "outcome">;
  onRoll?: (roll: OrdemRollRecord) => void;
};

export function OrdemRollModal({ legadoCheck, studyElement, specialist, empenho, entendido = [], scarDanger, lastRoll, activePowers = [], edition, attribute: initial, skill, skills, attrs, value: sheetValue, onRoll, close, table }: Props) {
  const beta = edition === "vigilia";
  const cards = edition === "legado" && !table;
  const [localActor, setActor] = useState(0);
  const actor = table?.selected ?? localActor;
  const [base, setBase] = useState(initial);
  const value = (key: string) => table ? table.value(actor, key) : sheetValue(key);
  const [choosing, setChoosing] = useState(false);
  const [query, setQuery] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const [paired, setPaired] = useState(skill ?? (beta ? skills.find(s => s.attr === initial.key)?.name : undefined));
  const current = skills.find(s => s.name === paired);
  const [override, setOverride] = useState("");
  const defaultAttribute = table ? base : (skill && attrs.find(a => a.key === current?.attr)) || initial;
  const attribute = override ? attrs.find(a => a.key === override) ?? defaultAttribute : defaultAttribute;
  const n = value(attribute.key);
  const search = normalizeSkill(query);
  const matches = skills.filter(s => normalizeSkill(s.name).includes(search));
  const groups = [...attrs].sort((a, b) => Number(b.key === attribute.key) - Number(a.key === attribute.key));
  const [traded, setTraded] = useState<number[]>([]);
  const trade = traded.length;
  const [dt, setDt] = useState(beta ? "7" : "15");
  const master = table ? masterElement(edition, table.element) : undefined;
  const visual = master ?? studyElement;
  const toss = useOrdemThrow(cards ? "Legado" : edition === "arquivo" ? visual : undefined);
  const [attempt, setAttempt] = useState({ id: 0, rolls: [] as number[], extra: 0 });
  // Posicione a conta antes de medir o pouso dos dados em telas pequenas.
  const showResult = useCallback((node: HTMLDivElement | null) => {
    if ((visual || cards) && attempt.id) node?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [visual, cards, attempt.id]);
  const [talent, setTalent] = useState<"" | "empenho" | "entendido">("");
  const [expert, setExpert] = useState(0);
  const [eclectic, setEclectic] = useState(0);
  const [paying, setPaying] = useState(false);
  const [paymentError, showPaymentError] = useState("");
  const payment = useRef(false);
  const training = paired ? legadoCheck?.skills.base(paired) ?? specialist?.training(paired) ?? value(paired) : 0;
  const fixed = paired && legadoCheck ? legadoCheck.skills.fixedBonus(paired) : 0;
  const expertChoices = specialist && paired && specialist.skills.length === 2 && specialist.skills.includes(paired)
    ? peritoOptions(specialist.nex) : [];
  const eclecticChoices = specialist && paired ? eclecticOptions(specialist.nex, training) : [];
  const expertChoice = expertChoices.find(option => option.cost === expert);
  const eclecticChoice = eclecticChoices.find(option => option.cost === eclectic);
  const env = useStudyField();
  const [area,setArea]=useState(false);
  const [element,setElement]=useState("");
  const resist = !!paired && ["Fortitude","Reflexos","Vontade"].includes(paired);
  const antibomb = resist && env?.bag["Proteção pesada"]?.equipped && env.bag["Proteção pesada"].mods?.includes("Antibombas");
  const affinity = env && env.v.nex>=50 ? env.v.affinity : "";
  const match = affinity && element ? element===affinity ? 2 : forces[(forces.indexOf(affinity)+3)%4]===element ? -2 : 0 : 0;
  const noReflex = paired==="Reflexos" && env?.is("Indefeso","Inconsciente","Petrificado","Paralisado");
  const specialistCost = (expertChoice?.cost ?? 0) + (eclecticChoice?.cost ?? 0) +
    (env?.surcharge??0)*(Number(!!expertChoice)+Number(!!eclecticChoice));
  const insufficient = specialist?.balance != null && specialistCost > specialist.balance;
  const requiresTraining = !!studyElement && needsTraining(paired, eclecticChoice?.training ?? training);
  const minimumCost = expertChoice && eclecticChoice ? 0 : 2;
  const [againstScar, setAgainstScar] = useState(false);
  const understands = !!paired && entendido.includes(paired);
  const withEmpenho = !!paired && !!empenho && talent === "empenho";
  const withEntendido = understands && !!empenho && talent === "entendido";
  const scarPenalty = !!scarDanger && !!paired && ["Fortitude","Reflexos","Vontade"].includes(paired) && againstScar;
  const [fromItem, setFromItem] = useState(false);
  const [modifier, setModifier] = useState("0");
  const [lucky, setLucky] = useState(false);
  const [conditional, setConditional] = useState<string[]>([]);
  const conditions: Record<string, [string,string][]> = {
    Ocultismo: [["identify","Identificar o paranormal"]], Tecnologia: [["hack","Invadir sistema"]],
    Religião: [["calm","Acalmar"]], Diplomacia: [["charm","Conversar com o alvo enfeitiçado"]],
    Enganação: [["disguise","Usar disfarce"], ["mystery","Contra pessoa sem treino em Ocultismo"]],
    Intimidação: [["mystery","Contra pessoa sem treino em Ocultismo"]],
  };
  const options = (conditions[paired ?? ""] ?? []).filter(([key]) => bonus(activePowers,[key]));
  const field = paired === "Reflexos" ? fieldReflexes(activePowers) : 0;
  const skillBonus = (paired ? value(paired) : 0) + (eclecticChoice ? eclecticChoice.training - training : 0);
  const sources: BonusSource[] = [[eclecticChoice ? "Eclético" : "Perícia", skillBonus - field], ["Campo Protetor", field]];
  if (cards) {
    sources[0] = [legadoCheck ? "Treino" : "Perícia", skillBonus - field - fixed];
    sources.push(["Fixo", fixed], ["Troca", trade * 3]);
  }
  const conditionalBonus = bonus(activePowers, options.filter(([key]) => conditional.includes(key)).map(([key]) => key), undefined, sources);
  const [resisting, setResisting] = useState(false);
  const canResist = paired && ["Fortitude", "Reflexos", "Vontade"].includes(paired) &&
    activePowers.some(effect => effect.bonuses?.resistRitual);
  if (antibomb && area) sources.push(["Antibombas",5]);
  const dice = adjustPool(pool(edition, Math.max(0, match + skillDice(activePowers, n, attribute.key, !!paired, paired) - Number(scarPenalty)), skillBonus + (antibomb && area ? 5 : 0) + conditionalBonus + checkBonus(activePowers, paired, undefined, !!canResist && resisting, sources), trade), Number(modifier) + (withEmpenho ? 2 : 0));
  const valid = !noReflex && (!(withEmpenho || withEntendido) || !!empenho?.balance) && Number.isSafeInteger(Number(modifier)) && Number.isInteger(Number(dt)) && Number(dt) > 0 && Number(dt) <= 999;
  const rolledDice = adjustPool(dice, attempt.extra);
  const result = attempt.rolls.length ? resolve(rolledDice, attempt.rolls, Number(dt)) : null;
  function reset() {
    toss.finish();
    setAttempt({ id: 0, rolls: [], extra: 0 });
  }
  async function roll() {
    if (!valid || insufficient || requiresTraining || payment.current) return;
    if (specialistCost || withEmpenho || withEntendido) {
      payment.current = true;
      setPaying(true);
      showPaymentError("");
      try {
        if (specialistCost) await specialist?.spend(specialistCost, minimumCost);
        else await empenho?.spend();
      } catch (error) {
        showPaymentError(error instanceof Error && !("code" in error) ? error.message : "Não foi possível pagar o teste.");
        return;
      } finally {
        payment.current = false;
        setPaying(false);
      }
    }
    const rolls = dice.faces.map(luckyRoll(sides => 1 + Math.floor(Math.random() * sides), activePowers, lucky, true));
    const sides = withEntendido ? 4 : expertChoice?.sides;
    const extra = sides ? 1 + Math.floor(Math.random() * sides) : 0;
    toss.start(sides ? [...dice.faces, sides] : dice.faces, sides ? [...rolls, extra] : rolls, dice.bonus + extra, [
      ...sources, ["Empenho", withEmpenho ? 2 : 0], [fromItem ? "Item" : "Ajuste manual", Number(modifier)],
      [withEntendido ? "Entendido · d4" : "Perito · d" + sides, extra],
    ]);
    setAttempt({ id: attempt.id + 1, rolls, extra });
    const result = resolve(adjustPool(dice, extra), rolls, Number(dt));
    if (result.outcome.startsWith("Falha")) env?.fail(attribute.key);
    if (onRoll) {
      onRoll({ ...(edition !== "vigilia" && {inspirationPool: {
          id: safeUuid(), expires: Date.now() + 120_000, count: dice.faces.length, bonus: dice.bonus, low: dice.low, extraD4: withEntendido, ...(expertChoice && { peritoDie: expertChoice.sides }),
          lucky: lucky && activePowers.some(effect => !!effect.bonuses?.lucky && !!effect.affinity),
        }}), skill: !!paired, label: paired ?? attribute.label,
        formula: extra ? dice.formula + " + 1d" + sides + (withEntendido ? " (Entendido)" : " (Perito)") : dice.formula,
        diceSides: extra ? [...dice.faces, sides!] : dice.faces, dice: extra ? [...rolls, extra] : rolls,
        total: result.total, outcome: result.outcome, difficulty: Number(dt) });
    }
    if (table) table.log(recordTest({ element: master, actor: table.actors[actor], secret: table.secret,
      attribute: attribute.label, skill: paired, dt: Number(dt), dice, rolls }));
  }

  function back() {
    setChoosing(false);
    setQuery("");
    requestAnimationFrame(() => trigger.current?.focus());
  }

  function choose(name?: string) {
    if (paired !== name) {
      setOverride("");
      setConditional([]); setResisting(false); setElement(""); setArea(false);
      setExpert(0); setEclectic(0); showPaymentError("");
      if (cards) setModifier("0");
      setPaired(name);
      if (table && name) {
        const selected = skills.find(s => s.name === name);
        setBase(attrs.find(a => a.key === selected?.attr) ?? base);
      }
      setTraded([]);
      reset();
    }
    back();
  }

  const title = table ? (table.secret ? "Teste secreto" : "Teste público") : (studyElement || cards) && paired ? paired : attribute.label;
  const eyebrow = choosing ? (skill ? "Atributo-base" : "Atributo fixo · " + initial.label)
    : legadoCheck && paired ? attribute.label + " " + n + " · " + trainingLevels[training / 5] + " +" + training
      + (fixed ? " · Fixo " + (fixed > 0 ? "+" : "") + fixed : "")
    : cards && paired ? attribute.label + " " + n + " · Perícia " + (training >= 0 ? "+" : "") + training
    : paired ? "Teste de perícia" : "Teste de atributo";
  const label = table ? (table.secret ? "Rolar em segredo" : "Rolar para a mesa") : result ? "Rolar de novo" : "Rolar dados";
  return <Modal open onClose={close} title={choosing ? "Escolher perícia" : title}
    emblem={table && <ShieldSeal name={table.secret ? "segredo" : "rolagem"}/>}
    eyebrow={table ? (table.secret ? "Somente o mestre" : "Visível à mesa") : studyElement && !choosing ? eyebrow + " · " + studyElement : eyebrow}
    bodyClassName={studyElement && !choosing ? "op1-check" : undefined}
    frameClassName={table ? "ol-sheet or-modal ot-modal" + (table.secret ? " ot-secret" : "") : "ol-sheet or-modal or-check-modal"} maxWidthClass="max-w-md"
    footer={<div className="ol-actions">
      {cards && result && !choosing && !toss.stage &&
        <button type="button" onClick={() => { reset(); back(); }}>Ajustar dados</button>}
      {toss.skip ?? (choosing ? <button type="button" onClick={back}>Voltar ao teste</button> :
        <button type="button" className="ol-primary" disabled={!valid || insufficient || requiresTraining || paying || table?.busy || (!!table && !table.secret && table.privateActors?.[actor])} onClick={roll}>
          <Dices />{label}
          {studyElement && specialistCost > 0 && <small aria-hidden> · {specialistCost} {specialist?.unit}</small>}
        </button>)}
    </div>}>
    {toss.stage ? <MasterDice element={master}>{toss.stage}</MasterDice> : (choosing ? <div className="or-picker" onKeyDown={e => {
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
            <small>{pool(edition, skillDice(activePowers, (skill || table) ? value(a.key) : n, (skill || table) ? a.key : attribute.key, true, s.name), value(s.name) + checkBonus(activePowers, s.name), paired === s.name ? trade : 0).formula}</small>
          </button>)}
        </section>;
      })}
      {!matches.length && <p role="status">Nenhuma perícia encontrada.</p>}
    </div> : <>
      {!studyElement && !result && lastRoll && (
        <div className="or-last-roll">
          <span>Última rolagem <strong>{lastRoll.label}</strong></span>
          <span><b className="font-mono-num">{lastRoll.total}</b> · {lastRoll.outcome}</span>
        </div>
      )}
      {table && <div className="ot-select">
        <label>Quem rola<select aria-label="Quem rola" value={actor} onChange={e => { (table.select ?? setActor)(Number(e.target.value)); setTraded([]); reset(); }}>
          {table.actors.map((name, index) => <option disabled={!table.secret && table.privateActors?.[index]} key={index} value={index}>{name}{table.privateActors?.[index] ? " · privada" : ""}</option>)}
        </select></label>
        <label>Atributo<select aria-label="Atributo" value={base.key} onChange={e => {
          const key = e.target.value;
          setBase(attrs.find(a => a.key === key) ?? initial);
          setPaired(beta ? skills.find(s => s.attr === key)?.name : undefined);
          setTraded([]);
          reset();
        }}>
          {attrs.map(a => <option key={a.key} value={a.key}>{a.label} · {beta && "d"}{value(a.key)}</option>)}
        </select></label>
      </div>}
      {studyElement && <div className="op1-test-base">
        <label>Atributo
          <select aria-label="Atributo do teste" value={attribute.key} onChange={e => { setOverride(e.target.value); reset(); }}>
            {attrs.map(a => <option key={a.key} value={a.key}>{a.label} · {value(a.key)}</option>)}
          </select>
        </label>
        <div><span>{paired ? "Treino base" : "Teste"}</span>
          <strong>{paired ? trainingLevels[training / 5] + " +" + training : "Só atributo"}</strong>
        </div>
      </div>}
      {studyElement && attribute.key !== defaultAttribute.key && <small role="status">
        Só neste teste. A base continua {defaultAttribute.label}.
      </small>}
      {(!cards || !result) && <>
        {cards && <LegadoCheckVoice attr={attribute.key} name={paired} trade={trade} san={legadoCheck?.san} sanMax={legadoCheck?.sanMax} />}
        <div className="or-options">
          <button type="button" ref={trigger} className="or-choose" aria-label={`Escolher perícia, ${paired ?? "só atributo"}`} onClick={() => setChoosing(true)}>
            {studyElement || cards ? paired ? "Trocar perícia" : "Incluir perícia" : paired ?? "Só atributo"}<ChevronDown size={16} />
          </button>
          <label title="Modificador temporário">{cards ? "Só agora" : studyElement ? "Mod." : "±"}<input type="number" aria-label="Modificador temporário" step="1"
            value={modifier} onFocus={e => e.currentTarget.select()} onChange={e => { setModifier(e.target.value); if (!Number(e.target.value)) setFromItem(false); reset(); }} /></label>
          <label>DT<input aria-label="Dificuldade" type="number" min="1" max="999" required value={dt}
            aria-invalid={!valid} onChange={e => { setDt(e.target.value); reset(); }} /></label>
        </div>
      </>}
      {visual && !!Number(modifier) && <label className="od-check">
        <input type="checkbox" checked={fromItem} onChange={e => { setFromItem(e.target.checked); reset(); }} />
        Veio de um item
      </label>}
      {activePowers.some(e => e.bonuses?.lucky && e.affinity) && <label className="od-check">
        <input type="checkbox" checked={lucky} onChange={e => setLucky(e.target.checked)} />Afortunado · rerrolar um 1
      </label>}
      {expertChoices.length > 0 && <label className="od-check">Perito
        <select aria-label="Perito" value={expertChoice?.cost ?? 0} disabled={paying} onChange={e => { setExpert(Number(e.target.value)); reset(); }}>
          <option value={0}>Sem Perito</option>
          {expertChoices.map(option => <option key={option.cost} value={option.cost}>+1d{option.sides} · {option.cost} {specialist?.unit}</option>)}
        </select>
      </label>}
      {eclecticChoices.length > 0 && <label className="od-check">Eclético
        <select aria-label="Eclético" value={eclecticChoice?.cost ?? 0} disabled={paying} onChange={e => { setEclectic(Number(e.target.value)); reset(); }}>
          <option value={0}>Sem Eclético</option>
          {eclecticChoices.map(option => <option key={option.cost} value={option.cost}>
            {option.training === 5 ? "Treinado" : option.training === 10 ? "Veterano" : "Expert"} (+{option.training}) · {option.cost} {specialist?.unit}
          </option>)}
        </select>
      </label>}
      {specialist?.balance != null && (expertChoices.length > 0 || eclecticChoices.length > 0) &&
        <div className="op1-balance" role="status">
          <span>{insufficient ? "Saldo insuficiente" : "Saldo"} · {specialist.balance} {specialist.unit}</span>
          {specialistCost > 0 && !insufficient && <strong>{result ? "Se repetir" : "Após o teste"} · {specialist.balance - specialistCost} {specialist.unit}</strong>}
        </div>}
      {requiresTraining && <p className="op1-warning" role="status">Esta perícia exige treino. {eclecticChoices.length
        ? "Use Eclético ou ajuste o treino na ficha." : "Ajuste o treino na ficha."}</p>}
      {paymentError && <p role="alert">{paymentError}</p>}
      {!!paired && empenho && <label className="od-check">
        <input type="checkbox" checked={withEmpenho} disabled={!empenho.balance && !withEmpenho}
          onChange={e => { setTalent(e.target.checked ? "empenho" : ""); reset(); }} />
        Empenho · +2 por 1 {empenho.unit}
      </label>}
      {understands && empenho && <label className="od-check">
        <input type="checkbox" checked={withEntendido} disabled={!empenho.balance && !withEntendido}
          onChange={e => { setTalent(e.target.checked ? "entendido" : ""); reset(); }} />
        Entendido · +1d4 por 1 {empenho.unit}
      </label>}
      {scarDanger && paired && ["Fortitude","Reflexos","Vontade"].includes(paired) && <label className="od-check">
        <input type="checkbox" checked={againstScar}
          onChange={e => { setAgainstScar(e.target.checked); reset(); }} />
        Resistir ao perigo de Cicatrizado · {scarDanger} · −1d20
      </label>}
      {options.map(([key,label]) => <label key={key} className="od-check">
        <input type="checkbox" checked={conditional.includes(key)} onChange={e => {
          setConditional(e.target.checked ? [...conditional, key] : conditional.filter(k => k !== key)); reset();
        }} />{label} · +{bonus(activePowers,[key])}
      </label>)}
      {(antibomb || affinity || (env?.has("Profética") && resist && result)) && <div className="of-panel">
        {antibomb && <label><input type="checkbox" checked={area} onChange={e=>{setArea(e.target.checked);reset();}}/>Efeito de área · Antibombas +5</label>}
        {affinity && <label>Efeito recebido<select value={element} onChange={e=>{setElement(e.target.value); reset();}}>
          <option value="">Sem elemento</option>{forces.map(e=><option key={e}>{e}</option>)}</select>{match?match>0?"+2d20":"−2d20":""}</label>}
        {env?.has("Profética") && resist && result && <button disabled={!!specialistCost || env.balance < 2+env.surcharge}
          onClick={()=>{env.spend(2+env.surcharge,["Profética · repetir resistência"]);void roll();}}>Profética · repetir por {2+env.surcharge} {env.unit.toUpperCase()}</button>}
      </div>}
      {env && result?.outcome.startsWith("Falha") && !!env.price(attribute.key) && <small role="status">Preço da maldição · −{env.price(attribute.key)} SAN</small>}
      {canResist && <label className="od-check">
        <input type="checkbox" checked={resisting} onChange={e => { setResisting(e.target.checked); reset(); }} />
        Resistir a ritual ou habilidade paranormal
      </label>}
      {cards && !result && <LegadoHand count={dice.low ? 0 : dice.faces.length + trade} traded={traded} change={setTraded} />}
      {!cards && edition === "legado" && n > 1 && <DiceTrade count={n} trade={trade}
        change={next => { setTraded(Array.from({ length: next }, (_, i) => i + 2)); reset(); }} />}
      {noReflex ? <small role="alert">Indefeso · sem teste de Reflexos.</small> : !valid && <small role="alert">Use um modificador inteiro e uma DT de 1 a 999.</small>}
      {!cards && <div className={beta ? "or-check-dice gx" : "or-check-dice"}>
        <MasterDice element={master}><RollStage key={attempt.id} studyElement={visual} edition={edition} attr={attribute.key} faces={dice.faces}
          rolls={attempt.rolls} result={result} sources={toss.sources} onTotal={toss.onTotal}
          gamma={beta ? { fear: 0, discard: -1 } : undefined} faceted /></MasterDice>
        {result && !visual && attempt.extra > 0 && <span className="or-bonus">+{attempt.extra} <small>Entendido · d4</small></span>}
        {result && !visual && edition !== "legado" && dice.bonus !== 0 && <span className="or-bonus font-mono-num">{dice.bonus > 0 ? "+" : "−"}{Math.abs(dice.bonus)} <small>Bônus</small></span>}
      </div>}
      <div ref={showResult} className="or-verdict" role="status" data-rolled={!!result} data-pending={!!toss.onTotal} data-failure={result?.outcome.startsWith("Falha")}>
        {cards && result && result.keptIndex != null ?
          <LegadoVerdict face={checkFace(attribute.key, paired)} label={result.outcome} kept={attempt.rolls[result.keptIndex]} sources={toss.sources}
            total={result.total} dt={Number(dt)}>
            <LegadoHand count={dice.low ? 0 : dice.faces.length + trade} traded={traded} change={setTraded}
              rolls={attempt.rolls} result={result} />
          </LegadoVerdict> : <>
        <strong>{result ? result.outcome : beta ? "Somar dados" : dice.low ? "Manter menor" : "Manter maior"}</strong>
        {result ? <>
          {edition === "legado" && result.keptIndex != null && <span className="or-equation">
            {attempt.rolls[result.keptIndex]}{dice.bonus !== 0 && (dice.bonus > 0 ? " + " : " − ") + Math.abs(dice.bonus)}
            {attempt.extra > 0 && " + " + attempt.extra} = <b>{result.total}</b>
          </span>}
          <span>{(edition !== "legado" || result.keptIndex == null) && <>Total <b className="font-mono-num">{result.total}</b> · </>}DT <b className="font-mono-num">{dt}</b></span>
          <span>{marginLabel(result.total, Number(dt))}</span>
          <span className="sr-only">Dados {attempt.rolls.join(", ")}.
            {result.keptIndex === null ? " Ambos usados." : ` Dado usado: ${attempt.rolls[result.keptIndex]}.`}
          </span>
        </> : <span>{dice.formula}{studyElement && expertChoice && " + 1d" + expertChoice.sides}{withEntendido && " + 1d4"}</span>}
        </>}
      </div>
    </>)}
  </Modal>;
}

export function marginLabel(total: number, dt: number) {
  const delta = total - dt;
  return delta === 0 ? "Na DT" : delta > 0 ? "+" + delta + " sobre a DT" : "−" + -delta + " abaixo da DT";
}

const omenLines: Record<string, string> = {
  Sangue: "M1 23H22L32 19 39 27 53 3 59 42 70 16 77 26 88 19 98 22H124 M37 24L25 12 18 13 10 5 M61 36L79 34 85 40 M87 20L98 7 114 5 M105 21L116 14",
  Morte: "M0 23C17 23 33 2 56 2C90 2 90 41 59 41C32 41 39 9 59 10C80 11 75 35 59 34C44 33 50 16 60 17Q70 19 62 25 M5 36C33 33 43 9 74 8S98 32 124 22 M84 38Q106 14 121 14",
  Conhecimento: "M0 22H125 M9 22 23 12 37 22 23 32Z M26 22 60 2 94 22 60 42Z M43 22 60 8 77 22 60 36Z M60 0V44 M85 22 102 7 119 22 102 37Z M102 13V31 M52 14V30 M68 14V30",
  Energia: "M0 21H24L37 9 34 20 63 2 45 29 71 15 66 25 100 9 89 22H125 M18 33L42 26 39 34 55 29 M57 42L84 23 79 33 115 27 M5 12H22M100 35H120",
  Medo: "M0 22Q60 -16 120 22Q60 60 0 22ZM3 26Q51 -7 119 23 M39 7L33 1 M78 6L83 1M22 13L13 7 M96 10L102 4 M44 22a16 16 0 1 0 32 0a16 16 0 1 0 -32 0 M60 11L64 22 60 33 56 22Z",
};

export function RollStage({ sources, onTotal, studyElement, edition, attr, faces, rolls, result, compact, faceted, gamma }: {
  studyElement?: string;
  sources?: BonusSource[];
  onTotal?: () => void;
  gamma?: { fear: number; die?: number; bonus?: number; discard: number };
  edition: Edition;
  attr: string;
  faces: number[];
  rolls: number[];
  compact?: boolean;
  faceted?: boolean;
  result: { total: number; keptIndex: number | null; critical?: boolean; outcome?: string } | null;
}) {
  if (edition === "legado" && result) faceted = true;
  const omen = studyElement && edition === "arquivo" && result ? rollOmen(result, rolls) : undefined;
  const landing = studyElement && edition === "arquivo" && !gamma && result &&
    (result.keptIndex != null || sources?.length || result.total !== rolls.reduce((n, v) => n + v, 0));
  const seal = studyElement && result && (omen || studyElement === "Morte")
    ? <OrdemRollSeal element={studyElement} broken={omen === "disaster"} />
    : studyElement ? <OrdemTraces element={studyElement} selected={result ? undefined : attr} /> : <Ritual edition={edition} selected={attr} />;
  return <div className="or-stage" data-gamma={gamma ? true : undefined} data-rolled={!!result} data-compact={compact || undefined} data-faceted={faceted || undefined}>
    {omen && studyElement && <div className="op1-omen" data-omen={omen} role="status">
      <svg viewBox="0 0 125 44" aria-hidden><path pathLength="1" d={omenLines[studyElement]} /></svg>
      <strong>{omen === "disaster" ? "Falha crítica" : omen === "natural" ? "20 natural" : "Crítico"}</strong>
      <svg viewBox="0 0 125 44" aria-hidden><path pathLength="1" d={omenLines[studyElement]} /></svg>
    </div>}
    {!landing && ((studyElement && !compact) || gamma || !faceted || !result) && <div className="or-seal" aria-hidden="true" style={{ "--roll-die": `url("/images/ordem/icons/dices/d${faces[0] ?? 20}.svg")` } as React.CSSProperties}>
      {seal}
      {result && (studyElement && edition === "arquivo"
        ? <OrdemNumeral element={studyElement} total={result.total} />
        : <b>{gamma && faces.length === 4 && gamma.discard < 0 ? "?" : result.total}</b>)}
    </div>}
    {studyElement && edition === "arquivo" && !gamma
      ? <OrdemElementDice element={studyElement} faces={faces} rolls={rolls} keptIndex={result?.keptIndex} total={result?.total} sources={result ? sources : undefined} onTotal={onTotal} seal={compact ? null : seal} />
      : <div className="or-dice" aria-hidden="true">
      {(gamma?.fear ? [...faces, gamma.die] : faces).map((face, i) => {
        if (gamma) {
          const fear = i === faces.length;
          const discarded = i === gamma.discard;
          const lost = !fear && !discarded && rolls[i] < gamma.fear;
          const bonus = gamma.bonus && i === faces.length - 1;
          const fate = fear ? gamma.fear === 1 ? "won" : "fear" : discarded ? "discard" : lost ? "lost" : bonus ? "bonus" : "kept";
          return <span key={i} className="or-facet" data-fate={fate} data-die={face}
            data-pair={!fear && rolls[i] >= 6 && rolls.some((n, j) => j !== i && n === rolls[i]) || undefined}
            data-kept={!discarded && !lost}>
            <b data-step={face}>{fear ? gamma.fear : (rolls[i] ?? "d" + face)}</b>
            {fear && face && face >= 10 && (
              <svg className="gx-dread" viewBox="0 0 100 100" fill="none" stroke="currentColor">
                <path d="M32 45 12 29 19 20 5 11 M72 61 85 56 82 69 98 75 M68 29 88 20 91 5" />
                {face >= 12 && <path d="M33 64Q-8 59 8 33T2 7M68 36Q114 47 94 67T98 98M63 78Q80 90 94 80" strokeWidth="2" />}
                {face === 20 && <g strokeWidth="1.6">
                  <path d="M8 21Q50 -17 92 21Q50 51 8 21Z" fill="#13091e"/>
                  <circle cx="50" cy="18" r="10"/><path d="M50 10 53 18 50 26 47 18Z" fill="currentColor"/>
                </g>}
              </svg>
            )}
            {fate === "won" && <>
              <svg className="gx-fracture" viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M46 1 34 29 45 35 31 49 40 54 28 79 M34 29 22 22 14 28 3 20 M40 54 55 47 61 57 76 51" />
              </svg>
              {Array.from({ length: 18 }, (_, k) => (
                <i className="gx-ember" key={k} style={{
                  "--dx": ((k * 37) % 89 - 44) + "px",
                  "--dy": -(43 + k * 23 % 72) + "px",
                  "--lag": k * 9 + "ms",
                } as React.CSSProperties} />
              ))}
              <em className="gx-victory">✧</em>
            </>}
            {lost && Array.from({ length: 12 }, (_, k) => (
              <i key={k} style={{
                "--target": (faces.length - i) * 100 + "%",
                "--arc": (k % 2 ? -1 : 1) * (12 + k * 3) + "px",
                "--lag": k * 14 + "ms",
              } as React.CSSProperties} />
            ))}
            <small>{fear ? face ? `Pavor d${face}` : "Pavor" : discarded ? "Descartado" : lost ? "Anulado" : bonus ? "Bônus" : `d${face}`}</small>
          </span>;
        }
        const kept = result ? result.keptIndex === null || result.keptIndex === i : undefined;
        const label = faceted && kept != null && !((studyElement || edition === "legado") && result?.keptIndex === null) ? kept ? "Usado" : "Descartado" : `d${face}`;
        const natural = faceted && kept && face === 20 && result?.keptIndex != null
          ? rolls[i] === 20 ? "20 NATURAL" : (studyElement ? omen === "disaster" : rolls.every(n => n === 1) && (edition !== "legado" || result.outcome?.startsWith("Falha"))) ? "DESASTRE" : undefined
          : undefined;
        return <span key={i} data-natural={natural} data-kept={kept} className={faceted ? "or-facet" : undefined}>
          <b data-step={edition === "vigilia" ? face : undefined}>{rolls[i] ?? "?"}</b><small>{natural ?? label}</small>
        </span>;
      })}
    </div>}
  </div>;
}
