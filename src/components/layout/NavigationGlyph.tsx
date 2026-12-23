import type { CampaignSystem } from "@/lib/systems/types";

// Silhuetas em uma grade de 24 unidades. A segunda linha desenha o detalhe interno.
const marks = {
  home: ["M3 21V9l9-6 9 6v12H3Z", "M9 21v-7l3-2 3 2v7M2 6l10-5 10 5"],
  session: ["M12 2 3 5v6q0 7 9 11 9-4 9-11V5Z", "M5 11q7-8 14 0-7 8-14 0Zm7-2 1.5 2-1.5 2-1.5-2Z"],
  characters: ["M4 3h16v18H4zM2 7h3m-3 5h3m-3 5h3", "M12 6a3 3 0 1 0 .01 6A3 3 0 0 0 12 6Zm-5 12a5 4 0 0 1 10 0"],
  group: ["M2 9 12 3l10 6H2ZM3 21h18M5 18h14", "M6 11v5m6-5v5m6-5v5"],
  compendium: ["M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2Zm0 0v15", "M5 9l4 1m-4 3 4 1m8-6v7m-2-5h4"],
  dice: ["M12 2 2 8l2 11 8 3 8-3 2-11Z", "m12 2-6 15h12L12 2ZM2 8l4 9-2 2m18-11-4 9 2 2M12 22v-5"],
  npcs: ["M8 4a4 4 0 1 0 .01 8A4 4 0 0 0 8 4ZM1 20q1-6 7-6t7 6", "M15 5a3.5 3.5 0 1 1 0 7m1 2q6 0 7 6"],
  factions: ["M5 22V2m0 2q4-3 8 0t8 0v11q-4 3-8 0t-8 0", "m13 7 2 3-2 2-2-3Z"],
  locations: ["M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13Z", "m12-17 3 4-3 4-3-4Z"],
  map: ["m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15", "m4 14 3-3 5 2 7-5m-2 0h2v2"],
  relations: ["m12 2 4 4-4 4-4-4ZM2 16l4-4 4 4-4 4Zm12 0 4-4 4 4-4 4Z", "m5 9 1-3h2m8 0h2l1 3M9 21h6"],
  diary: ["M5 3h14v18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm0 0v18", "M10 3v10l3-2 3 2V3M9 17h6"],
  calendar: ["M3 5h18v16H3zM3 10h18M7 2v5m10-5v5", "M7 14h2m3 0h1m3 0h1M7 17h2m3 0h1"],
  book: ["M5 2h15v16H5a2 2 0 0 0 0 4h15M3 20V4q0-2 2-2m13 16v4M7 2v16", "m13.5 4 1.2 4 3 2-3 1-1.2 4-1.2-4-3-1 3-2Z"],
  documents: ["M2 19V4h7l3 3h9v4M2 20h18l3-9H5Z", "M8 15h7"],
  quill: ["M2 22 16 8M6 18l1-7q3-9 15-9-1 7-4 10h-4l2 2-3 2Z", "M12 21h10"],
  board: ["M2 4h20v16H2ZM6 8h4v4H6Zm9 5h3v3h-3Z", "m10 10 5 4m0-6h3M6 16h3"],
  split: ["M2 4h20v16H2ZM12 4v16", "m6 10 2 2-2 2m12-4-2 2 2 2"],
};

const seals: Record<CampaignSystem, [string,string]> = {
  etmos: ["M14 1 4 14h7l-2 9 12-14h-8Z", "M2 8l5-4M18 19l4-4M3 18h3m12-13h3"],
  assimilacao: ["M12 22V11M4 16Q4 4 12 2q8 2 8 14l-8 5Z", "M12 18 7 13m5 2 5-5m-5 2L9 9m-7 1h3m14 0h3"],
  vtm_v5: ["M2 5q6 0 10 6 4-6 10-6L12 22Z", "M5 5 3 2m16 3 2-3M12 2l2 4-2 2-2-2Zm0 10v5"],
  vtm_v20: ["m3 6 4 9 5 7 5-7 4-9M2 2l10 7L22 2", "M6 11C-1 11 1 4 6 6m12 5c7 0 5-7 0-5m-6-8v4m0 4v6"],
  ordem_paranormal: ["M12 4a8 8 0 1 0 .01 16A8 8 0 0 0 12 4ZM12 1v5m0 12v5M1 12h5m12 0h5", "m12 7 5 9H7Zm0 5v1"],
  beyonders: ["M12 3a9 9 0 1 0 .01 18A9 9 0 0 0 12 3Zm0-2 2 9 9 2-9 2-2 9-2-9-9-2 9-2Z", "m6 6 2 2m8 8 2 2m0-12-2 2m-8 8-2 2"],
  generic: ["m12 2 9 6-3 10-6 4-6-4L3 8Z", "M3 8h18m-13 0 4 14 4-14-4-6Z"],
};

function Glyph({ lines, className }: { lines: string[]; className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="18" height="18" fill="none"
      stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={lines[0]} />
      <path d={lines[1]} />
    </svg>
  );
}

export function NavigationGlyph({ destination }: { destination: string }) {
  const key = destination.split("/")[3] ?? destination;
  return <Glyph className="nav-glyph" lines={Object.hasOwn(marks, key) ? marks[key as keyof typeof marks] : marks.home} />;
}

export function SystemSeal({ system }: { system: CampaignSystem }) {
  return <Glyph className="nav-seal" lines={seals[system] ?? seals.generic} />;
}
