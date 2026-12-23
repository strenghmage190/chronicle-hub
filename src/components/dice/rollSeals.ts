import type { CampaignSystem } from "@/lib/systems/types";

export const seals: Record<CampaignSystem, string> = {
  vtm_v5: "M4 5l12 6 12-6-12 23ZM16 4c-1 4-5 8-5 11a5 5 0 0 0 10 0c0-3-4-7-5-11Z",
  vtm_v20: "M3 6h26L16 28ZM7 3l9 17L25 3M10 16l6-6 6 6",
  ordem_paranormal: "M16 2l11 20H5ZM16 30L5 10h22ZM2 16h28M16 8v16",
  assimilacao:
    "M16 29V15M16 22C6 22 4 15 4 10c8 0 12 5 12 12Zm0-4C16 9 21 5 28 5c0 8-5 13-12 13ZM11 26l-5 3m15-6 6 4M10 6l3-3",
  beyonders:
    "M2 16Q16 0 30 16Q16 32 2 16ZM21 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM16 2v4m0 20v4M5 6l3 3m16 14 3 3M5 26l3-3M24 9l3-3",
  etmos: "M18 2 5 18h9l-2 12 15-18H17ZM3 11l5-5m16 20 5-6",
  generic: "M16 2 29 11 24 26 8 26 3 11ZM3 11h26L16 26ZM16 2v9M8 26l8-15 8 15",
};
