import {useState} from "react";
import {useStudyField,firstCircle} from "./OrdemField";
import {rollDie,sumDice,thrownWeapon} from "./ordemField";
import type {ActivePower} from "./ordemPowers";
import type {Weapon} from "./ordemCombat";

export function useFieldAttack(weapon:Weapon, attr:string) {
  const f = useStudyField();
  const [picks,select] = useState<string[]>([]);
  const [conceal,hide] = useState(0);
  const [miss,setMiss] = useState(false);
  const [notes,show] = useState<string[]>([]);
  const reset = ()=>{select([]);hide(0);setMiss(false);show([]);};
  const effects:ActivePower[]=[];
  if (!f || !("sides" in weapon)) return {reset,miss, effects,cost:0};
  const {bag,round:r,v,unit,surcharge}=f;
  const s=bag[weapon.name];
  const has=(name:string)=>s?.equipped && s.curses?.includes(name);
  const mod=(name:string)=>s?.mods?.includes(name);
  const isPicked=(name:string)=>picks.includes(name);
  const thrown=!!has("Empuxo") && isPicked("Empuxo");
  const melee=weapon.skill==="Luta" && !thrown;
  const auto=mod("Automática") || ["Metralhadora","Fuzil de Assalto","Submetralhadora"].includes(weapon.name);
  const floating="Senciente · "+weapon.name;
  const blocked=f.blocked ? "Sem ação de ataque neste turno." :
    f.is("Agarrado") && !/Leve/i.test(weapon.detail) && !["Pistola","Revólver","Faca"].includes(weapon.name) ? "Agarrado · use uma arma leve." :
    s?.floating && r.once.includes(floating) ? "A arma já atacou nesta rodada." : "";
  const flags:[string,string,number][]=[];
  function option(name:string, note:string, pay=0, dice=0, attack=0, damageDice?:string) {
    flags.push([name,note,pay ? pay+surcharge : 0]);
    if (isPicked(name)) effects.push({name, note, affinity:"",duration:"Ataque",bonuses:{skillDice:dice,attack},damageDice});
  }
  if (melee) option("Flanqueando","+1d20",0,1);
  else option("Alvo em corpo a corpo","−1d20",0,-1);
  if (!melee) option("Alvo agarrado","50% de atingir o outro envolvido");
  if (!has("Predadora")) option("Cobertura leve","−5 no ataque",0,0,-5);
  if (auto) option("Rajada",(mod("Compensador")?"":"−1d20 e ")+"+1d"+weapon.sides,0,mod("Compensador")?0:-1,0,"1d"+weapon.sides);
  if (has("Empuxo")) option("Empuxo","Arremesso "+(["Faca","Lança","Machadinha"].includes(weapon.name)?"médio":"curto")+" · +1d"+weapon.sides,0,0,0,"1d"+weapon.sides);
  if (has("Antielemento")) option("Antielemento","Alvo de "+(s.against??"Conhecimento")+" · +4d8",2,0,0,"4d8");
  if (has("Energética")) option("Energética","+5 no ataque · Energia sem RD",2,0,5);
  if (has("Consumidora")) option("Consumidora","Imobilizar por uma rodada",2);
  if (has("Erosiva")) option("Erosiva","2d4 por duas rodadas",2);
  if (has("Ritualística") && s.stored) option("Ritualística","Liberar "+s.stored+" ao acertar");
  if (has("Vibrante") && !r.once.includes("Vibrante") && r.once.includes("Ataque"))
    option("Vibrante","Ataque extra",v.activePowers.some(p=>p.name==="Ataque Extra")?1:2);
  const cost=flags.reduce((n,[key,,price])=>n+(isPicked(key)?price:0),0);
  const chance=f.is("Cego")?50:mod("Visão de Calor") || (has("Predadora") && conceal===20)?0:conceal;
  function apply(success:boolean,critical:boolean) {
    if (!f) return;
    const log:string[]=[];
    const loss=success?0:f.price(thrown?"agi":attr);
    if (loss) log.push("Preço da maldição · −"+loss+" SAN");
    const once=[...r.once,"Ataque"];
    if (s?.floating) once.push(floating);
    if (isPicked("Vibrante")) once.push("Vibrante");
    const change={...r,once};
    const patch:Partial<typeof v>={san:Math.max(0,v.san-loss)};
    const check=chance && success ? rollDie(100) : 0;
    const wrong = (!melee) && isPicked("Alvo agarrado") && success && (!check || check>chance) && rollDie(2)===1;
    if (wrong) log.push("Agarrado · ataque desviado ao outro envolvido. Resolva o dano nele.");
    const missed=!!check && check<=chance;
    setMiss(missed);
    if (check) log.push("Camuflagem · "+check+" em 100 · "+(missed?"Errou":"Acertou"));
    if (success && !missed && !wrong) {
      if (isPicked("Energética")) log.push("Dano de Energia · ignora RD");
      if (has("Consumidora")) {
        change.slow=true;
        if (isPicked("Consumidora")) change.immobile=true;
        log.push("Alvo lento na cena"+(change.immobile?" e imóvel por uma rodada":""));
      }
      if (isPicked("Erosiva")) { change.erosion=2;log.push("Alvo · 2d4 de Morte por duas rodadas"); }
      if (has("Sanguinária")) {
        change.bleed++;
        log.push("Alvo · Sangrando "+change.bleed+"d6");
        if (critical) {
          change.weak=true;
          const shield=sumDice(2,10);
          const old=v.activePowers.find(p=>p.name==="Sanguinária")?.shield??0;
          patch.activePowers=[...v.activePowers.filter(p=>p.name!=="Sanguinária"),{
            name:"Sanguinária",shield:Math.max(old,shield),duration:"Cena",affinity:"Sangue",note:"PV temporários"}];
          log.push("Alvo fraco · "+Math.max(old,shield)+" PV temporários");
        }
      }
      if (isPicked("Ritualística") && s.stored) {
        const dice=firstCircle.find(a=>a.name===s.stored)?.forms[0].dice;
        if (dice) log.push("Alvo · "+s.stored+" · "+(sumDice(dice[0],dice[1])+dice[2])+(dice[2]?" PV recuperados":" de Energia"));
        f.changeSlot(weapon.name,{stored:undefined});
      }
    }
    f.spend(cost,log,change,patch);
    show([...(cost?["−"+cost+" "+unit.toUpperCase()]:[]),...log]);
  }
  const options=<div className="of-panel"><details open={!!s?.curses?.length}>
    <summary>Situação do ataque{cost?" · "+cost+" "+unit.toUpperCase():""}</summary>
    {s?.curses?.length?<small>{s.curses.join(" · ")}</small>:null}
    {flags.map(([key,label,pay])=><label key={key}><input type="checkbox" checked={isPicked(key)}
      onChange={e=>select(e.target.checked?[...picks,key]:picks.filter(k=>k!==key))}/>
      {key} · {label}{pay?" · "+pay+" "+unit.toUpperCase():""}</label>)}
    {f.is("Cego") ? <small>Cego · camuflagem total</small> : mod("Visão de Calor") ? <small>Visão de Calor · ignora camuflagem</small> :
      <label>Camuflagem<select value={conceal} onChange={e=>hide(+e.target.value)}><option value={0}>Nenhuma</option>
        <option value={20}>Leve · {has("Predadora")?"ignorada":"20%"}</option><option value={50}>Total · 50%</option></select></label>}
    <small>Saldo · {f.balance} {unit.toUpperCase()}</small>
  </details></div>;
  return {reset, thrown:thrown?thrownWeapon(weapon):undefined, effects, apply, cost, blocked, miss, options, note:notes.join(" · "), balance:f.balance};
}
