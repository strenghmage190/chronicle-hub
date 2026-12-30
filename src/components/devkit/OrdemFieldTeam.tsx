"use client";

import { useId, useState, type CSSProperties, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ORDEM_PAPERS } from "@/lib/systems/ordemAssets";
import { Portrait } from "./OrdemCredential";
import { Meter, meterWear, sampleMeters, vitalRows } from "./OrdemMeters";
import { ShieldSeal } from "./OrdemShieldSeal";
import type { Edition } from "./ordemIdentity";

type Agent = ReturnType<typeof sampleMeters> & {
  live?: { id: string; edition: Edition; portrait?: string; defense: number; peLimit: number; pdLimit: number };
};

export function fieldSamples(edition: Edition): Agent[] {
  const beta = edition === "vigilia";
  const legacy = edition === "legado";
  return ["Rui Alves", "Lia Costa"].map((name, i) => ({
    ...sampleMeters(edition, false, false),
    identity: {
      name, photo: null, origin: beta ? (i ? "Vigiar" : "Proteger") : (i ? "Acadêmico" : "Soldado"),
      role: beta ? (i ? "Vigilante" : "Executor") : legacy ? "" : (i ? "Ocultista" : "Combatente"),
      trail: beta ? "" : (i ? "Graduado" : "Guerreiro"),
    },
    nex: i ? 40 : 25, level: i ? 4 : 2, pv: i ? 19 : 8, pvMax: i ? 22 : 30,
    san: i ? 5 : 14, sanMax: 20, pd: i ? 5 : 14, pe: i ? 13 : 6,
  }));
}

function Photo({ agent, index }: { agent: Agent; index: number }) {
  if (agent.live) return <Portrait photo={null} portraitSrc={agent.live.portrait}/>;
  if (!index) return <Portrait photo={agent.identity.photo}/>;
  return <span className="oi-photo" aria-hidden>
    <svg viewBox="0 0 80 96" fill="#231e1b">
      <path d="M0 96L6 77 28 66V50H52V66L74 77 80 96Z"/>
      <path d={index === 1 ? "M16 46L13 20 20 9 38 4 62 10 67 23 62 51 49 68 30 66Z" :
        "M8 79Q0 60 12 50Q5 37 14 27Q12 9 29 10Q43 -2 54 10Q73 11 68 30Q81 44 70 55Q80 75 62 85Z"}/>
      <path fill="#dfc9a7" d={index === 1 ? "M21 27L39 21 57 25 60 45 50 52 32 51 24 45ZM31 56H48L40 60Z" :
        "M20 34Q39 29 45 17L58 33 55 50 42 64 34 61 23 48Z"}/>
      <path d="M21 33L35 32 39 36 27 35ZM43 35L49 32 60 34 51 35ZM28 38H37L33 41ZM46 38H54L49 41ZM41 39L44 48H39L42 46ZM34 53L44 52 48 54 40 56Z"/>
      <path fill="none" stroke="#dfc9a7" strokeWidth="1.4" d="M10 87L27 70 40 90 54 70 70 86M20 19Q30 7 50 11"/>
      {index === 2 && <path fill="none" stroke="#231e1b" strokeWidth="2" d="M23 36H38V43Q30 49 24 42ZM38 37H43V43Q51 49 57 42L58 36H43Z"/>}
    </svg>
  </span>;
}

