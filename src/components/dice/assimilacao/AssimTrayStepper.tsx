import { Minus, Plus } from "lucide-react";

export type AssimTrayDieKind = "d6" | "d10" | "d12" | "keep";

export interface AssimTrayStepperProps {
  label: string;
  sublabel?: string;
  die: AssimTrayDieKind;
  value: number;
  min: number;
  max?: number;
  disabled?: boolean;
  linked?: boolean;
  onChange: (next: number) => void;
}

/**
 * Contador acessível de dados para a Bandeja de Assimilação.
 * Substitui `<input type="number">` nativos com botões `−` / `+` e saída tabular.
 */
export function AssimTrayStepper({
  label,
  sublabel,
  die,
  value,
  min,
  max,
  disabled = false,
  linked = false,
  onChange,
}: AssimTrayStepperProps) {
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && (max === undefined || value < max);

  const clamp = (next: number) => {
    const floored = Math.max(min, next);
    return max === undefined ? floored : Math.min(max, floored);
  };

  return (
    <div
      className="assim-stepper"
      data-die={die}
      data-disabled={disabled ? "true" : undefined}
      data-linked={linked ? "true" : undefined}
    >
      <div className="assim-stepper__head">
        <span className="assim-stepper__label">{label}</span>
        {sublabel ? <span className="assim-stepper__sub">{sublabel}</span> : null}
      </div>
      <div className="assim-stepper__controls">
        <button
          type="button"
          className="assim-stepper__btn"
          aria-label={`Diminuir ${label}`}
          disabled={!canDecrement}
          onClick={() => onChange(clamp(value - 1))}
        >
          <Minus className="h-3.5 w-3.5" strokeWidth={2.25} />
        </button>
        <output className="assim-stepper__value font-mono-num tabular-nums" aria-live="polite">
          {value}
        </output>
        <button
          type="button"
          className="assim-stepper__btn"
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
