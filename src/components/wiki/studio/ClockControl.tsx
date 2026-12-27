import type { Card } from "./WikiDesk";

export function ClockControl({ card: r, save }: { card: Card; save: (card: Card) => void }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="chronicle-progress w-1/3"
        aria-label={r.title}
        role="progressbar"
        aria-valuemin={0}
        aria-valuenow={r.ticks}
        aria-valuemax={r.max}
      >
        <div
          className="chronicle-progress-fill"
          style={{ width: (r.ticks * 100) / r.max + "%" }}
        />
      </div>
      {r.ticks}/{r.max}
      {[-1, 1].map((n) => (
        <button
          className="world-shortcut"
          type="button"
          key={n}
          aria-label={(n > 0 ? "Avançar " : "Recuar ") + r.title}
          disabled={r.ticks + n < 0 || r.ticks + n > r.max}
          onClick={() => save({ ...r, ticks: r.ticks + n })}
        >
          {n > 0 ? "+" : "−"}
        </button>
      ))}
    </div>
  );
}
