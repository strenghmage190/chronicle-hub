export function OrdemCombatSeal({ action }: { action: "defense" | "dodge" | "initiative" }) {
  return <svg viewBox="-28 -28 56 56" aria-hidden="true" fill="none" stroke="currentColor"
    strokeLinecap="round" strokeLinejoin="round" data-action={action}>
    <circle r="23" fill="var(--stock)" />
    <g className="oc-orbit">
      <circle r="20.5" strokeDasharray="1 3" />
      <path d="M-20 0 0-20 20 0 0 20Z" opacity=".35" />
      <path d="M-4-23 0-27 4-23 0-19ZM-3 23 0 20 3 23 0 26ZM-26 0-23-3-20 0-23 3ZM20 0 23-3 26 0 23 3Z" fill="currentColor" />
    </g>
    {action === "defense" ? <g className="oc-emblem">
      <path d="M0-15Q6-10 14-10C13 3 10 10 0 16-10 10-13 3-14-10Q-6-10 0-15Z" strokeWidth="1.7" fill="currentColor" fillOpacity=".14" />
      <path d="M0-11 10-7Q10 4 0 12Q-10 4-10-7Z" />
      <path d="M0-9 3-2 9 0 3 2 0 10-3 2-9 0-3-2Z" fill="currentColor" />
    </g> : action === "dodge" ? <>
      <path d="M-13-8-4-14H7M13 8 4 14H-7M-17-5H-12M17 5H12" />
      <g className="oc-emblem">
        <path d="M-17 0Q0-18 17 0Q0 18-17 0Z" strokeWidth="1.7" />
        <circle r="6.8" fill="currentColor" />
        <path d="M0-6 3 0 0 6-3 0Z" fill="var(--stock)" stroke="none" />
      </g>
    </> : <g className="oc-emblem">
      <path d="M-14 0-4-12M-12 8-16 5M14 0 6 11M12-9 16-6" strokeWidth="1.6" />
      <path d="M7-17-11 3-2 2-7 17 12-4 3-3Z" fill="currentColor" strokeWidth="1.6" />
      <path d="M2-9-5 0 5-1-2 8" stroke="var(--stock)" />
    </g>}
    <path className="oc-glint" d="M-7 7 7-7" strokeWidth="3" stroke="var(--ink)" />
  </svg>;
}
