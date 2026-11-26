"use client";

import { useParams, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  subscribeCampaign,
  subscribeCampaignMembership,
} from "@/lib/firebase/campaigns";
import type { Campaign, CampaignMember } from "@/lib/v5/types";

interface CampaignContextValue {
  campaign: Campaign;
  member: CampaignMember;
}

const CampaignContext = createContext<CampaignContextValue | null>(null);

export function useCampaign(): CampaignContextValue {
  const ctx = useContext(CampaignContext);
  if (!ctx) {
    throw new Error("useCampaign deve ser usado dentro de /c/[campaignId]");
  }
  return ctx;
}

export default function CampaignLayout({ children }: { children: ReactNode }) {
  const params = useParams<{ campaignId: string }>();
  const campaignId = params.campaignId;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [member, setMember] = useState<CampaignMember | null>(null);
  const [loadedCampaign, setLoadedCampaign] = useState(false);
  const [loadedMember, setLoadedMember] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || !campaignId) return;

    const unsubCamp = subscribeCampaign(
      campaignId,
      (data) => {
        setCampaign(data);
        setLoadedCampaign(true);
      },
      () => {
        setCampaign(null);
        setLoadedCampaign(true);
      }
    );

    const unsubMember = subscribeCampaignMembership(
      campaignId,
      user.uid,
      (data) => {
        setMember(data);
        setLoadedMember(true);
      },
      () => {
        setMember(null);
        setLoadedMember(true);
      }
    );

    return () => {
      unsubCamp();
      unsubMember();
    };
  }, [user, campaignId]);

  useEffect(() => {
    if (loadedCampaign && loadedMember && (!campaign || !member)) {
      router.replace("/campaigns");
    }
  }, [loadedCampaign, loadedMember, campaign, member, router]);

  if (authLoading || !user || !loadedCampaign || !loadedMember || !campaign || !member) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#8a0303] border-t-transparent" />
          <p className="font-display text-xs tracking-widest text-zinc-400 uppercase">
            Abrindo Crônica...
          </p>
        </div>
      </div>
    );
  }

  return (
    <CampaignContext.Provider value={{ campaign, member }}>
      <AppShell campaign={campaign} role={member.role}>
        {children}
      </AppShell>
    </CampaignContext.Provider>
  );
}
