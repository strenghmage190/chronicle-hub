import { BookOpen, FilePlus2, Files } from "lucide-react";

export function LoadingRows({ label }: { label: string }) {
  return (
    <div role="status" data-section-loading className="space-y-3 p-3">
      <p className="text-sm text-[var(--text-secondary)]">{label}</p>
      <div aria-hidden className="space-y-3">
        {[0, 1, 2, 3].map(row => (
          <div key={row} className="flex items-center gap-3">
            <div className="size-10 shrink-0 rounded-lg bg-[var(--border)]" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-2/3 rounded bg-[var(--border)]" />
              <div className="h-2 w-5/6 rounded bg-[var(--border)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SectionLoading({ title, split = false, creation = false }: {
  title: string; split?: boolean; creation?: boolean;
}) {
  const Icon = creation ? FilePlus2 : split ? BookOpen : Files;
  return (
    <div role="status" data-section-loading className="mx-auto max-w-[1600px] space-y-5 px-4 pt-5 sm:px-6">
      <div className="flex items-center gap-3">
        <Icon aria-hidden className="size-6 text-[var(--accent)]" />
        <span className="font-display text-2xl">{title}</span>
      </div>
      <div aria-hidden className={split || creation
        ? "grid gap-5 lg:grid-cols-[330px_minmax(0,1fr)]"
        : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"}>
        {Array.from({ length: split || creation ? 2 : 3 }, (_, i) => (
          <div key={i} className={`rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]/80 p-5 ${i ? "hidden lg:block" : ""}`}>
            <div className="space-y-4">
              <div className="h-10 rounded-lg bg-[var(--border)]" />
              {[0, 1, 2, 3].map(n => <div key={n} className="h-4 rounded bg-[var(--border)] even:w-3/4" />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LoadFailure({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-center gap-3 px-4 py-6 text-sm text-[var(--text-primary)]">
      <span>{message}</span>
      <button type="button" className="btn-ghost-glass min-h-11 px-4" onClick={retry}>
        Tentar novamente
      </button>
    </div>
  );
}
