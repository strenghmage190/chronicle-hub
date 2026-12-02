import { useCallback, useEffect, useRef, useState } from "react";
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
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<Partial<CharacterData>>({});
  const pendingSystemRef = useRef<Record<string, unknown>>({});
  const latestSystemDataRef = useRef<Record<string, unknown> | undefined>(currentSystemData);
  latestSystemDataRef.current = currentSystemData;

  const flushPending = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!characterId) return;
    const keys = Object.keys(pendingRef.current);
    const sysKeys = Object.keys(pendingSystemRef.current);
    if (keys.length === 0 && sysKeys.length === 0) return;

    const toSave = {
      ...pendingRef.current,
      ...(sysKeys.length > 0 ? { systemDataPatch: { ...pendingSystemRef.current } } : {}),
    };
    pendingRef.current = {};
    pendingSystemRef.current = {};

    void updateCharacter(campaignId, characterId, toSave)
      .then(() => {
        setSaveState("saved");
        if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
        idleTimerRef.current = setTimeout(() => setSaveState("idle"), 1500);
      })
      .catch((err) => {
        setSaveState("idle");
        pushToast({
          title: "Falha ao salvar alteração",
          description: formatFirebaseError(err),
          variant: "error",
        });
      });
  }, [campaignId, characterId, pushToast]);

  useEffect(() => {
    const detach = attachTabHideFlush(flushPending);
    return () => {
      detach();
      flushPending();
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };
  }, [flushPending]);

  const queuePatch = useCallback(
    (patch: Partial<CharacterData>, immediate = false) => {
      if (!characterId || !canEdit) return;
      const { systemData: nextSysData, ...restPatch } = patch;
      if (nextSysData && typeof nextSysData === "object") {
        const prevSys = latestSystemDataRef.current ?? {};
        const nextSys = nextSysData as Record<string, unknown>;
        for (const key of Object.keys(nextSys)) {
          if (nextSys[key] !== prevSys[key]) {
            pendingSystemRef.current[key] = nextSys[key];
          }
        }
        latestSystemDataRef.current = nextSys;
      }
      onOptimisticPatch(patch);
      pendingRef.current = { ...pendingRef.current, ...restPatch };
      setSaveState("saving");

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
    [canEdit, characterId, debounceMs, flushPending, onOptimisticPatch]
  );

  return { saveState, queuePatch, flushPending, pendingRef };
}
