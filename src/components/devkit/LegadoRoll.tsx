import { LegadoAstrolabe } from "./LegadoAstrolabe";
import type { BonusSource } from "./ordemBonuses";
import type { CSSProperties } from "react";
import type { resolve } from "./ordemRoll";
import { ATTR_KEYS, ATTR_LABELS, sanityBand, skillFace, skillVoice } from "./legadoPlaytest";
import "./legado-roll.css";

const LANDING_ANGLES = [-6, 5, -3, 7, -4];

function DiePolygon({ face, low }: { face?: number; low?: boolean }) {
  return (
    <svg viewBox="0 0 90 92" className="rlp-die-svg" role="img" aria-label={face ? `Face ${face}` : "d20"}>
      <g fill="currentColor" stroke="none">
        <path d="M7 24 45 16 45 3Z M7 24 18 67 7 68Z M72 67 45 89 83 68Z" opacity=".62" />
        <path d="M7 24 45 16 18 67Z M45 16 83 24 83 68 72 67Z M18 67 45 89 7 68Z" opacity=".22" />
      </g>
      <path d="M45 3 83 24V68L45 89 7 68V24Z" strokeWidth="2.4" />
      <path d="M7 24 45 16 83 24 72 67 45 89 18 67Z M7 68 18 67 45 16 72 67H18 M72 67 83 68 M45 3V16" strokeWidth="1.2" />
      <text x="45" y="57" textAnchor="middle" className="font-mono-num" style={{ fontSize: face ? 31 : 17 }}>
        {face ?? (low ? "↓" : "d20")}
      </text>
    </svg>
  );
}

export const ATTR_VOICES = {
  agi: "O assoalho range no quarto passo. Dê só três.",
  for: "A porta cede primeiro. Segure o que vier depois.",
  int: "Alguém arrancou a página. A pressão da caneta ficou na próxima.",
  pre: "Diga o nome dele. Vamos ver quem olha.",
  vig: "Até a escada. Depois a gente conta os ferimentos.",
};

export function ResourceVoice({ face, name, line, clock }: {
  face: string; name: string; line: string; clock?: { remaining: number; max: number };
}) {
  return (
    <div className="rlp-resource-voice">
      <div className="rlp-psyche" data-skill={face} data-face={face} aria-hidden="true">
        <div className="rlp-portrait" />
        {clock && <svg className="rlp-dial" viewBox="0 0 100 100" fill="none" strokeWidth={6}>
          {Array.from({ length: clock.max }, (_, i) =>
            <circle key={i} cx={50} cy={50} r={46} pathLength={100} data-spent={i >= clock.remaining}
              strokeDasharray={`${100 / clock.max - 2} 100`} transform={`rotate(${i * 360 / clock.max - 86} 50 50)`} />
          )}
        </svg>}
      </div>
      <blockquote className="rlp-voice">
        <cite className="rlp-voice-who">{name}</cite>
        <p>“{line}”</p>
      </blockquote>
    </div>
  );
}

