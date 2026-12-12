"use client";

import { useEffect, useState } from "react";
import type { CompendiumItem } from "@/lib/compendium/schema";
import type { CampaignSystem } from "@/lib/systems/types";

const ASYNC_CACHE: Partial<Record<CampaignSystem, CompendiumItem[]>> = {};
const IN_FLIGHT: Partial<Record<CampaignSystem, Promise<CompendiumItem[]>>> = {};
const EMPTY_ITEMS: CompendiumItem[] = [];

/**
 * Dynamically loads the official Compendium catalog for a single system on demand.
 * Keeps ~2.5 MB of JSON catalogs out of initial route bundles.
 */
export async function loadOfficialCompendiumItems(
  system: CampaignSystem
): Promise<CompendiumItem[]> {
  const cached = ASYNC_CACHE[system];
  if (cached) return cached;

  const existing = IN_FLIGHT[system];
  if (existing) return existing;

  const promise = (async () => {
    const [{ equipmentCatalog }, systemItems] = await Promise.all([
      import("./arsenalCatalog"),
      (async (): Promise<CompendiumItem[]> => {
        if (system === "vtm_v5") {
          return (await import("./systems/vtmV5")).buildV5OfficialItems();
        }
        if (system === "ordem_paranormal") {
          return (await import("./systems/ordem")).buildOrdemOfficialItems();
        }
        if (system === "vtm_v20") {
          return (await import("./systems/vtmV20")).buildV20OfficialItems();
        }
        if (system === "etmos") return (await import("./systems/etmos")).buildEtmosItems();
        if (system === "assimilacao") {
          return (await import("./systems/assimilacao")).buildAssimilacaoOfficialItems();
        }
        return [];
      })(),
    ]);

    const merged = [...systemItems, ...equipmentCatalog(system)];
    ASYNC_CACHE[system] = merged;
    return merged;
  })().finally(() => { delete IN_FLIGHT[system]; });

  IN_FLIGHT[system] = promise;
  return promise;
}

export function getCachedOfficialCompendiumItems(
  system: CampaignSystem
): CompendiumItem[] | undefined {
  return ASYNC_CACHE[system];
}

export function useOfficialCatalog(system: CampaignSystem, enabled = true) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    system: CampaignSystem; attempt: number; failed: boolean;
  } | null>(null);
  const cached = enabled ? ASYNC_CACHE[system] : undefined;

  useEffect(() => {
    if (!enabled || cached) return;
    let active = true;
    const finish = (failed: boolean) => {
      if (active) setResult({ system, attempt, failed });
    };
    void loadOfficialCompendiumItems(system).then(() => finish(false), () => finish(true));
    return () => { active = false; };
  }, [enabled, system, attempt, cached]);

  const failed = enabled && !cached && result?.system === system && result.attempt === attempt && result.failed;
  return {
    items: cached ?? EMPTY_ITEMS,
    loading: enabled && !cached && !failed,
    failed,
    retry: () => setAttempt(n => n + 1),
  };
}

export function useOfficialCompendiumItems(system: CampaignSystem, enabled = true) {
  return useOfficialCatalog(system, enabled).items;
}
