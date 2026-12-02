import type { RefugioStatKey } from "@/lib/systems/groupSheet";

const motifs = {
  population: "M6 21v-7l6-5 6 5v7H6Zm8-10 4-4 7 6v8h-5M10 21v-5h4v5M19 15h3",
  reserves: "M10 24V8m0 10c-4 0-6-3-6-6 4 0 6 3 6 6Zm0-5c4 0 6-3 6-6-4 0-6 3-6 6Zm6 2h8l-1 8h-6l-1-8Zm-1 0h10m-8 3h6",
  mobility: "M6 20 20 6l4 3-2 5-8 8-6 2-2-4Zm4-2 4 4m0-8 4 4m0-8 4 4M5 13l5-5m9 16 5-5",
  defense: "M15 5 24 9l-1 8c-1 4-5 7-8 9-4-2-8-6-9-10L5 9l10-4Zm0 4v13M9 12l6-2 5 2",
  morale: "M6 23h18M9 20l5 3m2 0 5-3M15 5c2 5-2 6 3 10 1-2 2-3 2-5 6 8 0 11-5 11-7 0-9-6-5-11 0 4 3 4 3 4s-1-4 2-9Z",
  belligerence: "m6 24 16-17m-5 1 7-3-1 8M7 6l15 18M6 13 5 5l8 3M7 20l4 4m7-1 5-4",
  chasse: "M6 9c1 11 4 15 7 16l-1-11m12-5c-1 9-4 13-7 15l1-10M6 9q9 5 18 0M9 7l6-3 6 3",
  lien: "m12 18-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m3 3 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0m-5-4 9-5",
  portillon: "M5 24V10l10-6 10 6v14M9 23V12l6-4 6 4v11m-9-10v6l1 2m4-9v7l1 2M8 14h14",
  haven: "M5 24h20M7 23V12l8-7 8 7v11M12 23v-6l3-3 3 3v6M6 12h18M14 9h2",
};

export function GroupEmblem({ kind }: { kind: RefugioStatKey | "chasse" | "lien" | "portillon" | "haven" }) {
  const heraldic = ["chasse", "lien", "portillon", "haven"].includes(kind);
  return (
    <svg viewBox="0 0 40 44" className="group-emblem" fill="none" stroke="currentColor" aria-hidden="true">
      {heraldic ? (
        <g>
          <path d="m20 2 16 6-2 22-14 12L6 30 4 8Z" fill="currentColor" fillOpacity=".09" />
          <path d="m20 5 13 5-2 19-11 9-11-9-2-19Z" opacity=".65" />
          <path d="m13 8 2 1 1-3 2 2m4 0 2-2 1 3 2-1" />
        </g>
      ) : (
        <g>
          <path d="m5 7 24-3 6 5-1 26-24 4-5-5Z" fill="currentColor" fillOpacity=".12" />
          <path d="m8 10 20-3 4 4-1 21-20 4-3-3Z" strokeDasharray="4 2 1 2" opacity=".65" />
          <circle cx="9" cy="11" r="1" /><circle cx="30" cy="31" r="1" />
        </g>
      )}
      <path d={motifs[kind]} transform="translate(5 5)" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <path d="m18 32 2 2 2-2" />
    </svg>
  );
}
