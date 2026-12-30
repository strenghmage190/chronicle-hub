import {GammaTest,useGamma} from "../character/GammaPanel";
import {fearStep} from "../character/gammaFear";
import { ranks } from "./ordemIdentity";
import { useState, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { Brain, Check, Dices, HeartCrack, Minus, Plus, Stethoscope } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { checkEffect, drawEffect, type Effect, type TestKind } from "./ordemEffects";
import type { Edition } from "./ordemRoll";
import "./ordem-afflictions.css";
import { OrdemConditions, type StudyStatus } from "./OrdemConditions";

type Stats = {
  pv: number; pvMax: number; pd: number; injuries: number; traumas: number;
  rank: number; effects: Effect[];
};
type Props = {
  study?: StudyStatus;
  startScene: () => void;
  edition: Edition;
  host: HTMLElement | null;
  skin: HTMLAttributes<HTMLDivElement>;
  stats: Stats;
  update: (patch: Partial<Stats>) => void;
  value: (key: string) => number;
};

const common = [
  ["Sangrando", "Início do turno · Vigor DT 20. Falha custa 1d6 PV. Sucesso estabiliza."],
  ["Vulnerável", "−2 na Defesa."],
  ["Abalado", "−1d20 nos testes."],
  ["Fraco", "−1d20 nos testes de Agilidade, Força e Vigor."],
  ["Imóvel", "Deslocamento reduzido a zero."],
];
const field = [
  ["Caído", "Reduza em um passo os testes físicos, inclusive Luta."],
  ["Pavor", "Role também o dado de pavor. Descarte resultados inferiores a ele."],
  ["Inconsciente", "Sem ações até recobrar a consciência."],
  ["Moribundo", "Teste de morte ao fim das rodadas seguintes."],
];
const roll = (sides: number) => 1 + Math.floor(Math.random() * sides);

export function OrdemAfflictions(props: Props) {
  const gamma=useGamma();
  const { edition, stats, update, host, skin } = props;
  const [page, setPage] = useState<TestKind | "condition" | null>(null);
  const [temporary, setTemporary] = useState(false);
  const [phobia, setPhobia] = useState("");
  const { effects } = stats;
  const records = props.study ? [...effects, ...props.study.vitals] : effects;
  const beta = edition === "vigilia";
  const close = () => setPage(null);
  function remove(index: number) {
    update({ effects: effects.filter((_, i) => i !== index) });
  }
  function add(name: string, note: string, scene = false) {
    if (gamma && name === "Pavor") {
      void gamma.save({ fear: fearStep(gamma.g.fear, 1) }).then(saved => { if (saved) close(); });
      return;
    }
    update({ effects: [...effects, { name, note, kind: "condition", scene }] });
  }

  return <>
    <button type="button" aria-haspopup="dialog" onClick={() => setPage("injuries")}>
      <HeartCrack size={15} /> Lesão {beta && <b>{stats.injuries}</b>}
    </button>
    <button type="button" aria-haspopup="dialog" onClick={() => setPage("traumas")}>
      <Brain size={15} /> Trauma {beta && <b>{stats.traumas}</b>}
    </button>
    <div className="oe-strip">
      <button type="button" aria-haspopup="dialog" onClick={() => setPage("condition")}>
        <Stethoscope size={16} /> Condições <b>{records.length}</b>{gamma && <span aria-hidden>＋</span>}
      </button>
      {records.slice(-2).reverse().map((e, i) => <button key={i} data-kind={e.kind} type="button"
        aria-haspopup="dialog" onClick={() => setPage("condition")}>{e.name}</button>)}
      {!records.length && <small>Nenhum registro</small>}
    </div>
    {page && host && createPortal(<div {...skin}>
      {page === "condition" && props.study ? <OrdemConditions study={props.study} close={close} effects={effects}
        change={effects => update({ effects })} startScene={props.startScene} /> : page === "condition" ? <Modal open onClose={close} title="Condições e efeitos"
        eyebrow="Registro de campo" frameClassName="ol-sheet oe-modal" maxWidthClass="max-w-md"
        footer={<div className="ol-actions">
          <button type="button" disabled={!!gamma && (gamma.busy || !!gamma.g.pending)}
            onClick={() => { if (gamma) close(); props.startScene(); }}>
            Nova cena</button>
          <button className="ol-primary" type="button" onClick={close}>Concluir</button>
        </div>}>
        <div className="oe-list">
          {effects.map((e, i) => <button type="button" key={i} aria-label={`Remover ${e.name}`} onClick={() => remove(i)}>
            <span><b>{e.name}</b>{e.scene && " · Cena"}<small>{e.note}</small></span><Minus size={17} />
          </button>)}
          <h3>Adicionar condição</h3>
          <label className="oe-duration"><input type="checkbox" checked={temporary}
            onChange={e => setTemporary(e.target.checked)} />Até o fim da cena</label>
          {(beta ? field : common).filter(([name]) => !effects.some(e => e.name === name)).map(([name, note]) =>
            <button key={name} type="button" onClick={() => add(name, note, temporary)}
              disabled={!!gamma && name === "Pavor" && (gamma.busy || !!gamma.g.pending || gamma.g.fear === 20)}>
              <span>{name}<small>{gamma && name === "Pavor"
                ? gamma.g.pending ? "Conclua o teste pendente." : gamma.g.fear === 20 ? "Pavor máximo · d20"
                  : `Receber d${fearStep(gamma.g.fear, 1)} · permanece entre cenas`
                : note}</small></span><Plus size={17} />
            </button>)}
          {edition === "legado" && !effects.some(e => e.name.startsWith("Fobia ·")) &&
            <form onSubmit={e => {
              e.preventDefault();
              if (!phobia.trim()) return;
              add("Fobia · " + phobia.trim(), "Na presença do gatilho, dobre o dano mental e suspenda a recuperação de SAN.");
              setPhobia("");
            }}>
              <input value={phobia} onChange={e => setPhobia(e.target.value)} maxLength={42}
                aria-label="Gatilho da fobia" placeholder="Fobia · gatilho" />
              <button type="submit" disabled={!phobia.trim()} aria-label="Registrar fobia"><Plus size={18} /></button>
            </form>}
          <small>Nova cena zera os testes e encerra os efeitos marcados como cena.</small>
        </div>
      </Modal> : gamma?<GammaTest condition={page} attribute={page==="injuries"?"fis":"emo"} skill={page==="injuries"?"Vigor":"Disciplina"} close={close}/>:<TestModal {...props} kind={page} close={close} />}
    </div>, host)}
  </>;
}

function TestModal({ kind, edition, stats, update, close, value }: Props & { kind: TestKind; close: () => void }) {
  const beta = edition === "vigilia";
  const body = kind === "injuries";
  const direct = !beta && !body;
  const [rolls, setRolls] = useState<number[]>([]);
  const [die, setDie] = useState(0);
  const [saved, setSaved] = useState(false);
  const [previous, setPrevious] = useState(stats[kind]);
  const vigor = value("vig");
  const faces = beta ? body ? [value("fis"), value("Vigor")] : [value("emo"), value("Disciplina")]
    : Array<number>(vigor || 2).fill(20);
  const check = rolls.length ? checkEffect(edition, kind, previous, rolls, !beta && !vigor) : null;
  const sides = !beta && body ? 6 : 20;
  const [drawn, setDrawn] = useState<Effect | null>(null);
  const effect = check?.effect ?? drawn;
  const canDraw = (direct || check?.draw) && !drawn;
  const title = body ? "Lesão" : "Trauma";
  const description = beta
    ? body ? "Ao chegar a 0 PV ou perder vida já com 0 PV." : "A 0 PD por efeito externo ou ao sofrer novo dano emocional nesse estado."
    : body ? "Regra opcional. Ao iniciar o turno morrendo pela segunda vez na mesma cena."
      : "Efeito de insanidade na primeira vez que ficar perturbado na cena.";
  function advance() {
    if (saved) return close();
    if (!check && !direct) {
      setRolls(faces.map(roll));
      return;
    }
    if (canDraw) {
      const d = roll(sides);
      setDie(d);
      setDrawn(drawEffect(edition, kind, d, stats.rank, stats.effects));
      return;
    }
    let effects = stats.effects;
    if (beta && body && (check?.recover || (die && effect?.name !== "Morte súbita"))) {
      effects = effects.filter(e => !e.name.startsWith("Moribundo") && !(check?.recover && e.name === "Inconsciente"));
    }
    if (effect && !effect.instant && (!effects.some(e => e.name === effect.name) || effect.name === "Laceração profunda" || effect.attribute)) {
      effects = [...effects, effect];
    }
    const patch={
      effects,
      [kind]: previous + 1,
      pv: Math.min(stats.pvMax, Math.max(0, stats.pv + (check?.recover ? 1 : effect?.pv ?? 0))),
      pd: Math.min(20, Math.max(0, stats.pd + (effect?.pd ?? 0))),
    };
    update(patch);
    setSaved(true);
  }
  return <Modal open onClose={close} title={title} frameClassName="ol-sheet oe-modal" maxWidthClass="max-w-md"
    eyebrow={beta ? "Vigília · Teste de " + title : body ? "Lesões · Regra opcional" : "Efeitos de insanidade"}
    footer={<div className="ol-actions">
      <button type="button" className="ol-primary" onClick={advance}>
        {saved ? "Fechar" : canDraw ? <><Dices />{die ? "Repetir" : "Rolar"} d{sides}</> :
          check || drawn ? <><Check />Registrar</> : <><Dices />Fazer teste</>}
      </button>
    </div>}>
    <div className="oe-case" data-kind={kind}>
      <div className="oe-plate" aria-hidden="true" data-saved={saved}>
        <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          {body ? <>
            <path d="M39 22C34 6 11 12 10 31Q8 46 39 68Q68 47 69 31C70 14 51 9 45 19L35 32L45 37L32 50L39 53L39 68" />
            <path d="M15 31Q16 19 26 19M16 36L23 45M21 34L25 40M52 22Q60 18 63 30M44 57L57 41M48 44L57 33M7 40H27L31 31L38 47L48 26L51 39H74" />
          </> : <>
            <path d="M4 40Q40 2 76 40Q40 78 4 40ZM10 31Q40 5 70 31M18 56L14 62M23 60L21 69M63 55L66 62M55 60L58 66M38 61L39 74" />
            <circle cx="40" cy="40" r="16" /><circle cx="40" cy="40" r="7" fill="currentColor" />
            <path d="M40 5V18M25 9L29 18M54 8L50 18M28 45L39 27L52 45Z" />
          </>}
        </svg>
      </div>
      <div>
        <strong>{beta ? body ? "Físico + Vigor" : "Emoção + Disciplina" : body ? "Vigor" : "Perturbação"}</strong>
        <small>{direct ? "Tabela · 1d20" : <>
          {beta ? faces.map(n => "d" + n).join(" + ") : vigor ? vigor + "d20" : "2d20 ↓"} · DT {beta ? 7 + 3 * previous : 10}
        </>}</small>
      </div>
    </div>
    <p>{description}</p>
    {beta && !check && <>
      <div className="oe-count">Testes na cena
        <button type="button" disabled={!previous} aria-label="Remover teste" onClick={() => {
          setPrevious(previous - 1); update({ [kind]: previous - 1 });
        }}>−</button>
        <output>{previous}</output>
        <button type="button" aria-label="Registrar teste" onClick={() => {
          setPrevious(previous + 1); update({ [kind]: previous + 1 });
        }}>+</button>
      </div>
      <label className="oe-rank">Patamar
        <select value={stats.rank} onChange={e => update({ rank: Number(e.target.value) })}>
          {ranks.map((name, i) => <option value={i} key={name}>{name}</option>)}
        </select>
      </label>
    </>}
    <div role="status" className="oe-result">
      {check && <span>{rolls.length > 1 && rolls.join(beta ? " + " : " / ") + " → "}{check.total} · {check.outcome}</span>}
      {die > 0 && <span>d{sides} · {die}{beta && stats.rank > 0 && ` + ${stats.rank} = ${die + stats.rank}`}</span>}
      {die > 0 && !drawn && <span>Efeito já registrado. Role novamente.</span>}
      {effect && <><strong>{effect.name}</strong><span>{effect.note}</span></>}
      {check?.recover && <strong>Recupere 1 PV e desperte.</strong>}
      {check && !body && !check.draw && <strong>Sem trauma.</strong>}
      {saved && <b>Registrado</b>}
    </div>
  </Modal>;
}
