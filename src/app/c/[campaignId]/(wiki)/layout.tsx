"use client";

import { useCallback, type ReactNode } from "react";
import { StudioFullscreen } from "@/components/shared/StudioFullscreen";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { useWorldData, WorldContext } from "@/components/wiki/studio/worldData";

// Keep live data across Wiki sections, never across campaigns, accounts or roles.
export default function WikiLayout({ children }: { children: ReactNode }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  if (!user) return null;
  return (
    <WikiData key={JSON.stringify([campaign.id, user.uid, isStoryteller])}
      campaignId={campaign.id} uid={user.uid} gm={isStoryteller}>
      {children}
    </WikiData>
  );
}

function WikiData({ campaignId, uid, gm, children }: {
  campaignId: string; uid: string; gm: boolean; children: ReactNode;
}) {
  const { pushToast } = useToast();
  const onError = useCallback((error: Error) => {
    pushToast({ title: "Estúdio de mundo", description: formatFirebaseError(error), variant: "error" });
  }, [pushToast]);
  const world = useWorldData(campaignId, gm, uid, onError);
  return (
    <WorldContext.Provider value={world}>
      <StudioFullscreen className="wiki-stage" aria-label="Wiki">{children}</StudioFullscreen>
    </WorldContext.Provider>
  );
}