export function LegadoHand({ count, traded: safeTrades, change, lab, rolls = [], result, rollingFaces, motionOff }: {
  count: number; traded: number[]; change: (slots: number[]) => void;
  lab?: boolean; rolls?: number[]; result?: ReturnType<typeof resolve> | null;
  rollingFaces?: number[] | null; motionOff?: boolean;
}) {
  const slotIds = Array.from({ length: count || 2 }, (_, i) => i + 1);
  const displayedFaces = rollingFaces ?? rolls;
  return <div className={lab ? "rlp-dice-tray" : "rlp-check-hand or-stage"} data-revealed={!!result} role="group" aria-label="Dados da rolagem">
    {slotIds.map((id, slotIdx) => {
      const traded = safeTrades.includes(id);
      const dieIndex = id - 1 - safeTrades.filter(n => n < id).length;
      const kept = !rollingFaces && result?.keptIndex === dieIndex;
      const face = traded ? undefined : displayedFaces[dieIndex];
      const canToggle = !result && !rollingFaces && count > 1 && id > 1;
      const landingAngle = LANDING_ANGLES[slotIdx % LANDING_ANGLES.length];
      const tile = traded ? (
        <span className="rlp-mark-plus3 font-mono-num">+3</span>
      ) : (
        <DiePolygon face={face} low={count === 0} />
      );
      return canToggle ? (
        <button
          key={id}
          type="button"
          className="rlp-die-slot"
          aria-pressed={traded}
          data-traded={traded}
          aria-label={traded ? `Devolver dado ${id}` : `Sacrificar dado ${id} por +3`}
          onClick={() =>
            change(traded ? safeTrades.filter(n => n !== id) : [...safeTrades, id])
          }
        >
          <span className="rlp-card-art" aria-hidden="true" />
          {tile}
          <span className="rlp-die-tag">{traded ? "Devolver" : "Trocar +3"}</span>
        </button>
      ) : (
        <div
          key={id}
          className="rlp-die-slot rlp-die-static"
          data-traded={traded}
          data-kept={!traded && kept}
          data-rolling={Boolean(rollingFaces && !traded)}
          data-discarded={Boolean(result && !traded && !kept)}
          style={{ "--rlp-land-rot": `${result && !motionOff ? landingAngle : 0}deg` } as CSSProperties}
        >
          <span className="rlp-card-art" aria-hidden="true" />
          {tile}
          <span className="rlp-die-tag">
            {traded
              ? "Trocado"
              : rollingFaces
              ? "Rolando"
              : result
              ? kept
                ? "Usado"
                : "Descartado"
              : count === 0
              ? `Dado ${id}`
              : "Base"}
          </span>
        </div>
      );
    })}
  </div>;
}

export function checkFace(attr: string, name?: string) {
  const key = ATTR_KEYS.find(k => k === attr);
  return key && name ? skillFace(name, key) : key;
}

export function LegadoCheckVoice({ attr, name, trade, san, sanMax }: {
  attr: string; name?: string; trade: number; san?: number; sanMax?: number;
}) {
  const key = ATTR_KEYS.find(k => k === attr);
  if (!key) return null;
  const voice = name ? skillVoice(name) : undefined;
  const state = san != null && sanMax != null && sanityBand(san, sanMax) !== "estavel" ? "perturbado" : trade > 0 ? "sacrificio" : "repouso";
  return <div className="rlp-check-voice" data-state={state}>
    <ResourceVoice face={checkFace(key, name) ?? key} name={name ?? ATTR_LABELS[key].full}
      line={voice?.[state] ?? ATTR_VOICES[key]} />
  </div>;
}

export function LegadoVerdict({ label, total, kept, dt, attack, sources, children, face }: {
  label: string; total: number; kept: number | number[]; dt?: number; attack?: boolean;
  sources: BonusSource[]; face?: string; children?: React.ReactNode;
}) {
  const delta = total - (dt ?? 0);
  const dice = Array.isArray(kept) ? kept : [kept];
  const bonus = total - dice.reduce((sum, die) => sum + die, 0);
  const parts = sources.reduce((sum, [, value]) => sum + value, 0) === bonus
    ? sources : [["Bônus", bonus] as BonusSource];
  return <div className="rlp-verdict">
    {face && <div className="rlp-echo" aria-hidden="true">
      <div className="rlp-psyche" data-face={face} data-skill={face}><div className="rlp-portrait" /></div>
    </div>}
    <div className="rlp-sun">
      <svg viewBox="-90 -90 180 180" aria-hidden="true"><LegadoAstrolabe /></svg>
      <b className="rlp-total" data-long={String(total).length >= 3}><span className="sr-only">Total </span>{total}</b>
    </div>
    <strong>{label}</strong>
    {dt != null && <div className="rlp-margin">
      {attack ? "Defesa" : "DT"} {dt} · {delta === 0 ? "Exato" : Math.abs(delta) + (delta > 0 ? " acima" : " abaixo")}
    </div>}
    {children}
    {(dice.length > 1 || bonus !== 0) && <div className="or-equation">
      {dice.join(" + ")}{bonus !== 0 && (bonus > 0 ? " + " : " − ") + Math.abs(bonus)} = {total}
    </div>}
    <div className="rlp-sources">{parts.map(([name, amount], i) => amount !== 0 &&
      <span key={i}>{(amount > 0 ? "+" : "−") + Math.abs(amount) + " " + name}</span>)}</div>
  </div>;
}
