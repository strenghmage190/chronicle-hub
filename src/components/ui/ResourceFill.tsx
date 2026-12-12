import type { CSSProperties } from "react";

export function ResourceFill({ current, max, className }: {
  current: number;
  max: number;
  className?: string;
}) {
  const percent = max > 0 ? Math.max(0, Math.min(100, current / max * 100)) : 0;
  return (
    <span
      key={max}
      aria-hidden="true"
      className="resource-fill"
      style={{ "--resource-fill": `${percent}%` } as CSSProperties}
    >
      <span className={className} />
    </span>
  );
}
