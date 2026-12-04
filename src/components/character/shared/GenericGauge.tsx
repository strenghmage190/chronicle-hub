import type {
  GenericResourceBar,
  GenericResourceColor,
} from "@/lib/systems/generic";
import { cn } from "@/lib/utils";
const COLOR_BAR_CLASS: Record<GenericResourceColor, string> = {
  red: "bg-red-600",
  blue: "bg-cyan-500",
  purple: "bg-violet-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
};
export function GenericGauge({ res }: { res: GenericResourceBar }) {
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-zinc-900">
      <div
        className={cn("h-full transition-all", COLOR_BAR_CLASS[res.color])}
        style={{
          width: `${Math.min(100, (res.current / Math.max(1, res.max)) * 100)}%`,
        }}
      />
    </div>
  );
}
