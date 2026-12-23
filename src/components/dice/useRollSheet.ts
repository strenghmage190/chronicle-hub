import { useLayoutEffect, useState } from "react";
import { subscribeCharacter } from "@/lib/firebase/characters";
import type { CharacterData } from "@/lib/v5/types";

// subscribeCharacter replays a server-confirmed, user-scoped active subscription
// synchronously. Subscribe before paint without retaining a second sheet cache.
export function useRollSheet(campaignId: string, characterId?: string) {
  const [sheet, setSheet] = useState<CharacterData | null>();
  useLayoutEffect(() => {
    setSheet(undefined);
    if (!characterId) return;
    return subscribeCharacter(campaignId, characterId, setSheet, () => setSheet(null));
  }, [campaignId, characterId]);
  return characterId && sheet?.id === characterId ? sheet : sheet === null ? null : undefined;
}
