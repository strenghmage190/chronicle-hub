import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { type Patch, createCharacterSaveQueue } from "./characterSaveQueue";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { updateCharacter } from "@/lib/firebase/characters";
import { attachTabHideFlush } from "@/lib/firebase/optimisticWrite";
import { registerCampaignEditor } from "@/lib/firebase/pendingCampaignWrites";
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
  const { saveState, flushPending, overlay, enqueue, discard } = useCharacterWrites(
    campaignId,
    characterId,
    pushToast,
    debounceMs,
  );
  const latestSystemDataRef = useRef<Record<string, unknown> | undefined>(currentSystemData);
  latestSystemDataRef.current = currentSystemData;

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
      enqueue(
        { ...restPatch, ...(Object.keys(changed).length > 0 && { systemDataPatch: changed }) },
        immediate,
      );
    },
    [canEdit, characterId, enqueue, onOptimisticPatch],
  );

  return { saveState, queuePatch, flushPending, overlay, discard };
}

export function useCharacterWrites(
  campaignId: string,
  characterId: string | undefined,
  pushToast: UseCharacterAutoSaveOptions["pushToast"],
  debounceMs = 250,
) {
  const queue = useMemo(
    () =>
      createCharacterSaveQueue(async (patch) => {
        if (!characterId) throw new Error("Ficha indisponível");
        try {
          await updateCharacter(campaignId, characterId, patch);
        } catch (error) {
          pushToast({
            title: "Falha ao salvar alteração",
            description: formatFirebaseError(error),
            variant: "error",
          });
          throw error;
        }
      }),
    [campaignId, characterId, pushToast],
  );
  const saveState = useSyncExternalStore(queue.subscribe, queue.getState, queue.getState);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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

  useEffect(() => registerCampaignEditor(campaignId, async () => {
    flushPending();
    await queue.settled();
  }), [campaignId, flushPending, queue]);

  const enqueue = useCallback(
    (patch: Patch, immediate = false) => {
      if (!Object.keys(patch).length) return;
      queue.add(patch);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (immediate) flushPending();
      else timerRef.current = setTimeout(flushPending, debounceMs);
    },
    [queue, flushPending, debounceMs],
  );
  return { saveState, enqueue, flushPending, overlay: queue.overlay, discard: queue.discard };
}
