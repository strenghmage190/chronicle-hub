"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  emblem?: ReactNode;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
  frameClassName?: string;
  bodyClassName?: string;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  emblem,
  eyebrow,
  children,
  footer,
  maxWidthClass = "max-w-lg",
  frameClassName,
  bodyClassName,
}: ModalProps) {
  const titleId = useId();
  const frame = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    if (!frame.current?.contains(previous))
      closeButton.current?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key !== "Escape" && e.key !== "Tab") || e.defaultPrevented || e.isComposing) return;
      const dialogs = document.querySelectorAll(
        '[role="dialog"][aria-modal="true"]',
      );
      if (dialogs[dialogs.length - 1] !== frame.current) return;
      if (e.key === "Tab") {
        const targets = Array.from(frame.current?.querySelectorAll<HTMLElement>(
          'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable="true"]'
        ) ?? []).filter(el => el.tabIndex >= 0 && !el.matches(":disabled") && el.getClientRects().length);
        const first = targets[0], last = targets.at(-1);
        if (!first || !last) return;
        if (!frame.current?.contains(document.activeElement) ||
            document.activeElement === (e.shiftKey ? first : last)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
        return;
      }
      e.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="rpg-modal-backdrop fixed inset-0 z-[var(--z-modal,50)] flex items-end justify-center p-0 sm:items-center sm:p-4"
      ref={frame}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "rpg-modal-frame flex max-h-[90dvh] w-full flex-col overflow-hidden",
          maxWidthClass,
          frameClassName,
        )}
      >
        {(["tl", "tr", "bl", "br"] as const).map((pos) => (
          <span
            key={pos}
            aria-hidden="true"
            data-pos={pos}
            className="rpg-corner z-10"
          />
        ))}
        <div className="rpg-modal-head flex shrink-0 items-start justify-between gap-4 px-5 py-4 sm:px-6">
          {emblem}
          <div className={emblem ? "min-w-0 flex-1" : "min-w-0"}>
            {eyebrow && (
              <p className="text-xs uppercase tracking-widest text-[var(--accent-muted)]">
                {eyebrow}
              </p>
            )}
            <h2
              id={titleId}
              className="font-display text-lg font-semibold tracking-wide text-[var(--text-primary)]"
            >
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 font-sans text-xs text-[var(--text-secondary)]">
                {subtitle}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rpg-modal-close h-11 w-11 shrink-0"
            ref={closeButton}
            aria-label="Fechar janela"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className={cn("chronicle-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6", bodyClassName)}>
          {children}
        </div>

        {footer ? (
          <div className="shrink-0 border-t border-[var(--border)] bg-black/25 px-5 py-3.5 sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