export function FieldTeam({ agents, edition, guard, adjust, host, skin, stage, recruit }: {
  recruit?: React.ReactNode;
  agents: Agent[]; edition: Edition; guard: number; stage: number;
  adjust: (index: number, patch: Partial<Agent>) => void;
  host: HTMLElement | null; skin: HTMLAttributes<HTMLDivElement>;
}) {
  const summary = useId();
  const [selected, select] = useState<string | null>(null);
  const key = (a: Agent, i: number) => a.live?.id ?? String(i);
  const index = agents.findIndex((a, i) => key(a, i) === selected);
  const agent = agents[index];
  const beta = (agent?.live?.edition ?? edition) === "vigilia";
  const progress = (a: Agent) => (a.live?.edition ?? edition) === "vigilia" ? "Nível " + a.level : "NEX " + a.nex + "%";
  const vitals = (a: Agent) => vitalRows(a, a.live?.edition ?? edition, a.live?.peLimit, a.live?.pdLimit);
  const wearOf = (a: Agent) => meterWear(a, a.live?.peLimit, a.live?.pdLimit);
  const wear = agent ? wearOf(agent) : null;
  const defense = agent?.live?.defense ?? (index === 0 ? guard : beta ? (index === 1 ? 2 : 0) : (index === 1 ? 16 : 12));
  function move(step: number) {
    const i = (index + agents.length + step) % agents.length;
    select(key(agents[i], i));
  }
  return <section className="ol-sheet osh-team">
    <div className="osh-line">Equipe em campo <b>{agents.length}</b></div>
    {!agents.length && <div className="osh-recruit">
      <ShieldSeal name="notas"/><p>Sem agentes em campo.</p>{recruit}
    </div>}
    {agents.map((a, i) => {
      const rows = vitals(a);
      const warning = rows.find(row => row.status)?.status;
      const { name, role, trail } = a.identity;
      return <button className="osh-file" key={key(a, i)} aria-haspopup="dialog" aria-label={"Minificha de " + name} aria-describedby={summary + i}
        style={{ "--wear": wearOf(a).stage / 4 } as CSSProperties} onClick={() => select(key(a, i))}>
        <span className="osh-name"><Photo agent={a} index={i}/>
          <span>{name}<small>{role || trail || "Agente"} · <span>{progress(a)}</span></small></span><ChevronRight size={16}/>
        </span>
        <span id={summary + i}>
          {rows.map(({ unit, value, max, status }) => <span key={unit} className="osh-gauge" data-vital={unit} title={status}>
            {unit}<i><em style={{ width: value / Math.max(1, max) * 100 + "%" }} /></i><b>{value}/{max}</b>
          </span>)}
          {warning && <span className="osh-flag">{warning}</span>}
        </span>
      </button>;
    })}
    {agent && wear && host && createPortal(<div {...skin} data-edition-study={agent.live?.edition ?? edition} style={{ ...skin.style,
      "--wear": Math.max(stage, wear.stage) / 4, "--physical": wear.physical, "--mental": wear.mental,
      "--worn": 'url("' + ORDEM_PAPERS[wear.physical >= .5 ? 5 : 6] + '")',
    } as CSSProperties}>
      <Modal open onClose={() => select(null)} frameClassName="ol-sheet osh-mini" maxWidthClass="max-w-md"
        emblem={<Photo agent={agent} index={index}/>} eyebrow={"Equipe em campo · 0" + (index + 1)}
        title={agent.identity.name} subtitle={[agent.identity.origin, agent.identity.role, agent.identity.trail].filter(Boolean).join(" · ")}>
        <div className="osh-stats">
          <ShieldSeal name="credencial"/>{progress(agent)}
          <b>{beta ? "Armadura" : "Defesa"} {defense}</b>
        </div>
        <div key={selected} className="om-panel">
          <div className="om-main">{vitals(agent).map(row =>
            <Meter key={row.id} {...row} change={value => adjust(index, { [row.id]: value })} />)}</div>
        </div>
        {agent.live?.edition==="arquivo" && agent.horrorLog.map((line,i)=>
          <div key={i} className="osh-flag">{line}</div>)}
        {agent.effects.map((effect, i) => <div className="osh-flag" key={i}>{effect.name} · {effect.note}</div>)}
        <div className="osh-nav">
          <button aria-label="Agente anterior" onClick={() => move(-1)}><ChevronLeft size={18}/>Anterior</button>
          <span aria-live="polite">{index + 1} / {agents.length}</span>
          <button aria-label="Próximo agente" onClick={() => move(1)}>Próximo<ChevronRight size={18}/></button>
        </div>
      </Modal>
    </div>, host)}
  </section>;
}
