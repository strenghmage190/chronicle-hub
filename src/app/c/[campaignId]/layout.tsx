"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useAuth } from "@/components/providers/AuthProvider";
import { CampaignContext } from "@/components/providers/CampaignProvider";
import {
  subscribeCampaign,
  subscribeCampaignMembership,
} from "@/lib/firebase/campaigns";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import type { Campaign, CampaignMember } from "@/lib/v5/types";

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

  const effectiveMember: CampaignMember | null =
    member ??
    (campaign && user && campaign.storytellerId === user.uid
      ? {
          uid: user.uid,
          displayName:
            user.displayName?.trim() ||
            user.email?.split("@")[0]?.trim() ||
            "Mestre",
          email: user.email ?? "",
          role: "storyteller",
        }
      : null);

  useEffect(() => {
    if (loadedCampaign && loadedMember && (!campaign || !effectiveMember)) {
      router.replace("/campaigns");
    }
  }, [loadedCampaign, loadedMember, campaign, effectiveMember, router]);

  if (
    authLoading ||
    !user ||
    !loadedCampaign ||
    !loadedMember ||
    !campaign ||
    !effectiveMember
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-base)]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            Carregando campanha...
          </p>
        </div>
      </div>
    );
  }

  const isStoryteller = isCampaignStoryteller(campaign, effectiveMember, user.uid);

  return (
    <CampaignContext.Provider
      value={{ campaign, member: effectiveMember, isStoryteller }}
    >
      <AppShell campaign={campaign} member={effectiveMember}>
        {children}
      </AppShell>
    </CampaignContext.Provider>
  );
}
