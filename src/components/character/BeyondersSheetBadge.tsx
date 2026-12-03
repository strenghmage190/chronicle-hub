"use client";

import { useEffect, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";

import { subscribeBeyondersResources } from "@/lib/firebase/beyondersResources";

type Props = {
  campaignId: string;
  characterId: string;
  ownerId: string;
  field: "vitality" | "pathway";
  className?: string;
};

export function BeyondersSheetBadge(props: Props) {
  const { campaign, member } = useCampaign();
  if (props.campaignId !== campaign.id ||
      (member.uid !== campaign.storytellerId && member.uid !== props.ownerId)) {
    return props.field === "pathway" ? "Beyonders" : null;
  }
  return <LiveBadge key={[campaign.id, props.characterId, props.field].join("/")} {...props} />;
}

function LiveBadge({ campaignId, characterId, field, className }: Props) {
  const fallback = field === "pathway" ? "Beyonders" : null;
  const [label, setLabel] = useState<string | null>(fallback);

  useEffect(() => subscribeBeyondersResources(campaignId, characterId, resources => {
    if (!resources) {
      setLabel(fallback);
      return;
    }
    const { vitality, primaryPathway, sequence } = resources;
    setLabel(field === "vitality"
      ? `Vitalidade ${vitality.current}/${vitality.max}`
      : primaryPathway ? `${primaryPathway} · Sequência ${sequence}` : "Mundano");
  }), [campaignId, characterId, field, fallback]);

  return label ? <span className={className}>{label}</span> : null;
}
