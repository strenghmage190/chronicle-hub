import { Trash2 } from "lucide-react";
import type { useRitualDraft } from "./useRitualDraft";

export function CreationDraftStatus({ draft, busy }: {
  draft: ReturnType<typeof useRitualDraft>; busy?: boolean;
}) {
  if (!draft.status) return null;
  return (
    <div className="inline-flex min-w-0 items-center text-xs">
      <span role="status">
        {draft.status === "unavailable" ? "Sem salvamento local. Mantenha a página aberta."
          : draft.status === "restored" ? "Rascunho recuperado" : "Rascunho salvo"}
      </span>
      {draft.status !== "unavailable" && (
        <button type="button" disabled={busy}
          title="Descartar rascunho e recomeçar" aria-label="Descartar rascunho e recomeçar"
          className="inline-grid size-11 shrink-0 place-items-center rounded-[var(--radius-control)] hover:bg-current/10"
          onClick={() => {
            if (window.confirm("Descartar este rascunho e recomeçar a criação?")) draft.reset();
          }}>
          <Trash2 size={15} aria-hidden />
        </button>
      )}
    </div>
  );
}
