import { useEffect, useState } from "react";

export function useCampaignTour(uid: string, campaignId: string, storyteller: boolean, pathname: string, creating: boolean) {
  const [running, setRunning] = useState(false);
  const key = `chronicle:campaign-tour:v1:${uid}`;

  useEffect(() => {
    if (creating) return;
    try {
      if (!localStorage.getItem(key)) setRunning(true);
    } catch {
      // Without storage the tour stays available from the menu.
    }
  }, [creating, key]);

  useEffect(() => {
    if (!running) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    const finish = () => setRunning(false);
    const viewport = window.matchMedia("(max-width: 767px)");
    viewport.addEventListener("change", finish);
    import("./startCampaignTour").then(({ startCampaignTour }) => {
      if (cancelled) return;
      stop = startCampaignTour(viewport.matches, storyteller, finish);
      if (!stop) return finish();
      try { localStorage.setItem(key, "1"); } catch { /* Optional storage. */ }
    }).catch(finish);
    return () => {
      cancelled = true;
      viewport.removeEventListener("change", finish);
      stop?.();
    };
  }, [running, key, campaignId, storyteller, pathname]);

  return { running, setRunning };
}
