import { createContext, useContext, useState } from "react";
import { bonus } from "./ordemBonuses";
import { bondGear, cursePrice, wornCurses } from "@/lib/systems/ordemCurses";
import { advanceField, fieldCheck, fieldConditions, newRound, poison, resolveHazards, rollDie, sumDice, targetTurn, toxins } from "./ordemField";
import type { Bag, Slot } from "./ordemInventory";
import type { sampleMeters } from "./OrdemMeters";
import type { ActivePower } from "./ordemPowers";
import { resistance, wornProtection } from "./ordemProtection";
import { studyGrimoire } from "./ordemStudyGrimoire";
import "./ordem-campo.css";

type Values = ReturnType<typeof sampleMeters>;
type Round = ReturnType<typeof newRound>;
export const FieldContext = createContext<ReturnType<typeof useField> | null>(null);
export const useStudyField = () => useContext(FieldContext);

export function useField(v: Values, update: (p: Partial<Values>) => void, bag: Bag, equip: (b: Bag) => void,
  value: (key: string) => number, checks: ActivePower[], round: Round, set: (r: Round) => void) {
  const rdState = useState<Record<string, number>>({});
  const [vigor, setVigor] = useState(1);
  const curses = wornCurses(bag);
  const has = (name: string) => curses.includes(name);
  const conditions = fieldConditions(v);
  const is = (...names: string[]) => conditions.some(e => e.kind === "condition" && names.includes(e.name));
  const blocked = is("Atordoado","Pasmo","Inconsciente","Surpreendido","Fascinado","Petrificado","Paralisado") ||
    v.danger.turns >= 3 || v.danger.mentalTurns >= Math.max(3,bonus(v.activePowers, ["mentalTurns"])) || (is("Confuso") && [1,2,3].includes(round.confused));
  const unit = v.determination ? "pd" : "pe";
  const price = (key: string) => cursePrice(bag, key);
  const surcharge = Number(is("Alquebrado"));
  const rd = (type: string) => resistance(type, wornProtection(bag), checks, rdState[0]).total;
  const report = (log: string[], change: Partial<Round> = {}) => set({ ...round, ...change, log });
  function changeSlot(name: string, patch: Partial<Slot>) {
    equip({ ...bag, [name]: { ...bag[name], ...patch } });
  }
  function spend(cost: number, log: string[], change?: Partial<Round>, patch?: Partial<Values>) {
    if (cost > v[unit]) return;
    update({ ...patch, [unit]: v[unit] - cost });
    report(cost ? ["−" + cost + " " + unit.toUpperCase(), ...log] : log, change);
  }
  function fail(key: string) {
    const loss = price(key);
    if (loss) {
      update({san: Math.max(0, v.san-loss)});
      report(["Preço da maldição · −" + loss + " SAN"]);
    }
  }
  function aid() {
    const check = fieldCheck(value,checks,"int","Medicina",20);
    const loss = check.ok ? 0 : price("int");
    update({san:Math.max(0,v.san-loss),effects:check.ok ? v.effects.filter(e=>e.name!=="Sangrando") : v.effects});
    report([check.line + (check.ok ? " · Estabilizado" : loss ? " · −"+loss+" SAN":"")]);
  }
  function applyPoison(name: string) {
    const e = poison(name);
    if (toxins[name].damage && toxins[name].duration) {
      update({ effects: [...v.effects,e] });
      report([name + " · " + e.rounds + " rodada(s) a partir do próximo turno"]);
    } else {
      const {patch, log} = resolveHazards(v,[e],value,checks,rd,rollDie,price);
      update(patch);
      report(log, { taken: round.taken + v.pv - patch.pv });
    }
  }
  function advance() {
    const result = advanceField(v, value, checks, rd, rollDie, price);
    const next = targetTurn(round, has("Voltaica") && round.scene.includes("Voltaica"), vigor, rollDie);
    const log = [...next.log,...result.log];
    if (has("Sádica") && next.sadistic >= 10) log.push("Sádica · +" + Math.floor(next.sadistic/10) + " no ataque e dano");
    const floating = Object.entries(bag).filter(([,s]) => s.equipped && s.floating);
    if (floating.length) {
      const changed = {...bag};
      for (const [name,s] of floating) {
        const pay = 1 + surcharge;
        if (round.once.includes("Manter " + name) && result.patch[unit] >= pay) {
          result.patch[unit] -= pay;
          log.push(name + " · Senciente · −" + pay + " " + unit.toUpperCase());
        } else {
          changed[name] = {...s, equipped:false, floating:false};
          log.push(name + " caiu no chão");
        }
      }
      equip(changed);
    }
    update(result.patch);
    set({...next, log, confused: result.confusion});
  }
  const concentrationBase = is("Agarrado") || bag["Proteção pesada"]?.equipped ? 20 :
    is("Caído","Surdo") || bag["Proteção leve"]?.equipped ? 15 : 0;
  function concentrate(cost: number) {
    if (!concentrationBase) return null;
    const check = fieldCheck(value, checks, "pre", "Vontade", concentrationBase + cost);
    const loss = check.ok ? 0 : price("pre");
    if (!check.ok) spend(cost,[check.line],{}, {san:Math.max(0, v.san-loss)});
    return { ok:check.ok, line:check.line + (loss ? " · −" + loss + " SAN" : "") };
  }
  const discounted = (name: string) => Object.values(bag).some(s => s.equipped && s.curses?.includes("Conjuração") && s.ritual === name);
  function extinguish() {
    update({effects:v.effects.filter(e=>e.name!=="Em chamas")});
    report(["Chamas apagadas"]);
  }
  return { bag, equip, changeSlot, conditions, trained:value("Medicina")>0, extinguish, has, is, v, checks, rdState, round, report, advance, aid, applyPoison, price, fail, spend,
    unit, balance:v[unit], surcharge, blocked, concentrationBase, concentrate, discounted, vigor, setVigor };
}

