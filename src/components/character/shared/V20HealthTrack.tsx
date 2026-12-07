import { V20_HEALTH_LEVELS, type V20HealthDamage } from "@/lib/systems/v20";
import { cn } from "@/lib/utils";
const HEALTH_BOX_GLYPH: Record<
  V20HealthDamage,
  { symbol: string; title: string; style: string }
> = {
  none: {
    symbol: "",
    title: "Ileso (clique para Contusão /)",
    style: "border-[var(--border)] bg-[var(--bg-base)] text-zinc-400",
  },
  bashing: {
    symbol: "/",
    title: "Contusão (/) — clique para Letal (X)",
    style: "border-amber-600/70 bg-amber-950/50 text-amber-200",
  },
  lethal: {
    symbol: "X",
    title: "Letal (X) — clique para Agravado (*)",
    style: "border-red-600/80 bg-red-950/60 text-red-200",
  },
  aggravated: {
    symbol: "*",
    title: "Agravado (*) — clique para limpar",
    style: "border-red-400 bg-[#8a0303] text-white",
  },
};
export function V20HealthTrack({
  boxes,
  canEdit,
  onCycle,
}: {
  boxes: V20HealthDamage[];
  canEdit: boolean;
  onCycle: (index: number) => void;
}) {
  return (
    <>
      {V20_HEALTH_LEVELS.map((lvl) => {
        const state = boxes[lvl.index] ?? "none";
        const meta = HEALTH_BOX_GLYPH[state];
        return (
          <div
            key={lvl.index}
            className="flex items-center justify-between text-xs"
          >
            <span className="text-[var(--text-secondary)]">
              {lvl.label}{" "}
              <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                {lvl.penalty !== null
                  ? lvl.penalty === 0
                    ? "(0)"
                    : `(${lvl.penalty})`
                  : ""}
              </span>
            </span>
            <button
              type="button"
              disabled={!canEdit}
              onClick={() => onCycle(lvl.index)}
              aria-label={`${lvl.label} · ${meta.title}`}
              title={meta.title}
              className={cn(
                "font-mono-num flex h-6 w-6 items-center justify-center rounded border text-xs font-bold transition",
                meta.style,
              )}
            >
              {meta.symbol}
            </button>
          </div>
        );
      })}
    </>
  );
}
