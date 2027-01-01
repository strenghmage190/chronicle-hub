import { OrdemSigil } from "./OrdemSigil";
import { emptyImpact, impactType } from "@/lib/systems/ordemImpact";
import { OrdemTarget } from "./OrdemTarget";
import { useFieldAttack } from "./OrdemFieldAttack";
import { MasterDice, masterElement } from "./OrdemMasterDice";
import { useOrdemThrow } from "./OrdemThrow";
import { weaknessBonuses } from "@/lib/systems/ordemCommands";
import { rerollArsenalShot, type ArsenalShot } from "@/lib/systems/ordemArsenalShot";
import {useGamma,GammaTest} from "../character/GammaPanel";
import type { ArsenalCommit } from "@/lib/firebase/ordemArsenal";
import type { ActivePower } from "./ordemPowers";
import { useRef, useState, type ReactNode, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { Backpack, Crosshair, Dices, Minus, Plus, RotateCcw, Swords } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { luckyRoll } from "./ordemCatalogEffects";
import { equippedWeapons, specialAttacks, arsenal, ammoChanges, remainingAmmo, modifiedWeapon, attackPool, damage, hit, attackRecord, damageRecord, type Weapon, type CombatRecord } from "./ordemCombat";
import { lethalRecoveryDice } from "./ordemCombat";
import { safeUuid } from "@/lib/utils";
import { OrdemTraces } from "./OrdemTraces";
import { checkFace, LegadoCheckVoice, LegadoHand, LegadoVerdict } from "./LegadoRoll";
import { DiceTrade, RollStage, type LegadoCheck, type OrdemRollRecord } from "./OrdemRollModal";
import type { Bag } from "./ordemInventory";
import { adjustPool, type Edition } from "./ordemRoll";
import { bonus, bonusDamage, checkBonus, type BonusSource } from "./ordemBonuses";
import { grimoire } from "./ordemCasting";
import type { AttackTraits, Fear, FearMode } from "./ordemCombat";
import "./ordem-combat.css";

type ArsenalInspiration = (test: OrdemRollRecord, receive: (result: OrdemRollRecord) => void) => ReactNode;
import type { MartialFollowUp } from "@/lib/systems/ordemMartial";

type Sample = { legadoCheck?: LegadoCheck; aim?:string; studyElement?: string; martial?: boolean; followUp?: MartialFollowUp; savedShot?: ArsenalShot; inspiration?: ArsenalInspiration; inspirationPending?: boolean; order?: { target:string; defense:number; weakness?:boolean }; traits?: AttackTraits; persist?: ArsenalCommit; secret?: boolean; cursed?: boolean; effort?: { balance: number; unit: string; spend?: (cost: number) => void; recover?: (amount: number) => void }; activePowers?: ActivePower[]; onRoll?: (record: CombatRecord) => void; edition: Edition; value: (key: string) => number; consumeCurse?: () => void };
const curseCost = grimoire.legado.find(a => a.curse)!.forms[0].cost;
const fearCosts = {
  normal: 0,
  control: grimoire.vigilia.find(a => a.name === "Controlando o Pavor")!.forms[0].cost,
  embrace: grimoire.vigilia.find(a => a.name === "Abraçando o Pavor")!.forms[0].cost,
};
const roll = (sides: number) => 1 + Math.floor(Math.random() * sides);
const attribute = (edition: Edition, weapon: Weapon) =>
  edition === "vigilia" ? "fis" : weapon.skill === "Luta" ? "for" : "agi";

function WeaponMark({ weapon, edition, recoil, element }: { element?: string; weapon: Weapon; edition: Edition; recoil?: boolean }) {
  const motif = {
    arquivo: "M40 0V13M40 67V80M0 40H13M67 40H80",
    vigilia: "M40 2L7 59H73ZM40 78L7 21H73Z",
    legado: "M40 1L79 40L40 79L1 40Z",
  };
  return <span className="oc-print" data-recoil={recoil} aria-hidden>
    {element ? <OrdemTraces element={element} /> : <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="40" cy="40" r="36" strokeDasharray="24 3 2 3" />
      <path d={motif[edition]} />
    </svg>}
    {weapon.icon ? <span style={{ backgroundImage: `url("/images/ordem/icons/armament/${weapon.icon}.svg")` }} /> : <OrdemSigil kind="Arma" name={weapon.name} />}
  </span>;
}

// O traço atravessa o selo só quando o dano já foi rolado.
const impactLines: Record<string, string> = {
  Medo: "M-8 101 Q87 50 132 73 M-10 104 Q79 145 126 124 M272 73 Q315 51 410 102 M265 125 Q318 148 410 101 M8 100 H116 M284 100 H392",
  Sangue: "M-12 139 L85 112 68 107 133 94 M32 134 L102 117 67 145 55 144 33 168 M90 115 L58 89 39 91 19 78 M264 90 L333 63 312 77 408 44 M306 74 L337 90 347 82 388 96 M283 83 L299 47 316 48 344 17",
  Morte: "M107 67 C41 -31 -26 105 45 134 C117 162 134 33 65 58 C12 76 65 147 88 98 C98 79 70 70 67 96 M293 133 C359 231 426 95 355 66 C283 38 266 167 335 142 C388 124 335 53 312 102 C302 121 330 130 333 104",
  Conhecimento: "M0 100 H128 M272 100 H400 M18 100 l40 -40 40 40 -40 40Z M302 100 l40 -40 40 40 -40 40Z M58 37 V163 M342 37 V163 M43 100 l15 -15 15 15 -15 15Z M327 100 l15 -15 15 15 -15 15Z",
  Energia: "M-5 69 L43 102 34 81 68 110 65 93 137 103 M34 81 L42 54 68 84 M273 102 L324 77 316 99 349 67 346 81 405 37 M293 96 L325 121 312 102 349 123 337 109 394 151",
};

function criticalLabel(w: Weapon, edition: Edition) {
  return "threat" in w ? `${edition === "legado" ? "Defesa +10" : w.threat} / ×${w.multiplier}` : null;
}

export function OrdemCombat({ locked, legadoCheck, aim, studyElement, martial, followUp, savedShot, inspiration, inspirationPending, order, traits, persist, secret, cursed, effort, activePowers = [], available, actions, onRoll, host, skin, edition, value, bag, consumeCurse, savedAmmo, onAmmo, openInventory, quickAttack, clearAttack, useSceneWeapon = true }: Sample & {
  locked?: boolean;
  actions?: ReactNode;
  available?: Weapon[];
  bag: Bag;
  savedAmmo?: Record<string, number>;
  onAmmo?: (changes: Record<string, number>) => void;
  useSceneWeapon?: boolean;
  openInventory?: () => void;
  quickAttack?: string;
  clearAttack?: () => void;
  host: HTMLElement | null;
  skin: HTMLAttributes<HTMLDivElement>;
}) {
  const gamma=useGamma();
  const [reloading, setReloading] = useState(false);
  const [reloadError, setReloadError] = useState("");
  const [ammo, setAmmo] = useState<Record<string, number>>({});
  const [resume, setResume] = useState(false);
  const [selected, setActive] = useState<{ key: string; inspect: boolean } | null>(null);
  const weapons = equippedWeapons(available ?? arsenal[edition], bag, activePowers, useSceneWeapon);
  const resumed = resume && savedShot;
  const active = resumed ? resumed.weapon : weapons.find(w => (w.key ?? w.name) === (quickAttack || selected?.key));
  const remaining = (w: Weapon) => remainingAmmo(w, savedAmmo ?? ammo);
  const change = (w: Weapon, count: number) => {
    const changes = ammoChanges(available ?? arsenal[edition], w, savedAmmo ?? ammo, count);
    if (onAmmo) onAmmo(changes);
    else setAmmo(old => ({ ...old, ...changes }));
  };

  async function reload(w: Weapon) {
    if (!w.capacity || reloading) return;
    if (edition === "vigilia" && persist) return setActive({ key: w.key ?? w.name, inspect: false });
    if (!persist) return change(w, w.capacity);
    setReloadError("");
    setReloading(true);
    try { await persist(w, "reload", 0, !!secret); }
    catch { setReloadError("Não foi possível recarregar. Confira a munição da ficha."); }
    finally { setReloading(false); }
  }

  return <section inert={locked} className="ol-sheet oc-panel" aria-label="Combate">
    <header><Swords size={18} /> Arsenal de campo <small>EQP / {weapons.length}</small></header>
    {actions}
    {savedShot && !savedShot.wounds && <button type="button" className="oc-fire" aria-haspopup="dialog"
      onClick={()=>setResume(true)}>Retomar ataque · {savedShot.weapon.name}</button>}
    {reloadError && <small role="alert">{reloadError}</small>}
    {!weapons.length && (openInventory ? <div className="oc-empty">
      <p>Equipe uma arma no inventário para atacar.</p>
      <button type="button" onClick={openInventory}><Backpack size={17} aria-hidden />Abrir inventário</button>
    </div> : <p>Equipe uma arma no inventário para atacar.</p>)}
    {weapons.map(original => {
      const w = modifiedWeapon(original, activePowers);
      const n = value(attribute(edition, w));
      const skill = cursed || consumeCurse ? "Ocultismo" : w.skill;
      const attack = attackPool(edition, w, n, value(skill), 0, activePowers, skill);
      const key = original.key ?? original.name;
      const critical = criticalLabel(w, edition);
      const rounds = remaining(w);
      return <article key={key}>
        <WeaponMark element={studyElement} weapon={w} edition={edition} />
        <div className="oc-name">
          <button type="button" className="oc-inspect" aria-haspopup="dialog"
            onClick={() => setActive({ key, inspect: true })}>
            <span><span className="sr-only">Detalhes de </span>{w.name} <span aria-hidden>↗</span></span>
          </button>
          {w.capacity && <button className="oc-reload" type="button" aria-label={`Recarregar ${w.name}, ${rounds} de ${w.capacity}`} title={edition === "vigilia" ? "Confirmar recarga após Atletismo (DT 7)" : "Recarregar arma"}
            disabled={reloading || rounds === w.capacity} onClick={() => reload(w)}>
            <RotateCcw size={14} />
            {studyElement && <span className="oc-cartridges" aria-hidden>
              {Array.from({ length: w.capacity }, (_, i) => <i key={i} data-loaded={i < (rounds ?? 0)} />)}
            </span>}
            {rounds}/{w.capacity}
          </button>}
          <div className="oc-spec">
            <span>{skill} · {attack.formula}</span>
            <strong>Dano {damage(w, value("for"), false, [], activePowers).formula}</strong>
            {critical && <span>Crítico {critical}</span>}
          </div>
        </div>
        <button type="button" className="oc-fire" aria-haspopup="dialog" aria-label={`Atacar com ${w.name}`}
          onClick={() => setActive({ key, inspect: false })}>
          {studyElement && w.skill === "Luta" ? <Swords size={20} /> : <Crosshair size={16} />}Atacar
        </button>
      </article>;
    })}
    {active && host && createPortal(<div {...skin} className={studyElement ? skin.className + " op1-state" : skin.className}>
      {gamma && "highBonus" in active && remaining(active) !== 0 && (quickAttack || !selected?.inspect)
        ? <GammaTest weapon={active} rounds={remaining(active)} skill={active.skill} close={() => { setActive(null); clearAttack?.(); }} />
        : <AttackModal legadoCheck={legadoCheck} aim={aim} studyElement={studyElement} savedShot={resumed || undefined} inspiration={inspiration} inspirationPending={inspirationPending} order={quickAttack ? order : undefined} onAttack={gamma && remaining(active) !== 0 ? () => setActive({ key: active.key ?? active.name, inspect: false }) : undefined}
         key={edition + ":" + (resumed ? resumed.id : active.key ?? active.name)} inspect={!resumed && !quickAttack && selected?.inspect}
        martial={martial} followUp={!resumed && quickAttack ? followUp : undefined}
        traits={traits} persist={persist} secret={secret} cursed={cursed} effort={effort} onRoll={onRoll} consumeCurse={consumeCurse} activePowers={activePowers} weapon={resumed ? active : modifiedWeapon(active, activePowers)} edition={edition} value={value}
        rounds={remaining(active)} change={count => change(active, count)} close={() => { setResume(false); setActive(null); clearAttack?.(); }} />}
    </div>, host)}
  </section>;
}

type Special = ReturnType<typeof specialAttacks>[number];

function SpecialAttack({ options, selected, balance, unit, disabled, choose }: {
  options: Special[]; selected?: Special; balance: number; unit: string; disabled: boolean; choose: (index: number) => void;
}) {
  const step = options[0].attack;
  return <section className="oc-special" aria-label="Ataque especial">
    <header><Swords size={16} aria-hidden/>Ataque especial
      <strong aria-live="polite">{selected ? selected.cost + " " + unit : "Sem gasto"}</strong>
    </header>
    {(["attack", "damage"] as const).map(key => {
      const label = key === "attack" ? "Ataque" : "Dano";
      const value = selected?.[key] ?? 0;
      const other = key === "attack" ? "damage" : "attack";
      const next = (delta: number) => options.findIndex(option =>
        option[key] === value + delta && option[other] === (selected?.[other] ?? 0));
      const up = next(step);
      return <div key={key} data-active={value > 0}>
        <button type="button" disabled={disabled || !value} aria-label={"Reduzir bônus de " + label}
          onClick={() => choose(next(-step))}><Minus size={16}/></button>
        <span>{label}<b>+{value}</b></span>
        <button type="button" disabled={disabled || up < 0 || options[up].cost > balance}
          aria-label={"Aumentar bônus de " + label} onClick={() => choose(up)}><Plus size={16}/></button>
      </div>;
    })}
  </section>;
}

export function AttackModal({ legadoCheck, aim, studyElement, martial, followUp, savedShot, inspiration, inspirationPending, order, onAttack, traits, persist, secret = false, cursed, inspect = false, effort, activePowers = [], onRoll, target, weapon: heldWeapon, edition, value, rounds, change, close, consumeCurse }: Sample & {
  onAttack?: () => void;
  inspect?: boolean;
  weapon: Weapon;
  target?: { element?: string; name: string; defense: number; apply: (amount: number) => void };
  rounds?: number;
  change?: (count: number) => void;
  close: () => void;
}) {
  const [details, setDetails] = useState(inspect);
  const beta = edition === "vigilia";
  const fixedFollowUp = followUp?.kind === "extra" && edition === "arquivo" ? undefined : followUp;
  const [opponent, setOpponent] = useState(target?.name ?? followUp?.name ?? "");
  const situation = useFieldAttack(heldWeapon,attribute(edition,heldWeapon));
  const weapon = situation.thrown ?? heldWeapon;
  const attr = attribute(edition, weapon);
  const n = value(attr);
  const [aimed,setAimed]=useState(savedShot?.impact ?? {...emptyImpact,type:impactType(heldWeapon.detail)});
  const [defense, setDefense] = useState(beta ? "7" : String(savedShot?.defense ?? followUp?.defense ?? order?.defense ?? target?.defense ?? 15));
  const [traded, setTraded] = useState<number[]>([]);
  const trade = traded.length;
  const lastPublished = useRef(savedShot ? performance.now() : 0);
  const [shot, setShot] = useState<ArsenalShot | undefined>(savedShot);
  const rolls = shot?.rolls ?? [];
  const [actualDamage, setActualDamage] = useState("");
  const [recovery, setRecovery] = useState<number[] | null>(null);
  const master = target ? masterElement(edition, target.element) : undefined;
  const visual = master ?? studyElement;
  const cards = edition === "legado" && !target;
  const toss = useOrdemThrow(cards ? "Legado" : edition === "arquivo" ? visual : undefined);
  const [wounds, setWounds] = useState<number[] | null>(savedShot?.wounds ?? null);
  const valid = Number.isInteger(+defense) && +defense > 0 && +defense <= 999;
  const [usePancada, setPancada] = useState(false);
  const pancada = !!traits?.pancada && usePancada;
  const [useCurse, setUseCurse] = useState(false);
  const charged = cursed ?? !!consumeCurse;
  const buyCurse = traits?.curse && useCurse && !charged;
  const [mode, chooseFear] = useState<FearMode>("normal");
  const prepared = activePowers.find(p => p.preparedFear)?.preparedFear;
  const fear: Fear | undefined = traits?.fear ? { sides: traits.fear, mode: prepared ?? mode, prepared: !!prepared } : undefined;
  const [attackMod, setAttackMod] = useState(0);
  const [damageMod, setDamageMod] = useState(0);
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  const skill = shot?.skill ?? (charged || buyCurse ? "Ocultismo" : weapon.skill);
  const [lucky, setLucky] = useState(false);
  const [hurt, setHurt] = useState(false);
  const flow = activePowers.find(e => e.bonuses?.hurtTarget);
  const applied = activePowers.map(e => hurt && e === flow ? { ...e, bonuses: { attack: e.bonuses!.hurtTarget, damage: e.bonuses!.hurtTarget } } : e);
  applied.push(...situation.effects);
  const [specialIndex, setSpecialIndex] = useState(-1);
  const specials = beta ? [] : specialAttacks(activePowers, weapon.skill === "Luta", traits);
  const selected = specials[specialIndex];
  const cost = shot?.cost ?? ((selected?.cost ?? 0) + Number(pancada) + (buyCurse ? curseCost : 0) +
    (fear && !prepared ? fearCosts[fear.mode] : 0));
  const badModifier = [attackMod, damageMod].some(n => !Number.isInteger(n) || Math.abs(n) > 99);
  const unavailable = badModifier || !!situation.blocked || cost + situation.cost > (situation.balance ?? effort?.balance ?? 0);
  if (selected) applied.push({ name: "Ataque Especial", duration: "Ataque", note: "", affinity: "",
    bonuses: { attack: selected.attack, damage: selected.damage } });
  if (pancada) applied.push({ name: "Pancada Forte", duration: "Ataque", note: "", affinity: "",
    bonuses: { skillDice: 1 } });
  if (edition === "legado" && order?.weakness && !applied.some(power=>power.name==="Indicar Fraquezas")) {
    applied.push({name:"Indicar Fraquezas", duration:"Ataque", affinity:"",
      note:"+2 no ataque e +1 pela margem de ameaça.", bonuses:weaknessBonuses()});
  }
  const automatic = beta ? [] : applied.filter(power=>activePowers.includes(power) || power.name==="Indicar Fraquezas").filter(power =>
    checkBonus([power], skill, weapon) || bonusDamage([power], weapon).terms.length ||
    bonus([power], ["threat", "multiplier", "skillDice", ...(weapon.skill === "Luta" ? ["meleeThreat"] : [])], weapon.key ?? weapon.name)
  ).map(power => power.name);
  const attackSources: BonusSource[] = [["Perícia", value(skill)]];
  if (cards && trade) attackSources.push(["Troca", trade * 3]);
  const damageSources = useRef<BonusSource[]>([]);
  const base = attackPool(edition, weapon, n, value(skill), trade, applied, skill, fear, visual || cards ? attackSources : undefined);
  const dice = shot?.dice ?? { ...base, ...adjustPool(base, attackMod) };
  const rolledHit = rolls.length ? hit(dice, weapon, rolls, +defense) : null;
  const result = situation.miss && rolledHit ? {...rolledHit,success:false,critical:false,outcome:"Falha"} : rolledHit;
  function damageFor(values: number[], critical?: boolean, sources?: BonusSource[]) {
    const check = values.length ? hit(dice, weapon, values, +defense) : null;
    const raw = damage(weapon, value("for"), critical ?? !!check?.critical, check?.used ?? [], applied, sources);
    return !damageMod ? raw : { ...raw, fixed: raw.fixed + damageMod,
      formula: raw.formula + (damageMod < 0 ? " − " : " + ") + Math.abs(damageMod) };
  }
  const harm = shot?.harm ?? damageFor([]);
  const total = wounds ? wounds.reduce((sum, die) => sum + die, harm.fixed) : null;
  const impact = total !== null;
  const reload = !result && rounds === 0;
  const outcome = result?.critical ? "Acerto crítico" : result?.success ? "Acerto" : result?.outcome ?? "Ataque";
  async function advance() {
    if (busy || (shot?.test && inspirationPending)) return;
    fail("");
    wait(true);
    try {
      await resolveStep();
    } catch (err) {
      fail(err instanceof Error && !("code" in err) ? err.message :
        "Não foi possível salvar. Confira a conexão e tente novamente.");
    } finally { wait(false); }
  }
  async function resolveStep() {
    if (impact || (result && !result.success)) {
      if (order || followUp) { close(); return; }
      setSpecialIndex(-1);
      setAttackMod(0);
      setDamageMod(0);
      chooseFear("normal");
      setUseCurse(false);
      setHurt(false);
      situation.reset();
      setShot(undefined);
      setWounds(null);
      setRecovery(null);
      setActualDamage("");
    } else if (result) {
      const wounds = harm.faces.map(luckyRoll(roll, activePowers, lucky, false));
      const record = damageRecord(weapon, harm, wounds, rolls, dice.faces);
      if (persist) {
        // O limite compartilhado de publicações exige 250 ms entre registros.
        const remaining = 300 - (performance.now() - lastPublished.current);
        if (!beta && remaining > 0) await new Promise(resolve => setTimeout(resolve, remaining));
        await persist(weapon, record, 0, secret,
          shot && inspiration ? {finish:shot.id,rerolled:!!shot.rerolled} : undefined, 0,
          martial && shot ? {id: shot.id} : undefined, aim ? shot?.impact : undefined);
      }
      toss.start(harm.faces, wounds, harm.fixed, damageSources.current);
      setWounds(wounds);
      onRoll?.(record);
    } else if (reload && weapon.capacity) {
      if (persist) await persist(weapon, "reload", 0, secret);
      else change?.(weapon.capacity);
    } else {
      if (unavailable) return;
      const attack = dice.faces.map(luckyRoll(roll, activePowers, lucky, true));
      const powers = [...automatic, pancada && "Pancada Forte", selected && "Ataque Especial", (charged || buyCurse) && "Golpes Amaldiçoados",
        fear?.mode === "control" && "Controlando o Pavor", fear?.mode === "embrace" && "Abraçando o Pavor",
        hurt && flow?.name, lucky && "Afortunado"].filter((name): name is string => !!name);
      const record = attackRecord(dice, weapon, attack, +defense, powers);
      const id = !beta && (martial || inspiration && !secret) ? safeUuid() : "";
      const test = inspiration && !beta && !secret ? { ...record, inspirationPool: {
        id, expires:Date.now()+120_000, count:dice.faces.length, bonus:dice.bonus,
        low:dice.low, extraD4:false, lucky:lucky && activePowers.some(power=>power.bonuses?.lucky && power.affinity), attack:true,
        ...("threat" in weapon && {threat:weapon.threat}),
      }} : undefined;
      const parts: BonusSource[] = [];
      const nextShot = {
        ...(aim && !secret && aimed.target && {impact:aimed}),
        id, weapon, defense:+defense, rolls:attack, dice, cost, skill, harm:damageFor(attack, undefined, visual || cards ? parts : undefined), test,
        ...(test && {normal:damageFor(attack,false),critical:damageFor(attack,true)}),
      };
      if (persist) {
        await persist(weapon, record, cost, secret, test ? {save:nextShot} : undefined,
          [selected ? 2 : 0, Number(pancada), buyCurse ? curseCost : 0]
             .filter(Boolean).reduce((only, value) => only === 0 ? value : -1, 0),
          martial || followUp ? {
            id, followUp, target: order ? { name: order.target, defense: order.defense }
              : opponent.trim() ? { name: opponent.trim(), defense: +defense } : undefined,
          } : undefined);
        lastPublished.current = performance.now();
      } else {
        const outcome = hit(dice, weapon, attack, +defense);
        situation.apply?.(outcome.success,outcome.critical);
        if (selected || pancada) effort?.spend?.((selected?.cost ?? 0) + Number(pancada));
        consumeCurse?.();
        if (rounds !== undefined) change?.(rounds - 1);
      }
      if (attackMod) attackSources.push(["Ajuste manual", attackMod]);
      if (damageMod) parts.push(["Ajuste manual", damageMod]);
      damageSources.current = parts;
      toss.start(dice.faces, attack, dice.bonus, attackSources);
      setShot(nextShot);
      onRoll?.(record);
    }
  }
  const action = impact || (result && !result.success) ? (order || followUp ? "Concluir ataque" : "Novo ataque") :
    result ? (beta ? "Calcular dano" : "Rolar dano") : reload ? (beta ? "Confirmar recarga" : "Recarregar") : "Rolar ataque";

  const emblem = studyElement ? undefined : <WeaponMark recoil={!!result} key={impact ? "damage" : result ? "hit" : "ready"} weapon={weapon} edition={edition} />;
  const critical = criticalLabel(weapon, edition);
  if (details) return <Modal open title={weapon.name} eyebrow="Arsenal · Detalhes" emblem={emblem}
    frameClassName="ol-sheet or-modal oc-modal oc-details" maxWidthClass="max-w-md" onClose={close}
    footer={<div className="ol-actions">
      <button type="button" className="ol-primary" onClick={onAttack ?? (() => setDetails(false))}>
        {studyElement && weapon.skill === "Luta" ? <Swords /> : <Crosshair />}Atacar
      </button>
    </div>}>
    {studyElement ? <div className="oc-plate">
      <WeaponMark element={studyElement} weapon={weapon} edition={edition} />
      <p>{weapon.detail}</p>
    </div> : <p>{weapon.detail}</p>}
    <dl className="oc-profile">
      <div><dt>{skill}</dt><dd>{dice.formula}</dd></div>
      <div><dt>Dano</dt><dd>{harm.formula}</dd></div>
      {critical && <div><dt>Crítico</dt><dd>{critical}</dd></div>}
      {beta && <div><dt>RA</dt><dd>Maior dado do ataque</dd></div>}
      {rounds !== undefined && <div><dt>Munição</dt><dd>{rounds}/{weapon.capacity}</dd></div>}
    </dl>
  </Modal>;

  return <Modal open emblem={emblem} title={weapon.name} eyebrow={`${impact ? "Dano" : "Ataque"} · ${skill}`}
    frameClassName={target ? "ol-sheet or-modal oc-modal ot-modal" : "ol-sheet or-modal oc-modal"} maxWidthClass="max-w-md" onClose={() => { if (!busy) close(); }}
    footer={<div className="ol-actions">
      {toss.skip ?? <>
      {!target && !result && <button type="button" onClick={() => setDetails(true)}>Detalhes</button>}
      {target && impact && <button onClick={() => target.apply(total)}>Aplicar dano</button>}
      <button type="button" className="ol-primary" disabled={busy || (!!shot?.test && inspirationPending) || (!reload && (!valid || (!result && !!unavailable)))} onClick={advance}>{reload ? <RotateCcw /> : <Dices />}{busy ? "Salvando…" : action}</button>
      </>}
    </div>}>
    {toss.stage ? <MasterDice element={master}>{toss.stage}</MasterDice> : <>
    {error && <small role="alert">{error}</small>}
    {!impact && shot?.test && inspiration?.(shot.test, rerolled => {
      lastPublished.current = performance.now();
      const {shot: next} = rerollArsenalShot(shot,rerolled);
      onRoll?.(attackRecord(next.dice, next.weapon, next.rolls, next.defense, ["Inspirar Confiança"]));
      setShot(next);
    })}
    {persist && <small className="oc-rule">{secret ? "Somente o mestre" : "Visível à mesa"}{effort && " · Saldo " + effort.balance + " " + effort.unit}
      {!reload && cost > 0 && effort && (" · " + (result ? "Gasto" : "Custo total") + " " + cost + " " + effort.unit)}</small>}
    <div className="or-options" inert={busy}>
      {studyElement && <WeaponMark element={studyElement} weapon={weapon} edition={edition} />}
      <span>{fixedFollowUp ? "Alvo · " + fixedFollowUp.name : order ? "Brecha na Guarda · " + order.target : target ? "Alvo · " + target.name : weapon.detail}</span>
      {studyElement && !result && !reload && !order && !fixedFollowUp ? <div className="oc-target">
        <span>Defesa do alvo</span>
        <button type="button" aria-label="Diminuir defesa" disabled={!valid || +defense <= 1}
          onClick={() => setDefense(String(+defense - 1))}><Minus size={16} /></button>
        <input type="number" min="1" max="999" inputMode="numeric" aria-label="Defesa do alvo" aria-invalid={!valid}
          value={defense} onFocus={e => e.target.select()} onChange={e => setDefense(e.target.value)} />
        <button type="button" aria-label="Aumentar defesa" disabled={!valid || +defense >= 999}
          onClick={() => setDefense(String(+defense + 1))}><Plus size={16} /></button>
      </div> : studyElement && reload ? <strong>Sem munição</strong> :
      <label>{beta ? "DT" : "Defesa"}{result || order || fixedFollowUp ? <b>{defense}</b> :
        <input type="number" min="1" max="999" aria-invalid={!valid}
          value={defense} onChange={e => setDefense(e.target.value)} />}</label>}
    </div>
    {martial && !aimed.target && !shot && !reload && !fixedFollowUp && !target && !order && <label className="od-check">Alvo do ataque
      <input aria-label="Alvo do ataque" maxLength={80} value={opponent}
        disabled={busy} onChange={event => setOpponent(event.target.value)} />
    </label>}
    {aim && !secret && !result && !reload && <OrdemTarget onName={setOpponent} key={aim} cid={aim} value={aimed} change={setAimed}/>}
    {!result && !reload && situation.options}
    {result && situation.note && <small className="oc-rule" role="status">{situation.note}</small>}
    {!!automatic.length && !reload && <small className="oc-rule">Efeitos · {automatic.join(" · ")}</small>}
    {!result && !reload && effort && <>
      {charged ? <small className="oc-rule">Golpes Amaldiçoados · Ocultismo já preparado</small> :
        traits?.curse && <label className="od-check"><input type="checkbox" checked={useCurse}
          disabled={busy || (!useCurse && cost + curseCost > effort.balance)} onChange={e => setUseCurse(e.target.checked)}/>
          Golpes Amaldiçoados · Ocultismo por {curseCost} {effort.unit}</label>}
      {fear && <label className="od-check oc-fear">Pavor · d{fear.sides}
        <select value={fear.mode} disabled={busy || !!prepared} onChange={e => chooseFear(e.target.value as FearMode)}>
          <option value="normal">Enfrentar · sem gasto</option>
          <option value="control" disabled={fear.sides <= 4 || effort.balance < fearCosts.control}>Controlar · d{Math.max(4,fear.sides - 2)} · {fearCosts.control} PD</option>
          <option value="embrace" disabled={effort.balance < fearCosts.embrace}>Abraçar · +d{fear.sides} · {fearCosts.embrace} PD</option>
        </select>{prepared && <small>Já pago</small>}
      </label>}
    </>}
    {unavailable && !result && !reload && <small role="alert">{badModifier ? "Use inteiros entre −99 e 99." : situation.blocked || "Saldo insuficiente."}</small>}
    {!result && !reload && effort && specials.length > 0 &&
      <SpecialAttack options={specials} selected={selected} unit={effort.unit} disabled={busy}
        balance={effort.balance - cost + (selected?.cost ?? 0)} choose={setSpecialIndex}/>}
    {!result && !reload && effort && traits?.pancada && <label className="od-check">
      <input type="checkbox" checked={usePancada} disabled={busy || (!usePancada && cost >= effort.balance)}
        onChange={e => setPancada(e.target.checked)} />
      Pancada Forte · +1d20 por 1 {effort.unit}
    </label>}
    {!result && !reload && flow && <label className="od-check"><input type="checkbox" disabled={busy} checked={hurt} onChange={e => setHurt(e.target.checked)} />
      {flow.name} · alvo machucado · +{flow.bonuses?.hurtTarget} no ataque e dano</label>}
    {!impact && !reload && activePowers.some(e => e.bonuses?.lucky) && <label className="od-check">
      <input type="checkbox" disabled={busy} checked={lucky} onChange={e => setLucky(e.target.checked)} />
      Afortunado · rerrolar um 1 {activePowers.some(e => e.bonuses?.lucky && e.affinity) ? "no ataque e dano" : "no dano"}
    </label>}
    {!result && !reload && persist && <details className="oc-homebrew">
      <summary>Homebrew · modificadores{(attackMod !== 0 || damageMod !== 0) && " ativos"}</summary>
      <div inert={busy} className="or-options">
        <label>Ataque<input type="number" min="-99" max="99" placeholder="0" defaultValue={attackMod || ""} onChange={e => setAttackMod(Number(e.target.value))}/></label>
        <label>Dano<input type="number" min="-99" max="99" placeholder="0" defaultValue={damageMod || ""} onChange={e => setDamageMod(Number(e.target.value))}/></label>
      </div>
    </details>}
    {!valid && <small role="alert">Use um valor inteiro de 1 a 999.</small>}
    {cards && !reload && !result && <div inert={busy}>
      <LegadoCheckVoice attr={attr} name={skill} trade={trade} san={legadoCheck?.san} sanMax={legadoCheck?.sanMax} />
      <LegadoHand count={dice.low ? 0 : dice.faces.length + trade} traded={traded} change={setTraded}
        rolls={rolls} result={result} />
    </div>}
    {!cards && edition === "legado" && n > 1 && !result && !busy && <DiceTrade count={n} trade={trade}
      change={next => setTraded(Array.from({ length: next }, (_, i) => i + 2))} />}
    {!cards && <div className={studyElement ? "op1-check oc-ritual" : undefined} data-impact={impact} data-critical={result?.critical}>
      {studyElement && impact && <svg className="oc-strike" aria-hidden viewBox="0 0 400 200" fill="none" stroke="currentColor">
        <path pathLength="1" d={impactLines[studyElement]} />
      </svg>}
      <MasterDice element={master}><RollStage sources={toss.sources} onTotal={toss.onTotal} studyElement={visual} faceted={!!visual} key={impact ? "damage" : result ? "hit" : "ready"} edition={edition} attr={attr}
        faces={impact && !beta ? harm.faces : dice.faces} rolls={beta ? rolls : wounds ?? rolls}
        result={impact ? { total, keptIndex: beta && !result?.critical ? rolls.indexOf(Math.max(...result!.used)) : null } : result} /></MasterDice>
    </div>}
    <div className="or-verdict" role="status" data-pending={!!toss.onTotal} data-rolled={!!result} data-failure={(studyElement || edition === "legado") && result ? !result.success : undefined}>
      {cards && wounds && total !== null ?
        <LegadoVerdict label="Dano" total={total} kept={wounds} sources={toss.sources}>
          <RollStage edition={edition} attr={attr} faces={harm.faces} rolls={wounds} result={{total, keptIndex: null}} />
        </LegadoVerdict>
        : cards && result && result.keptIndex != null ?
        <LegadoVerdict attack face={checkFace(attr, skill)} label={outcome} kept={rolls[result.keptIndex]} sources={toss.sources}
          total={result.total} dt={Number(defense)}>
          <LegadoHand count={dice.low ? 0 : dice.faces.length + trade} traded={traded} change={setTraded}
            rolls={rolls} result={result} />
        </LegadoVerdict> : <>
      <strong>{impact ? "Dano" : outcome}</strong>
      <span>{impact ? harm.formula : dice.formula}{result && ` = ${total ?? result.total}`}</span>
      </>}
      {result && <span className="sr-only">Dados {(beta ? rolls : wounds ?? rolls).join(", ")}
        {studyElement && !impact && result.keptIndex != null && `. Usado o ${result.keptIndex + 1}º dado.`}</span>}
    </div>
    <div className="oc-notes">
      <span>{impact ? `${outcome} · ${result?.total}` : `Dano · ${harm.formula}`}</span>
      {!result && critical && <span>{studyElement && "Crítico · "}{critical}</span>}
      {rounds !== undefined && <span>Munição {rounds}/{weapon.capacity}</span>}
    </div>
    {dice.fear && <small className="oc-rule">{dice.fear.mode === "embrace" ? "Pavor convertido em bônus" :
      !result ? "O Pavor anula resultados menores que ele." : rolls[2] === 1 ? "Pavor superado" :
      "Pavor " + rolls[2] + " · " + (result.used.length ? "valem " + result.used.join(" + ") : "todos anulados")}</small>}
    {impact && result?.critical && weapon.skill === "Luta" && effort?.recover && bonus(activePowers, ["lethalRecovery"]) > 0 &&
      <div className="oc-homebrew">
        {recovery ? <p role="status">Técnica Letal · {recovery.join(" + ")} {effort.unit} antes do limite</p> : <>
          <label>Técnica Letal · dano efetivo
            <input type="number" min="0" step="1" value={actualDamage} onChange={e => setActualDamage(e.target.value)} />
          </label>
          <button type="button" disabled={!actualDamage || !lethalRecoveryDice(Number(actualDamage)) || busy}
            onClick={() => {
              const rolled = Array.from({ length: lethalRecoveryDice(Number(actualDamage)) }, () => roll(4));
              setRecovery(rolled);
              effort.recover?.(rolled.reduce((total, die) => total + die, 0));
            }}>Recuperar {effort.unit}</button>
        </>}
      </div>}
    {beta && impact && weapon.name === "Balista" && <small className="oc-rule">Ignore 5 de RD. Alvo atordoado por uma rodada.</small>}
    {beta && (!dice.fear || reload) && <small className="oc-rule">{weapon.capacity && !rounds && !result
      ? "Confirme que usou um virote de ferro, gastou uma ação e passou em Atletismo (DT 7)."
      : result?.critical ? "Crítico · some os dois dados ao dano." : "RA · use o maior dado do ataque."}</small>}
    </>}
  </Modal>;
}
