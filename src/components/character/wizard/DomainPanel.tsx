import { useState } from "react";
import { BookOpen, BrickWall, Castle, Check, DoorOpen, Eye, FlaskConical, Gem, Ghost, House, KeyRound, LockKeyhole, MapPin, ShieldCheck, Stethoscope, Tent, TriangleAlert, Users, Warehouse } from "lucide-react";
import { havenId, havenLevels, havenOptions, setHavenPurchase } from "@/lib/v5/domainPurchases";
import { havenBases, havenPieces, havenPlans, havenTotals, resolveHavenPlan } from "@/lib/v5/havenPlans";
import type { Advantage } from "@/lib/v5/types";
import styles from "./HavenStudio.module.css";

const baseIcons = [Tent, House, Warehouse, Castle];
const drawings = {
  "Localização": MapPin, "Arsenal oculto": LockKeyhole, "Proteção mística": ShieldCheck,
  "Cela": BrickWall, "Biblioteca": BookOpen, "Sistema de segurança": Eye, "Laboratório": FlaskConical,
  "Posto médico": Stethoscope, "Passagem secreta": DoorOpen, "Guardas": Users, "Luxo": Gem,
  "Assombrado": Ghost, "Comprometido": TriangleAlert, "Sinistro": Eye,
};
const flawNotes: Record<string, string> = {
  Assombrado: "Os passos continuam depois que a casa esvazia.",
  Comprometido: "Alguém já sabe o caminho até aqui.",
  Sinistro: "Ninguém gosta de passar diante destas janelas.",
};
// Furniture and fittings use the same overhead projection as the architectural sheets.
const fixtures: Record<string, string> = {
  Biblioteca: "M-14 -7h28V8h-28z M-11 -5v10m4-10v10m4-10v10m4-10 3 10m3-10v10m4-10v10",
  "Arsenal oculto": "M-14 -8h28V8h-28z M-11 -4h22v8h-22z M-3 0h6",
  Cela: "M-12 -10h24v20h-24z M-8 -10v20m5-20v20m6-20v20m5-20v20",
  Laboratório: "M-14 -7h28V7h-28z M-10 -4h6v7h-6z M4 -4h6v7H4z",
  "Posto médico": "M-9 -13H9v26H-9z M-6 -10H6v4H-6z M-4 3h8m-4-4v8",
  "Passagem secreta": "M-14 8h10V2h9v-6h9 M-10 -8l-4 4 4 4m-4-4H0",
};

export function HavenDrawing({ plan, purchases, name, highlight }: {
  plan: (typeof havenPlans)[number];
  purchases: Advantage[];
  name: string;
  highlight?: string;
}) {
  return (
    <figure className={styles.sheet}>
      <svg viewBox="0 0 620 370" role="img" aria-label={`Planta de ${plan.name}${highlight ? ". Em destaque: " + highlight : ""}`}>
        <image href={'/images/wod/havens/' + plan.id + '.svg'} width="620" height="370"/>
        {havenPieces(plan).map(piece => {
          const dots = purchases.find(row => row.id === piece.id)?.dots ?? 0;
          const selected = highlight === piece.name;
          if (!dots && !selected) return null;
          const Icon = drawings[piece.name as keyof typeof drawings];
          const fixture = fixtures[piece.name];
          return <g key={piece.id} transform={`translate(${piece.point.join(" ")})`} stroke={piece.flaw ? "#852e3b" : "#41341f"} fill="none" opacity={dots ? 1 : 0.6}>
            <title>{piece.name} · {dots} pt</title>
            {selected && <rect x="-20" y="-17" width="40" height="34" rx="2" strokeDasharray="3 2" fill="#f5dea5" fillOpacity=".72"/>}
            {fixture ? <path d={fixture} fill="#d8c393" strokeWidth="1.7"/> : <Icon x="-11" y="-11" width="22" height="22" stroke="inherit"/>}
            {dots > 0 && <text x="14" y="-8" stroke="#eadaba" strokeWidth="3" paintOrder="stroke" fill="#462d27" fontSize="12" fontWeight="bold">{dots}</text>}
          </g>;
        })}
      </svg>
      {purchases.some(row => row.type === "flaw" && row.id.startsWith("haven:")) && <ul className={styles.notes}>
        {Object.entries(flawNotes).filter(([key]) => purchases.some(row => row.id === havenId(key))).map(([key, note]) =>
          <li key={key}><b>{key}</b> · {note}</li>)}
      </ul>}
      <figcaption><div><small>Planta baixa · {havenBases[plan.base]}</small><strong>{name.trim() || plan.name}</strong></div><span>V5</span></figcaption>
    </figure>
  );
}

interface Props {
  haven: number;
  setHaven: (level: number) => void;
  purchases: Advantage[];
  setModule: (name: string, dots: number) => void;
  site: string;
  setSite: (value: string) => void;
  name: string;
  setName: (value: string) => void;
}

