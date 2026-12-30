import { FieldPanel } from "./OrdemField";
import { useState } from "react";
import { Check, Minus, Plus, Search, Timer } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { OrdemTraces } from "./OrdemTraces";
import { addCondition, aggravation, conditions, vitalNames } from "./ordemStudyConditions";
import type { Effect } from "./ordemEffects";
import { normalizeSkill } from "./ordemRoll";
import "./ordem-condicoes-elementais.css";

export type StudyStatus = { element: string; vitals: Effect[]; advance: () => void };

export function OrdemConditions({ study, close, effects, change, startScene }: {
  study: StudyStatus; close: () => void; effects: Effect[]; change: (effects: Effect[]) => void; startScene: () => void;
}) {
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
