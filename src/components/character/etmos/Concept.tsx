import { useId } from "react";
import { conceptAxes, schoolYear, type conceptFields } from "@/lib/systems/etmos";
import "./concept.css";

type Profile = ReturnType<typeof conceptFields>;
const descriptions = [
  ["appearance", "Aparência", "O que chama atenção de primeira?"],
  ["importantPoints", "Pontos de importância", "Pessoas, lugares e lembranças que importam"],
  ["future", "Futuro", "Quem você quer se tornar?"],
] as const;
const pages = [
  ["appearance", "Aparência"],
  ["importantPoints", "Importância"],
  ["future", "Futuro"],
  ["values", "Valores"],
] as const;
export type ConceptPage = typeof pages[number][0];

const positions = ["Primeiro polo", "Mais perto do primeiro", "Equilíbrio", "Mais perto do segundo", "Segundo polo"];

type Props = {
  page: ConceptPage;
  select: (page: ConceptPage) => void;
  data: Profile;
  level: number;
  effort?: number;
  basic: string;
  world: string;
} & (
  | { change: (patch: Partial<Profile>) => void; setBasic: (text: string) => void }
  | { change?: undefined; setBasic?: undefined }
);

export function Concept({ page, select, data, basic, change, setBasic, level, effort, world }: Props) {
  const id = useId();
  const Field = change ? "label" : "div";
  return (
    <section className="et-concept" data-world={world} aria-label="Conceito do orador">
      <div className="ec-year">
        <div>
          <strong>{schoolYear(level).label}</strong>
          <span>Nível {level}{effort !== undefined && ` · Dados de Empenho ${effort}`}</span>
        </div>
        <svg viewBox="0 0 120 68" aria-hidden="true">
          <circle cx="78" cy="36" r="28" fill="var(--ec-sun)" />
          <path fill="currentColor" d="M0 68V55l15-8 12 4V30l7-2V17h2v11l9 2v22l6-4V36l12-6 9 6v17l9-6V24l15-5v20l8-4v-9h2v9l14 5v28Z"/>
          <path stroke="var(--ec-sun)" strokeWidth="3" strokeDasharray="4 4" d="M33 34v13m6-13v19m18-13v14m8-14v12m22-23v23m5-23v14m17 0v12"/>
          <path fill="currentColor" d="m8 14 9 1 4 4 4-6 11-4-14 14Zm34-6 7 2 4 3 3-5 8-2-11 11Z"/>
        </svg>
      </div>
      <div className="ec-id">
        <Field className="ec-field">Conceito básico
          {change ? <input className="input-dark" maxLength={effort === undefined ? 180 : 100} placeholder="Aprendiz de lambe-lambe"
            value={basic} onChange={e => setBasic(e.target.value)} /> : <span>{basic || "—"}</span>}
        </Field>
        <Field className="ec-field">Idade
          {change ? <input className="input-dark" inputMode="numeric" maxLength={3} value={data.age}
            placeholder="—" onChange={e => change({ age: e.target.value.replace(/\D/g, "") })} /> : <span>{data.age || "—"}</span>}
        </Field>
      </div>
      <div className="ec-story">
        <div className="ec-tabs" role="tablist" aria-label="Traços e futuro">
          {pages.map(([key, label], index) => (
            <button key={key} type="button" role="tab" id={id + key}
              aria-controls={id + key + "-page"} aria-selected={page === key}
              tabIndex={page === key ? 0 : -1} onClick={() => select(key)}
              onKeyDown={event => {
                const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: pages.length - 1 };
                if (!(event.key in next)) return;
                event.preventDefault();
                const target = pages[(next[event.key as keyof typeof next] + pages.length) % pages.length][0];
                select(target);
                document.getElementById(id + target)?.focus();
              }}>{label}</button>
          ))}
        </div>
        {descriptions.map(([key, label, hint]) => (
          <div key={key} className="ec-page" role="tabpanel" id={id + key + "-page"}
            aria-labelledby={id + key} hidden={page !== key} tabIndex={change ? undefined : 0}>
            <Field className="ec-field">
              <b className={key === "importantPoints" ? undefined : "ec-print-label"}>{label}</b>
              {change ? <textarea className="input-dark" rows={6} maxLength={1500} value={data[key]}
                aria-label={label} placeholder={hint} onChange={e => change({ [key]: e.target.value })} />
                : <span>{data[key] || "Sem registro."}</span>}
            </Field>
          </div>
        ))}
        <div className="ec-page" role="tabpanel" id={id + "values-page"} aria-labelledby={id + "values"}
          hidden={page !== "values"} tabIndex={change ? undefined : 0}>
          {conceptAxes.map(([label, left, right, position]) => (
            <fieldset key={left}>
              <legend>{label}</legend>
              <div className="ec-poles">
                {[left, right].map((key, i) => change ? (
                  <input key={key} className="input-dark" maxLength={60}
                    placeholder={i ? "2º polo" : "1º polo"} aria-label={label + " · " + (i + 1) + "º polo"}
                    value={data[key]} onChange={e => change({ [key]: e.target.value })} />
                ) : <span key={key}>{data[key] || "—"}</span>)}
              </div>
              <div className="ec-axis" role={change ? "group" : "img"}
                aria-label={change ? "Posição em " + label : positions[Number.parseInt(data[position], 10)] || "Sem posição"}>
                {positions.map((text, i) => {
                  const active = data[position] === String(i);
                  return change ? (
                    <button key={text} type="button" title={text} aria-label={text} aria-pressed={active}
                      onClick={() => change({ [position]: active ? "" : String(i) })} />
                  ) : <i key={text} data-active={active} />;
                })}
              </div>
            </fieldset>
          ))}
        </div>
      </div>
    </section>
  );
}
