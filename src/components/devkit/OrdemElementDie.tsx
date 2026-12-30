import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { BonusSource } from "./ordemBonuses";
import { OrdemBonus, totalAt } from "./OrdemBonus";
import { OrdemNumeral } from "./OrdemNumeral";

export const inks: Record<string, string> = {
  Medo: "#f5f3e9", Sangue: "#ff413b", Morte: "#e1d5bc", Conhecimento: "#ffcb42", Energia: "#ff62ce",
};
const edge = "M0 -37 32 -18 32 18 0 37 -32 18 -32 -18Z";
const coil = "M-42 13C-55 -37 13 -62 37 -22S15 54 -17 33S-25 -34 9 -28";
const bolt = "M-42 14 -28 -10 -40 -6 -15 -39 -20 -22 -8 -25";
const clamp = (n: number) => Math.max(0, Math.min(n, 1));

function Inscription({ element, kept, t }: { element: string; kept: boolean; t: number }) {
  const wave = Math.sin(t * Math.PI);
  const reveal = kept ? t : 1 - t;
  switch (element) {
    case "Morte":
      return <g transform={`rotate(${(kept ? -340 : 240) * (1 - t)})`}>
        <circle r="45" strokeDasharray="1 4.89" strokeWidth="4" opacity=".7" />
        {[0, 180].map(a => <path key={a} transform={`rotate(${a})`} d={coil} strokeWidth="2.6"
          pathLength="1" strokeDasharray="1" strokeDashoffset={.72 * (1 - reveal)} />)}
        <path d="M-42 13Q-49 -20 -20 -37M42 -13Q49 20 20 37" strokeWidth="1" />
      </g>;
    case "Sangue":
      return <>
        <path d="M-30 -8 -43 -40 -24 -24 -23 -36 -8 -25M30 -8 43 -40 24 -24 23 -36 8 -25"
          fill="#670615" strokeWidth="2.3" transform={`scale(1 ${.7 + reveal * .3})`} />
        <path d="M-42 -13 -31 8 -24 5 -29 22 -18 16 -15 37 -10 24 0 46 8 23 15 35 19 16 28 22 24 6 31 9 43 -11"
          strokeWidth="2.2" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - reveal}/>
        {[-1, 1].map(s => <path key={s} d="M-4 0Q-5 10 0 11Q7 9 3 1L0 -10Z" fill="currentColor"
          transform={`translate(${s * (31 + wave * 9)} ${kept ? 25 - 20 * wave : 20 + t * 19}) scale(${.47 + wave * .47})`} />)}
      </>;
    case "Conhecimento":
      return <g transform={`rotate(${(kept ? 1 : -1) * (1 - t) * 90})`}>
        {[0, 90, 180, 270].map(a => <g key={a} transform={`rotate(${a}) translate(0 ${(reveal - 1) * 6})`}>
          <path d="M-22 -24 0 -43 22 -24M-12 -27 0 -37 12 -27" strokeWidth="1.65"
            pathLength="1" strokeDasharray="1" strokeDashoffset={1 - reveal}/>
          <path d="M0 -36 4 -31 0 -26 -4 -31Z" fill="currentColor"/>
          <path d="M-28 -19 -28 -28 -21 -28 M-34 -18 -31 -21 -28 -18 -32 -15" strokeWidth="2" />
        </g>)}
      </g>;
    case "Energia": {
      const shift = kept ? wave * 5 : Math.sin(Math.floor(t * 14) * 5) * wave * 11;
      return <>
        {[0, 180].map(a => <g key={a} transform={`rotate(${a}) translate(${shift} 0)`}>
          <path d={bolt} stroke="#64faff" strokeWidth="4" transform="translate(-2 2)" />
          <path d={bolt} strokeWidth="2.8" fill="#5a075e" pathLength="1" strokeDasharray="1" strokeDashoffset={.8 * (1 - reveal)} />
          <path d="M-7 -42 23 -30 16 -27 39 -16M-38 23h12m-19 4h17" strokeWidth="2.3"
            strokeDasharray={kept ? "19 4" : "6 6"} strokeDashoffset={t * 46} />
        </g>)}
        <path d="M-45 11H37M-37 -9H46" stroke="#6bfbff" opacity={wave} strokeWidth="3"
          transform={`translate(${shift} ${kept ? 16 * wave : -23 * wave})`} />
      </>;
    }
    default:
      return <g transform={`scale(1 ${kept ? .1 + .9 * reveal : 1 - .85 * wave})`}>
        <path d="M-46 0Q0 -54 46 0Q0 54 -46 0Z" strokeWidth="2.7" />
        <path d="M-41 -8Q1 -54 43 -7M-37 13Q0 50 36 14M-26 -22 -32 -32M26 -22 32 -32M0 -31V-46M-13 -28 -16 -39M13 -28 16 -39"
          strokeWidth="1.7" />
        <path d="M-6 28 0 45 6 28 0 32Z" fill="currentColor" />
      </g>;
  }
}

