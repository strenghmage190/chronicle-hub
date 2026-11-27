"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PlayerChronicleHome } from "@/components/chronicle/PlayerChronicleHome";
import { useCampaign } from "@/components/providers/CampaignProvider";

export default function CampaignIndexPage() {
  const { campaign, isStoryteller } = useCampaign();
  const router = useRouter();

  useEffect(() => {
    if (isStoryteller) {
      router.replace(`/c/${campaign.id}/session`);
    }
  }, [campaign.id, isStoryteller, router]);

  if (isStoryteller) return null;
  return <PlayerChronicleHome />;
}