export function FieldPanel() {
  const f = useStudyField();
  const [name, choose] = useState("Arsênico");
  const [cost, setCost] = useState(1);
  if (!f) return null;
  const {v, round:r, bag, has, unit, balance} = f;
  const bonded = Object.values(bag).some(s => s.bonds?.length);
  const prices = ["for","vig","agi","int","pre"].filter(k => f.price(k)).map(k => k.toUpperCase()+" −"+f.price(k));
  const skills = ["Regenerativa","Voltaica","Repulsiva","Sombria","Lépida","Abascanta","Reflexão"].filter(has);
  return <div className="of-panel">
    <b>Turno {r.n} · {v.pv} PV · {v.san} SAN · {balance} {unit.toUpperCase()}</b>
    <div className="of-log" role="status">{r.log.map((line,i) => <div key={i}>{line}</div>)}</div>
    {!!(r.bleed || r.slow || r.erosion || r.weak) && <div>Alvo de treino · {[
      r.bleed && "Sangrando " + r.bleed + "d6", r.erosion && "Erosiva ×" + r.erosion,
      r.slow && "Lento",r.immobile && "Imóvel", r.weak && "Fraco"].filter(Boolean).join(" · ")}
      {!!r.bleed && <label>VIG do alvo<input type="number" min="0" max="10" value={f.vigor} onChange={e=>f.setVigor(Math.min(10,Math.max(0,Math.trunc(+e.target.value))))}/></label>}
      <button onClick={()=>f.report(["Novo alvo"],{bleed:0,slow:false,weak:false,immobile:false,erosion:0})}>Trocar alvo</button></div>}
    {v.pv===0 && <small>Inconsciente com 0 PV. Recuperar PV permite agir, mas Morrendo ainda exige estabilização.</small>}
    {f.is("Sangrando") && <button disabled={f.blocked || !f.trained} onClick={f.aid}>Estancar · Medicina DT 20{!f.trained?" · requer treino":""}</button>}
    {f.is("Em chamas") && <button onClick={()=>f.extinguish()}>Apagar chamas · ação padrão ou imersão</button>}
    {bonded && <details><summary>Vínculos · perda de SAN por falha</summary>
      <p>{prices.join(" · ")}</p>
      <small>Guardar desativa os benefícios. Entre missões, afaste-se dos itens guardados para desfazer os vínculos.</small>
      <button onClick={()=>{f.equip(bondGear(bag,true));f.report(["Vínculos dos itens afastados encerrados"]);}}>Entre missões · afastar guardados</button>
    </details>}
    {skills.length > 0 && <details><summary>Ativar maldições · {skills.length}</summary>
      {(has("Abascanta") || has("Reflexão")) && <label>Custo do ritual recebido<input type="number" min="1" max="99" value={cost}
        onChange={e=>setCost(Math.max(1,Math.min(99,Math.floor(+e.target.value))))}/></label>}
      {skills.map(c=>{
        const reflect = c === "Reflexão" || c === "Abascanta";
        const pay = (reflect ? cost : ["Sombria","Regenerativa"].includes(c) ? 1 : 2) + f.surcharge;
        const key = ["Reflexão","Lépida"].includes(c) ? "once" : "scene";
        const used = c !== "Regenerativa" && r[key].includes(c);
        return <button key={c} disabled={used || balance < pay || f.blocked || (c === "Regenerativa" && v.pv >= v.pvMax)}
          onClick={()=>{
            const heal = c === "Regenerativa" ? Math.min(rollDie(12),v.pvMax-v.pv) : 0;
            const note = reflect ? "Ritual devolvido ao conjurador" : c === "Lépida" ? "Escalada, terreno livre e queda até 9 m neste turno"
              : c === "Sombria" ? "Proteção disfarçada" : heal ? "+" + heal + " PV" : "Aura ativa até o fim da cena";
            f.spend(pay,[c + " · " + note],heal ? {} : {[key]:[...r[key],c]},{pv:v.pv+heal});
          }}>{c} · {used ? key === "once" ? "neste turno" : "nesta cena" : pay+" "+unit.toUpperCase()}</button>;
      })}</details>}
    <details data-poison=""><summary>Aplicar veneno · Livro Básico 1.3</summary>
      <label>Veneno<select aria-label="Veneno" value={name} onChange={e=>choose(e.target.value)}>{Object.keys(toxins).map(n=><option key={n}>{n}</option>)}</select></label>
      <button onClick={()=>f.applyPoison(name)}>Expor · Fortitude DT {toxins[name].dt}</button>
    </details>
  </div>;
}

export const firstCircle = studyGrimoire.filter(a=>a.circle === 1);
