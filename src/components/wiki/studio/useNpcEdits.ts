import { registerCampaignEditor } from "@/lib/firebase/pendingCampaignWrites";
import { useEffect, useSyncExternalStore } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/config";
import { adjustNpcEnemyHp, saveNpcStatblock } from "@/lib/firebase/npcStatblocks";
import type { NpcEnemyStatblock as Block } from "@/lib/v5/types";
import { adjustEnemyTrack, type EnemyTrack } from "@/lib/wiki/enemies";
import { npcChanges, previewNpcChanges } from "@/lib/wiki/npcEdits";

import { NpcSaveQueue, type NpcSave } from "@/lib/wiki/npcSaveQueue";

const saves = new NpcSaveQueue();

export function useNpcEdits(campaign: string, npc: string, snapshot: Block | null | undefined) {
  const uid = useAuth().user?.uid;
  const { pushToast } = useToast();
  const key = JSON.stringify([uid, campaign, npc]);
  useEffect(() => registerCampaignEditor(campaign, () => saves.settled(key)), [campaign, key]);
  const pending = useSyncExternalStore(saves.subscribe, () => saves.pending(key), () => saves.empty);
  const block = pending.reduce<Block | null>((value, job) => job.preview(value), snapshot ?? null);

  function enqueue(preview: NpcSave["preview"], write: NpcSave["write"]) {
    const active = () => uid && getFirebaseAuth()?.currentUser?.uid === uid;
    saves.enqueue(key, {
      preview,
      async write() {
        if (active()) await write();
      },
      onError(error) {
        if (active()) pushToast({
          variant: "error",
          title: "Alteração da ficha não salva",
          description: formatFirebaseError(error),
        });
      },
    });
  }

  function save(draft: Block, original: Block | null) {
    const changes = original && npcChanges(original, draft);
    if (changes && !changes.ratings.size && !Object.keys(changes.fields).length) return;
    enqueue(current => changes ? current && previewNpcChanges(current, changes) : draft,
      () => saveNpcStatblock(campaign, npc, draft, original));
  }

  function adjust(track: EnemyTrack, delta: number) {
    if (!block) return;
    // Overlay absolute values so an incoming snapshot cannot count a click twice.
    const fields = adjustEnemyTrack(block, track, delta);
    enqueue(current => current && { ...current, ...fields },
      () => adjustNpcEnemyHp(campaign, npc, track, delta));
  }

  return { block, save, adjust, pending: pending.length };
}
