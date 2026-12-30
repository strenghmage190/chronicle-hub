import { fearTable, fearRows, woundRows } from "@/lib/systems/ordemHorror";
import { toxins, poison } from "./ordemField";
import { FieldPanel } from "./OrdemField";
import { useState } from "react";
import { Check, Minus, Plus, Search, Timer } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { OrdemTraces } from "./OrdemTraces";
import { addCondition, aggravation, conditions, vitalNames } from "./ordemStudyConditions";
import type { Effect } from "./ordemEffects";
import { normalizeSkill } from "./ordemRoll";
import "./ordem-condicoes-elementais.css";

export type StudyStatus = { log?:string[]; element: string; vitals: Effect[]; advance: () => void };

export function OrdemConditions({ study, close, effects, change, startScene }: {
  study: StudyStatus; close: () => void; effects: Effect[]; change: (effects: Effect[]) => void; startScene: () => void;
}) {
  const [toxin,chooseToxin]=useState(Object.keys(toxins)[0]);
  const [query, search] = useState("");
  const [duration, setDuration] = useState<"Cena" | "Manual" | "Rodadas">("Cena");
  const [rounds, setRounds] = useState(1);
  const [confirm, setConfirm] = useState(false);
  const active = [...effects, ...study.vitals];
  const visible = conditions.filter(c => normalizeSkill(c.name).includes(normalizeSkill(query)));

  return <Modal open onClose={close} title="Condições e efeitos" eyebrow={"Registro de campo · " + study.element}
    frameClassName="ol-sheet oe-modal oe-study" maxWidthClass="max-w-lg"
    footer={<div className="ol-actions">
      <button type="button" onClick={() => setConfirm(!confirm)}>{confirm ? "Cancelar" : "Nova cena"}</button>
      {confirm ? <button className="ol-primary" type="button" onClick={() => { startScene(); setConfirm(false); }}>Encerrar cena</button>
        : <button className="ol-primary" type="button" onClick={close}>Concluir</button>}
    </div>}>
    {confirm ? <p>Encerrar a cena remove condições de cena e de rodadas, reinicia as contagens e encerra os poderes ativos. Registros manuais permanecem.</p> : <>
      <div className="oe-signal" role="status">
        <OrdemTraces key={active.length} element={study.element} />
        <strong>{active.length ? active.length + (active.length === 1 ? " registro ativo" : " registros ativos") : "Sem condições ativas"}</strong>
        <button onClick={study.advance} type="button"><Timer size={16} /> Próximo turno</button>
      </div>
      <FieldPanel/>
      {study.log && <details data-poison="">
        <summary>Aplicar veneno · Livro Básico 1.3</summary>
        <div className="o-target">
          <label>Veneno<select value={toxin} onChange={e=>chooseToxin(e.target.value)}>
            {Object.keys(toxins).map(name=><option key={name}>{name}</option>)}
          </select></label>
          <button type="button" onClick={()=>change([...effects,poison(toxin)])}>Adicionar exposição · Fortitude DT {toxins[toxin].dt}</button>
        </div>
      </details>}
      {!!study.log?.length && <div role="status"><strong>Último turno</strong>{study.log.map((line,i)=><p key={i}>{line}</p>)}</div>}
      <details>
        <summary>Sobrevivendo ao Horror · regras opcionais</summary>
        <p>Medo · 2d10 ao zerar SAN por dano mental ou sofrer novo dano mental em zero. Some 1 por rolagem anterior na cena. Se repetir, avance para o próximo resultado.</p>
        {fearRows.map(([name,note],i)=>{
          const condition=fearTable[i][2];
          return <div key={name} className="oe-entry"><div><strong>{name}</strong><p>{note}</p></div>
            {condition && !vitalNames.includes(condition) &&
              <button type="button" onClick={e=>{
                search(condition);
                e.currentTarget.closest("details")!.open=false;
              }}>Ver {condition}</button>}
          </div>;
        })}
        <p>Ferimento debilitante · 1d6 ao falhar contra dano massivo, em vez de cair a zero PV. Penalidades cumulativas.</p>
        {woundRows.map(([name,note])=><p key={name}><b>{name}</b> · {note}</p>)}
      </details>
      {active.map((e, i) => <div className="oe-entry" key={e.name + i}>
        <div><strong>{e.name}</strong> <small>{i >= effects.length ? "Ficha" : e.rounds ? e.rounds + (e.rounds === 1 ? " rodada" : " rodadas") : e.scene ? "Cena" : "Manual"}</small>
          <p>{e.note}</p>
          {e.name === "Sangrando" && <button onClick={()=>change(effects.map(a=>a===e?{...a,stacks:(a.stacks??1)+1}:a))}>Sanguinária · {e.stacks??1}d6 +</button>}</div>
        {i < effects.length && <button type="button" aria-label={"Remover " + e.name} onClick={() => change(effects.filter((_, j) => i !== j))}><Minus /></button>}
      </div>)}
      <div className="oe-filter">
        <label><Search size={19} /><input aria-label="Buscar condição" type="search" placeholder="Buscar condição" value={query} onChange={e => search(e.target.value)} />
          <small>{visible.length}/{conditions.length}</small></label>
        <div role="group" aria-label="Duração das novas condições">
          {(["Cena", "Rodadas", "Manual"] as const).map(option =>
            <button key={option} type="button" aria-pressed={option === duration} onClick={() => setDuration(option)}>{option}</button>)}
        </div>
        {duration === "Rodadas" && <div>
          <button type="button" disabled={rounds === 1} aria-label="Menos uma rodada" onClick={() => setRounds(rounds - 1)}><Minus /></button>
          <output>{rounds} {rounds === 1 ? "rodada" : "rodadas"}</output>
          <button type="button" aria-label="Mais uma rodada" onClick={() => setRounds(rounds + 1)}><Plus /></button>
        </div>}
      </div>
      <div className="oe-options">
        {visible.map(({ name, note }) => {
          const exists = active.some(e => e.name === name && e.kind === "condition");
          const next = exists && aggravation[name];
          const vital = vitalNames.includes(name);
          return <button type="button" key={name} disabled={vital || (exists && !next)}
            aria-label={vital ? name + " · ficha" : next ? "Agravar para " + next : (exists ? "Em vigor " : "Adicionar ") + name}
            onClick={event => {
              if (name === "Envenenado") {
                const target = event.currentTarget.closest(".oe-study")?.querySelector<HTMLDetailsElement>("[data-poison]");
                if (target) {
                  target.open = true;
                  target.querySelector("select")?.focus();
                  target.scrollIntoView({block:"nearest"});
                  search("");
                  return;
                }
              }
              change(addCondition(effects, name, duration === "Rodadas" ? rounds : duration)); search("");
            }}>
            <span><b>{name}</b>{next && " → " + next}<small>{note}</small></span>
            {vital ? <small>Ficha</small> : exists && !next ? <Check /> : <Plus />}
          </button>;
        })}
        {!visible.length && <p role="status">Nenhuma condição encontrada.</p>}
      </div>
    </>}
  </Modal>;
}
