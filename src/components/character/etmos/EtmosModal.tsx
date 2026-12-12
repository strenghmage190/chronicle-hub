"use client";
import type { ReactNode, KeyboardEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import "./board.css";

type Variant = "padrao" | "evolucao" | "privado" | "alerta";
const tags = { padrao: "Brasilis", evolucao: "Evolução", privado: "Confidencial", alerta: "Atenção" };

function containTab(e: KeyboardEvent<HTMLDivElement>) {
  if (e.key !== "Tab" || e.defaultPrevented) return;
  const dialog = (e.target as HTMLElement).closest('[role="dialog"]');
  if (!dialog || dialog.parentElement !== e.currentTarget) return;
  const controls = Array.from(
    dialog.querySelectorAll<HTMLElement>("button, input, textarea, select, a[href], summary, [tabindex]"),
  ).filter((el) => el.tabIndex >= 0 && !el.matches(":disabled") && el.getClientRects().length);
  const first = controls[0],
    last = controls.at(-1);
  if (first && last && e.target === (e.shiftKey ? first : last)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  }
}

export function EtmosModal({
  open,
  onClose,
  title,
  subtitle,
  tag,
  variant = "padrao",
  size = "md",
  footer,
  children,
  bodyClassName = "",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  tag?: string;
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  footer?: ReactNode;
  children: ReactNode;
  bodyClassName?: string;
}) {
  if (!open) return null;
  return (
    <div className="ez-modal no-print" data-variant={variant} data-size={size} onKeyDown={containTab}>
      <Modal
        open
        onClose={onClose}
        title={title}
        subtitle={subtitle}
        eyebrow={tag || tags[variant]}
        maxWidthClass=""
        frameClassName="ez-frame"
        bodyClassName={"ez-body chronicle-scroll " + bodyClassName}
        footer={footer && <div className="ez-footer">{footer}</div>}
      >
        {children}
      </Modal>
    </div>
  );
}
