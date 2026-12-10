import { useRef, useState } from "react";
import { Castle, Check, House, KeyRound, Tent, Warehouse } from "lucide-react";
import { havenId, havenLevels, havenOptions, setHavenPurchase } from "@/lib/v5/domainPurchases";
import { havenBases, havenPlans, havenTotals, resolveHavenPlan } from "@/lib/v5/havenPlans";
import { dedicatedRooms, furnitureSlots, isSpatial, occupants, roomsBySite, type HavenRoom } from "@/lib/v5/havenRooms";
import type { Advantage } from "@/lib/v5/types";
import styles from "./HavenStudio.module.css";

const baseIcons = [Tent, House, Warehouse, Castle];
const flawNotes: Record<string, string> = {
  Assombrado: "Os passos continuam depois que a casa esvazia.",
  Comprometido: "Alguém já sabe o caminho até aqui.",
  Sinistro: "Ninguém gosta de passar diante destas janelas.",
};
// Furniture and fittings use the same overhead projection as the architectural sheets.
const fixtures: Record<string, string> = {
  "Guardas": "M-12 -7h24v12h-24z M-7 6v4h5V6m5 0v4h5V6",
  "Sistema de segurança": "M-12 -6h24V6h-24z M-9 -3h7v6h-7z M2 -3h7v6H2z",
  "Proteção mística": "M0 -9l10 15h-20z M-8 -4h16L0 10z",
  "Luxo": "M-12 -7h24v14h-24z M-9 -4h18v8H-9z",
  Biblioteca: "M-14 -7h28V8h-28z M-11 -5v10m4-10v10m4-10v10m4-10 3 10m3-10v10m4-10v10",
  "Arsenal oculto": "M-14 -8h28V8h-28z M-11 -4h22v8h-22z M-3 0h6",
  Cela: "M-12 -10h24v20h-24z M-8 -10v20m5-20v20m6-20v20m5-20v20",
  Laboratório: "M-14 -7h28V7h-28z M-10 -4h6v7h-6z M4 -4h6v7H4z",
  "Posto médico": "M-9 -13H9v26H-9z M-6 -10H6v4H-6z M-4 3h8m-4-4v8",
  "Passagem secreta": "M-14 8h10V2h9v-6h9 M-10 -8l-4 4 4 4m-4-4H0",
};

interface PlacementChoice {
  annex: boolean;
  name: string;
  onRoom: (room: string, offset?: number) => void;
}
function annexBounds(room: HavenRoom, offset = 0.5) {
  const width = Math.min(room.width - 12, 112);
  return { x: room.x + 6 + (room.width - width - 12) * offset, y: room.side === "north" ? room.y - 48 : room.y + room.height, width };
}

