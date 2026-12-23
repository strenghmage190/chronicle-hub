"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Columns3, LayoutDashboard, PanelsTopLeft, RotateCcw } from "lucide-react";
import { readLayout, type Layout } from "@/lib/v5/nightLayout";
import { DockMark } from "./NightMarks";
import "./night-dock.css";

export type DockActions = {
  back: ReactNode;
  status: ReactNode;
  rituals: ReactNode;
  dice: ReactNode;
  compendium: ReactNode;
  edit: ReactNode;
  options: ReactNode;
};

export function NightDock({ actions, layout, save, failed }: {
  actions: DockActions;
  layout: Layout;
  save: (next: Layout) => void;
  failed: boolean;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();

  function dismiss() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      const target = event.target;
      if (target instanceof Node && !trigger.current?.contains(target) && !panel.current?.contains(target)) {
        setOpen(false);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") dismiss();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <header className="nd-bar no-print">
      <div className="nd-start">
        {actions.back}
        {actions.status}
        {failed && <small role="status">Layout temporário</small>}
      </div>
      <div className="nd-play" role="group" aria-label="Ações da noite">
        {actions.rituals}
        {actions.dice}
        {actions.compendium}
      </div>
      <div className="nd-end">
        {actions.edit}
        <button type="button" className="nd-more" ref={trigger} aria-expanded={open}
          aria-controls={open ? id : undefined} onClick={() => setOpen(value => !value)}>
          <DockMark name="more" />Mais
        </button>
        {open && (
          <div className="nd-panel" id={id} ref={panel} role="group" aria-label="Mais opções"
            onClick={event => {
              const button = (event.target as Element).closest("button");
              if (button && !button.disabled && !button.hasAttribute("data-stay")) dismiss();
            }}>
            <h3>Ferramentas</h3>
            {actions.compendium}
            {actions.options}
            <h3>Visualização</h3>
            <div className="nd-modes" role="group" aria-label="Modo de visualização">
              {([["Colunas", Columns3], ["Mural", LayoutDashboard], ["Abas", PanelsTopLeft]] as const).map(([label, Icon], index) => {
                const tabs = [undefined, false, true][index];
                return <button type="button" key={label} aria-pressed={layout.tabs === tabs}
                  onClick={() => save({ ...layout, tabs })}><Icon size={16} aria-hidden />{label}</button>;
              })}
            </div>
            <button type="button" onClick={() => save(readLayout(null))}>
              <RotateCcw size={16} aria-hidden="true" />Restaurar layout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
