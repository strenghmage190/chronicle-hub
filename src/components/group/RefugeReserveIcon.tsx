import { Beef, Dna, Droplets, Hammer, Sprout, Trees } from "lucide-react";
import type { RefugioReserveTypeKey } from "@/lib/systems/groupSheet";

export const RESERVE_VISUAL: Record<
  RefugioReserveTypeKey,
  { Icon: typeof Droplets; color: string; short: string }
> = {
  water: { Icon: Droplets, color: "var(--assim-teal, #38bdf8)", short: "Água" },
  plants: { Icon: Sprout, color: "var(--assim-spore, #84cc16)", short: "Plantas" },
  animals: { Icon: Beef, color: "var(--assim-rust, #c44536)", short: "Carne" },
  wood: { Icon: Trees, color: "var(--assim-amber, #d99b26)", short: "Madeira" },
  minerals: { Icon: Hammer, color: "var(--text-secondary)", short: "Sucata" },
  biomass: { Icon: Dna, color: "var(--assim-moss, #52b788)", short: "Biomassa" },
};

export function RefugeReserveIcon({
  reserve,
  size = 14,
}: {
  reserve: RefugioReserveTypeKey;
  size?: number;
}) {
  const { Icon, color } = RESERVE_VISUAL[reserve];
  return <Icon size={size} style={{ color }} className="shrink-0" aria-hidden />;
}

export function RefugeOrganicDivider() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 12"
      className="h-2.5 w-full opacity-55"
      preserveAspectRatio="none"
      fill="none"
    >
      <path
        d="M0 6 H96 C104 6 108 2 114 2 C117 2 119 4 120 6 C121 8 123 10 126 10 C132 10 136 6 144 6 H240"
        stroke="var(--assim-moss, #52b788)"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx="120" cy="6" r="2.2" fill="var(--assim-amber, #d99b26)" fillOpacity="0.8" />
    </svg>
  );
}
