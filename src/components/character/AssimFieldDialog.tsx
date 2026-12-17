"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import "./assim-dialog.css";

type Props = {
  ref?: Ref<HTMLDialogElement>;
  title: string;
  section: string;
  children: ReactNode;
  onClose?: () => void;
  wide?: boolean;
};

export function FieldDialog({ ref, title, section, children, wide, onClose }: Props) {
  return (
    <dialog
      ref={ref}
      className={"af-dialog af-window no-print" + (wide ? " ag-dialog" : "")}
      aria-label={title}
      onClose={onClose}
      onKeyDown={(event) => {
        // Escape should only dismiss the top dialog, even over the anatomy map.
        if (event.key === "Escape") event.stopPropagation();
      }}
      onClick={(event) => {
        const panel = event.currentTarget;
        if (event.target !== panel) return;
        const r = panel.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)
          panel.close();
      }}
    >
      <header className="af-window-head">
        <div>
          <span>{section}</span>
          <h3>{title}</h3>
        </div>
        <button type="button" aria-label="Fechar janela" onClick={e => e.currentTarget.closest("dialog")?.close()}>
          <X size={20} />
        </button>
      </header>
      <div className="af-window-body chronicle-scroll">{children}</div>
    </dialog>
  );
}

export function FieldDecision({ title, section, children, accept, onAccept, onClose, match, danger }:
  Omit<Props, "ref" | "wide"> & {
    accept: string;
    onAccept: () => void;
    match?: string;
    danger?: boolean;
  }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const start = useRef<number | null>(null);
  const [holding, setHolding] = useState(false);
  const [hint, setHint] = useState(false);
  const allowed = match === undefined || (match.length > 0 && text === match);
  return (
    <FieldDialog title={title} section={section} ref={dialog} onClose={onClose}>
      {children}
      {match !== undefined && (
        <label>
          Digite <strong>{match}</strong> para confirmar.
          <input className="input-dark" autoComplete="off" value={text} onChange={e => setText(e.target.value)} />
        </label>
      )}
      <div className="af-decision">
        <button type="button" onClick={() => dialog.current?.close()}>Cancelar</button>
        <button type="button" className={danger ? "af-danger af-hold" : "af-primary"} disabled={!allowed}
          data-holding={holding || undefined}
          title={danger ? "Segure por 0,6 s e solte para confirmar" : undefined}
          onPointerDown={event => {
            if (!danger || event.button !== 0 || !event.isPrimary) return;
            start.current = performance.now();
            setHolding(true);
          }}
          onPointerLeave={() => { start.current = null; setHolding(false); }}
          onPointerCancel={() => { start.current = null; setHolding(false); }}
          onPointerUp={() => setHolding(false)}
          onClick={event => {
            // Keyboard and assistive activation already have a confirmation step.
            if (danger && event.detail > 0) {
              const elapsed = start.current === null ? 0 : performance.now() - start.current;
              start.current = null;
              if (elapsed < 600) { setHint(true); return; }
            }
            if (!allowed || !dialog.current?.open) return;
            dialog.current.close();
            onAccept();
          }}>{accept}{danger && <small aria-hidden>Segure 0,6 s</small>}</button>
        {hint && <small role="status" className="af-hint">Segure o botão por 0,6 s e solte. Pelo teclado, pressione Enter.</small>}
      </div>
    </FieldDialog>
  );
}
