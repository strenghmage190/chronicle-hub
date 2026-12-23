import { useState } from "react";
import type { CharacterData } from "@/lib/v5/types";

function Seal({ name }: { name: string }) {
  return <svg viewBox="-25 -25 50 50" aria-hidden="true" fill="none" stroke="currentColor" strokeLinejoin="round">
    <circle r="21" strokeOpacity=".45" fill="#180e11" />
    <circle r="19" strokeDasharray="1 3" />
    <path d="M-3-21 0-24 3-21 0-18ZM-3 21 0 18 3 21 0 24Z" fill="currentColor" />
    {name === "Iniciativa" ? [1,-1].map(sign =>
      <g key={sign} transform={`scale(${sign} 1)`}>
        <path fill="#542326" d="M-10 6 13-14 10-6-6 10Z"/>
        <path d="M-12 4-4 12M-8 8-13 13M-8 8 11-11" strokeWidth="2"/>
        <circle cx="-13" cy="13" r="2" fill="currentColor"/>
      </g>) : name === "Humanidade" ?
      <path d="M0-15C-9-15-9-5 0-1 9-5 9-15 0-15ZM-11 0H11M0 0V15" strokeWidth="3"/> :
      <g className="nv-eye">
        <path d="M-16 0Q0-16 16 0Q0 16-16 0Z" fill="#522127"/>
        <circle r="7" fill="#bc8950"/>
        <ellipse className="nv-pupil" rx="3.5" ry="6" fill="#10090a"/>
        <circle cx="-2" cy="-2" r="1.5" fill="#fff4d4"/>
        {name === "Vontade" ? <path d="M-11-7 0-15 11-7M-11 7 0 15 11 7"/> :
          <path d="M0-10V-16M-6-9-9-14M6-9 9-14M0 10V16M-6 9-9 14M6 9 9 14"/>}
      </g>}
    <path className="nv-flash" d="M-17 15 17-15" stroke="#fff5ce" strokeWidth="2" pathLength="1"/>
  </svg>;
}

export function QuickTests({ character, available, canEdit, roll }: {
  character: CharacterData;
  available: number;
  canEdit: boolean;
  roll: (label: string, pool: number, hunger: number) => void;
}) {
  const [preview, setPreview] = useState<number | null>(null);
  const { attributes: { dexterity, wits }, skills: { awareness }, humanity, hunger } = character;
  const tests = [
    ["Vontade", available, 0, `Força de Vontade disponível · ${available} de ${character.willpowerMax}`],
    ["Iniciativa", dexterity + wits, hunger, `Destreza ${dexterity} + Raciocínio ${wits}`],
    ["Percepção", wits + awareness, hunger, `Raciocínio ${wits} + Prontidão ${awareness}`],
    ["Humanidade", humanity, 0, `Humanidade atual · ${humanity} de 10`],
  ] as const;
  return <section className="nv-tests" aria-label="Testes rápidos">
    {tests.map(([label, pool, blood, detail], index) =>
      <button key={label} type="button" aria-label={`${label} · ${pool} dados`} aria-description={detail}
        aria-disabled={!canEdit || !pool}
        onFocus={() => setPreview(index)} onBlur={() => setPreview(null)}
        onMouseEnter={() => setPreview(index)} onMouseLeave={() => setPreview(null)}
        onClick={() => { if (canEdit && pool) roll(label, pool, blood); }}>
        <span><Seal name={label}/><b key={pool}>{pool}</b></span>{label}
      </button>)}
    <small>{preview === null ? "Testes rápidos" : tests[preview][3]}</small>
  </section>;
}
