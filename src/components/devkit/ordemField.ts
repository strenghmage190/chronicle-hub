import { bonus, checkBonus, skillDice } from "./ordemBonuses";
import { receiveHit } from "./ordemCatalogEffects";
import type { CastingStats } from "./ordemCasting";
import type { Weapon } from "./ordemCombat";
import type { Effect } from "./ordemEffects";
import type { initialDanger } from "./ordemGuard";
import { advancePowerTurn, type ActivePower } from "./ordemPowers";
import { pool, resolve } from "./ordemRoll";
import { addCondition, conditionState, tickConditions } from "./ordemStudyConditions";

export type TurnStats = CastingStats & {
  effects: Effect[]; danger: ReturnType<typeof initialDanger>; activePowers: ActivePower[];
};
// A inconsciência de 0 PV acaba com a cura. Morrendo ainda exige estabilização.
export function fieldConditions(v: Pick<TurnStats,"pv"|"effects">) {
  return v.pv > 0 ? v.effects : addCondition(v.effects, "Inconsciente", "Cena");
}
export function thrownWeapon(weapon: Weapon): Weapon {
  return { ...weapon, skill:"Pontaria", addStrength:true };
}
type Roll = (sides: number) => number;
type Value = (key: string) => number;
export const rollDie: Roll = sides => 1 + Math.floor(Math.random() * sides);
export function sumDice(count: number, sides: number, roll: Roll = rollDie) {
  return Array.from({length: count}, () => roll(sides)).reduce((a,b) => a+b, 0);
}
export function fieldCheck(value: Value, active: ActivePower[], attr: string, skill: string | undefined, dt: number, roll = rollDie) {
  const dice = pool("arquivo", skillDice(active, value(attr), attr, !!skill, skill), (skill ? value(skill) : 0) + checkBonus(active, skill));
  const result = resolve(dice, dice.faces.map(roll), dt);
  return { ok: result.outcome.startsWith("Sucesso"), total: result.total,
    line: (skill ?? "Vigor") + " " + result.total + " · DT " + dt + " · " + result.outcome };
}

// Básico 1.3, PDF 303. Uma exposição independente por fonte.
type Toxin = { dt: number; fail?: string; pass?: string; duration?: [number, number]; damage?: [number, number]; half?: boolean };
export const toxins: Record<string, Toxin> = {
  "Arsênico": { dt: 15, duration: [1,4], damage: [1,12] },
  "Beladona": { dt: 20, fail: "Fraco" },
  "Clorofórmio": { dt: 25, fail: "Inconsciente", pass: "Enjoado" },
  "Curare": { dt: 20, fail: "Imóvel", pass: "Lento", duration: [1,6] },
  "Estricnina": { dt: 25, duration: [2,4], damage: [2,12], half: true },
  "Inseticida": { dt: 15, fail: "Enjoado" },
  "Lixo químico": { dt: 20, fail: "Debilitado", pass: "Fraco" },
  "Peçonha fraca": { dt: 15, damage: [1,12], half: true },
  "Peçonha mortal": { dt: 25, damage: [10,6] },
  "Peçonha potente": { dt: 20, duration: [1,4], damage: [1,12], half: true },
  "Sonífero": { dt: 20, fail: "Inconsciente", pass: "Enjoado" },
};
export function poison(name: string, roll = rollDie): Effect {
  const t = toxins[name];
  return { name: "Envenenado · " + name, note: "Fortitude DT " + t.dt, poison: name, kind: "condition", scene: true,
    rounds: t.duration && t.damage ? sumDice(...t.duration, roll) : 1 };
}

