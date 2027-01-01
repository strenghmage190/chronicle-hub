"use client";

import { BookOpen, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import styles from "./SheetCatalogPanel.module.css";

interface SheetCatalogPanelProps {
  className?: string;
  title: string;
  subtitle?: string;
  system: string;
  search: string;
  onSearch: (value: string) => void;
  placeholder: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}

export function SheetCatalogPanel({
  className, title, subtitle, system, search, onSearch, placeholder, onClose, footer, children,
}: SheetCatalogPanelProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const [shortcut, setShortcut] = useState("Ctrl K");

  useEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    const opener = document.activeElement;
    panel.showModal();
    if (/Mac|iPad|iPhone/.test(navigator.platform)) setShortcut("⌘ K");
    return () => {
      panel.close();
      if (opener instanceof HTMLElement && opener.isConnected &&
          (document.activeElement === document.body || panel.contains(document.activeElement))) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      data-system={system}
      className={[styles.panel, className].filter(Boolean).join(" ")}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.target instanceof HTMLInputElement && event.target.type === "search") {
          event.preventDefault();
          event.stopPropagation();
          onClose();
          return;
        }
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
          event.preventDefault();
          event.stopPropagation();
          input.current?.focus();
          input.current?.select();
        }
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientY < rect.top ||
            event.clientX > rect.right || event.clientY > rect.bottom) onClose();
      }}
    >
      <header className={styles.header}>
        <BookOpen size={22} strokeWidth={1.5} aria-hidden="true" />
        <div>
          <h2 id={titleId}>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <button type="button" onClick={onClose} aria-label="Fechar compêndio">
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      <label className={styles.search}>
        <Search size={17} aria-hidden="true" />
        <input ref={input} type="search" aria-label="Buscar no compêndio"
          aria-keyshortcuts="Control+K Meta+K" placeholder="Buscar no compêndio" title={placeholder}
          value={search} onChange={(event) => onSearch(event.target.value)} />
        <kbd aria-hidden="true">{shortcut}</kbd>
      </label>
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </dialog>
  );
}
