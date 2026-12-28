import type { ArsenalCommit } from "@/lib/firebase/ordemArsenal";
import type { ActivePower } from "./ordemPowers";
import { useState, type ReactNode, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { Backpack, Crosshair, Dices, RotateCcw, Swords } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { luckyRoll } from "./ordemCatalogEffects";
import { equippedWeapons, specialAttacks, arsenal, ammoChanges, remainingAmmo, modifiedWeapon, attackPool, damage, hit, attackRecord, damageRecord, type Weapon, type CombatRecord } from "./ordemCombat";
import { DiceTrade, RollStage } from "./OrdemRollModal";
import type { Bag } from "./ordemInventory";
import type { Edition } from "./ordemRoll";
import "./ordem-combat.css";

type Sample = { persist?: ArsenalCommit; secret?: boolean; cursed?: boolean; effort?: { balance: number; unit: string; spend?: (cost: number) => void }; activePowers?: ActivePower[]; onRoll?: (record: CombatRecord) => void; edition: Edition; value: (key: string) => number; consumeCurse?: () => void };
const roll = (sides: number) => 1 + Math.floor(Math.random() * sides);
const attribute = (edition: Edition, weapon: Weapon) =>
  edition === "vigilia" ? "fis" : weapon.skill === "Luta" ? "for" : "agi";

function WeaponMark({ weapon, edition, recoil }: { weapon: Weapon; edition: Edition; recoil?: boolean }) {
  const motif = {
    arquivo: "M40 0V13M40 67V80M0 40H13M67 40H80",
    vigilia: "M40 2L7 59H73ZM40 78L7 21H73Z",
    legado: "M40 1L79 40L40 79L1 40Z",
  };
  return <span className="oc-print" data-recoil={recoil} aria-hidden>
    <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="40" cy="40" r="36" strokeDasharray="24 3 2 3" />
      <path d={motif[edition]} />
    </svg>
    <span style={{ backgroundImage: `url("/images/ordem/icons/armament/${weapon.icon}.svg")` }} />
  </span>;
}

function criticalLabel(w: Weapon, edition: Edition) {
  return "threat" in w ? `${edition === "legado" ? "Defesa +10" : w.threat} / ×${w.multiplier}` : null;
}

export function OrdemCombat({ persist, secret, cursed, effort, activePowers = [], available, actions, onRoll, host, skin, edition, value, bag, consumeCurse, savedAmmo, onAmmo, openInventory, quickAttack, clearAttack, useSceneWeapon = true }: Sample & {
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
  const [reloading, setReloading] = useState(false);
  const [reloadError, setReloadError] = useState("");
  const [ammo, setAmmo] = useState<Record<string, number>>({});
  const [selected, setActive] = useState<{ key: string; inspect: boolean } | null>(null);
  const weapons = equippedWeapons(available ?? arsenal[edition], bag, activePowers, useSceneWeapon);
  const active = weapons.find(w => (w.key ?? w.name) === (quickAttack || selected?.key));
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

  return <section className="ol-sheet oc-panel" aria-label="Combate">
    <header><Swords size={18} /> Arsenal de campo <small>EQP / {weapons.length}</small></header>
    {actions}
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
      return <article key={key}>
        <WeaponMark weapon={w} edition={edition} />
        <div className="oc-name">
          <button type="button" className="oc-inspect" aria-haspopup="dialog"
            onClick={() => setActive({ key, inspect: true })}>
            <span><span className="sr-only">Detalhes de </span>{w.name} <span aria-hidden>↗</span></span>
          </button>
          {w.capacity && <button className="oc-reload" type="button" aria-label={`Recarregar ${w.name}, ${remaining(w)} de ${w.capacity}`} title={edition === "vigilia" ? "Confirmar recarga após Atletismo (DT 7)" : "Recarregar arma"}
            disabled={reloading || remaining(w) === w.capacity} onClick={() => reload(w)}>
            <RotateCcw size={14} /> {remaining(w)}/{w.capacity}
          </button>}
          <div className="oc-spec">
            <span>{skill} · {attack.formula}</span>
            <strong>Dano {damage(w, value("for"), false, [], activePowers).formula}</strong>
            {critical && <span>Crítico {critical}</span>}
          </div>
        </div>
        <button type="button" className="oc-fire" aria-haspopup="dialog" aria-label={`Atacar com ${w.name}`}
          onClick={() => setActive({ key, inspect: false })}><Crosshair size={16} />Atacar</button>
      </article>;
    })}
    {active && host && createPortal(<div {...skin}>
      <AttackModal key={edition + ":" + (active.key ?? active.name)} inspect={!quickAttack && selected?.inspect}
        persist={persist} secret={secret} cursed={cursed} effort={effort} onRoll={onRoll} consumeCurse={consumeCurse} activePowers={activePowers} weapon={modifiedWeapon(active, activePowers)} edition={edition} value={value}
        rounds={remaining(active)} change={count => change(active, count)} close={() => { setActive(null); clearAttack?.(); }} />
    </div>, host)}
  </section>;
}

