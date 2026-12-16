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
        <button type="button" className={danger ? "af-danger" : "af-primary"} disabled={!allowed}
          onClick={() => {
            if (!allowed || !dialog.current?.open) return;
            dialog.current.close();
            onAccept();
          }}>{accept}</button>
      </div>
    </FieldDialog>
  );
}
