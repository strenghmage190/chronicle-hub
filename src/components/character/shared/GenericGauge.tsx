import type {
  GenericResourceBar,
  GenericResourceColor,
} from "@/lib/systems/generic";
import { ResourceFill } from "@/components/ui/ResourceFill";

const COLOR_BAR_CLASS: Record<GenericResourceColor, string> = {
  red: "bg-red-600",
  blue: "bg-cyan-500",
  purple: "bg-violet-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
};
export function GenericGauge({ res }: { res: GenericResourceBar }) {
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-zinc-900" role="progressbar" aria-label={res.label}
      aria-valuemin={0} aria-valuemax={Math.max(1, res.max)} aria-valuenow={Math.max(0, Math.min(res.current, res.max))}>
      <ResourceFill current={res.current} max={res.max} className={COLOR_BAR_CLASS[res.color]} />
    </div>
  );
}
