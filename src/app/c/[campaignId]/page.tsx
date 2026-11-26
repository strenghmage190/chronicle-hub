"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCampaign } from "./layout";

export default function CampaignIndexPage() {
  const { campaign, member } = useCampaign();
  const router = useRouter();

  useEffect(() => {
    if (member.role === "storyteller") {
      router.replace(`/c/${campaign.id}/session`);
    } else {
      router.replace(`/c/${campaign.id}/characters`);
    }
  }, [campaign.id, member.role, router]);

  return null;
}
