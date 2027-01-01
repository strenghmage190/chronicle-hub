/** Matrizes das quatro cartas de ação. O nome e o custo ficam no botão. */
const prints = {
  standard: <g transform="rotate(34 32 30)">
    <path d="M32 1 26 13l2 25h8l2-25Z" fill="var(--vellum)" strokeWidth="2"/>
    <path d="M32 2v36h4l2-25Z" fill="currentColor"/>
    <path d="m27 14 3-5m-3 10 3-5m-3 10 3-5m-2 10 2-4m-2 9 2-4M18 34q14 8 28 0l-1 6q-13 4-26 0Z"/>
    <path d="M17 36q15 6 30 0M32 40v13" strokeWidth="4"/>
    <path d="M29 45l6-3m-6 7 6-3m-6 7 6-3" stroke="var(--vellum)"/>
    <path d="m32 51 5 5-5 5-5-5Z" fill="currentColor"/>
  </g>,
  move: <g>
    <path d="M5 23q16-1 26 6L28 9q6-4 15 0l-2 18-5 9q9 10 18 9l3 5q-11 5-25-1l-8 2-4-8 4-9Q9 36 5 23Z" fill="var(--vellum)" strokeWidth="2"/>
    <path d="m27 10 18-2-2 6-15 2Zm-7 33 12-5 7 4-9 1 10 3 10-1 7 3v4l-15 2-12-4-8 2Z" fill="currentColor"/>
    <path d="m38 17 4 2-5 2 4 3-6 1 4 3-6 1 4 3M5 12q20 4 25 20Q10 33 5 12Z" fill="var(--vellum)" strokeWidth="1.6"/>
    <path d="m6 14 20 16M11 23l9 2-2-8m-3 11 10 1-2-8M3 40l12-2M6 47l9-3m-4 9 7-3M32 34l-7 5"/>
  </g>,
  full: <g>
    {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${30*i} 32 32)`}
      d="M28 16 32 1l4 15-4-5Zm8-1 3-7" fill="currentColor" />)}
    <circle cx="32" cy="32" r="17" fill="var(--vellum)" strokeWidth="2"/>
    <circle cx="32" cy="32" r="14" strokeDasharray=".5 2.2" strokeWidth="2.5" />
    <path d="M21 29q5-4 10 0l-2 7 4 1m0-8q5-4 10 0M23 31l5 1m8 0 5-1m-13 9q4-2 8 0m-6 2h4" strokeWidth="1.8" />
  </g>,
  reaction: <g>
    <path d="M1 32Q32 3 63 32 32 61 1 32Z" strokeWidth="2.4" fill="var(--vellum)"/>
    <path d="M9 27q21-23 46 0M11 38q21 24 42 0M32 4v7m-11-5 3 7M11 13l6 5m26-12-3 7m13 0-6 5M20 48l-4 6m28-6 4 6m-16-3v9" strokeWidth="1.6"/>
    <circle cx="32" cy="32" r="12"/>
    <circle cx="32" cy="32" r="9" strokeDasharray=".6 2.2" strokeWidth="3"/>
    <circle cx="32" cy="32" r="6" fill="currentColor"/>
    <circle cx="35" cy="29" r="2.4" fill="var(--vellum)" stroke="none"/>
  </g>,
};

export function LegadoActionArt({ action }: { action: keyof typeof prints }) {
  return <svg aria-hidden="true" className="rlp-action-art" viewBox="0 0 104 64" stroke="currentColor"
    strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <g transform="translate(20 0)">{prints[action]}</g>
    {[0, 1].map(side => <g key={side} transform={side ? "translate(104) scale(-1 1)" : undefined}>
      <path d="M1 31h14M4 25l12 3M4 37l12-3M10 18l8 6m-8 20 8-6" />
      <path d="m15 9 3 8 2-7 3 6m-8 39 3-8 2 7 3-6" strokeWidth=".8"/>
    </g>)}
  </svg>;
}
