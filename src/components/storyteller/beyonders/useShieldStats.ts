import { useEffect, useState, useSyncExternalStore } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { beyonderResources } from "@/lib/firebase/sessionResources";
import { attachTabHideFlush } from "@/lib/firebase/optimisticWrite";
import {
  shieldCharacterChanges,
  shieldStats,
  type ShieldAgent,
  type ShieldResource,
} from "@/lib/systems/beyondersShield";
import { useToast } from "@/components/ui/ToastProvider";

export function useShieldStats(campaignId: string, id?: string) {
  const path = `campaigns/${campaignId}/characters/${id}/beyonders/sheet`;
  const [snapshot, setSnapshot] = useState<ShieldAgent | null>(null);
  useSyncExternalStore(beyonderResources.subscribe, beyonderResources.revision, beyonderResources.revision);
  const [error, setError] = useState(false);
  useEffect(
    () =>
      id
        ? onSnapshot(
            doc(requireFirebaseDb(), "campaigns", campaignId, "characters", id, "beyonders", "sheet"),
            (snap) => {
              const agent = snap.get("agent") as ShieldAgent | undefined;
              if (agent?.character) beyonderResources.observe(path, agent);
              setSnapshot(agent?.character ? agent : null);
              setError(!agent?.character);
            },
            () => {
              setSnapshot(null);
              setError(true);
            },
          )
        : undefined,
    [campaignId, id, path],
  );
  const agent = snapshot && beyonderResources.view(path, snapshot);
  useEffect(() => {
    const flush = () => beyonderResources.flush(path);
    const detach = attachTabHideFlush(flush);
    return () => {
      detach();
      flush();
    };
  }, [path]);
  const { pushToast } = useToast();
  function adjust(field: ShieldResource, delta: number) {
    if (!snapshot) return;
    beyonderResources.add(
      path,
      snapshot,
      (agent) => ({
        character: { ...agent.character, ...shieldCharacterChanges(agent, field, delta) },
      }),
      () => pushToast({ title: "Não foi possível ajustar a ficha", variant: "error" }),
    );
  }
  return { adjust, agent, stats: agent && shieldStats(agent), snapshot, path, error };
}
