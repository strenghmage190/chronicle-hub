"use client";

import { createContext, useContext } from "react";
import type { Campaign, CampaignMember } from "@/lib/v5/types";

export interface CampaignContextValue {
  campaign: Campaign;
  member: CampaignMember;
  isStoryteller: boolean;
}

export const CampaignContext = createContext<CampaignContextValue | null>(null);

export function useCampaign(): CampaignContextValue {
  const ctx = useContext(CampaignContext);
  if (!ctx) {
    throw new Error("useCampaign deve ser usado dentro de /c/[campaignId]");
  }
  return ctx;
}

export function useOptionalCampaign(): CampaignContextValue | null {
  return useContext(CampaignContext);
}
