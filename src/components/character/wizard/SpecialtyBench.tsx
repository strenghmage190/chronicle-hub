import { matchesV5PredatorSpecialty, normalizeSpecKey } from "@/lib/systems/wizardRules";
import type { PlayV5Sfx } from "./V5Poster";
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

const aliases: Partial<Record<SkillKey, string>> = {
  academics: "Acadêmicos",
  science: "Ciência",
  larceny: "Furto",
};

export function specialtySkillLabel(key: SkillKey) {
  return aliases[key] ?? SKILLS.find((skill) => skill.key === key)?.label ?? key;
}

export function hasRequiredSpecialty(specialties: Specialty[], key: SkillKey) {
  return specialties.some((spec) => spec.id === "obrigatoria-" + key && spec.label.trim());
}

type Choice = Pick<Specialty, "skill" | "label">;
export function SpecialtyBench({
  id,
  skills,
  specialties,
  onChange,
  predator,
  playV5Sfx,
  focus,
}: {
  id: string;
  skills: SkillsMap;
  specialties: Specialty[];
  onChange: (next: Specialty[]) => void;
  predator?: Choice;
  playV5Sfx: PlayV5Sfx;
  focus: (id: string) => void;
}) {
  const [selectedSkill, selectSkill] = useState<SkillKey>();
  const [invalid, setInvalid] = useState<Specialty>();
  const available = SKILLS.filter((skill) => skills[skill.key] > 0);
  const required = V5_FREE_SPECIALTY_SKILLS.filter((key) => skills[key] > 0);
  const free = specialties.find((spec) => spec.id === "livre");
  const active = free?.skill ?? (selectedSkill && skills[selectedSkill] > 0 ? selectedSkill : available[0]?.key);
  const short = predator?.label.trim().match(/\((.+)\)$/)?.[1] ?? predator?.label;
  function conflict(choice: Specialty) {
    if (predator && skills[predator.skill] > 0 && matchesV5PredatorSpecialty(choice, predator))
      return "garantida pelo Predador";
    const other = specialties.find(
      (s) =>
        s.id !== choice.id && normalizeSpecKey(s.skill, s.label) === normalizeSpecKey(choice.skill, choice.label),
    );
    if (other) return other.id === "livre" ? "livre" : "obrigatória";
  }
  function update(slot: string, key: SkillKey, label: string) {
    const rest = specialties.filter((spec) => spec.id !== slot);
    const choice = { id: slot, skill: key, label };
    const duplicate = label.trim() && conflict(choice);
    setInvalid(duplicate ? choice : undefined);
    if (duplicate) playV5Sfx("error");
    else if (label.trim() && !specialties.some((s) => s.id === slot)) playV5Sfx("tape");
    onChange(label && !duplicate ? [...rest, choice] : rest);
  }
  function field(slot: string, skill: SkillKey) {
    const input = id + "-" + (slot === "livre" ? "free" : skill);
    const value =
      invalid?.id === slot && invalid.skill === skill
        ? invalid.label
        : (specialties.find((s) => s.id === slot)?.label ?? "");
    const check = (label: string) => conflict({ id: slot, skill, label });
    const error = value.trim() && check(value);
    return (
      <div className="spec-field" key={slot}>
        <label htmlFor={input}>
          {slot === "livre" ? "Especialização livre em " : ""}
          {specialtySkillLabel(skill)}
        </label>
        <input
          id={input}
          value={value}
          aria-invalid={!!error}
          aria-describedby={error ? input + "-error" : undefined}
          placeholder="Escreva ou escolha abaixo"
          onChange={(e) => {
            if (slot === "livre") selectSkill(skill);
            update(slot, skill, e.target.value);
          }}
          onBlur={() => {
            if (value !== value.trim()) update(slot, skill, value.trim());
          }}
        />
        {error && (
          <p role="alert" id={input + "-error"}>
            Você já possui essa especialização ({error}).
          </p>
        )}
        <div>
          {suggestions[skill].split("|").map((option) => {
            const taken = !!check(option);
            return (
              <button
                key={option}
                type="button"
                disabled={taken}
                aria-disabled={taken}
                aria-pressed={normalizeSpecKey(skill, value) === normalizeSpecKey(skill, option)}
                onClick={() => update(slot, skill, option)}
              >
                {option}
                {taken && <b> JÁ POSSUI</b>}
              </button>
            );
          })}
        </div>
      </div>
    );
  }
  return (
    <section className="press-sheet taped spec-sheet" id={id} tabIndex={-1} aria-labelledby={id + "-title"}>
      <h3 id={id + "-title"}>Especializações</h3>
      <div className="spec-tapes">
        {predator &&
          (skills[predator.skill] > 0 ? (
            <div className="spec-lock">
              🔒 {specialtySkillLabel(predator.skill)}: {short} • Predador ✓
            </div>
          ) : (
            <button type="button" onClick={() => focus("v5-skill-" + predator.skill)}>
              🔒 Requer 1+ em {specialtySkillLabel(predator.skill)} para ativar &quot;{short}&quot; (Predador)
              <small>Sem treino, você recebe um ponto no lugar da especialização.</small>
            </button>
          ))}
        {specialties
          .filter((s) => s.label.trim() && skills[s.skill] > 0 && !conflict(s))
          .map((s) => (
            <div key={s.id + s.label} data-free={s.id === "livre"}>
              {specialtySkillLabel(s.skill)}: {s.label}
              <button type="button" onClick={() => focus(id + "-" + (s.id === "livre" ? "free" : s.skill))}>
                Editar
              </button>
              {s.id === "livre" && (
                <button
                  type="button"
                  aria-label="Remover especialização livre"
                  onClick={() => update(s.id, s.skill, "")}
                >
                  ×
                </button>
              )}
            </div>
          ))}
      </div>
      {!!required.length && (
        <>
          <h4>Grátis • Obrigatórias</h4>
          {required.map((key) => field("obrigatoria-" + key, key))}
        </>
      )}
      <h4>Especialização livre</h4>
      {active ? (
        <>
          <select
            aria-label="Perícia da especialização livre"
            value={active}
            onChange={(e) => {
              const key = e.target.value as SkillKey;
              selectSkill(key);
              update("livre", key, free?.label ?? "");
            }}
          >
            {available.map(({ key }) => (
              <option key={key} value={key}>
                {specialtySkillLabel(key)}
              </option>
            ))}
          </select>
          {field("livre", active)}
        </>
      ) : (
        <p>Distribua um ponto em uma perícia para escolher sua especialização livre.</p>
      )}
    </section>
  );
}
