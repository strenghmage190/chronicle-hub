"use client";

import { useEffect, useMemo, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { mergeCompendiumItems } from "@/lib/compendium/merge";
import { useOfficialCompendiumItems } from "@/lib/compendium/officialCatalogAsync";
import type { CompendiumItem } from "@/lib/compendium/schema";
import { subscribeHomebrewItems } from "@/lib/firebase/homebrew";
import type { CampaignSystem } from "@/lib/systems/types";

export function useSheetCompendium(system: CampaignSystem, open: boolean) {
  const { campaign, isStoryteller } = useCampaign();
  const { pushToast } = useToast();
  const scope = JSON.stringify([campaign.id, isStoryteller]);
  const [snapshot, setSnapshot] = useState<{ scope: string; items: CompendiumItem[] }>();
  useEffect(() => {
    if (!open) return;
    return subscribeHomebrewItems(campaign.id, items => setSnapshot({ scope, items }),
      description => pushToast({ title: "Compêndio", description, variant: "error" }), isStoryteller);
  }, [campaign.id, isStoryteller, open, pushToast, scope]);

  const officialItems = useOfficialCompendiumItems(system, open);

  return useMemo(() => open ? mergeCompendiumItems(officialItems,
    snapshot?.scope === scope ? snapshot.items.filter(item => item.sistema === system) : []
  ) : [], [officialItems, open, scope, snapshot, system]);
}
