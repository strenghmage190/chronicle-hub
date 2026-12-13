import { Check, Dices } from "lucide-react";
import { ASSIMILACAO_GENERATIONS } from "@/lib/systems/assimilacao";

const generations = [
  ["Pré-Colapso", "Você cresceu no mundo antigo. Ainda sabe sintonizar um rádio.", "06"],
  ["Geração-Colapso", "Você tinha de 5 a 12 anos. O que lembra do último dia de aula?", "04"],
  ["Pós-Colapso", "Você tinha menos de 5 anos ou nasceu depois. As mutações fazem parte da paisagem.", "03"],
];

export function GenerationCards({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <fieldset>
      <legend>Quando o mundo mudou para você?</legend>
      <div className="aj-generations">
        {ASSIMILACAO_GENERATIONS.map((generation, index) => {
          const [title, memory, scene] = generations[index];
          return (
            <button key={generation} type="button" aria-pressed={generation === value} onClick={() => onChange(generation)}>
              <span className="aj-landscape" style={{ backgroundImage: `url(/images/assimilacao/artes/arte-${scene}.webp)` }} />
              <span className="aj-caption">
                <strong className="font-display">{title}{generation === value && <Check size={18} aria-hidden />}</strong>
                {memory}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

const suggestions = {
  event: ["Sobrevivi à cheia", "Fui deixado para trás", "Perdi o comboio na serra", "Ouvi uma voz no rádio", "Fugi do isolamento"],
  job: ["Abutre de estrada", "Naturalista erudito", "Clínico geral", "Vigia de fronteira", "Agroecologista tecnofóbico", "Caçador de criaturas"],
  personal: ["Encontrar o caderno da minha mãe", "Descobrir quem enviou o sinal", "Voltar a tocar violão", "Levar as cinzas de Lia ao mar", "Rever a casa onde nasci"],
  group: ["Abrir um caminho até o litoral", "Garantir água limpa para o refúgio", "Reconstruir a ponte da vila", "Fundar uma escola no abrigo"],
};

export function JournalEntry({ title, kind, value, onChange, exclude }: {
  title: string;
  kind: keyof typeof suggestions;
  value: string;
  onChange: (value: string) => void;
  exclude?: string;
}) {
  const options = suggestions[kind];
  function inspire() {
    const choices = options.filter(item => item !== value && item !== exclude);
    onChange(choices[Math.floor(Math.random() * choices.length)]);
  }
  return (
    <div>
      <label>
        {title}
        <input className="input-dark" value={value} onChange={event => onChange(event.target.value)}
          placeholder={options[exclude === options[0] ? 1 : 0]} />
      </label>
      <div className="aj-ideas">
        {(kind === "event" || kind === "job") && options.slice(0, 3).map(item =>
          <button type="button" key={item} onClick={() => onChange(item)}>{item}</button>
        )}
        <button type="button" onClick={inspire} aria-label={`Inspirar — ${title}`}><Dices size={16} aria-hidden /> Inspirar</button>
      </div>
    </div>
  );
}

export function JournalFrond() {
  return (
    <svg className="aj-frond" viewBox="0 0 106 98" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      <path pathLength="1" d="M3 95Q28 29 91 11M9 80Q1 65 13 49Q17 65 9 80ZM18 65Q10 44 26 31Q27 49 18 65ZM31 48Q28 27 47 16Q44 32 31 48ZM49 32Q55 12 70 8Q63 22 49 32ZM72 18Q81 5 102 5Q91 16 72 18Z" />
      <path pathLength="1" d="M11 77Q29 61 46 68Q29 78 11 77ZM22 60Q43 45 58 53Q42 61 22 60ZM36 43Q56 33 72 40Q56 47 36 43ZM56 28Q74 20 87 26Q70 31 56 28Z" />
    </svg>
  );
}
