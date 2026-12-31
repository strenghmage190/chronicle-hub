/** Gravuras da margem da ficha. O anel é só ornamental, o valor fica no medidor. */
export function LegadoVitalMark({ track }: { track: string }) {
  return <svg className="rlp-vital-mark" aria-hidden viewBox="0 0 72 72" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="36" cy="36" r="29" opacity=".5" />
    <circle cx="36" cy="36" r="26" opacity=".65" strokeDasharray=".5 3.21" strokeWidth="3" />
    <path d="M1 36h12m46 0h12M36 1v9m0 52v9M12 12l7 7m34 34 7 7m0-48-7 7M19 53l-7 7" />
    {track === "pv" ? <g transform="rotate(-13 36 36)">
      <path fill="var(--stock)" strokeWidth="2" d="M24 28q-3-4-1-13l6 1v7q2-7 6-7l1-6 4 1-1 5 4 2 3-5 4 3-3 5q4 6 3 12c5 8-1 22-6 28-7-1-22-11-24-20q-2-8 4-13Z" />
      <path fill="currentColor" d="M22 36q3-9 11-5c7 1 9-3 13-2q-13 5-7 15l4 14Q26 50 22 36Z" />
      <path strokeWidth="1.8" stroke="var(--stock)" d="M40 31q-10 4-6 17m0-12-6 1-4-2m8 6-4 2m6 0 5 6" />
      <path strokeWidth="1.6" d="M23 31q3-9 13-5 10 5 17 0l-2-5-8 3q-5-7-10 2m16 6-5 3 1 18m4-18-3 4m3 0-3 4m2 1-2 3M24 19l3 1m-3 2 3 1m6 7 3-4" />
    </g> : track === "san" ? <>
      <path d="M36 8v10m-7-6 2 8m-9-5 5 8m-11-3 7 6m-11 1 5 3m26-18-2 8m9-5-5 8m11-3-7 6m11 1-5 3M20 46l-6 5m12-2-5 8m10-6-2 9m23-14 6 5m-12-2 5 8m-10-6 2 9m-7-8v11" strokeWidth="1.6" />
      <path d="M8 36Q36 8 64 36 36 63 8 36ZM15 34q20-26 42 0m-41 8q20 20 40 0" strokeWidth="2" />
      <circle cx="36" cy="36" r="10" strokeWidth="2" />
      <circle cx="36" cy="36" r="8" strokeDasharray=".7 1.5" strokeWidth="3" />
      <circle cx="36" cy="36" r="6" fill="currentColor" />
      <circle cx="38" cy="33" r="2.7" fill="var(--stock)" />
    </> : <>
      <path d="M35 60C16 53 17 41 22 31q0 7 5 8c-5-13 13-17 8-31 11 7 14 17 10 25q6-4 6-10c11 21-1 34-16 37Z" strokeWidth="2" fill="var(--stock)" />
      <path fill="currentColor" d="M35 56q-10-4-11-14l7 5c-5-16 11-17 8-28q7 11 0 24 7-3 10-9 0 18-14 22Z" />
      <path d="M34 53q-2-6 2-12l-1 8 7-3-6 7Z" stroke="var(--stock)" fill="var(--stock)" />
      <path d="M22 23l4 6m2-16 2 6m-15 9 3 4m38 13-4 5m-1 3-6 4" strokeWidth="2" />
    </>}
  </svg>;
}
