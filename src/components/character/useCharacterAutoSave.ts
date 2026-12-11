import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { createCharacterSaveQueue } from "./characterSaveQueue";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { updateCharacter } from "@/lib/firebase/characters";
import { attachTabHideFlush } from "@/lib/firebase/optimisticWrite";
import type { CharacterData } from "@/lib/v5/types";

interface ToastPayload {
  title: string;
  description?: string;
  variant: "info" | "success" | "error" | "blood" | "xp";
}

interface UseCharacterAutoSaveOptions {
  campaignId: string;
  characterId: string | undefined;
  canEdit: boolean;
  currentSystemData?: Record<string, unknown>;
  onOptimisticPatch: (patch: Partial<CharacterData>) => void;
  pushToast: (toast: ToastPayload) => void;
  debounceMs?: number;
}

/**
 * Shared debounced character autosave hook that flushes pending patches on
 * unmount and tab hide so edits are never dropped when switching tabs.
 */
export function useCharacterAutoSave({
  campaignId,
  characterId,
  canEdit,
  currentSystemData,
  onOptimisticPatch,
  pushToast,
  debounceMs = 250,
}: UseCharacterAutoSaveOptions) {
  const queue = useMemo(() => createCharacterSaveQueue(async patch => {
    if (!characterId) throw new Error("Ficha indisponível");
    try {
      await updateCharacter(campaignId, characterId, patch);
    } catch (error) {
      pushToast({ title: "Falha ao salvar alteração", description: formatFirebaseError(error), variant: "error" });
      throw error;
    }
  }), [campaignId, characterId, pushToast]);
  const saveState = useSyncExternalStore(queue.subscribe, queue.getState, queue.getState);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<Partial<CharacterData>>({});
  const latestSystemDataRef = useRef<Record<string, unknown> | undefined>(currentSystemData);
  latestSystemDataRef.current = currentSystemData;

  const flushPending = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    void queue.flush();
  }, [queue]);

  useEffect(() => {
    const detach = attachTabHideFlush(flushPending);
    return () => {
      detach();
      flushPending();
    };
  }, [flushPending]);

  const queuePatch = useCallback(
    (patch: Partial<CharacterData>, immediate = false) => {
      if (!characterId || !canEdit) return;
      const { systemData: nextSysData, ...restPatch } = patch;
      const changed: Record<string, unknown> = {};
      if (nextSysData && typeof nextSysData === "object") {
        const prevSys = latestSystemDataRef.current ?? {};
        const nextSys = nextSysData as Record<string, unknown>;
        for (const key of Object.keys(nextSys)) {
          if (nextSys[key] !== prevSys[key]) {
            changed[key] = nextSys[key];
          }
        }
        latestSystemDataRef.current = nextSys;
      }
      onOptimisticPatch(patch);
      if (!Object.keys(restPatch).length && !Object.keys(changed).length) return;
      queue.add({ ...restPatch, ...(Object.keys(changed).length > 0 && { systemDataPatch: changed }) });

      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      if (immediate) {
        flushPending();
      } else {
        timerRef.current = setTimeout(flushPending, debounceMs);
      }
    },
    [canEdit, characterId, debounceMs, flushPending, onOptimisticPatch, queue]
  );

  return { saveState, queuePatch, flushPending, overlay: queue.overlay, pendingRef };
}
