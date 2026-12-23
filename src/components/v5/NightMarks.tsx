import { useId, useState } from "react";

const dropPath = "M12 1C10 6 4 11 4 15a8 8 0 0 0 16 0C20 11 14 6 12 1Z";

export function BloodDrop() {
  const id = useId();
  return (
    <svg aria-hidden="true" className="nv-drop" width="28" height="32" viewBox="0 0 24 24">
      <defs><clipPath id={id}><path d={dropPath} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <path className="nv-liquid" fill="#b5192e" d="M2 0Q7 2 12 0T22 0V24H2Z" />
        <path stroke="#ffc7a4" strokeLinecap="round" fill="none" d="M7 15q0 3 2 4" />
      </g>
      <path d={dropPath} fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

const rites = {
  blush: "M12 21 3 12C-1 5 7 0 12 7 17 0 25 5 21 12ZM3 12H9L11 9 13 15 15 12H21",
  mend: dropPath + " M8 15H16M12 11V19",
  rouse: "M13 2C16 9 5 9 8 15Q5 14 5 10C-2 26 23 26 20 12Q19 8 16 6Q17 10 14 11Q16 6 13 2ZM11 21Q8 18 14 14Q13 18 16 20",
};

export function RiteMark({ name }: { name: keyof typeof rites }) {
  return <svg aria-hidden="true" data-rite={name} width="18" height="18" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d={rites[name]} /></svg>;
}

export function RollMark({ roll, label }: { roll: () => void; label: string }) {
  const [turn, setTurn] = useState(0);
  return (
    <button type="button" className="nv-roll" aria-label={"Rolar " + label}
      title={"Rolar agora · " + label} onClick={() => { setTurn(n => n + 1); roll(); }}>
      <span aria-hidden="true">Rolar</span>
      <svg key={turn} data-rolled={turn > 0} viewBox="0 0 24 24" width="20" height="20"
        stroke="currentColor" fill="none" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 1 22 9 20 16 12 23 4 16 2 9ZM12 1 6 13 12 16 18 13ZM2 9 6 13 4 16M22 9 18 13 20 16M12 16V23" />
      </svg>
    </button>
  );
}

export function PortraitFrame() {
  return <svg aria-hidden="true" className="nv-frame" viewBox="0 0 72 72" fill="none" stroke="currentColor">
    <path pathLength="100" d="M12 1H60L71 12V60L60 71H12L1 60V12Z" />
  </svg>;
}
