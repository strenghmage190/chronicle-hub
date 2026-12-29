import { Mycelium } from "../character/AssimFieldTheme";
import type { ReactNode } from "react";
import { Compass } from "lucide-react";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { GroupEmblem } from "@/components/rpg/GroupEmblems";
import { getThemeMeta, normalizeCampaignTheme } from "@/lib/systems/catalog";
import { ORDEM_ELEMENT_SYMBOLS, ORDEM_PAPERS } from "@/lib/systems/ordemAssets";
import { WOD_LOGOS } from "@/lib/v5/wodAssets";
import type { Campaign } from "@/lib/v5/types";
import type { GroupSheetData } from "@/lib/systems/groupSheet";

export function GroupHero({ campaign, sheet, label, children }: {
  campaign: Campaign;
  sheet: GroupSheetData;
  label: string;
  children: ReactNode;
}) {
  const system = campaign.system ?? "vtm_v5";
  const vampire = system === "vtm_v5" || system === "vtm_v20";
  const ordem = system === "ordem_paranormal";
  const refuge = system === "assimilacao";
  const fallback = system === "vtm_v20" ? campaign.wallpaperUrl || getThemeMeta(normalizeCampaignTheme(campaign.theme, system)).defaultBackdrop
    : vampire ? "/images/themes/crimson-gothic.jpg"
    : ordem ? "/images/themes/terminal-ecdise.jpg"
    : refuge ? "/images/assimilacao/artes/arte-03.webp"
    : campaign.wallpaperUrl || getThemeMeta(campaign.theme).defaultBackdrop;
  return (
    <header className="group-hero rpg-panel">
      {refuge && <Mycelium />}
      <img className="group-cover" src={sheet.imageUrl || fallback} alt="" />
      {ordem && <img className="group-paper" src={ORDEM_PAPERS[8]} alt="" />}
      {vampire && <WodSymbol src={WOD_LOGOS.vtmAnkh} className="group-watermark" />}
      <div className="group-toolbar">{children}</div>
      <div className="group-signature">
        <span className="group-crest">
          {sheet.imageUrl ? <img src={sheet.imageUrl} alt="" /> : vampire ?
            <WodSymbol src={WOD_LOGOS.vtmAnkh} className="size-10" /> : refuge ?
            <GroupEmblem kind="population" /> : ordem ?
            <img src={ORDEM_ELEMENT_SYMBOLS.Medo} alt="" className="p-2" /> : <Compass aria-hidden="true" className="size-10" />}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-widest">{ordem ? "BASE OPERACIONAL // ORDO REALITAS" : label}</p>
          <h1 className="font-display text-3xl font-bold sm:text-5xl">{sheet.name}</h1>
        </div>
      </div>
    </header>
  );
}
