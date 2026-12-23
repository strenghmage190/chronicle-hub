import type { CampaignSystem } from "@/lib/systems/types";
import "./turn-seal.css";

const emblems = {
  vtm_v5: <><path d="m4 10 12 5 8 21 8-21 12-5-9 17-1-9M4 10l9 17 1-9M24 4v8"/><path fill="currentColor" d="M24 12c-1 4-4 6-4 9a4 4 0 0 0 8 0c0-3-3-5-4-9Z"/></>,
  vtm_v20: <><path d="M24 21C4-1 44-1 24 21Zm0 0C10 8 38 8 24 21ZM12 18l12 4 12-4-2 7-8-1-2 18-2-18-8 1Z"/><path d="m8 18 3 5-3 5m32-10-3 5 3 5"/></>,
  ordem_paranormal: <><circle cx="24" cy="24" r="14"/><path d="M24 2v12m0 20v12M2 24h12m20 0h12M10 10l28 28M10 38l28-28M24 12l10 18H14Z"/><circle cx="24" cy="24" r="3" fill="currentColor"/></>,
  assimilacao: <><path d="M24 42c-6-12 5-19 0-31m-1 23Q20 22 11 22m14 2q8 0 10-8M19 26l-2-12m5 21 11-4 4-5m-8 7 5 5"/>{[[24,9],[10,22],[17,13],[36,14],[37,25],[35,39]].map(([x,y])=><circle key={x} cx={x} cy={y} r="2.5"/>)}</>,
  etmos: <><path strokeWidth="3" d="m25 7-12 19 9-1-4 16 18-23-11 2 7-13Z"/><path d="m6 15 7 3M8 9l8 6M6 32l7-2m20 1 8 4m-6-8 7 1"/></>,
  beyonders: <><path d="M5 24Q24 3 43 24 24 45 5 24ZM24 4v7m0 26v7M10 10l4 4m20 20 4 4m0-28-4 4M10 38l4-4"/><circle cx="24" cy="24" r="8"/><path fill="currentColor" d="m24 18 2 4 3 2-3 2-2 4-2-4-3-2 3-2Z"/></>,
  generic: <path d="M24 6 40 16v16L24 42 8 32V16Zm0 0L13 29h22ZM8 16l5 13-5 3m32-16-5 13 5 3M13 29l11 13 11-13"/>,
} satisfies Record<CampaignSystem, React.ReactNode>;

export function TurnSeal({system}: {system: CampaignSystem}) {
  return (
    <svg className="turn-seal" data-system={system} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path opacity=".55" strokeWidth="1" d="M3 17A22 22 0 0 1 18 3m12 0a22 22 0 0 1 15 14m0 14a22 22 0 0 1-15 14m-12 0A22 22 0 0 1 3 31"/>
      <g>{emblems[system]}</g>
    </svg>
  );
}
