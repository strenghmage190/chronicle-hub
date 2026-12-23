import { useId, useState } from "react";

const dropPath = "M12 1C10 6 4 11 4 15a8 8 0 0 0 16 0C20 11 14 6 12 1Z";

export function BloodDrop() {
  const id = useId();
  return (
    <svg aria-hidden="true" className="nv-drop" width="28" height="32" viewBox="0 0 24 24">
      <defs>
        <clipPath id={id}><path d={dropPath} /></clipPath>
        <linearGradient id={id + "-wine"} x2="0" y2="1">
          <stop stopColor="#fa7259" />
          <stop offset=".46" stopColor="#b81d30" />
          <stop offset=".88" stopColor="#6d0719" />
          <stop offset="1" stopColor="#d03b36" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id})`}>
        <path d={dropPath} fill="#150c11" />
        <g className="nv-liquid">
          <path fill={`url(#${id}-wine)`} d="M2 0Q7 3 12 0T22 0V24H2Z" />
          <path d="M2 0Q7 3 12 0T22 0" fill="none" stroke="#ffbe94" />
        </g>
        <path stroke="#ffdec0" strokeLinecap="round" fill="none" d="M7 14q0-2 2-4m-2 7 1 1" />
        <path stroke="#f6a591" opacity=".52" fill="none" d="M12 21q5 0 6-5" />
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
        <path d={dockPaths.dice} />
      </svg>
    </button>
  );
}

export function PortraitFrame() {
  return <svg aria-hidden="true" className="nv-frame" viewBox="0 0 72 72" fill="none" stroke="currentColor">
    <path pathLength="100" d="M12 1H60L71 12V60L60 71H12L1 60V12Z" />
  </svg>;
}

export function BeastShadow() {
  return (
    <svg className="nv-beast" aria-hidden="true" viewBox="0 0 120 210" fill="currentColor">
      <path d="M0 0Q12 26 32 32L20 9Q50 29 59 53L96 71 79 73 109 88 81 86Q78 97 98 105L118 117 108 132 87 137 78 155 76 138 58 135Q51 143 70 155L96 153Q88 170 62 168L42 164 53 184 29 169 32 210 0 188Z"/>
      <path fill="#b71a2c" d="M31 71Q60 79 72 92L53 89Z"/>
      <path fill="#f6bb86" d="M52 82 62 87 57 87Z"/>
      <path fill="none" stroke="#8c1425" strokeWidth="1.5" d="M10 47 39 60 28 45 57 63M0 80 30 90 18 90 47 110M4 143 34 160 25 143"/>
    </svg>
  );
}

const dockPaths = {
  Despertar: "M16 3a10 10 0 1 0 5 13A9 9 0 0 1 16 3ZM18 5v6m-3-3h6",
  Caçar: "M2 5Q12 1 22 5L20 10Q18 16 18 21L14 9H10L6 21Q6 15 4 10ZM4 10 10 9M14 9 20 10",
  Remorso: "M12 14C0 0 24 0 12 14ZM12 13V22M5 14H19",
  dice: "M12 1 22 9 20 16 12 23 4 16 2 9ZM12 1 6 13 12 16 18 13ZM2 9 6 13 4 16M22 9 18 13 20 16M12 16V23",
  book: "M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20M5 9 9 10M5 12 9 13M15 10 19 9M15 13 19 12",
  edit: "M3 21 16 8M6 18Q4 9 21 3L19 10 13 12 17 13Q13 18 6 18ZM10 21H21",
  more: "M1 12 4 9 7 12 4 15ZM9 12 12 9 15 12 12 15ZM17 12 20 9 23 12 20 15Z",
};

export function DockMark({ name }: { name: keyof typeof dockPaths }) {
  return (
    <svg className="nd-mark" data-mark={name} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
      <path d={dockPaths[name]} />
      {name === "Despertar" && <circle cx="12" cy="12" r="7" fill="#160d10" stroke="none" />}
    </svg>
  );
}

const chapterPaths = {
  mask: "M2 6Q6 3 12 7Q18 3 22 6L20 15Q16 20 12 15Q8 20 4 15ZM5 9Q9 9 10 13Q6 14 5 9ZM19 9Q15 9 14 13Q18 14 19 9ZM12 1V4M12 18V22",
  blood: "M12 2Q7 10 7 14A5 5 0 0 0 17 14Q17 10 12 2ZM2 9Q2 17 8 20M22 9Q22 17 16 20M12 19V23M10 15Q10 16 12 17",
  quill: "M3 21 17 7M6 18Q4 7 21 3L19 10 14 12 17 13Q14 18 6 18ZM11 21H21M3 3V9M1 6H6",
};

export function ChapterMark({ name }: { name: keyof typeof chapterPaths }) {
  return <svg className="nv-chapter-mark" data-mark={name} width="23" height="23" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true"><path d={chapterPaths[name]} /></svg>;
}
