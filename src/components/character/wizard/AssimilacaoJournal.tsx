import { Dices } from "lucide-react";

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
