import type { ReactNode } from "react";
import { FireSerpent } from "@/components/character/etmos/Cordel";

export function EtmosRootsHeader({ actions }: { actions?: ReactNode }) {
  return (
    <header className="roots-banner">
      <div>
        <span>Etmos · Brasilis</span>
        <h1>Relações da campanha</h1>
      </div>
      <div className="roots-print" aria-hidden="true">
        <svg viewBox="0 0 300 120">
          <circle cx="149" cy="76" r="68" fill="var(--street-sun)" />
          <path fill="var(--street-mint)" d="M21 120 0 80l34 21L17 59l45 43-6-34 35 52Zm184 0 35-67-4 43 51-62-26 61 39-22-18 47Z" />
          <path fill="#100e1c" d="M52 119 123 99l15-27-31-25-37-1 28-7-10-22 24 23 26 10-14-32 22 27 6-45 6 55 32-26 7-19 1 21 35-5-38 13-34 36 13 25 79 20-85-9 14 9-33-10-53 10 32-14Z" />
          <path fill="var(--street-mint)" d="M106 26Q74 32 62 6q33-1 44 20Zm11 5Q89-3 122 2Zm56 2Q153 11 186 2Zm31-12Q218-6 244 5Zm-11 26Q228 34 243 58Z" />
          <path fill="var(--street-paper)" d="m45 16 4 16 11 3-11 3-5 14-3-14-13-4 13-2Zm219-8 3 12 10 3-11 3-3 13-3-13-9-4 9-2Z" />
        </svg>
        <FireSerpent />
      </div>
      {actions}
    </header>
  );
}