export function DomainPanel({ haven, setHaven, purchases, setModule, site, setSite, name, setName }: Props) {
  const [pending, setPending] = useState<number | null>(null);
  const [inspected, inspect] = useState("Biblioteca");
  const plan = resolveHavenPlan(haven, site);
  const budget = havenTotals(purchases);
  const next = pending === null ? purchases : setHavenPurchase(purchases, "Refúgio", pending);
  const preview = havenTotals(next);
  const changes = purchases.filter(row => row.id.startsWith("haven:")).flatMap(row => {
    const dots = next.find(item => item.id === row.id)?.dots ?? 0;
    return dots < row.dots ? [row.name.replace("Refúgio · ", "") + " (" + row.dots + " → " + dots + ")"] : [];
  });
  const option = havenOptions.find(item => item.name === inspected && haven >= item.minHaven) ?? havenOptions[0];
  const current = purchases.find(row => row.id === havenId(option.name))?.dots ?? 0;
  const choices = havenPlans.filter(item => item.base === haven);
  function chooseBase(level: number) {
    setPending(null);
    if (level < haven) setPending(level);
    else if (level !== haven) setHaven(level);
  }
  return <section className={styles.studio} aria-label="Planta do refúgio">
    <header className={styles.heading}><div><KeyRound size={20}/><h3 className="font-display">Refúgio</h3></div>
      <span aria-live="polite">{budget.cost} em Vantagens · {budget.flaws} em Defeitos</span></header>
    <div role="group" aria-label="Base do refúgio" className={styles.bases}>
      {havenBases.map((label, level) => {
        const Icon = baseIcons[level];
        return <button type="button" className="btn-ghost-glass" key={label} aria-pressed={haven === level} onClick={() => chooseBase(level)}>
          <Icon size={18}/>{label}<small className="font-mono-num">{level} pt</small></button>;
      })}
    </div>
    {pending !== null && <section className={styles.confirm} aria-label="Confirmar redução">
      <p role="status">Reduzir para {havenBases[pending]} devolve {budget.cost - preview.cost} em Vantagens e remove {budget.flaws - preview.flaws} pontos de Defeitos.
        {changes.length > 0 && " Ajustes: " + changes.join(", ") + "."}</p>
      <button type="button" className="btn-danger" onClick={() => {setHaven(pending); setPending(null);}}>Confirmar redução</button>
      <button type="button" className="btn-ghost-glass" onClick={() => setPending(null)}>Cancelar</button>
    </section>}
    {!plan ? <div className={styles.empty}>
      <img src="/images/wod/havens/oficina.svg" alt="" width="620" height="370"/>
      <div><h4 className="font-display">Onde você passa o dia?</h4><p>Escolha uma base para abrir a planta. Você também pode seguir com zero pontos.</p>
        <small>O defeito Sem Refúgio é comprado separadamente.</small></div>
    </div> : <>
      <div className={styles.properties} role="group" aria-label="Imóvel">{choices.map(item =>
        <button type="button" className="btn-ghost-glass" key={item.id} aria-pressed={item.id === plan.id} onClick={() => setSite(item.id)}>
          <img src={'/images/wod/havens/' + item.id + '.svg'} alt="" width="67" height="40"/>{item.name}{item.id === plan.id && <Check size={15}/>}</button>)}</div>
      <div className={styles.workspace}>
        <div className={styles.desk}>
          <HavenDrawing key={plan.id} plan={plan} purchases={purchases} name={name} highlight={option.name}/>
          <label className={styles.name}>Nome do refúgio <input className="input-dark" value={name} maxLength={120} placeholder={plan.name} onChange={event => setName(event.target.value)}/></label>
        </div>
        <div className={styles.catalog}>
          {[false, true].map(flaw => <fieldset key={String(flaw)}><legend className="font-display">{flaw ? "Defeitos do refúgio" : "Instalações"}</legend>
            <div className={styles.chips}>{havenOptions.filter(item => Boolean(item.flaw) === flaw).map(item => {
              const dots = purchases.find(row => row.id === havenId(item.name))?.dots;
              return <button key={item.name} type="button" className="btn-ghost-glass" disabled={item.minHaven > haven}
                aria-pressed={item.name === option.name} onClick={() => inspect(item.name)}>{item.name}{dots && <b>{dots}</b>}
                {item.minHaven > haven && <small>Base {item.minHaven}</small>}</button>;
            })}</div></fieldset>)}
          <fieldset className={styles.inspector}><legend className="font-display">{option.name}</legend>
            {option.flaw && <p>{flawNotes[option.name]}</p>}
            <div className={styles.chips} role="group" aria-label={'Pontos em ' + option.name}>
              {[0, ...havenLevels(option, haven)].map(n => <button type="button" className="btn-ghost-glass" key={n} aria-pressed={current === n}
                onClick={() => setModule(option.name, n)}>{n === 0 ? "Nenhum" : n + " pt"}</button>)}
            </div>
          </fieldset>
        </div>
      </div>
    </>}
  </section>;
}
