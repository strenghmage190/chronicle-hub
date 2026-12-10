import { Check, Feather, Sparkles } from "lucide-react";
import { useState } from "react";
import { V5_FREE_SPECIALTY_SKILLS } from "@/lib/compendium/vtm-v5";
import { SKILLS } from "@/lib/v5/constants";
import type { SkillKey, SkillsMap, Specialty } from "@/lib/v5/types";
import "./specialty-bench.css";

export const V5_SPECIALTY_SUGGESTIONS: Record<SkillKey, string> = {
  academics: "História da Arte|Teologia|Direito|Arquitetura|Literatura Clássica",
  animal_ken: "Cães|Cavalos|Corvos|Ratos|Gatos",
  athletics: "Escalada|Corrida|Acrobacia|Natação|Salto",
  awareness: "Emboscadas|Escuta|Armadilhas|Rastreio Visual",
  brawl: "Agarrar|Boxe|Mordida|Luta de Rua",
  craft: "Escultura|Alfaiataria|Falsificação|Armas Brancas",
  drive: "Motocicletas|Perseguições|Fuga Noturna|Veículos Pesados",
  etiquette: "Elísios|Alta Sociedade|Corte Anarquista|Corporações",
  finance: "Investimentos|Contabilidade|Lavagem de Dinheiro|Mercado Negro",
  firearms: "Pistolas|Rifles|Espingardas|Tiro Rápido",
  insight: "Motivações|Mentiras|Desejos Ocultos|Interrogatório Social",
  intimidation: "Interrogatório|Ameaças Veladas|Coação Física|Olhar Predatório",
  investigation: "Vestígios|Desaparecimentos|Cenas de Crime|Arquivos",
  larceny: "Arrombamento|Punga|Sistemas de Alarme|Arrombamento de Cofres",
  leadership: "Comando|Inspiração|Tática de Coterie|Discurso",
  medicine: "Cirurgia|Primeiros Socorros|Hematologia|Patologia",
  melee: "Facas|Espadas|Estacas|Bastões",
  occult: "Rituais|Folclore|Nodismo|Segunda Inquisição",
  performance: "Violino|Oratória|Teatro|Canto|Dança",
  persuasion: "Negociação|Sedução|Barganha|Retórica",
  politics: "Eleições|Diplomacia|Tradições da Camarilla|Baronato Anarquista",
  science: "Química|Astronomia|Biologia|Física|Toxicologia",
  stealth: "Disfarces|Sombras|Infiltração Urbana|Silêncio",
  streetwise: "Mercado Negro|Gangues|Boates|Tráfico de Sangue",
  subterfuge: "Blefe|Álibis|Sedução Fingida|Identidade Falsa",
  survival: "Rastreamento|Abrigos|Vida Selvagem|Orientação Noturna",
  technology: "Eletrônica|Programação|Invasão de Redes|Câmeras e Vigilância",
};
const suggestions = V5_SPECIALTY_SUGGESTIONS;

const aliases: Partial<Record<SkillKey, string>> = { academics: "Acadêmicos", science: "Ciências", larceny: "Furto" };

export function specialtySkillLabel(key: SkillKey) {
  return aliases[key] ?? SKILLS.find(skill => skill.key === key)?.label ?? key;
}

export function hasRequiredSpecialty(specialties: Specialty[], key: SkillKey) {
  return specialties.some(spec => spec.id === "obrigatoria-" + key && spec.label.trim());
}

function SpecialtyField({ id, skill, label, value, onChange }: {
  id: string; skill: SkillKey; label: string; value: string; onChange: (value: string) => void;
}) {
  return <div className="specialty-field">
    <label htmlFor={id}>{label}</label>
    <input id={id} type="text" placeholder="Escreva ou escolha abaixo" value={value}
      onChange={event => onChange(event.target.value)} onBlur={() => {
        if (value !== value.trim()) onChange(value.trim());
      }} />
    <div className="specialty-pills" role="group" aria-label={"Sugestões para " + specialtySkillLabel(skill)}>
      {suggestions[skill].split("|").map(option =>
        <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)}>{option}</button>
      )}
    </div>
  </div>;
}

export function SpecialtyBench({ id, skills, specialties, onChange, inherited }: {
  id: string; skills: SkillsMap; specialties: Specialty[]; onChange: (next: Specialty[]) => void;
  inherited?: string;
}) {
  const [selectedSkill, selectSkill] = useState<SkillKey>();
  const available = SKILLS.filter(skill => skills[skill.key] > 0);
  const required = V5_FREE_SPECIALTY_SKILLS.filter(key => skills[key] > 0);
  const free = specialties.find(spec => spec.id === "livre");
  const active = free?.skill ?? (selectedSkill && skills[selectedSkill] > 0 ? selectedSkill : undefined) ?? available[0]?.key;
  function update(slot: string, key: SkillKey, label: string) {
    const rest = specialties.filter(spec => spec.id !== slot);
    onChange(label ? [...rest, { id: slot, skill: key, label }] : rest);
  }
  return <section id={id} tabIndex={-1} className="specialty-bench" aria-labelledby={id + "-heading"}>
    <header><Feather size={18} aria-hidden="true"/><h3 id={id + "-heading"}>Bancada de especialidades</h3></header>
    {required.length > 0 && <div className="specialty-block">
      <h4>Especialidades obrigatórias</h4>
      {required.map(key => {
        const slot = "obrigatoria-" + key;
        return <SpecialtyField id={id + "-" + key} skill={key} label={specialtySkillLabel(key)} key={key}
          value={specialties.find(spec => spec.id === slot)?.label ?? ""} onChange={value => update(slot, key, value)} />;
      })}
    </div>}
    <div className="specialty-block">
      <h4>Especialidade livre</h4>
      {active ? <>
        <div className="specialty-pills specialty-skills" role="group" aria-label="Perícia da especialidade livre">
          {available.map(({ key }) => <button key={key} type="button" aria-pressed={active === key}
            onClick={() => {
              if (key === active) return;
              selectSkill(key);
              if (free) update("livre", key, free.label);
            }}>{active === key && <Check size={12} aria-hidden="true"/>}{specialtySkillLabel(key)}</button>)}
        </div>
        <SpecialtyField id={id + "-free"} skill={active} label={"Especialidade livre em " + specialtySkillLabel(active)}
          value={free?.label ?? ""} onChange={value => { selectSkill(active); update("livre", active, value); }} />
      </> : <p>Distribua um ponto em uma perícia para escolher sua especialidade livre.</p>}
    </div>
    {inherited && <div className="specialty-block specialty-inheritance">
      <h4>Herança do predador</h4>
      <span><Sparkles aria-hidden="true" size={12} />{inherited}</span>
    </div>}
  </section>;
}
