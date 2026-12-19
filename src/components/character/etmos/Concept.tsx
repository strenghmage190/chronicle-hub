import { conceptAxes, type conceptFields } from "@/lib/systems/etmos";

type Profile = ReturnType<typeof conceptFields>;
const descriptions = [
  ["appearance", "Aparência"],
  ["importantPoints", "Pontos de importância"],
  ["future", "Futuro"],
] as const;
const positions = ["Primeiro polo", "Mais perto do primeiro", "Equilíbrio", "Mais perto do segundo", "Segundo polo"];

export function Concept({ data, basic, change }: {
  data: Profile;
  basic: string;
  change?: (patch: Partial<Profile>) => void;
}) {
  return (
    <details className="min-w-0 text-left">
      <summary className="min-h-11 cursor-pointer py-2">Conceito · aparência, valores e futuro</summary>
      <div className="grid min-w-0 gap-3 [overflow-wrap:anywhere]">
        {!change && <p><b>Básico</b> · {basic || "—"}</p>}
        {descriptions.map(([key, label]) => change ? (
          <label key={key} className="grid min-w-0 gap-1">
            {label}
            <textarea className="input-dark w-full min-w-0" rows={3} maxLength={1500} value={data[key]}
              onChange={e => change({ [key]: e.target.value })} />
          </label>
        ) : <p key={key} className="whitespace-pre-wrap"><b>{label}</b> · {data[key] || "—"}</p>)}
        {conceptAxes.map(([label, left, right, position]) => change ? (
          <fieldset key={left} className="grid min-w-0 gap-2">
            <legend>{label}</legend>
            <div className="grid grid-cols-2 gap-2">
              {[left, right].map((key, i) => (
                <input key={key} className="input-dark min-h-11 w-full min-w-0" maxLength={60}
                  placeholder={i ? "2º polo" : "1º polo"} aria-label={label + " · " + (i + 1) + "º polo"}
                  value={data[key]} onChange={e => change({ [key]: e.target.value })} />
              ))}
            </div>
            <select className="input-dark min-h-11 w-full min-w-0" aria-label={"Posição em " + label}
              value={data[position]} onChange={e => change({ [position]: e.target.value })}>
              <option value="">Marcar posição…</option>
              {positions.map((text, i) => <option key={text} value={i}>{text}</option>)}
            </select>
          </fieldset>
        ) : (
          <p key={left}><b>{label}</b> · {data[left] || "—"} ↔ {data[right] || "—"}
            {data[position] && <small className="block">{positions[Number(data[position])]}</small>}
          </p>
        ))}
      </div>
    </details>
  );
}

export function Age({ value, change }: { value: string; change: (age: string) => void }) {
  return <label>Idade
    <input className="input-dark min-h-11 w-full" inputMode="numeric" maxLength={3} value={value}
      onChange={e => change(e.target.value.replace(/\D/g, ""))} />
  </label>;
}
