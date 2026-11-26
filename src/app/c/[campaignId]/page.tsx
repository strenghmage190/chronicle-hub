"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";

export default function CampaignIndexPage() {
  const { campaign, isStoryteller } = useCampaign();
  const router = useRouter();

  useEffect(() => {
    if (isStoryteller) {
      router.replace(`/c/${campaign.id}/session`);
    } else {
      router.replace(`/c/${campaign.id}/characters`);
    }
  }, [campaign.id, isStoryteller, router]);

  return null;
}
