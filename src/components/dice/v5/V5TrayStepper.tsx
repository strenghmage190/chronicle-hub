import { Minus, Plus } from "lucide-react";

export type V5TrayCounterTone = "pool" | "hunger" | "diff";

export interface V5TrayStepperProps {
  label: string;
  tone: V5TrayCounterTone;
  value: number;
  min: number;
  max: number;
  disabled?: boolean;
  emptyDisplay?: string;
  onChange: (next: number) => void;
}

/**
 * Contador acessível para Parada, Fome e Dificuldade no Tecelão do Sangue (V5).
 * Substitui `<input type="number">` nativos com botões `−` / `+` e saída tabular.
 */
export function V5TrayStepper({
  label,
  tone,
  value,
  min,
  max,
  disabled = false,
  emptyDisplay,
  onChange,
}: V5TrayStepperProps) {
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && value < max;
  const clamp = (next: number) => Math.max(min, Math.min(max, next));

  return (
    <div
      className="v5-stepper"
      data-tone={tone}
      data-disabled={disabled ? "true" : undefined}
    >
      <span className="v5-stepper__label">{label}</span>
      <div className="v5-stepper__controls">
        <button
          type="button"
          className="v5-stepper__btn"
          aria-label={`Diminuir ${label}`}
          disabled={!canDecrement}
          onClick={() => onChange(clamp(value - 1))}
        >
          <Minus className="h-3.5 w-3.5" strokeWidth={2.25} />
        </button>
        <output className="v5-stepper__value font-mono-num tabular-nums" aria-live="polite">
          {emptyDisplay ?? value}
        </output>
        <button
          type="button"
          className="v5-stepper__btn"
          aria-label={`Aumentar ${label}`}
          disabled={!canIncrement}
          onClick={() => onChange(clamp(value + 1))}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
        </button>
      </div>
    </div>
  );
}
