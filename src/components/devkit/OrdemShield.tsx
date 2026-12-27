"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { ORDEM_MEMBRANE_RULES as stages } from "@/lib/systems/ordemRules";
import { ORDEM_PAPERS } from "@/lib/systems/ordemAssets";
import { useStress } from "./stress";
import { Portrait } from "./OrdemCredential";
import type { Edition } from "./ordemIdentity";
import type { sampleMeters } from "./OrdemMeters";
import { pdMax, peMax } from "./ordemRest";
import { ShieldSeal, type SealName } from "./OrdemShieldSeal";
import { changePressure, initialPressure, type Pressure } from "./ordemShield";
import "./ordem-shield.css";

const modes = { pista: "Investigação", combate: "Combate", notas: "Notas" };
const tools = { rolagem: "Rolagens", bilhete: "Bilhetes", gerador: "Gerador", regras: "Regras" };
const missions = {
  arquivo: ["Estação de Santa Clara", "Porta de serviço", "Apagão na madrugada", "A voz aparece duas vezes."],
  vigilia: ["A trilha dos afogados", "Marco de pedra", "Pegadas na margem", "O último passo veio de trás."],
  legado: ["O caderno rasgado", "Sala de arquivo", "Página desaparecida", "A letra é minha."],
};
const cracks = [
  "M0 34L-13 20-21 22-41 1M-13 20-9 12-14 0",
  "M0 34L30 26 41 12 66 15 96 0M41 12 47 0M30 26 65 32 88 25",
  "M0 34L-48 30-74 11-110 16-157 0M-74 11-79 0M-48 30-99 33-149 20-219 26",
  "M0 34L64 39 131 17 161 27 201 14 264 17M131 17 147 1M201 14 206 1M-149 20-189 3-208 0",
];

function Selector<T extends SealName>({ labels, current, choose, title }: {
  labels: Record<T, string>; current: T; choose: (key: T) => void; title: string;
}) {
  return <div role="group" aria-label={title} className="osh-tabs">
    {(Object.keys(labels) as T[]).map(key => <button key={key} aria-pressed={current === key} onClick={() => choose(key)}>
      <ShieldSeal name={key} />{labels[key]}
    </button>)}
  </div>;
}

function PressureBar({ pressure, set }: { pressure: Pressure; set: (patch: Partial<Pressure>) => void }) {
  const { current, limit, membrane } = pressure;
  const full = current === limit;
  return <section className="ol-sheet osh-pressure" aria-label="Estado da cena">
    <div className="osh-glass">
      <div className="osh-status"><ShieldSeal name="membrana" />
        <div>Membrana<strong aria-live="polite">{stages[membrane].label}</strong></div>
      </div>
      <div className="osh-track" role="group" aria-label="Membrana">
        {stages.map(({ label, state, summary }) => <button key={state} title={summary}
          aria-label={label} aria-pressed={state === membrane} onClick={() => set({ membrane: state })}>
          {state === membrane && <svg aria-hidden="true" viewBox="-50 0 100 48" preserveAspectRatio="none">
            {cracks.slice(0, state).map(d => <path key={d} d={d} pathLength="1" />)}
          </svg>}
          <i aria-hidden="true" /><span>{label}</span>
        </button>)}
      </div>
    </div>
    <div className="osh-clock" data-full={full}>
      <div className="osh-status"><ShieldSeal name="temporal" /><div>Urgência
        <strong role="status">{full ? "Esgotada" : current + "/" + limit}</strong></div>
      </div>
      <button aria-label="Recuar urgência" disabled={!current} onClick={() => set({ current: current - 1 })}><Minus size={17}/></button>
      <div className="osh-ticks" role="meter" aria-label="Urgência" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={current}>
        {Array.from({ length: limit }, (_, i) => <i key={i} data-lit={current > i} />)}
      </div>
      <button aria-label="Avançar urgência" disabled={full} onClick={() => set({ current: current + 1 })}><Plus size={17}/></button>
      <label>Limite<select value={limit} onChange={e => set({ limit: Number(e.target.value) })}>
        {[2,3,4,5,6,7,8].map(n => <option key={n}>{n}</option>)}
      </select></label>
    </div>
  </section>;
}

function squad(stats: ReturnType<typeof sampleMeters>, beta: boolean) {
  return [
    { name: stats.identity.name, role: stats.identity.role || stats.identity.trail, hp: stats.pv, max: stats.pvMax,
      mind: stats.determination ? stats.pd : stats.san, total: stats.determination ? pdMax : stats.sanMax, pe: stats.pe },
    { name: "Rui Alves", role: beta ? "Executor" : "Guerreiro", hp: 8, max: 30, mind: 14, total: 20, pe: 6 },
    { name: "Lia Costa", role: beta ? "Vigilante" : "Graduado", hp: 19, max: 22, mind: 5, total: 20, pe: 13 },
  ];
}

function scene(critical: boolean) {
  return { pressure: initialPressure(critical), mode: "pista" as keyof typeof modes,
    tool: "rolagem" as keyof typeof tools, notes: "", turn: 0, prompt: 0 };
}

