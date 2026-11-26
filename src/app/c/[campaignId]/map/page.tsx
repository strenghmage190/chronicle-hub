import { Map as MapIcon } from "lucide-react";

export default function MapPlaceholderPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/80 p-8 text-center backdrop-blur-md">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg-base)]">
          <MapIcon className="h-7 w-7 text-[var(--accent-muted)]" strokeWidth={1.75} />
        </div>
        <span className="inline-flex rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-muted)]">
          Em breve
        </span>
        <h1 className="font-display mt-4 text-2xl font-semibold text-[var(--text-primary)]">
          Mapa de Territórios
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
          Este espaço já está reservado no hub da campanha para o mapa interativo de
          domínios, territórios de facções e locais descobertos.
        </p>
      </div>
    </div>
  );
}
