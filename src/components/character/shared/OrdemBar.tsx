import { ResourceFill } from "@/components/ui/ResourceFill";

export function OrdemBar({
  label,
  icon,
  barClass,
  current,
  max,
  disabled,
  isEditMode,
  onDelta,
  onMaxChange,
}: {
  label: string;
  icon: React.ReactNode;
  barClass: string;
  current: number;
  max: number;
  disabled: boolean;
  isEditMode: boolean;
  onDelta: (d: number) => void;
  onMaxChange: (m: number) => void;
}) {
  return (
    <div className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/75 p-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
          {icon}
          {label}
        </span>
        <div className="flex items-center gap-1 text-xs">
          <span className="font-mono-num font-bold text-[var(--text-primary)]">{current}</span>
          <span className="text-[var(--text-muted)]">/</span>
          {isEditMode && !disabled ? (
            <input
              type="number"
              aria-label={`Máximo de ${label}`}
              min={1}
              value={max}
              onChange={(e) => onMaxChange(Number(e.target.value) || 1)}
              className="font-mono-num w-12 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1 py-0.5 text-center text-xs"
            />
          ) : (
            <span className="font-mono-num text-[var(--text-secondary)]">
              {max}
            </span>
          )}
        </div>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-zinc-900" role="progressbar" aria-label={label}
        aria-valuemin={0} aria-valuemax={Math.max(1, max)} aria-valuenow={Math.max(0, Math.min(current, max))}>
        <ResourceFill current={current} max={max} className={barClass} />
      </div>

      {!disabled ? (
        <div className="flex items-center justify-end gap-1">
          {[-5, -1, 1, 5].map((delta) => (
            <button
              key={delta}
              type="button"
              aria-label={`${delta > 0 ? "Adicionar" : "Remover"} ${Math.abs(delta)} de ${label}`}
              onClick={() => onDelta(delta)}
              className="font-mono-num flex h-6 min-w-7 items-center justify-center rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-zinc-500"
            >
              {delta > 0 ? `+${delta}` : delta}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