export function OrdemShield({ edition, stats, tape }: {
  edition: Edition; stats: ReturnType<typeof sampleMeters>; tape: ReactNode;
}) {
  const stress = useStress();
  const critical = stress === "Alerta Crítico";
  const [scenes, setScenes] = useState(() => ({ arquivo: scene(critical), vigilia: scene(critical), legado: scene(critical) }));
  const active = scenes[edition];
  const { pressure, mode, tool, turn, prompt } = active;
  function update(patch: Partial<typeof active>) {
    setScenes(prev => ({ ...prev, [edition]: { ...prev[edition], ...patch } }));
  }
  const beta = edition === "vigilia";
  const empty = stress === "Vazio";
  const [mission, photo, headline, note] = missions[edition];
  const agents = empty ? [] : squad(stats, beta);
  const level = pressure.membrane;
  const prompts = [note, "O relógio voltou a marcar 03h17.", "Há uma sombra a mais na fotografia."];
  return <fieldset disabled={stress === "Desabilitado"} className="osh" aria-label="Escudo do Mestre"
    data-stage={level} style={{
      "--wear": level / 4, "--bond": 0,
      "--worn": level ? `url("${ORDEM_PAPERS[level > 2 ? 5 : 6]}")` : "none",
      "--manifestation": level > 1 ? `url("/images/ordem/papers/lab-${stats.manifestation.toLowerCase()}.webp")` : "none",
    } as CSSProperties}>
    <div className="osh-desk">
      <header className="ol-sheet osh-head">
        <div className="osh-title"><ShieldSeal name="pista"/><div><small>Escudo do Mestre</small>
          <strong>{stress === "Texto Longo" ? "A última transmissão da estação de Santa Clara" : mission}</strong></div></div>
        <Selector labels={modes} current={mode} choose={mode => update({ mode })} title="Modo de cena"/>
        <button aria-label="Restaurar Membrana e urgência" title="Restaurar Membrana e urgência"
          onClick={() => update({ pressure: initialPressure(false) })}><RotateCcw size={17}/></button>
      </header>
      <PressureBar pressure={pressure} set={patch => update({ pressure: changePressure(pressure, patch) })}/>
      <div className="osh-columns">
        <section className="ol-sheet osh-team">
          <div className="osh-line">Equipe em campo <b>{agents.length}</b></div>
          {empty && <p>Sem agentes em campo.</p>}
          {agents.map((agent, i) => <article key={i}>
            <div className="osh-name">{i === 0 ? <Portrait photo={stats.identity.photo}/> :
              <ShieldSeal name={i === 1 ? "combate" : "credencial"}/>}
              <div><b>{agent.name}</b><small>{agent.role}</small></div>
            </div>
            {([["PV", agent.hp, agent.max], [stats.determination ? "PD" : "SAN", agent.mind, agent.total],
              ...(stats.determination ? [] : [["PE", agent.pe, peMax]])] as [string,number,number][]).map(([key, n, max]) =>
              <div key={key} className="osh-gauge" data-vital={key}>
                {key}<i><em style={{ width: n / max * 100 + "%" }} /></i><b>{n}/{max}</b>
              </div>)}
          </article>)}
        </section>
        <section className="ol-sheet osh-board" data-mode={mode}>
          <div className="osh-line">{mode === "pista" ? "Pistas" : mode === "combate" ? "Iniciativa" : "Notas do Mestre"}
            <b>{mode === "combate" ? "Rodada " + (1 + Math.floor(turn / (agents.length || 1))) : "03h17"}</b>
            {mode === "combate" && !empty && <button className="osh-action" onClick={() => update({ turn: turn + 1 })}>Próximo turno</button>}
          </div>
          {mode === "notas" ? <textarea aria-label="Notas da cena" placeholder="Anotações da cena…" value={active.notes}
            onChange={e => update({ notes: e.target.value })}/> : empty ? <p>{mode === "pista" ? "Nenhuma pista nesta cena." : "Sem participantes."}</p> :
            mode === "combate" ? agents.map((agent, i) => <div className="osh-actor" key={i} aria-current={turn % agents.length === i}>
                {turn % agents.length === i ? <ShieldSeal name="combate"/> : <span>{i + 1}</span>}
                {agent.name}<b>{agent.hp} PV</b>
              </div>) : <div className="osh-evidence">
              <figure><div/><figcaption>{photo}<small>01 · Revelada</small></figcaption></figure>
              <article><small>Arquivo · 02</small><b>{headline}</b><i/><strong>Oculta</strong></article>
              <div className="osh-tape">{tape}<span>{note}</span><small>03 · Oculta</small></div>
              <svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
                <path d="M83 29Q148 60 190 22Q158 95 198 154"/>
                <circle cx="83" cy="29" r="5"/><circle cx="190" cy="22" r="5"/><circle cx="198" cy="154" r="5"/>
              </svg>
            </div>}
        </section>
        <aside className="ol-sheet osh-tools">
          <Selector labels={tools} current={tool} choose={tool => update({ tool })} title="Ferramentas do Mestre"/>
          {tool === "rolagem" && (empty ? <p>Nenhuma rolagem.</p> : <>
            <div className="osh-line">Último teste</div>
            <div className="osh-name"><ShieldSeal name="rolagem"/><div><b>{agents[0].name}</b>
              <small>{beta ? "Inspecionar · DT 7" : "Investigação · DT 20"}</small></div></div>
            <div className="osh-result">{beta ? "6 + 5 = 11" : "17 + 10 = 27"} <strong>Sucesso</strong></div>
            <p>Rui · {beta ? "Vigor" : "Fortitude"} <b>14</b></p><p>Lia · {beta ? "Bruxaria" : "Ocultismo"} <b>12</b></p>
          </>)}
          {tool === "bilhete" && <p>Nenhum bilhete recebido.</p>}
          {tool === "gerador" && <><p>{prompts[prompt]}</p>
            <button className="osh-action" onClick={() => update({ prompt: (prompt + 1) % prompts.length })}>Outra sugestão</button></>}
          {tool === "regras" && <><div className="osh-line">{stages[level].label}</div>
            <p>{beta ? "A Membrana indica a atmosfera desta cena. Nenhum modificador automático." : stages[level].summary}</p>
            <p>Urgência · {pressure.current}/{pressure.limit}</p></>}
        </aside>
      </div>
    </div>
  </fieldset>;
}
