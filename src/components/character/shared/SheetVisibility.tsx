"use client";

import { Check, LockKeyhole, Users } from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";

const Visibility = createContext<ReactNode>(null);

export function SheetVisibility() {
  return useContext(Visibility);
}

export function VisibilityProvider({ children, checked, disabled, beyonders, onChange, allowed }: {
  children: ReactNode;
  checked: boolean;
  disabled: boolean;
  beyonders: boolean;
  allowed: boolean;
  onChange: (value: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const label = beyonders ? (checked ? "Perfil oculto" : "Perfil visível") : (checked ? "Privada" : "Mesa");
  const trigger = allowed && (
    <button
      type="button"
      className="btn-ghost-glass inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-medium print:hidden"
      aria-label={label + " · alterar visibilidade"}
      aria-haspopup="dialog"
      title={label}
      disabled={disabled}
      onClick={() => setOpen(true)}
    >
      {checked ? <LockKeyhole size={16} aria-hidden /> : <Users size={16} aria-hidden />}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
  return (
    <Visibility.Provider value={trigger}>
      {children}
      {allowed && open && (
        <Modal open onClose={() => setOpen(false)} eyebrow="Visibilidade" maxWidthClass="max-w-sm"
          title={beyonders ? "Quem vê o perfil?" : "Quem vê a ficha?"}
          subtitle={beyonders ? "Só o dono e o Mestre titular veem a ficha completa." : undefined}>
          <div className="grid gap-2">
            {[
              { value: true, icon: LockKeyhole, title: beyonders ? "Perfil oculto" : "Privada",
                hint: beyonders ? "Ocultar o perfil dos outros jogadores." : "Só o dono, o Mestre e os Co-Mestres." },
              { value: false, icon: Users, title: "Toda a mesa",
                hint: beyonders ? "Mostrar o perfil aos outros jogadores." : "Todos os participantes da campanha." },
            ].map(({ value, icon: Icon, title, hint }) => (
              <button key={title} type="button" aria-pressed={checked === value} disabled={disabled}
                className="flex items-center gap-3 rounded-[var(--radius-control)] border border-[var(--border)] p-3 text-left text-sm text-[var(--text-primary)] hover:border-[var(--accent)] aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent)]/10"
                onClick={() => {
                  if (checked !== value) onChange(value);
                  setOpen(false);
                }}>
                <Icon aria-hidden size={18} className="shrink-0" />
                <span className="flex-1"><strong>{title}</strong>
                  <span className="block text-xs text-[var(--text-secondary)]">{hint}</span>
                </span>
                {checked === value && <Check size={18} aria-hidden />}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </Visibility.Provider>
  );
}
