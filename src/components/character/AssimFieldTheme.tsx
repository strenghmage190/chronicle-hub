import type { SyntheticEvent } from "react";
import "./assim-field.css";

// Only change the interaction mode of the active surface, including nested dialogs.
export const fieldInput = {
  onKeyDownCapture(event: SyntheticEvent<HTMLElement>) {
    event.currentTarget.dataset.keyboard = "true";
  },
  onPointerDownCapture(event: SyntheticEvent<HTMLElement>) {
    const root = event.currentTarget;
    delete root.dataset.keyboard;
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest("button, summary, a");
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    root.style.setProperty("--af-origin-x", rect.left + rect.width / 2 + "px");
    root.style.setProperty("--af-origin-y", rect.top + rect.height / 2 + "px");
  },
};

// Visual progression only. Game thresholds remain in the rules module.
export function livingStage(level: number) {
  return level < 3 ? 0 : level < 5 ? 1 : level < 7 ? 2 : level < 9 ? 3 : 4;
}

export function Mycelium({ level }: { level?: number }) {
  return (
    <svg data-growth={level === undefined ? undefined : livingStage(level)} className="af-mycelium" aria-hidden="true" viewBox="0 0 240 76" fill="none" stroke="currentColor"
      strokeLinecap="round" strokeLinejoin="round" preserveAspectRatio="none">
      <path pathLength="1" strokeWidth="2" d="M242 2Q216 14 198 10T163 16Q143 28 118 19T73 17L44 14M214 10Q198 20 193 37T160 56L138 69" />
      <path pathLength="1" d="M231 7Q218 19 219 30L203 51L202 69M219 30L228 38L225 54M204 11L180 6L167 9L149 4M192 40L184 34L166 40L148 37L132 50L107 55M162 56L155 47L145 46M122 20L103 31L87 29L74 39L54 38L34 49L12 45M98 15L80 6L49 8L30 2M83 34L85 44L60 58L42 59" />
      <path pathLength="1" strokeWidth=".65" d="M227 5Q218 14 209 13T196 24Q190 33 173 29T146 36M203 51Q200 58 179 61L173 71M215 21L221 26L232 27M164 16Q150 11 139 15T111 11L92 7M145 40Q120 43 112 50L91 55L79 65M73 39Q56 48 38 44M43 14L22 20L6 17" />
      <g fill="currentColor" stroke="none">
        <circle cx="193" cy="37" r="2.6"/><circle cx="118" cy="19" r="2"/>
        <circle cx="74" cy="39" r="1.6"/><circle cx="219" cy="30" r="2"/>
        <circle cx="132" cy="50" r="1.5"/><circle cx="44" cy="14" r="1.4"/>
      </g>
    </svg>
  );
}
