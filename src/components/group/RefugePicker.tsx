"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createRefuge, subscribeRefuges, type RefugeOption } from "@/lib/firebase/groupSheet";

export function RefugePicker({ campaignId, selected, onSelect, locked, canCreate }: {
  campaignId: string;
  selected: RefugeOption;
  onSelect: (id: string) => void;
  locked: boolean;
  canCreate: boolean;
}) {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [options, setOptions] = useState<RefugeOption[]>([]);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => subscribeRefuges(campaignId, setOptions, (error) => {
    pushToast({ title: "Erro ao listar refúgios", description: formatFirebaseError(error), variant: "error" });
  }), [campaignId, pushToast]);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (!user || !canCreate || locked || creating || !name.trim()) return;
    setCreating(true);
    try {
      const id = await createRefuge(campaignId, user.uid, name);
      onSelect(id);
    } catch (error) {
      pushToast({ title: "Erro ao criar refúgio", description: formatFirebaseError(error), variant: "error" });
      setCreating(false);
    }
  }

  const choices = options.some(({ id }) => id === selected.id) ? options : [...options, selected];
  const control = "rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm disabled:opacity-60";
  return (
    <section aria-label="Refúgios da campanha" className="flex flex-wrap items-end gap-3">
      <label className="grid min-w-0 flex-1 gap-1 text-xs font-medium">
        Refúgio em exibição
        <select className={control} value={selected.id} disabled={locked || creating}
          onChange={(event) => onSelect(event.target.value)}>
          {choices.map(({ id, name }) => <option key={id} value={id}>{name}{id === "main" ? " (principal)" : ""}</option>)}
        </select>
      </label>
      {canCreate && !adding && <button className={control} disabled={locked} onClick={() => setAdding(true)}>Novo refúgio</button>}
      {locked && <p className="basis-full text-xs text-[var(--text-muted)]">Salve ou cancele a edição para trocar de refúgio.</p>}
      {canCreate && adding && !locked && (
        <form onSubmit={handleCreate} className="flex basis-full flex-wrap items-end gap-2">
          <label className="grid min-w-0 flex-1 gap-1 text-xs">
            Nome do novo refúgio
            <input className={control} autoFocus required maxLength={160} value={name} disabled={creating}
              onChange={(event) => setName(event.target.value)} />
          </label>
          <button className={control} disabled={creating || !name.trim()}>{creating ? "Criando…" : "Criar"}</button>
          <button className={control} type="button" disabled={creating} onClick={() => setAdding(false)}>Cancelar</button>
        </form>
      )}
    </section>
  );
}