export function resolveHazards<T extends TurnStats>(v: T, hazards: Effect[], value: Value, active: ActivePower[], rd: Value, roll: Roll,
  price: Value = () => 0, onDamage?:(before:T,hit:number)=>void) {
  const log: string[] = [];
  let confusion = 0;
  const patch = { ...v, effects: [...v.effects], danger: {...v.danger} };
  const test = (dt: number, skill?: string) => {
    const check = fieldCheck(value, active, "vig", skill, dt, roll);
    const loss = check.ok ? 0 : price("vig");
    log.push(check.line + (loss ? " · −" + loss + " SAN" : ""));
    patch.san = Math.max(0, patch.san - loss);
    return check.ok;
  };
  function hit(amount: number, type?: string) {
    const reduction = type ? rd(type) : 0;
    let loss = amount;
    if (type) {
      const result = receiveHit(patch, bonus(patch.activePowers, ["immune"]) ? 0 : Math.max(0, amount - reduction), type, false);
      patch.activePowers = result.activePowers;
      if (result.used) patch.used = result.used;
      loss = result.hit;
      if (loss>0) onDamage?.(patch,loss);
    }
    log.push([type && type + " " + amount, reduction && "RD " + reduction, "−" + Math.min(loss, patch.pv) + " PV"].filter(Boolean).join(" · "));
    patch.pv = Math.max(0, patch.pv - loss);
  }
  const remove = (e: Effect) => { patch.effects = patch.effects.filter(item => item !== e); };
  for (const e of hazards) {
    if (e.kind !== "condition") continue;
    const start = log.length;
    if (e.poison) {
      const t = toxins[e.poison];
      log.push(e.poison);
      const ok = test(t.dt, "Fortitude");
      const condition = ok ? t.pass : t.fail;
      if (condition) {
        const duration = t.duration ? sumDice(...t.duration, roll) : ok && condition === "Enjoado" ? 1 : "Cena";
        patch.effects = addCondition(patch.effects, condition, duration);
        log.push(condition);
      } else if (e.poison === "Peçonha mortal" && !ok) hit(patch.pv);
      else if (t.damage && (!ok || t.half || e.poison === "Peçonha mortal"))
        hit(Math.floor(sumDice(...t.damage, roll) / (ok && t.half ? 2 : 1)), "Veneno");
    } else if (e.name === "Sangrando") {
      log.push(e.name);
      if (test(20)) { remove(e); log.push("Estabilizado"); }
      else hit(sumDice(e.stacks ?? 1, 6, roll));
    } else if (e.name === "Em chamas") hit(roll(6), "Fogo");
    else if (e.name === "Asfixiado") {
      const ticks = e.ticks ?? 0;
      const air = value("vig");
      const collapsed = e.collapsed || (ticks >= air && !test(5 + 5 * (ticks - air), "Fortitude"));
      patch.effects = patch.effects.map(item => item === e ? { ...e, ticks: ticks + 1, collapsed } : item);
      if (collapsed) {
        patch.effects = addCondition(patch.effects, "Inconsciente", "Cena");
        hit(roll(6));
      } else log.push("Fôlego · " + Math.max(0, air - ticks - 1) + " rodadas restantes");
    } else if (e.name === "Confuso") {
      const n = roll(6);
      confusion = n;
      if (n === 6) remove(e);
      log.push("Confusão · " + n + " · " + (n === 1 ? "Ande para " + ["N","NE","L","SE","S","SO","O","NO"][roll(8)-1]
        : n <= 3 ? "Sem ações" : n <= 5 ? "Ataque o mais próximo ou a si mesmo" : "Recuperado"));
    }
    if (log.length > start + 1) log.push(log.splice(start).join(" · "));
  }
  return { patch, log, confusion };
}

export function advanceField<T extends TurnStats>(v: T, value: Value, checks: ActivePower[], rd: Value, roll = rollDie, price?: Value, onDamage?:(before:T,hit:number)=>void) {
  const active = checks.some(e=>e.name==="Condições") ? checks : [...checks, conditionState(fieldConditions(v)).penalty];
  const { patch, log, confusion } = resolveHazards(v, v.effects, value, active, rd, roll, price, onDamage);
  // Um efeito com uma rodada ainda resolve o último gatilho antes de sair.
  patch.effects = tickConditions(patch.effects);
  if (v.danger.dying) patch.danger.turns = Math.min(3, v.danger.turns + 1);
  const mentalLimit = Math.max(3, bonus(v.activePowers, ["mentalTurns"]));
  if (v.danger.mad) patch.danger.mentalTurns = Math.min(mentalLimit, v.danger.mentalTurns + 1);
  if (v.danger.dying) log.push("Morrendo · " + patch.danger.turns + "/3" + (patch.danger.turns===3?" · morte":""));
  if (v.danger.mad) log.push("Enlouquecendo · " + patch.danger.mentalTurns + "/" + mentalLimit + (patch.danger.mentalTurns===mentalLimit?" · insanidade":""));
  const regen = bonus(v.activePowers, ["regen"]);
  const gain = bonus(v.activePowers, ["fastHealing"]) + Math.min(regen, Math.max(0, Math.floor(v.pvMax / 2) - patch.pv));
  if (gain && patch.pv) {
    log.push("Recuperou " + Math.min(gain, v.pvMax - patch.pv) + " PV");
    patch.pv = Math.min(v.pvMax, patch.pv + gain);
  }
  return { patch: { ...patch, ...advancePowerTurn(patch), reaction: "", blocked: false }, log, confusion };
}

export const newRound = () => ({
  n: 1, taken: 0, sadistic: 0, log: [] as string[], once: [] as string[], scene: [] as string[],
  bleed: 0, erosion: 0, slow: false, immobile: false, weak: false, confused: 0,
});

export function targetTurn(state: ReturnType<typeof newRound>, volts: boolean, vigor: number, roll = rollDie) {
  const log: string[] = [];
  let bleed = state.bleed;
  if (volts) log.push("Voltaica · " + sumDice(2,6,roll) + " de Energia em cada adjacente");
  if (bleed) {
    const check = fieldCheck(() => vigor, [], "vig", undefined, 20, roll);
    if (check.ok) bleed = 0;
    log.push("Alvo · " + check.line + (bleed ? " · −" + sumDice(bleed,6,roll) + " PV" : " · Estabilizado"));
  }
  if (state.erosion) log.push("Alvo · Erosiva · " + sumDice(2,4,roll) + " de Morte");
  return { ...state, n: state.n + 1, taken: 0, sadistic: state.taken, once: [], log,
    immobile: false, bleed, erosion: Math.max(0, state.erosion - 1) };
}
