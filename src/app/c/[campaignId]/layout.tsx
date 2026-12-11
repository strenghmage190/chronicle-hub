"use client";

import "../../../../packages/beyonders-sheet/styles/css/novo/styles/index.css";
// Load scene styles with the campaign, before the client-only wizard is opened.
import "../../../../packages/beyonders-sheet/components/pages/ritual-typography.css";
import "@/components/character/wizard/blood-ritual.css";
import "@/components/character/wizard/clan-altar.css";
import "@/components/character/wizard/night-portals.css";
import "@/components/character/wizard/blood-web.css";
import "@/components/character/wizard/hunt-archive.css";
import "@/components/character/wizard/blood-allocation.css";
import "@/components/character/wizard/specialty-bench.css";
import "@/components/character/wizard/ritual-studio.css";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useAuth } from "@/components/providers/AuthProvider";
import { CampaignContext } from "@/components/providers/CampaignProvider";
import {
  subscribeCampaign,
  subscribeCampaignMembership,
} from "@/lib/firebase/campaigns";
import { getSystemMeta } from "@/lib/systems/catalog";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import type { Campaign, CampaignMember } from "@/lib/v5/types";

const SECTION_TITLES: Record<string, string> = {
  session: "Escudo do Mestre",
  characters: "Fichas",
  npcs: "NPCs",
  locations: "Locais",
  relations: "Relações",
  diary: "Timeline & Sessões",
  documents: "Documentos",
  board: "Quadro Ecdise",
  map: "Mapa de Territórios",
};

function CampaignTitleSync({ campaign }: { campaign: Campaign }) {
  const pathname = usePathname() ?? "";

  useEffect(() => {
    const base = `/c/${campaign.id}`;
    const inCampaign = pathname === base || pathname.startsWith(`${base}/`);
    const rest = inCampaign
      ? pathname.slice(base.length).split("/").filter(Boolean)
      : [];
    const section = rest[0];

    let label = section ? SECTION_TITLES[section] : undefined;
    if (section === "factions") {
      label = getSystemMeta(campaign.system).factionLabel;
    }
    if (section === "characters" && rest.length > 1) {
      label = rest[1] === "new" ? "Criação de Personagem" : "Ficha de Personagem";
    }

    document.title = label
      ? `${label} · ${campaign.name} · Chronicle Hub`
      : `${campaign.name} · Chronicle Hub`;
  }, [campaign.id, campaign.name, campaign.system, pathname]);

  return null;
}

export default function CampaignLayout({ children }: { children: ReactNode }) {
  const params = useParams<{ campaignId: string }>();
  const campaignId = params?.campaignId ?? "";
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

  // Remember the last opened campaign for the lobby's "continue" spotlight.
  useEffect(() => {
    if (!campaign) return;
    try {
      localStorage.setItem("chronicle-hub:last-campaign", campaign.id);
    } catch {
      /* storage unavailable */
    }
  }, [campaign]);

  const effectiveMember: CampaignMember | null = useMemo(() => {
    if (member) return member;
    if (campaign && user && campaign.storytellerId === user.uid) {
      return {
        uid: user.uid,
        displayName:
          user.displayName?.trim() ||
          user.email?.split("@")[0]?.trim() ||
          "Mestre",
        email: user.email ?? "",
        role: "storyteller",
      };
    }
    return null;
  }, [member, campaign, user]);

  useEffect(() => {
    if (loadedCampaign && loadedMember && (!campaign || !effectiveMember)) {
      router.replace("/campaigns");
    }
  }, [loadedCampaign, loadedMember, campaign, effectiveMember, router]);

  const isStoryteller =
    campaign && effectiveMember
      ? isCampaignStoryteller(campaign, effectiveMember, user?.uid)
      : false;

  // Idle-prefetch main sidebar routes once campaign context is ready
  useEffect(() => {
    if (!campaign || !effectiveMember) return;
    const base = `/c/${campaign.id}`;
    const routes = [
      isStoryteller ? `${base}/session` : base,
      `${base}/characters`,
      `${base}/npcs`,
      `${base}/factions`,
      `${base}/locations`,
      `${base}/map`,
      `${base}/relations`,
      `${base}/diary`,
      `${base}/documents`,
    ];

    const prefetchAll = () => {
      for (const route of routes) {
        router.prefetch(route);
      }
    };

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(prefetchAll, { timeout: 1500 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timer = setTimeout(prefetchAll, 400);
    return () => clearTimeout(timer);
  }, [campaign, effectiveMember, isStoryteller, router]);

  const contextValue = useMemo(
    () =>
      campaign && effectiveMember
        ? { campaign, member: effectiveMember, isStoryteller }
        : null,
    [campaign, effectiveMember, isStoryteller]
  );

  if (
    authLoading ||
    !user ||
    !loadedCampaign ||
    !loadedMember ||
    !campaign ||
    !effectiveMember ||
    !contextValue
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

  return (
    <CampaignContext.Provider value={contextValue}>
      <CampaignTitleSync campaign={campaign} />
      <AppShell campaign={campaign} member={effectiveMember}>
        {children}
      </AppShell>
    </CampaignContext.Provider>
  );
}
