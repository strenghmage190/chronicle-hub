import { BloodHeart } from "../character/BloodHeart";

export function VitalEmblem({ kind }: { kind: "health" | "willpower" | "humanity" }) {
  if (kind === "health") return <BloodHeart />;
  return (
    <svg viewBox="0 0 48 52" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      {kind === "willpower" ? <>
        <path d="M1 26Q24 2 47 26Q24 50 1 26Z" fill="#30211d" />
        <path d="M5 26Q24 10 43 26Q24 42 5 26ZM24 2V11M12 7 16 14M36 7 32 14M24 41V50M12 45 16 38M36 45 32 38" />
        <circle cx="24" cy="26" r="8" fill="#996638"/>
        <path d="M24 18Q18 26 24 34Q30 26 24 18" fill="#120d0e" stroke="none" />
        <circle cx="27" cy="23" r="1.7" fill="#fff2c6" stroke="none" />
      </> : <>
        <path d="M24 2 43 14V36L24 50 5 36V14Z" strokeOpacity=".4"/>
        <path d="M9 33Q3 16 20 9M39 33Q45 16 28 9M12 36 21 43M36 36 27 43"/>
        <path d="M24 26C4 11 21 1 24 9C27 1 44 11 24 26Z" fill="#49252a"/>
        <path d="M24 26C11 14 23 9 24 12C25 9 37 14 24 26ZM21 28 23 26 13 24 13 29 22 28 21 39 24 45 27 39 26 28 35 29 35 24 25 26Z" fill="#dfbd82"/>
      </>}
    </svg>
  );
}

export function Wound({ kind, state }: {
  kind: "health" | "willpower";
  state: "empty" | "superficial" | "aggravated";
}) {
  return (
    <svg className="vv-mark" data-damage={state} viewBox="0 0 30 34" aria-hidden="true" strokeLinejoin="round">
      {kind === "health" ? <>
        <path className="vv-shell" d="M15 2 27 7V16Q27 25 15 32Q3 25 3 16V7Z" />
        <path fill="none" stroke="currentColor" opacity=".54" d="M15 5 24 9V16Q24 23 15 28Q6 23 6 16V9Z"/>
        <path fill="currentColor" opacity=".23" d="M15 5V28Q6 22 6 16V9Z" />
      </> : <>
        <path className="vv-shell" d="M15 1 28 17 15 33 2 17Z"/>
        <path d="M15 1 21 17 15 33 9 17Z" fill="currentColor" opacity=".4"/>
        <path fill="currentColor" opacity=".48" d="M2 17 15 1 9 17ZM21 17 28 17 15 33Z"/>
        <path d="M2 17H28" fill="none" stroke="currentColor" opacity=".42"/>
      </>}
      <g fill="none" strokeLinecap="round">
        <path className="vv-slash" pathLength="1" d={kind === "health" ? "M23 8 7 25" : "M23 7 14 15 17 18 7 26"}/>
        <path className="vv-cross" pathLength="1" d={kind === "health" ? "M7 8 23 25" : "M7 8 13 17 17 16 23 25"}/>
      </g>
    </svg>
  );
}

export function Ankh({ filled, stained, collision }: { filled: boolean; stained: boolean; collision: boolean }) {
  return (
    <svg className="vv-ankh" data-gold={filled} data-stain={stained} data-broken={collision}
      viewBox="0 0 24 36" aria-hidden="true">
      <path className="vv-ink" d="M11 1C13 8 22 9 21 22L18 29 16 25 13 35 10 28 6 32 5 24 2 22Q3 13 11 1Z"/>
      <path fill="currentColor" fillRule="evenodd" d="M12 2C3 2 3 12 10 16L3 15V20L10 19 9 30 12 34 15 30 14 19 21 20V15L14 16C21 12 21 2 12 2ZM12 5C7 5 9 12 12 14C15 12 17 5 12 5Z" />
      <path className="vv-fracture" d="M16 1 9 13 16 17 8 24 10 27 6 34" fill="none" strokeWidth="2"/>
      {collision && <path d="M3 9 21 27M21 9 3 27" stroke="#fff1d8" strokeWidth="2"/>}
    </svg>
  );
}