export function HavenDrawing({ plan, purchases, name, highlight, choice, onInspect }: {
  plan: (typeof havenPlans)[number];
  purchases: Advantage[];
  name: string;
  highlight?: string;
  choice?: PlacementChoice;
  onInspect?: (name: string) => void;
}) {
  const rooms = roomsBySite[plan.id];
  const unplaced = purchases.filter(row => row.id.startsWith("haven:") && isSpatial(row.id.slice(6)) && !rooms.some(room => row.havenPlacement?.[plan.id]?.room === room.name));
  function canPlace(room: HavenRoom) {
    return !choice?.annex || !occupants(purchases, plan.id, room.name).some(row => row.id !== havenId(choice.name) && row.havenPlacement?.[plan.id]?.annex);
  }
  function inspectGraphic(row: Advantage) {
    if (!onInspect || choice) return {};
    const label = row.id.slice(6);
    return {
      role: "button", tabIndex: 0, "aria-label": "Reposicionar " + label, className: styles.fitting,
      onClick: () => onInspect(label),
      onKeyDown: (event: React.KeyboardEvent<SVGGElement>) => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onInspect(label); }
      },
    };
  }
  return (
    <figure className={styles.sheet}>
      <svg viewBox="0 0 620 378" role={choice || onInspect ? "group" : "img"} aria-label={`Planta de ${plan.name}`}>
        <rect width="620" height="378" fill="#ddcba7"/>
        <image href={'/images/wod/havens/' + plan.id + '.svg'} width="620" height="370"/>
        {rooms.map(room => {
          const items = occupants(purchases, plan.id, room.name);
          const annex = items.find(row => row.havenPlacement?.[plan.id]?.annex);
          const furniture = items.filter(row => row !== annex);
          const box = annexBounds(room, annex?.havenPlacement?.[plan.id]?.offset);
          const join = room.side === "north" ? room.y : room.y + room.height;
          const direction = room.side === "north" ? -1 : 1;
          return <g key={room.name}>
            {annex && <g {...inspectGraphic(annex)}>
              <rect x={box.x} y={box.y} width={box.width} height="48" fill="#e6d5b4" stroke="#4b4032" strokeWidth="5"/>
              <path d={`M${box.x+8} ${join}h17`} stroke="#e6d5b4" strokeWidth="8"/>
              <path d={`M${box.x+8} ${join}v${direction*17}q17 0 17 ${-direction*17}`} fill="none" stroke="#78674d"/>
              <path transform={`translate(${box.x+box.width*.66} ${box.y+12}) scale(.78)`} d={fixtures[annex.id.slice(6)]} fill="#cbb588" stroke="#4b4032" strokeWidth="1.6"/>
              <text x={box.x+box.width/2} y={box.y+32} textAnchor="middle" fontSize="9" fill="#443524">{annex.id.slice(6)}</text>
            </g>}
            {furnitureSlots(furniture, plan.id, room).map(({row, x, y}) => {
              return <g key={row.id} {...inspectGraphic(row)} transform={`translate(${x} ${y})`}>
                <title>{row.id.slice(6)} · {room.name} · {row.dots} pt</title>
                <path d={fixtures[row.id.slice(6)]} fill={highlight === row.id.slice(6) ? "#cfa363" : "#ceba94"} stroke="#4e3e2d" strokeWidth="1.5"/>
              </g>;
            })}
            {choice && canPlace(room) && <rect className={styles.zone} x={room.x+3} y={room.y+3} width={room.width-6} height={room.height-6}
              role="button" tabIndex={0} aria-label={'Posicionar em ' + room.name} onClick={event => {
                const bounds = event.currentTarget.getBoundingClientRect();
                choice.onRoom(room.name, (event.clientX - bounds.left) / bounds.width);
              }}
              onKeyDown={event => {if (event.key === "Enter" || event.key === " ") {event.preventDefault(); choice.onRoom(room.name);}}}/>}
          </g>;
        })}
      </svg>
      {choice && <div className={styles.roomMenu}><strong>{choice.annex ? "Ligar o novo ambiente a" : "Instalar em"} qual cômodo?</strong>
        <div>{rooms.map(room => <button type="button" key={room.name} disabled={!canPlace(room)} onClick={() => choice.onRoom(room.name)}>{room.name}</button>)}</div></div>}
      <dl className={styles.roomList}>{rooms.map(room => {
        const items = occupants(purchases, plan.id, room.name);
        return items.length > 0 && <div key={room.name}><dt>{room.name}</dt><dd>{items.map(row => {
          const title = row.id.slice(6) + (row.havenPlacement?.[plan.id]?.annex ? " · anexo" : "");
          return onInspect ? <button type="button" key={row.id} onClick={() => onInspect(row.id.slice(6))}>{title}</button> : <span key={row.id}>{title}</span>;
        })}</dd></div>;
      })}</dl>
      {unplaced.length > 0 && <div className={styles.roomMenu}><strong>A posicionar</strong><div>{unplaced.map(row => onInspect ?
        <button key={row.id} type="button" onClick={() => onInspect(row.id.slice(6))}>{row.id.slice(6)}</button> : <span key={row.id}>{row.id.slice(6)} </span>)}</div></div>}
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
  place: (name: string, dots: number, room: string, annex: boolean, offset?: number) => void;
  site: string;
  setSite: (value: string) => void;
  name: string;
  setName: (value: string) => void;
}

