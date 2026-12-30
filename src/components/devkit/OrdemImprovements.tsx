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
