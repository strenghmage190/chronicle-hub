"use client";

import dynamic from "next/dynamic";

const NightHub = dynamic(() => import("@/components/v5/NightHub").then(m => m.NightHub));
import { useRouter } from "next/navigation";
import { useEffect } from "react";
const PlayerChronicleHome = dynamic(() => import("@/components/chronicle/PlayerChronicleHome").then(m => m.PlayerChronicleHome));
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
