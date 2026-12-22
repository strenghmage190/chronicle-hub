"use client";

import { NightHub } from "@/components/v5/NightHub";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PlayerChronicleHome } from "@/components/chronicle/PlayerChronicleHome";
import { useCampaign } from "@/components/providers/CampaignProvider";

export default function CampaignIndexPage() {
  const { campaign, isStoryteller } = useCampaign();
  const router = useRouter();

  const night = (campaign.system ?? "vtm_v5")==="vtm_v5";
  useEffect(() => {
    if (isStoryteller && !night) {
      router.replace(`/c/${campaign.id}/session`);
    }
  }, [campaign.id, isStoryteller, router, night]);

  if (isStoryteller) return night ? <NightHub key={campaign.id}/> : null;
  return <PlayerChronicleHome />;
}
