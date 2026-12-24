"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { refugeSheetId } from "@/lib/map/refugeMap";
import { TerritoryMapHub } from "./TerritoryMapHub";

const RefugeMapView = dynamic(() => import("./RefugeMapView").then((module) => module.RefugeMapView), {
  loading: () => <p className="p-5" role="status">Carregando planta do Refúgio…</p>,
});

export function CampaignMapView() {
  const { campaign, member, isStoryteller } = useCampaign();
  const searchParams = useSearchParams();
  const sheetId = campaign.system === "assimilacao" ? refugeSheetId(searchParams?.get("map")) : null;
  return sheetId
    ? <RefugeMapView key={`${campaign.id}:${sheetId}`} sheetId={sheetId} />
    : <TerritoryMapHub key={JSON.stringify([campaign.id, campaign.system, member.uid, isStoryteller])} />;
}
