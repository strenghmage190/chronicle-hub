import { curseBlock, curseOptions, elementOf, forces } from "@/lib/systems/ordemCurses";
import { firstCircle, useStudyField } from "./OrdemField";
import { Check, Plus, Wrench } from "lucide-react";
import { ORDEM_SKILLS } from "@/lib/systems/ordem";
import { improvementOptions, toggleMod } from "./ordemStudyGear";
import type { Item, Slot } from "./ordemInventory";
import "./ordem-melhorias.css";

const hints: Record<string, string> = {
  Certeira: "+2 no ataque", Alongada: "+2 no ataque", Cruel: "+2 no dano", "Calibre Grosso": "+1 dado de dano. Exige munição específica.",
  Perigosa: "+2 na margem", "Mira Laser": "+2 na margem", "Mira Telescópica": "+1 alcance",
  Discreta: "−1 espaço e +5 para ocultar", Tática: "Saque livre", Automática: "Permite rajadas",
  Compensador: "Exige arma automática. Anula a penalidade de rajada.", Silenciador: "Reduz a penalidade ao se esconder após atirar",
  "Visão de Calor": "Ignora camuflagem", Reforçada: "+2 Defesa e +1 espaço", Blindada: "RD física 5 e +1 espaço",
  Antibombas: "+5 em resistência contra área", Aprimorado: "Bônus principal sobe para +5",
  Discreto: "−1 espaço e +5 para ocultar", "Função Adicional": "+2 em outra perícia", Instrumental: "Serve como kit de perícia",
  "Aprimorar função": "Bônus adicional sobe para +5", "Dum dum": "+1 no multiplicador crítico", Explosiva: "+2d6 de dano",
};
const skills = ORDEM_SKILLS.filter(s => s !== "Luta" && s !== "Pontaria");

export function OrdemImprovements({ item, slot, change }: { item: Item; slot: Slot; change: (patch: Partial<Slot>) => void }) {
  const mods = slot.mods ?? [];
  const options = improvementOptions(item);
  const pack = item.extra != null;
  function select(label: string, field: "skill" | "secondSkill" | "kit", exclude?: string) {
    return <label>{label}<select aria-label={label} value={slot[field] ?? ""} onChange={e => change({ [field]: e.target.value })}>
      <option value="">Escolher perícia</option>
      {skills.filter(name => name !== exclude).map(name => <option key={name}>{name}</option>)}
    </select></label>;
  }
  return <div className="oi-workbench">
    {pack && <label>Capacidade extra<input type="number" min={0} max={999} value={item.extra} onFocus={e => e.target.select()}
      onChange={e => change({ capacity: Math.min(999, Math.max(0, Math.trunc(+e.target.value))) })} /></label>}
    {["Utensílio", "Vestimenta"].includes(item.name) && select("Bônus principal", "skill", slot.secondSkill)}
    {mods.includes("Função Adicional") && select("Função adicional", "secondSkill", slot.skill)}
    {mods.includes("Instrumental") && select("Kit de perícia", "kit")}
    {options.length > 0 && <details>
      <summary><Wrench size={17} /> Melhorias · {mods.length}<span>Cat. {item.category}</span></summary>
      <small>+1 categoria por melhoria. {item.category === "IV" ? "Limite atingido." : "Máximo IV."}
        {mods.some(m => ["Reforçada", "Discreta"].includes(m)) && item.kind === "Proteção" && " Reforçada e Discreta são incompatíveis."}</small>
      <div className="oi-mods">
        {[...options, ...(mods.includes("Função Adicional") ? ["Aprimorar função"] : [])].map(name => {
          const next = toggleMod(item, slot, name);
          const applied = mods.includes(name);
          return <button type="button" key={name} aria-pressed={applied} disabled={next.length === mods.length}
            onClick={() => change({ mods: next, ...(!next.includes("Função Adicional") && { secondSkill: undefined }) })}>
            {applied ? <Check size={17}/> : <Plus size={17}/>}<span>{name}<small>{hints[name]}</small></span>
          </button>;
        })}
      </div>
    </details>}
    <Curses item={item} slot={slot} change={change}/>
    <details open={pack}>
      <summary>Espaços por unidade<span>{item.spaces ?? 1}</span></summary>
      <label>Espaços ocupados<input type="number" min={0} max={999} value={item.spaces ?? 1} onFocus={e => e.target.select()}
        onChange={e => change({ spaces: Math.min(999, Math.max(0, Math.trunc(+e.target.value))) })} /></label>
      <button type="button" className="oi-default" onClick={() => change({ spaces: undefined, capacity: undefined })}>Restaurar carga do livro</button>
    </details>
    {slot.quantity > 1 && <small>Os ajustes valem para todas as unidades deste item.</small>}
    {slot.spaces != null && <small>O ajuste manual substitui a carga padrão.</small>}
  </div>;
}

