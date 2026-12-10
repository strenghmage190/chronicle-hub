import type { ReactNode } from "react";

type Choice<T extends string | number> = {
  value: T;
  label: ReactNode;
};

export function ChoiceChips<T extends string | number>({
  label, choices, value, onChange, scroll = false,
}: {
  label: string;
  choices: readonly Choice<T>[];
  value?: T;
  onChange: (value: T) => void;
  scroll?: boolean;
}) {
  return (
    <fieldset className="min-w-0 rounded-lg border border-[var(--border)] px-2 pb-2">
      <legend className="px-1 text-xs font-semibold text-[var(--text-secondary)]">{label}</legend>
      {choices.length === 0 && <p className="py-2 text-xs text-[var(--text-secondary)]">Nenhuma opção disponível.</p>}
      <div className={scroll ? "grid max-h-56 gap-1 overflow-auto overscroll-contain p-1" : "flex flex-wrap gap-1 pt-1"}>
        {choices.map(choice => (
          <button
            key={choice.value}
            type="button"
            className="btn-ghost-glass flex min-h-11 min-w-11 items-center gap-2 rounded-md border border-transparent px-2 text-left text-xs wrap-anywhere aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent)]/15 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            aria-pressed={value === undefined ? undefined : choice.value === value}
            onClick={() => onChange(choice.value)}
          >
            {choice.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
