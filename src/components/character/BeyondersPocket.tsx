"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { ResourceAdjust } from "@/components/ui/ResourceAdjust";
import { useToast } from "@/components/ui/ToastProvider";
import {
  shieldCharacterChanges,
  shieldStats,
  type ShieldAgent,
} from "@/lib/systems/beyondersShield";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { beyonderResources } from "@/lib/firebase/sessionResources";

const labels = {
  vitality: "Vitalidade",
  spirituality: "Espiritualidade",
  willpower: "Vontade",
};
export default function BeyondersPocket({ path }: { path: string }) {
  const [agent, setAgent] = useState<ShieldAgent | null>();
  const { pushToast } = useToast();
  useSyncExternalStore(
    beyonderResources.subscribe,
    beyonderResources.revision,
    beyonderResources.revision,
  );
  useEffect(() => {
    const stop = onSnapshot(
      doc(requireFirebaseDb(), path),
      { includeMetadataChanges: true },
      (snapshot) => {
        if (snapshot.metadata.fromCache) return;
        const data = snapshot.data()?.agent;
        if (!data?.character) return setAgent(null);
        beyonderResources.observe(path, data);
        setAgent(data);
      },
      () => setAgent(null),
    );
    return () => {
      stop();
      beyonderResources.flush(path);
    };
  }, [path]);
  if (!agent)
    return (
      <p>{agent === null ? "Ficha indisponível." : "Consultando ficha…"}</p>
    );
  const stats = shieldStats(beyonderResources.view(path, agent));
  return (
    <div className="grid gap-3">
      <p>{stats.mundane ? "Mundano" : "Sequência " + stats.sequence}</p>
      {(Object.keys(labels) as (keyof typeof labels)[]).map((field) => (
        <ResourceAdjust
          key={field}
          label={labels[field]}
          current={stats.values[field]}
          max={stats.max[field]}
          onDelta={(d) =>
            beyonderResources.add(
              path,
              agent,
              (current) => ({
                character: {
                  ...current.character,
                  ...shieldCharacterChanges(current, field, d),
                },
              }),
              () =>
                pushToast({
                  title: "Não foi possível ajustar a ficha.",
                  variant: "error",
                }),
            )
          }
        />
      ))}
    </div>
  );
}
