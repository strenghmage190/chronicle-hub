export default function CampaignLoading() {
  return (
    <div role="status" className="mx-auto max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      <span className="sr-only">Carregando campanha…</span>
      <div className="h-36 motion-safe:animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/70" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-48 motion-safe:animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/70"
          />
        ))}
      </div>
    </div>
  );
}