// O player e a ficha desenham o mesmo quadro a partir do tempo desde a rolagem.
export function OrdemElementDie({ element, value, kept, seconds, total }: {
  element: string; value?: number; kept?: boolean; seconds: number; total?: number;
}) {
  const t = clamp((seconds - .14) / 1.12);
  const lost = kept === false;
  const pulse = element === "Sangue" ? Math.sin(t * Math.PI * 3) ** 8 : Math.sin(t * Math.PI);
  const amount = total != null && value != null && !lost ? total - value : 0;
  const sum = amount !== 0 && seconds >= totalAt;
  const impact = sum ? Math.sin(clamp((seconds - totalAt) / .36) * Math.PI) : 0;
  const scale = 1 + (lost ? -.14 * t : .085 * pulse) + .13 * impact;
  return <svg data-die-element={element} viewBox="-50 -50 100 100" fill="none" stroke="currentColor"
    color={inks[element]} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <g transform={`scale(${scale})`}>
      <g opacity={lost ? 1 - .48 * t : 1} transform={`rotate(${lost ? 12 * t : 0})`}>
        <path d={edge} fill="#0c090e" strokeWidth="2" strokeDasharray={lost ? "18 5 8 3" : undefined} />
        <path d="M0 -37 -23 -13 -32 -18ZM32 -18 23 14 32 18ZM0 37 -23 13 -32 18Z" fill="currentColor" opacity=".48" />
        <path d="M0 -37 23 -13 32 -18ZM-32 -18 -23 14 -32 18ZM0 37 23 13 32 18Z" fill="currentColor" opacity=".24" />
        <Inscription element={element} kept={!lost} t={t} />
        <path d={edge} transform="scale(.7)" fill="#100d12" strokeOpacity=".6" />
      </g>
      {lost && <path d="M9 -39 7 -31 14 -30 12 -23 19 -21M-7 38 -5 30 -12 31 -11 24 -18 22"
        opacity={t} strokeWidth="3" />}
      {value == null ? <text y="13" fill="currentColor" stroke="none" textAnchor="middle" fontSize="40">?</text> :
        <svg x="-26" y="-26" width="52" height="52" stroke="none"><OrdemNumeral element={element} total={sum ? total! : value} /></svg>}
    </g>
    {!!amount && <OrdemBonus element={element} amount={amount} seconds={seconds} />}
  </svg>;
}

export function OrdemElementDice({ element, faces, rolls, keptIndex, seal, total, sources, onTotal }: {
  sources?: BonusSource[];
  element: string; faces: number[]; rolls: number[]; keptIndex?: number | null; seal?: ReactNode; total?: number; onTotal?: () => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  const [seconds, setSeconds] = useState(2);
  const reveal = useRef(onTotal);
  const base = keptIndex == null ? rolls.reduce((n, v) => n + v, 0) : rolls[keptIndex];
  const amount = total != null ? total - base : 0;
  const details = sources?.filter(([, value]) => value !== 0);
  const sumTime = onTotal || seconds >= totalAt ? seconds : 2;
  useLayoutEffect(() => {
    if (keptIndex === undefined) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches || row.current?.closest('[data-fx="off"]')) {
      reveal.current?.();
      return;
    }
    const start = performance.now();
    let frame = 0, last = -Infinity;
    function draw(now: number) {
      const elapsed = reduce.matches ? 2 : Math.max(0, (now - start) / 1000);
      if (now - last >= 32 || elapsed >= 1.3) {
        setSeconds(elapsed);
        last = now;
      }
      if (elapsed >= totalAt && reveal.current) {
        reveal.current();
        reveal.current = undefined;
      }
      if (elapsed < (reveal.current || amount ? 1.9 : 1.3)) frame = requestAnimationFrame(draw);
    }
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [element, keptIndex, amount]);
  function die(i: number) {
    const kept = keptIndex === undefined ? undefined : keptIndex === null || keptIndex === i;
    const adjusted = amount !== 0 && keptIndex === i;
    return <div className="op1-die" key={i} data-index={i} data-kept={kept}>
      <OrdemElementDie element={element} value={rolls[i]} kept={kept} seconds={adjusted ? sumTime : kept === undefined ? 2 : seconds} total={adjusted ? total : undefined} />
      <small>{keptIndex == null ? `d${faces[i]}` : kept ? "Usado" : "Descartado"}</small>
    </div>;
  }
  const others = faces.map((_, i) => i === keptIndex ? null : die(i));
  if (keptIndex == null && !amount && !details?.length) return <div className="or-dice" ref={row} aria-hidden="true">{others}</div>;
  return <div className="op1-landing" ref={row}>
    <div className="or-seal" aria-hidden="true">{seal}{keptIndex == null
      ? <div className="op1-die"><OrdemElementDie element={element} value={base} total={total} seconds={sumTime} /></div>
      : die(keptIndex)}</div>
    {!!amount && <div className="op1-sum" aria-hidden="true" data-pending={!!onTotal}>
      {onTotal ? "Somando…" : `${base} ${amount > 0 ? "+" : "−"} ${Math.abs(amount)} = ${total}`}
    </div>}
    {!!details?.length && <div className="op1-sources" data-pending={!!onTotal} role="list" aria-label="Modificadores">
      {details.map(([label, value], i) => <span key={i} role="listitem">
        <b>{value > 0 ? "+" : "−"}{Math.abs(value)}</b> {label}
      </span>)}
    </div>}
    {(keptIndex == null || faces.length > 1) && <div className="or-dice" aria-hidden="true">{others}</div>}
  </div>;
}