const curseHints: Record<string,string> = {
  Antielemento: "+4d8 contra o elemento escolhido por 2 PE", Ritualística: "Armazene um ritual e libere ao acertar",
  Senciente: "Flutua por 2 PE e ataca uma vez por rodada", Empuxo: "Arremesso com um dado adicional",
  Energética: "2 PE por +5 no ataque e dano de Energia sem RD", Vibrante: "Ataque Extra uma vez por rodada",
  Consumidora: "Lento na cena. Por 2 PE, imóvel por uma rodada", Erosiva: "+1d8 de Morte. Por 2 PE, 2d4 nos dois turnos seguintes",
  Repulsora: "+2 Defesa e +5 ao bloquear por 2 PE", Lancinante: "+1d8 de Sangue multiplicado no crítico",
  Predadora: "Dobra a margem e ignora cobertura e camuflagem leves", Sanguinária: "Sangramento cumulativo. Crítico causa fraqueza e concede 2d10 PV temporários",
  Abascanta: "+5 contra rituais e reflexão uma vez por cena", Profética: "RD 10 Conhecimento. Repita resistência por 2 PE",
  Sombria: "+5 Furtividade sem penalidade de carga. Disfarce por 1 PE", Cinética: "+2 Defesa e RD 2 ou 5 na pesada",
  Lépida: "+10 Atletismo, +3 m e mobilidade por 2 PE", Voltaica: "RD 10 Energia e arcos ao fim do turno por 2 PE",
  Letárgica: "+2 Defesa e chance de anular dano extra de crítico ou furtivo", Repulsiva: "RD 10 Morte e aura de retaliação por 2 PE",
  Regenerativa: "RD 10 Sangue e cura de 1d12 por 1 PE", Sádica: "+1 ataque e dano a cada 10 de dano sofrido",
  Carisma: "+1 PRE", Conjuração: "−1 PE no ritual conhecido de 1º círculo", Reflexão: "Devolva um ritual por rodada pelo custo dele",
  Sagacidade: "+1 INT", Defesa: "+5 Defesa", Destreza: "+1 AGI", Potência: "+1 DT", "Escudo Mental": "RD mental 10",
  "Esforço Adicional": "+5 PE após um dia", Disposição: "+1 VIG", Pujança: "+1 FOR", Vitalidade: "+15 PV após um dia",
};
function Curses({item,slot,change}: {item: Item; slot: Slot; change: (patch:Partial<Slot>)=>void}) {
  const f = useStudyField();
  const options = curseOptions(item);
  if (!f || !options.length) return null;
  const list = slot.curses ?? [];
  const has = (name:string)=>list.includes(name);
  const cost = 1 + f.surcharge;
  const unit = f.unit.toUpperCase();
  const maintain = "Manter " + item.name;
  return <details>
    <summary>Maldições · {list.length}<span>Cat. {item.category}</span></summary>
    <small>Simulação de Agente Especial. Primeira +II, demais +I. Usar cria um vínculo até o afastamento entre missões.</small>
    {forces.map(el=>{
      const names = options.filter(n=>elementOf(n)===el);
      return names.length > 0 && <section key={el}><strong>{el}</strong><div className="oi-mods">
        {names.map(name=>{
          const block = curseBlock(item,slot,name);
          return <button type="button" key={name} disabled={!!block} aria-pressed={has(name)} onClick={()=>
            change({curses:has(name)?list.filter(c=>c!==name):[...list,name],
              ...(name==="Ritualística" && {stored:undefined}), ...(name==="Senciente" && {floating:false}),
              ...(name==="Conjuração" && {ritual:firstCircle[0]?.name}),
              ...(["Vitalidade","Esforço Adicional"].includes(name) && {day:false})})}>
            {has(name)?<Check size={17}/>:<Plus size={17}/>}<span>{name}<small>{block || curseHints[name] || "Resistência 10"}</small></span>
          </button>;
        })}
      </div></section>;
    })}
    {has("Antielemento") && <label>Alvo<select value={slot.against??forces[0]} onChange={e=>change({against:e.target.value})}>{forces.map(e=><option key={e}>{e}</option>)}</select></label>}
    {has("Conjuração") && <label>Ritual<select value={slot.ritual} onChange={e=>change({ritual:e.target.value})}>{firstCircle.map(a=><option key={a.name}>{a.name}</option>)}</select></label>}
    {slot.equipped && <div className="of-panel">
      {(has("Esforço Adicional") || has("Vitalidade")) && <label><input type="checkbox" checked={!!slot.day} onChange={e=>change({day:e.target.checked})}/>Um dia de uso completo</label>}
      {has("Ritualística") && (slot.stored ? <b>Guardado · {slot.stored}</b> : firstCircle.filter(a=>a.forms[0].dice).map(a=>
        <button key={a.name} disabled={f.balance<cost || f.blocked} onClick={()=>{change({stored:a.name});f.spend(cost,["Ritualística · "+a.name]);}}>Armazenar {a.name} · {cost} {unit}</button>))}
      {has("Senciente") && (slot.floating ? <label><input type="checkbox" checked={f.round.once.includes(maintain)} onChange={e=>f.report([],{once:e.target.checked?[...f.round.once,maintain]:f.round.once.filter(c=>c!==maintain)})}/>Manter no próximo turno · {cost} {unit}</label> :
        <button disabled={f.balance<cost+1 || f.blocked} onClick={()=>{change({floating:true});f.spend(cost+1,["Senciente · arma flutuante"]);}}>Fazer flutuar · {cost+1} {unit}</button>)}
      {!!list.length && <small>Saldo · {f.balance} {unit}. Ative auras e cura em Condições.</small>}
    </div>}
  </details>;
}
