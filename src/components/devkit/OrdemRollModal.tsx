import { useState } from "react";
import { Dices } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { pool, resolve, type Edition } from "./ordemRoll";
import "./ordem-roll.css";

export const vertices: Record<string, [number, number]> = {
  agi: [120, 24], for: [211, 90], int: [176, 198], pre: [64, 198], vig: [29, 90],
  fis: [120, 24], men: [203, 168], emo: [37, 168],
};

export function Ritual({ edition, selected }: { edition: Edition; selected?: string }) {
  const beta = edition === "vigilia";
  const legacy = edition === "legado";
  return <svg aria-hidden="true" viewBox="0 0 240 240" fill="none" stroke="currentColor">
    <g className="os-rings">
      <circle cx="120" cy="120" r="97" strokeWidth="2" />
      <circle cx="120" cy="120" r="104" strokeDasharray="1 5" strokeWidth="6" />
      <circle cx="120" cy="120" r="86" />
      <path strokeWidth="1.5" d={beta ? "M120 24 203 168H37Z M120 216 37 72H203Z"
        : legacy ? "M120 24 211 90 176 198 64 198 29 90Z M29 90 176 198 120 24 64 198 211 90"
        : "M120 24 176 198 29 90H211L64 198Z"} />
      {legacy && <path strokeWidth="3" d="M38 212 85 136 76 142 164 56 151 86 205 14 M35 220 89 142" />}
    </g>
    {selected && <line x1="120" y1="120" x2={vertices[selected][0]} y2={vertices[selected][1]}
      strokeWidth="5" strokeLinecap="round" />}
    <circle cx="120" cy="120" r="35" strokeWidth={selected ? 3 : 1} fill={selected ? "var(--stamp)" : "var(--stock)"} />
  </svg>;
}

type Props = {
  edition: Edition;
  attribute: { key: string; label: string };
  skill?: string;
  skills: { name: string; attr: string }[];
  value: (key: string) => number;
  convert: boolean;
  close: () => void;
};

export function OrdemRollModal({ edition, attribute, skill, skills, value, convert, close }: Props) {
  const beta = edition === "vigilia";
  const n = value(attribute.key);
  const [paired, setPaired] = useState(skill ?? skills.find(s => s.attr === attribute.key)?.name ?? "");
  const [trade, setTrade] = useState(convert ? Math.max(0, n - 1) : 0);
  const [dt, setDt] = useState(beta ? "7" : "15");
  const [attempt, setAttempt] = useState({ id: 0, rolls: [] as number[] });
  const dice = pool(edition, n, beta ? value(paired) : skill ? value(skill) : 0, trade);
  const valid = Number.isInteger(Number(dt)) && Number(dt) > 0 && Number(dt) <= 999;
  const result = attempt.rolls.length ? resolve(dice, attempt.rolls, Number(dt)) : null;
  function reset() {
    setAttempt({ id: 0, rolls: [] });
  }
  function roll() {
    const rolls = dice.faces.map(sides => 1 + Math.floor(Math.random() * sides));
    setAttempt({ id: attempt.id + 1, rolls });
  }

  return <Modal open onClose={close} title={skill ?? attribute.label}
    eyebrow={skill ? `Perícia · ${attribute.label}` : beta ? "Atributo + perícia" : "Teste de atributo"}
    frameClassName="ol-sheet or-modal" maxWidthClass="max-w-md"
    footer={<div className="ol-actions">
      <button type="button" onClick={close}>Fechar</button>
      <button type="button" className="ol-primary" disabled={!valid} onClick={roll}>
        <Dices />{result ? "Rolar de novo" : "Rolar dados"}
      </button>
    </div>}>
    <div className="or-options">
      {beta && !skill ? <label>Perícia
        <select value={paired} onChange={e => { setPaired(e.target.value); reset(); }}>
          {skills.map(s => <option key={s.name}>{s.name}</option>)}
        </select>
      </label> : edition === "legado" && n > 1 ? <label>Conversão
        <select value={trade} onChange={e => { setTrade(Number(e.target.value)); reset(); }}>
          {Array.from({ length: n }, (_, i) => <option value={i} key={i}>{i ? `${i}d20 por +${3*i}` : "Manter dados"}</option>)}
        </select>
      </label> : <strong>{beta ? "Somar dados" : dice.low ? "Manter menor" : "Manter maior"}</strong>}
      <label>DT<input aria-label="Dificuldade" type="number" min="1" max="999" required value={dt}
        aria-invalid={!valid} onChange={e => { setDt(e.target.value); reset(); }} /></label>
    </div>
    {!valid && <small role="alert">Use uma DT inteira de 1 a 999.</small>}
    <div className="or-stage" key={attempt.id} data-rolled={!!result}>
      <div className="or-seal" aria-hidden="true">
        <Ritual edition={edition} selected={attribute.key} />
        {result && <b>{result.total}</b>}
      </div>
      <div className="or-dice" aria-hidden="true">
        {dice.faces.map((face, i) => <span key={i} data-kept={result && (result.keptIndex === null || result.keptIndex === i)}>
          {attempt.rolls[i] ?? "?"}<small>d{face}</small>
        </span>)}
      </div>
    </div>
    <div className="or-verdict" role="status">
      <strong>{result ? result.outcome : "Preparar teste"}</strong>
      <span>{dice.formula}{result && ` = ${result.total}`}</span>
      {result && <span className="sr-only">Dados {attempt.rolls.join(", ")}. DT {dt}.</span>}
    </div>
  </Modal>;
}