export function DomainPanel({ haven, setHaven, purchases, setModule, place, site, setSite, name, setName }: Props) {
  const [pending, setPending] = useState<number | null>(null);
  const [inspected, inspect] = useState("Biblioteca");
  const plan = resolveHavenPlan(haven, site);
  const [placing, setPlacing] = useState<{ name: string; dots: number; annex: boolean } | null>(null);
  const desk = useRef<HTMLDivElement>(null);
  function startPlacement(name: string, dots: number, annex = false) {
    inspect(name);
    setPlacing({name, dots, annex});
    desk.current?.scrollIntoView({ block: "nearest" });
  }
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
    setPlacing(null);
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
        <button type="button" className="btn-ghost-glass" key={item.id} aria-pressed={item.id === plan.id} onClick={() => {setPlacing(null); setSite(item.id);}}>
          <img src={'/images/wod/havens/' + item.id + '.svg'} alt="" width="67" height="40"/>{item.name}{item.id === plan.id && <Check size={15}/>}</button>)}</div>
      <div className={styles.workspace}>
        <div className={styles.desk} ref={desk}>
          {placing && <section className={styles.placement} aria-label="Posicionamento"><strong>{placing.name} · {placing.dots} pt</strong>
            {dedicatedRooms.includes(placing.name) && <div className={styles.chips}>
              <button className="btn-ghost-glass" type="button" aria-pressed={!placing.annex} onClick={() => setPlacing({...placing, annex:false})}>No cômodo</button>
              <button className="btn-ghost-glass" type="button" aria-pressed={placing.annex} onClick={() => setPlacing({...placing, annex:true})}>Criar ambiente anexo</button>
            </div>}<button className="btn-ghost-glass" type="button" onClick={() => setPlacing(null)}>Cancelar</button></section>}
          <HavenDrawing key={plan.id} plan={plan} purchases={purchases} name={name} highlight={option.name}
            onInspect={key => startPlacement(key, purchases.find(row => row.id === havenId(key))!.dots)}
            choice={placing ? { ...placing, onRoom: (room, offset) => {place(placing.name, placing.dots, room, placing.annex, offset); setPlacing(null);} } : undefined}/>
          <label className={styles.name}>Nome do refúgio <input className="input-dark" value={name} maxLength={120} placeholder={plan.name} onChange={event => setName(event.target.value)}/></label>
        </div>
        <div className={styles.catalog}>
          {[false, true].map(flaw => <fieldset key={String(flaw)}><legend className="font-display">{flaw ? "Defeitos do refúgio" : "Instalações"}</legend>
            <div className={styles.chips}>{havenOptions.filter(item => Boolean(item.flaw) === flaw).map(item => {
              const dots = purchases.find(row => row.id === havenId(item.name))?.dots;
              return <button key={item.name} type="button" className="btn-ghost-glass" disabled={item.minHaven > haven}
                aria-pressed={item.name === option.name} onClick={() => {inspect(item.name); setPlacing(null);}}>{item.name}{dots && <b>{dots}</b>}
                {item.minHaven > haven && <small>Base {item.minHaven}</small>}</button>;
            })}</div></fieldset>)}
          <fieldset className={styles.inspector}><legend className="font-display">{option.name}</legend>
            {option.flaw && <p>{flawNotes[option.name]}</p>}
            <div className={styles.chips} role="group" aria-label={'Pontos em ' + option.name}>
              {[0, ...havenLevels(option, haven)].map(n => <button type="button" className="btn-ghost-glass" key={n} aria-pressed={current === n}
                onClick={() => {
                  if (n && isSpatial(option.name) && !purchases.find(row => row.id === havenId(option.name))?.havenPlacement?.[plan.id]) startPlacement(option.name, n);
                  else { setPlacing(null); setModule(option.name, n); }
                }}>{n === 0 ? "Nenhum" : n + " pt"}</button>)}
            </div>
            {current > 0 && isSpatial(option.name) && <button type="button" className="btn-ghost-glass" onClick={() => startPlacement(option.name, current)}>Escolher posição na planta</button>}
          </fieldset>
        </div>
      </div>
    </>}
  </section>;
}
