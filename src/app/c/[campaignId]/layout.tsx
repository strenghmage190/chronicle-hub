"use client";

import "@/components/storyteller/beyonders/shield-folio.css";
import "@/styles/compendium-arsenal.css";
import "@/styles/lotm-arena.css";
import "@/styles/assim-campaign.css";
import "@/styles/etmos-sheet.css";
import "@/styles/etmos-controls.css";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ReadingMemory } from "@/components/layout/ReadingMemory";
import { LoadFailure } from "@/components/layout/SectionLoading";
import CampaignLoading from "./loading";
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
  compendium: "Compêndio",
  npcs: "NPCs",
  locations: "Locais",
  relations: "Relações",
  diary: "Diário",
  group: "Grupo",
  calendar: "Calendário",
  quill: "Quill",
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
  const { user } = useAuth();
  return (
    <CampaignSession key={JSON.stringify([campaignId, user?.uid])} campaignId={campaignId}>
      {children}
    </CampaignSession>
  );
}

function CampaignSession({ children, campaignId }: { children: ReactNode; campaignId: string }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [member, setMember] = useState<CampaignMember | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loadedCampaign, setLoadedCampaign] = useState(false);
  const [loadedMember, setLoadedMember] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      const { pathname, search, hash } = window.location;
      router.replace("/login?next=" + encodeURIComponent(pathname + search + hash));
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || !campaignId) return;

    function onError(error: Error) {
      if ("code" in error && error.code === "permission-denied") {
        router.replace("/campaigns");
      } else {
        setFailed(true);
      }
    }

    const unsubCamp = subscribeCampaign(
      campaignId,
      (data) => {
        setCampaign(data);
        setLoadedCampaign(true);
      },
      onError
    );

    const unsubMember = subscribeCampaignMembership(
      campaignId,
      user.uid,
      (data) => {
        setMember(data);
        setLoadedMember(true);
      },
      onError
    );

    return () => {
      unsubCamp();
      unsubMember();
    };
  }, [user, campaignId, attempt, router]);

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

  const contextValue = useMemo(
    () =>
      campaign && effectiveMember
        ? { campaign, member: effectiveMember, isStoryteller }
        : null,
    [campaign, effectiveMember, isStoryteller]
  );

  if (failed) {
    return <LoadFailure message="Não foi possível abrir a campanha." retry={() => {
      setLoadedCampaign(false);
      setLoadedMember(false);
      setFailed(false);
      setAttempt(value => value + 1);
    }} />;
  }

  if (
    !campaign ||
    !effectiveMember ||
    !contextValue ||
    !loadedCampaign || !loadedMember || authLoading
  ) {
    return (
      <div className="flex min-h-dvh flex-col bg-[var(--bg-base)] text-[var(--text-secondary)] md:flex-row">
        <div aria-hidden className="flex h-16 items-center gap-3 border-[var(--border)] bg-[var(--bg-sidebar)] p-4 md:h-screen md:w-[264px] md:flex-col md:items-stretch md:border-r">
          <div className="size-10 rounded-lg bg-[var(--border)]" />
          <div className="h-4 w-32 rounded bg-[var(--border)]" />
          <div className="mt-6 hidden space-y-5 md:block">
            {[1, 2, 3, 4, 5, 6].map(n => <div key={n} className="h-5 rounded bg-[var(--border)] even:w-3/4" />)}
          </div>
        </div>
        <div className="min-w-0 flex-1"><CampaignLoading /></div>
      </div>
    );
  }

  return (
    <CampaignContext.Provider value={contextValue}>
      <CampaignTitleSync campaign={campaign} />
      <AppShell campaign={campaign} member={effectiveMember}>
        <ReadingMemory key={JSON.stringify([campaign.system, effectiveMember.role, isStoryteller])}>
          {children}
        </ReadingMemory>
      </AppShell>
    </CampaignContext.Provider>
  );
}
