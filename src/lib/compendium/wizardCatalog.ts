"use client";

import { useEffect, useMemo, useState } from "react";
import { mergeCompendiumItems } from "@/lib/compendium/merge";
import { getOfficialCompendiumItems } from "@/lib/compendium/officialCatalog";
import type { CompendiumItem } from "@/lib/compendium/schema";
import { subscribeHomebrewItems, type StoredHomebrewItem } from "@/lib/firebase/homebrew";
import type { CampaignSystem } from "@/lib/systems/types";

export interface FilterWizardCatalogOptions {
  system: CampaignSystem;
  isStoryteller: boolean;
  allowPlayerHomebrew?: boolean;
}

export function filterWizardCompendiumItems(
  official: CompendiumItem[],
  homebrew: CompendiumItem[],
  opts: FilterWizardCatalogOptions
): CompendiumItem[] {
  const playerAllowed = opts.allowPlayerHomebrew !== false;
  const visibleHomebrew = homebrew.filter((item) => {
    if (item.sistema !== opts.system) return false;
    if (opts.isStoryteller) return true;
    return playerAllowed && item.isVisibleToPlayers !== false;
  });

  const systemOfficial = official.filter((item) => item.sistema === opts.system);
  return mergeCompendiumItems(systemOfficial, visibleHomebrew);
}

export function useWizardCatalog(params: {
  campaignId: string;
  system: CampaignSystem;
  isStoryteller: boolean;
  allowPlayerHomebrew?: boolean;
}) {
  const { campaignId, system, isStoryteller, allowPlayerHomebrew } = params;
  const [homebrewItems, setHomebrewItems] = useState<StoredHomebrewItem[]>([]);
  const [loading, setLoading] = useState(true);

  const homebrewAllowed = isStoryteller || allowPlayerHomebrew !== false;

  useEffect(() => {
    if (!campaignId) {
      setHomebrewItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    let unsub: (() => void) | undefined;
    try {
      unsub = subscribeHomebrewItems(
        campaignId,
        (items) => {
          setHomebrewItems(items);
          setLoading(false);
        },
        () => {
          setHomebrewItems([]);
          setLoading(false);
        },
        isStoryteller
      );
    } catch {
      setHomebrewItems([]);
      setLoading(false);
    }

    return () => {
      unsub?.();
    };
  }, [campaignId, isStoryteller]);

  const officialItems = useMemo(() => getOfficialCompendiumItems(system), [system]);

  const items = useMemo(
    () =>
      filterWizardCompendiumItems(officialItems, homebrewItems, {
        system,
        isStoryteller,
        allowPlayerHomebrew,
      }),
    [officialItems, homebrewItems, system, isStoryteller, allowPlayerHomebrew]
  );

  return {
    items,
    officialItems,
    homebrewItems: items.filter((item) => item.origem === "homebrew"),
    loading,
    homebrewAllowed,
  };
}
