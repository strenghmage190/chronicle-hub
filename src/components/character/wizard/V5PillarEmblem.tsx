import React from "react";
import type { Category } from "./BloodRitual";

const attributes = {
  physical: <>{/* Presas */}
    <path d="M8 17q24-14 48 0l-5 12-5 3-6 15-2-18-6 3-6-3-2 18-6-15-5-3Z" />
    <path className="v5-sigil-cut" d="M15 19q17-8 34 0M19 22l4 7m22-7-4 7" />
    <path className="v5-sigil-blood" d="M32 40q-6 9-6 12a6 6 0 0 0 12 0q0-3-6-12Z" />
  </>,
  social: <>{/* Máscara de baile */}
    <path fillRule="evenodd" d="M5 21q11-8 27-1 16-7 27 1l-6 15q-9 12-21 1-12 11-21-1Zm9 4q5 12 14 5-6-6-14-5Zm36 0q-8-1-14 5 9 7 14-5Z" />
    <path className="v5-sigil-line" d="m47 39 7 15m-37-34 4-6 11 4 11-4 4 6" />
    <path className="v5-sigil-blood" d="m32 21 3 5-3 4-3-4Z" />
  </>,
  mental: <>{/* Olhar vampírico */}
    <path fillRule="evenodd" d="M3 31q29-33 58 0Q32 61 3 31Zm8 0q21 20 42 0-21-21-42 0Z" />
    <ellipse cx="32" cy="31" rx="10" ry="12" className="v5-sigil-blood" />
    <path fill="#130d13" d="m32 21 3 10-3 10-3-10Z" />
    <path className="v5-sigil-line" d="m13 20 7-6m24 0 7 6" />
  </>,
};

const skills = {
  physical: <>{/* Garras da Besta */}
    <path d="M24 7 19 24l-6 9 3-2-9 19 4-23 5-8ZM39 6l-6 21-8 10 4-2-12 23 6-29 5-9Z" />
    <path className="v5-sigil-blood" d="m54 11-6 20-8 9 3-2-12 20 7-26 5-9Z" />
  </>,
  social: <>{/* Taça de Elísio */}
    <path fillRule="evenodd" d="M14 12h36l-3 16q-2 10-12 13v9l10 4v2H19v-2l10-4v-9Q18 37 17 28Zm5 4 2 10q11-5 22 0l2-10Z" />
    <path className="v5-sigil-blood" d="M21 27q7-5 14-2t8 1q-1 9-11 12-10-3-11-11Z" />
  </>,
  mental: <>{/* Dossiê de investigação */}
    <path className="v5-sigil-line" d="M34 51H11V11h26l8 8v7M35 11v10h10M17 23h10m-10 8h12m-12 8h9" />
    <circle cx="40" cy="37" r="10" className="v5-sigil-line" />
    <path d="m46 45 4-4 11 11-4 4Z" />
    <path className="v5-sigil-blood" d="M40 30q-5 6-5 9a5 5 0 0 0 10 0q0-3-5-9Z" />
  </>,
};

export function V5PillarEmblem({ category, skill }: { category: Category; skill: boolean }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" fill="currentColor">
      {(skill ? skills : attributes)[category]}
    </svg>
  );
}
