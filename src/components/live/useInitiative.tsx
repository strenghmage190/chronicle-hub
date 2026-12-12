"use client";
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import {
  subscribeInitiativeState,
  saveInitiativeState,
  readInitiativeState,
  initiativeData,
} from "@/lib/firebase/live";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { useToast } from "@/components/ui/ToastProvider";
import { initiativeQueue } from "./initiativeQueue";

const Shared = createContext<ReturnType<typeof useQueue> | null>(null);

function canonical(scene: Parameters<typeof initiativeData>[0]) {
  return JSON.stringify(initiativeData(scene), (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  );
}

function useQueue(cid: string) {
  const { pushToast } = useToast();
  const queue = useMemo(
    () =>
      initiativeQueue(
        (next, base) => saveInitiativeState(cid, next, base),
        () => readInitiativeState(cid),
        (a, b) => canonical(a) === canonical(b),
        (e) =>
          pushToast({
            title: "Confira a iniciativa. Alterações pendentes não confirmadas.",
            description: e instanceof Error && !("code" in e) ? e.message : formatFirebaseError(e),
            variant: "error",
          }),
      ),
    [cid, pushToast],
  );
  const subscribe = useMemo(() => {
    let stop: (() => void) | undefined;
    let count = 0;
    return (notify: () => void) => {
      const remove = queue.subscribe(notify);
      if (!count++)
        stop = subscribeInitiativeState(cid, queue.receive, (e) =>
          pushToast({
            title: "Falha ao carregar iniciativa",
            description: formatFirebaseError(e),
            variant: "error",
          }),
        );
      return () => {
        remove();
        if (!--count) stop?.();
      };
    };
  }, [cid, queue, pushToast]);
  return useMemo(() => ({ ...queue, subscribe }), [queue, subscribe]);
}

export function InitiativeProvider({ cid, children }: { cid: string; children: ReactNode }) {
  const queue = useQueue(cid);
  return <Shared.Provider value={queue}>{children}</Shared.Provider>;
}

export function useInitiative(cid: string) {
  const local = useQueue(cid);
  const shared = useContext(Shared);
  const queue = shared ?? local;
  return { ...useSyncExternalStore(queue.subscribe, queue.snapshot, queue.snapshot), save: queue.save };
}
