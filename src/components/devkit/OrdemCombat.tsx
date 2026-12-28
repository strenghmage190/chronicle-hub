import {useGamma,GammaTest} from "../character/GammaPanel";
import type { ActivePower } from "./ordemPowers";
import { useState, type ReactNode, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { Backpack, Crosshair, Dices, RotateCcw, Swords } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { luckyRoll } from "./ordemCatalogEffects";
import { specialAttacks, arsenal, modifiedWeapon, attackPool, damage, hit, attackRecord, damageRecord, type Weapon, type CombatRecord } from "./ordemCombat";
import { DiceTrade, RollStage } from "./OrdemRollModal";
import type { Bag } from "./ordemInventory";
import type { Edition } from "./ordemRoll";
import "./ordem-combat.css";

type Sample = { effort?: { balance: number; unit: string; spend: (cost: number) => void }; activePowers?: ActivePower[]; onRoll?: (record: CombatRecord) => void; edition: Edition; value: (key: string) => number; consumeCurse?: () => void };
const roll = (sides: number) => 1 + Math.floor(Math.random() * sides);
const attribute = (edition: Edition, weapon: Weapon) =>
  edition === "vigilia" ? "fis" : weapon.skill === "Luta" ? "for" : "agi";

export function OrdemCombat({ effort, activePowers = [], available, actions, onRoll, host, skin, edition, value, bag, consumeCurse, savedAmmo, onAmmo, openInventory, quickAttack, clearAttack, useSceneWeapon = true }: Sample & {
  actions?: ReactNode;
  available?: Weapon[];
  bag: Bag;
  savedAmmo?: Record<string, number>;
  onAmmo?: (name: string, count: number) => void;
  useSceneWeapon?: boolean;
  openInventory?: () => void;
  quickAttack?: string;
  clearAttack?: () => void;
  host: HTMLElement | null;
  skin: HTMLAttributes<HTMLDivElement>;
}) {
  const gamma=useGamma();
  const [ammo, setAmmo] = useState<Record<string, number>>({});
  const [selected, setActive] = useState<Weapon | null>(null);
  const weapons = (available ?? arsenal[edition]).filter(w => (useSceneWeapon && w.name === "Balista") || (bag[w.key ?? w.name]?.equipped && bag[w.key ?? w.name]?.quantity));
  const blood = activePowers.find(e => e.bonuses?.bloodWeapon);
  if (blood) weapons.push({ name: "Arma de Sangue", icon: "Espada", skill: "Luta", detail: "Sangue · Leve",
    count: 1, sides: blood.affinity ? 10 : 6, threat: 20, multiplier: 2 });
  const active = weapons.find(w => quickAttack ? w.name === quickAttack : selected && (w.key ?? w.name) === (selected.key ?? selected.name));
  const remaining = (w: Weapon) => (savedAmmo ?? ammo)[w.name] ?? w.capacity;
  const change = (w: Weapon, count: number) => {
    if (onAmmo) onAmmo(w.name, count);
    else setAmmo(old => ({ ...old, [w.name]: count }));
  };

  return <section className="ol-sheet oc-panel" aria-label="Combate">
    <header><Swords size={18} /> Combate <small>Armas em uso</small></header>
    {actions}
    {!weapons.length && (openInventory ? <div className="oc-empty">
      <p>Equipe uma arma no inventário para atacar.</p>
      <button type="button" onClick={openInventory}><Backpack size={17} aria-hidden />Abrir inventário</button>
    </div> : <p>Equipe uma arma no inventário para atacar.</p>)}
    {weapons.map(original => {
      const w = modifiedWeapon(original, activePowers);
      const n = value(attribute(edition, w));
      const attack = attackPool(edition, w, n, value(consumeCurse ? "Ocultismo" : w.skill), 0, activePowers, consumeCurse ? "Ocultismo" : w.skill);
      return <article key={w.name}>
        <span className="oc-print" style={{ backgroundImage: `url("/images/ordem/icons/armament/${w.icon}.svg")` }} />
        <div className="oc-name"><b>{w.name}</b><small>{w.detail}</small></div>
        <div className="oc-stats">
          <div className="oc-stat"><small>{consumeCurse ? "Ocultismo" : w.skill}</small>{attack.formula}</div>
          <div className="oc-stat"><small>Dano</small>{damage(w, value("for"), false, [], activePowers).formula}</div>
          {openInventory && "threat" in w && <div className="oc-stat">
            <small>Crítico</small>{edition === "legado" ? "Defesa +10" : w.threat} / ×{w.multiplier}
          </div>}
        </div>
        {w.capacity && <button className="oc-reload" type="button" aria-label={`Recarregar ${w.name}`} title={edition === "vigilia" ? "Confirmar recarga após Atletismo (DT 7)" : "Recarregar arma"}
          disabled={remaining(w) === w.capacity} onClick={() => change(w, w.capacity ?? 0)}>
          <RotateCcw size={14} /> {remaining(w)}/{w.capacity}
        </button>}
        <button type="button" aria-haspopup="dialog" aria-label={`Atacar com ${w.name}`}
          onClick={() => setActive(original)}><Crosshair size={16} />Atacar</button>
      </article>;
    })}
    {active && weapons.includes(active) && host && createPortal(<div {...skin}>
      {gamma&&"highBonus" in active?<GammaTest weapon={active} rounds={remaining(active)} skill={active.skill} close={()=>{setActive(null);clearAttack?.()}}/>:<AttackModal effort={effort} onRoll={onRoll} consumeCurse={consumeCurse} activePowers={activePowers} weapon={modifiedWeapon(active, activePowers)} edition={edition} value={value}
        rounds={remaining(active)} change={count => change(active, count)} close={() => { setActive(null); clearAttack?.(); }} />}
    </div>, host)}
  </section>;
}

export function AttackModal({ effort, activePowers = [], onRoll, target, weapon, edition, value, rounds, change, close, consumeCurse }: Sample & {
  weapon: Weapon;
  target?: { name: string; defense: number; apply: (amount: number) => void };
  rounds?: number;
  change: (count: number) => void;
  close: () => void;
}) {
  const beta = edition === "vigilia";
  const attr = attribute(edition, weapon);
  const n = value(attr);
  const [defense, setDefense] = useState(beta ? "7" : String(target?.defense ?? 15));
  const [trade, setTrade] = useState(0);
  const [rolls, setRolls] = useState<number[]>([]);
  const [wounds, setWounds] = useState<number[] | null>(null);
  const valid = Number.isInteger(+defense) && +defense > 0 && +defense <= 999;
  const [charged, setCharged] = useState(!!consumeCurse);
  const skill = charged ? "Ocultismo" : weapon.skill;
  const [lucky, setLucky] = useState(false);
  const [hurt, setHurt] = useState(false);
  const flow = activePowers.find(e => e.bonuses?.hurtTarget);
  const applied = activePowers.map(e => hurt && e === flow ? { ...e, bonuses: { attack: e.bonuses!.hurtTarget, damage: e.bonuses!.hurtTarget } } : e);
  const [specialIndex, setSpecialIndex] = useState(-1);
  const specials = specialAttacks(activePowers, weapon.skill === "Luta");
  const selected = specials[specialIndex];
  const unavailable = selected && (!effort || effort.balance < selected.cost);
  if (selected) applied.push({ name: "Ataque Especial", duration: "Ataque", note: "", affinity: "",
    bonuses: { attack: selected.attack, damage: selected.damage } });
  const dice = attackPool(edition, weapon, n, value(skill), trade, applied, skill);
  const result = rolls.length ? hit(dice, weapon, rolls, +defense) : null;
  const harm = damage(weapon, value("for"), !!result?.critical, rolls, applied);
  const total = wounds ? wounds.reduce((sum, die) => sum + die, harm.fixed) : null;
  const impact = total !== null;
  const reload = !result && rounds === 0;
  const outcome = result?.critical ? "Acerto crítico" : result?.success ? "Acerto" : result?.outcome ?? "Ataque";
  function advance() {
    if (impact || (result && !result.success)) {
      setSpecialIndex(-1);
      setHurt(false);
      setCharged(false);
      setRolls([]);
      setWounds(null);
    } else if (result) {
      const wounds = harm.faces.map(luckyRoll(roll, activePowers, lucky, false));
      setWounds(wounds);
      onRoll?.(damageRecord(weapon, harm, wounds, rolls));
    } else if (reload && weapon.capacity) {
      change(weapon.capacity);
    } else {
      if (unavailable) return;
      if (selected) effort?.spend(selected.cost);
      const attack = dice.faces.map(luckyRoll(roll, activePowers, lucky, true));
      setRolls(attack);
      onRoll?.(attackRecord(dice, weapon, attack, +defense));
      consumeCurse?.();
      if (rounds !== undefined) change(rounds - 1);
    }
  }
  const action = impact || (result && !result.success) ? "Novo ataque" :
    result ? (beta ? "Calcular dano" : "Rolar dano") : rounds === 0 ? "Recarregar" : "Rolar ataque";

  return <Modal open title={weapon.name} eyebrow={`${impact ? "Dano" : "Ataque"} · ${skill}`}
    frameClassName={target ? "ol-sheet or-modal oc-modal ot-modal" : "ol-sheet or-modal oc-modal"} maxWidthClass="max-w-md" onClose={close}
    footer={<div className="ol-actions">
      {target && impact && <button onClick={() => target.apply(total)}>Aplicar dano</button>}
      <button type="button" className="ol-primary" disabled={!reload && (!valid || (!result && !!unavailable))} onClick={advance}>{reload ? <RotateCcw /> : <Dices />}{action}</button>
    </div>}>
    <div className="or-options">
      <span>{target ? "Alvo · " + target.name : weapon.detail}</span>
      <label>{beta ? "DT" : "Defesa"}{result ? <b>{defense}</b> :
        <input type="number" min="1" max="999" aria-invalid={!valid}
          value={defense} onChange={e => setDefense(e.target.value)} />}</label>
    </div>
    {!result && effort && specials.length > 0 && <label className="od-check">Ataque especial
      <select value={specialIndex} onChange={e => setSpecialIndex(+e.target.value)}>
        <option value="-1">Sem gasto · {effort.balance} {effort.unit}</option>
        {specials.map((s,i) => <option key={i} value={i} disabled={s.cost > effort.balance}>
          {s.cost} {effort.unit} · +{s.attack} ataque · +{s.damage} dano
        </option>)}
      </select>
    </label>}
    {!result && flow && <label className="od-check"><input type="checkbox" checked={hurt} onChange={e => setHurt(e.target.checked)} />
      Alvo machucado · +{flow.bonuses?.hurtTarget} no ataque e dano</label>}
    {!impact && activePowers.some(e => e.bonuses?.lucky) && <label className="od-check">
      <input type="checkbox" checked={lucky} onChange={e => setLucky(e.target.checked)} />
      Afortunado · rerrolar um 1 {activePowers.some(e => e.bonuses?.lucky && e.affinity) ? "no ataque e dano" : "no dano"}
    </label>}
    {!valid && <small role="alert">Use um valor inteiro de 1 a 999.</small>}
    {edition === "legado" && n > 1 && !result && <DiceTrade count={n} trade={trade} change={setTrade} />}
    <div data-impact={impact} data-critical={result?.critical}>
      <RollStage key={impact ? "damage" : result ? "hit" : "ready"} edition={edition} attr={attr}
        faces={impact && !beta ? harm.faces : dice.faces} rolls={beta ? rolls : wounds ?? rolls}
        result={impact ? { total, keptIndex: beta && !result?.critical ? rolls.indexOf(Math.max(...rolls)) : null } : result} />
    </div>
    <div className="or-verdict" role="status">
      <strong>{impact ? "Dano" : outcome}</strong>
      <span>{impact ? harm.formula : dice.formula}{result && ` = ${total ?? result.total}`}</span>
      {result && <span className="sr-only">Dados {(beta ? rolls : wounds ?? rolls).join(", ")}</span>}
    </div>
    <div className="oc-notes">
      <span>{impact ? `${outcome} · ${result?.total}` : `Dano · ${harm.formula}`}</span>
      {!result && "threat" in weapon && <span>{edition === "legado" ? "Defesa +10" : weapon.threat} / ×{weapon.multiplier}</span>}
      {rounds !== undefined && <span>Munição {rounds}/{weapon.capacity}</span>}
    </div>
    {beta && <small className="oc-rule">{weapon.capacity && !rounds && !result
      ? "Confirme a recarga após o teste de Atletismo (DT 7)."
      : result?.critical ? "Crítico · some os dois dados ao dano." : "RA · use o maior dado do ataque."}</small>}
  </Modal>;
}
