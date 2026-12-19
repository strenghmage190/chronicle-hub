"use client";

import { LockKeyhole } from "lucide-react";

export function SheetPrivacy({ checked, onChange, disabled, beyonders }: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  beyonders?: boolean;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 py-1 font-sans text-sm text-[var(--text-primary)]">
      <input type="checkbox" className="size-5 shrink-0 accent-[var(--accent)]" checked={checked}
        disabled={disabled} onChange={event => onChange(event.target.checked)} />
      <span>
        <span className="flex items-center gap-1.5 font-semibold"><LockKeyhole size={14} aria-hidden />Ficha privada</span>
        <span className="block text-xs text-[var(--text-secondary)]">
          {beyonders ? "Oculta o perfil dos outros jogadores. A ficha completa continua restrita ao dono e ao Mestre titular."
            : "Quando ativada, só o dono, o Mestre e os Co-Mestres veem a ficha."}
        </span>
      </span>
    </label>
  );
}
