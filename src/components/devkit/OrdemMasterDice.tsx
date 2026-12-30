import type { CSSProperties, ReactNode } from "react";
import { inks } from "./OrdemElementDie";
import type { Edition } from "./ordemRoll";
import "./ordem-criticos.css";
import "./ordem-master-dice.css";

export function masterElement(edition: Edition, element?: string) {
  if (edition !== "arquivo") return undefined;
  return element && Object.hasOwn(inks, element) ? element : "Medo";
}

// O portal da mesa fica fora da ficha. Limitar o tema ao palco dos dados.
export function MasterDice({ element, children }: { element?: string; children: ReactNode }) {
  if (!element) return <>{children}</>;
  return <div className="op1 omd-roll" data-master-dice={element} style={{ "--trace": inks[element] } as CSSProperties}>
    <div className="op1-check" data-element={element}>{children}</div>
  </div>;
}
