"use client";

import { Dices, X } from "lucide-react";
import { useEffect, useMemo } from "react";
import { extractVisualDiceFromLog } from "@/lib/dice/dice3dFaces";
import type { DiceLogEntry } from "@/lib/v5/types";

interface Dice3DOverlayProps {
  entry: DiceLogEntry | null;
  onDismiss: () => void;
}

export function Dice3DOverlay({ entry, onDismiss }: Dice3DOverlayProps) {
  const faces = useMemo(
    () => (entry ? extractVisualDiceFromLog(entry) : []),
    [entry]
  );

  useEffect(() => {
    if (!entry) return;
    const timer = window.setTimeout(onDismiss, 3600);
    return () => window.clearTimeout(timer);
  }, [entry, onDismiss]);

  if (!entry || faces.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={onDismiss}
      className="no-print vvd-dice3d-stage fixed bottom-20 left-1/2 z-[var(--z-toast,60)] w-[min(92vw,420px)] -translate-x-1/2 cursor-pointer p-4 md:bottom-8"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--vvd-accent)]">
            <Dices className="h-3.5 w-3.5" />
            {entry.rollerName} · {entry.label}
          </p>
          <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
            {entry.summary}
          </p>
        </div>
        <button
          type="button"
          aria-label="Fechar visualização 3D"
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
          className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {faces.map((face, idx) => (
          <div
            key={face.id}
            data-tone={face.tone}
            className="vvd-die-cube flex-col leading-none"
            style={{ animationDelay: `${idx * 45}ms` }}
            title={`d${face.sides}: ${face.value}`}
          >
            <span className="text-sm">{face.value}</span>
            <span className="text-[9px] opacity-65">d{face.sides}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