export function AttackModal({ persist, secret = false, cursed, inspect = false, effort, activePowers = [], onRoll, target, weapon, edition, value, rounds, change, close, consumeCurse }: Sample & {
  inspect?: boolean;
  weapon: Weapon;
  target?: { name: string; defense: number; apply: (amount: number) => void };
  rounds?: number;
  change?: (count: number) => void;
  close: () => void;
}) {
  const [details, setDetails] = useState(inspect);
  const beta = edition === "vigilia";
  const attr = attribute(edition, weapon);
  const n = value(attr);
  const [defense, setDefense] = useState(beta ? "7" : String(target?.defense ?? 15));
  const [trade, setTrade] = useState(0);
  const [rolls, setRolls] = useState<number[]>([]);
  const [wounds, setWounds] = useState<number[] | null>(null);
  const valid = Number.isInteger(+defense) && +defense > 0 && +defense <= 999;
  const [usedCurse, setUsedCurse] = useState(false);
  const charged = rolls.length ? usedCurse : (cursed ?? !!consumeCurse);
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  const skill = charged ? "Ocultismo" : weapon.skill;
  const [lucky, setLucky] = useState(false);
  const [hurt, setHurt] = useState(false);
  const flow = activePowers.find(e => e.bonuses?.hurtTarget);
  const applied = activePowers.map(e => hurt && e === flow ? { ...e, bonuses: { attack: e.bonuses!.hurtTarget, damage: e.bonuses!.hurtTarget } } : e);
  const [specialIndex, setSpecialIndex] = useState(-1);
  const [extraCost, setExtraCost] = useState(0);
  const specials = beta ? [] : specialAttacks(activePowers, weapon.skill === "Luta");
  const selected = specials[specialIndex];
  const cost = (selected?.cost ?? 0) + extraCost;
  const unavailable = !Number.isSafeInteger(extraCost) || extraCost < 0 || cost > (effort?.balance ?? 0);
  if (selected) applied.push({ name: "Ataque Especial", duration: "Ataque", note: "", affinity: "",
    bonuses: { attack: selected.attack, damage: selected.damage } });
  const dice = attackPool(edition, weapon, n, value(skill), trade, applied, skill);
  const result = rolls.length ? hit(dice, weapon, rolls, +defense) : null;
  const harm = damage(weapon, value("for"), !!result?.critical, rolls, applied);
  const total = wounds ? wounds.reduce((sum, die) => sum + die, harm.fixed) : null;
  const impact = total !== null;
  const reload = !result && rounds === 0;
  const outcome = result?.critical ? "Acerto crítico" : result?.success ? "Acerto" : result?.outcome ?? "Ataque";
  async function advance() {
    if (busy) return;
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
      setSpecialIndex(-1);
      setExtraCost(0);
      setHurt(false);
      setUsedCurse(false);
      setRolls([]);
      setWounds(null);
    } else if (result) {
      const wounds = harm.faces.map(luckyRoll(roll, activePowers, lucky, false));
      const record = damageRecord(weapon, harm, wounds, rolls, dice.faces);
      if (persist) await persist(weapon, record, 0, secret);
      setWounds(wounds);
      onRoll?.(record);
    } else if (reload && weapon.capacity) {
      if (persist) await persist(weapon, "reload", 0, secret);
      else change?.(weapon.capacity);
    } else {
      if (unavailable) return;
      const attack = dice.faces.map(luckyRoll(roll, activePowers, lucky, true));
      const record = attackRecord(dice, weapon, attack, +defense);
      if (persist) await persist(weapon, record, cost, secret);
      else {
        if (selected) effort?.spend?.(selected.cost);
        consumeCurse?.();
        if (rounds !== undefined) change?.(rounds - 1);
      }
      setUsedCurse(charged);
      setRolls(attack);
      onRoll?.(record);
    }
  }
  const action = impact || (result && !result.success) ? "Novo ataque" :
    result ? (beta ? "Calcular dano" : "Rolar dano") : reload ? (beta ? "Confirmar recarga" : "Recarregar") : "Rolar ataque";

  const emblem = <WeaponMark recoil={!!result} key={impact ? "damage" : result ? "hit" : "ready"} weapon={weapon} edition={edition} />;
  const critical = criticalLabel(weapon, edition);
  if (details) return <Modal open title={weapon.name} eyebrow="Arsenal · Detalhes" emblem={emblem}
    frameClassName="ol-sheet or-modal oc-modal" maxWidthClass="max-w-md" onClose={close}
    footer={<div className="ol-actions">
      <button type="button" className="ol-primary" onClick={() => setDetails(false)}><Crosshair />Atacar</button>
    </div>}>
    <p>{weapon.detail}</p>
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
      {!target && !result && <button type="button" onClick={() => setDetails(true)}>Detalhes</button>}
      {target && impact && <button onClick={() => target.apply(total)}>Aplicar dano</button>}
      <button type="button" className="ol-primary" disabled={busy || (!reload && (!valid || (!result && !!unavailable)))} onClick={advance}>{reload ? <RotateCcw /> : <Dices />}{busy ? "Salvando…" : action}</button>
    </div>}>
    {error && <small role="alert">{error}</small>}
    {persist && <small className="oc-rule">{secret ? "Somente o mestre" : "Visível à mesa"}
      {!reload && cost > 0 && effort && (" · " + (result ? "Gasto" : "Custo total") + " " + cost + " " + effort.unit)}</small>}
    <div className="or-options" inert={busy}>
      <span>{target ? "Alvo · " + target.name : weapon.detail}</span>
      <label>{beta ? "DT" : "Defesa"}{result ? <b>{defense}</b> :
        <input type="number" min="1" max="999" aria-invalid={!valid}
          value={defense} onChange={e => setDefense(e.target.value)} />}</label>
    </div>
    {persist && effort && !result && !reload && <div className="or-options" inert={busy}>
      <span>Saldo · {effort.balance} {effort.unit}</span>
      <label>Gasto extra ({effort.unit})<input type="number" min={0} max={Math.max(0, effort.balance - (selected?.cost ?? 0))}
        value={extraCost || ""} placeholder="0" onChange={e => setExtraCost(Number(e.target.value))}/></label>
    </div>}
    {unavailable && !result && !reload && <small role="alert">Confira o gasto e o saldo disponível.</small>}
    {!result && !reload && effort && specials.length > 0 && <label className="od-check">Ataque especial
      <select disabled={busy} value={specialIndex} onChange={e => setSpecialIndex(+e.target.value)}>
        <option value="-1">Sem gasto · {effort.balance} {effort.unit}</option>
        {specials.map((s,i) => <option key={i} value={i} disabled={s.cost > effort.balance}>
          {s.cost} {effort.unit} · +{s.attack} ataque · +{s.damage} dano
        </option>)}
      </select>
    </label>}
    {!result && flow && <label className="od-check"><input type="checkbox" disabled={busy} checked={hurt} onChange={e => setHurt(e.target.checked)} />
      Alvo machucado · +{flow.bonuses?.hurtTarget} no ataque e dano</label>}
    {!impact && activePowers.some(e => e.bonuses?.lucky) && <label className="od-check">
      <input type="checkbox" disabled={busy} checked={lucky} onChange={e => setLucky(e.target.checked)} />
      Afortunado · rerrolar um 1 {activePowers.some(e => e.bonuses?.lucky && e.affinity) ? "no ataque e dano" : "no dano"}
    </label>}
    {!valid && <small role="alert">Use um valor inteiro de 1 a 999.</small>}
    {edition === "legado" && n > 1 && !result && !busy && <DiceTrade count={n} trade={trade} change={setTrade} />}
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
      {!result && critical && <span>{critical}</span>}
      {rounds !== undefined && <span>Munição {rounds}/{weapon.capacity}</span>}
    </div>
    {beta && impact && weapon.name === "Balista" && <small className="oc-rule">Ignore 5 de RD. Alvo atordoado por uma rodada.</small>}
    {beta && <small className="oc-rule">{weapon.capacity && !rounds && !result
      ? "Confirme que usou um virote de ferro, gastou uma ação e passou em Atletismo (DT 7)."
      : result?.critical ? "Crítico · some os dois dados ao dano." : "RA · use o maior dado do ataque."}</small>}
  </Modal>;
}
