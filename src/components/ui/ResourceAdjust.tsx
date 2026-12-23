"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronsUpDown, Minus, Plus, X } from "lucide-react";
import "./resource-adjust.css";

type Props = {
  label: string;
  current: number;
  max?: number;
  min?: number;
  // Some thresholds (e.g. Etmos stress) are not caps.
  allowOverflow?: boolean;
  step5?: boolean;
  icon?: ReactNode;
  hint?: ReactNode;
  children?: ReactNode;
  onDelta: (delta: number) => void;
};

export function ResourceAdjust({
  label,
  current,
  min = 0,
  max,
  allowOverflow,
  step5,
  icon,
  hint,
  children,
  onDelta,
}: Props) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(current);
  const [change, setChange] = useState<number>();
  useEffect(() => {
    const delta = current - previous.current;
    previous.current = current;
    if (!delta) return;
    setChange(delta);
    const timer = window.setTimeout(() => setChange(undefined), 1000);
    return () => window.clearTimeout(timer);
  }, [current]);

  const value = (
    <strong>
      {current}
      {max !== undefined && <small>/{max}</small>}
    </strong>
  );
  return (
    <div className="resource-adjust">
      <button
        ref={trigger}
        type="button"
        popoverTarget={id}
        className="resource-trigger"
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const style = panel.current!.style;
          style.setProperty("--adjust-center", rect.left + rect.width / 2 + "px");
          style.setProperty("--adjust-top", rect.bottom + 4 + "px");
          style.setProperty("--adjust-bottom", innerHeight - rect.top + 4 + "px");
          panel.current!.dataset.above = String(rect.bottom + 140 > innerHeight && rect.top > 140);
        }}
      >
        <span className="resource-caption">
          {icon}
          <span>{label}</span>
          {value}
          <ChevronsUpDown size={14} aria-hidden />
        </span>
        {children}
        {hint && <span className="resource-hint">{hint}</span>}
        {change !== undefined && (
          <span key={current} aria-hidden className="resource-change">
            {change > 0 ? "+" : ""}
            {change}
          </span>
        )}
      </button>
      <div
        id={id}
        ref={panel}
        className="resource-picker"
        popover="auto"
        role="group"
        aria-label={"Ajustar " + label}
      >
        <div>
          <span>{label}</span>
          <output aria-live="polite">{value}</output>
          <button
            type="button"
            aria-label="Fechar ajustes"
            onClick={() => {
              panel.current?.hidePopover();
              trigger.current?.focus({ preventScroll: true });
            }}
          >
            <X size={16} />
          </button>
        </div>
        <div>
          {(step5 ? [-5, -1, 1, 5] : [-1, 1]).map((delta) => (
            <button
              key={delta}
              type="button"
              disabled={delta < 0 ? current <= min : !allowOverflow && max !== undefined && current >= max}
              aria-label={(delta < 0 ? "Reduzir " : "Aumentar ") + label + (Math.abs(delta) === 5 ? " em 5" : "")}
              onClick={() => onDelta(delta)}
            >
              {delta < 0 ? <Minus size={15} /> : <Plus size={15} />}
              {Math.abs(delta)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
