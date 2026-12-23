import type { QuerySnapshot } from "firebase/firestore";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import type { CharacterData } from "@/lib/v5/types";

// One reader per authorized query. Never reuse rows across membership changes.
export function createCharacterRosterReader() {
  let previous: Map<string, CharacterData> | undefined;
  return (snapshot: QuerySnapshot) => {
    if (snapshot.metadata.fromCache) {
      // Firestore's next diff is relative to this skipped snapshot.
      previous = undefined;
      return;
    }
    if (previous) {
      const changes = snapshot.docChanges();
      if (!changes.length) return;
      for (const change of changes) previous.delete(change.doc.id);
    }
    const next = new Map<string, CharacterData>();
    for (const row of snapshot.docs) {
      const character = previous?.get(row.id) ?? {
        ...row.data(), id: row.id, avatarUrl: sanitizeImageUrl(row.get("avatarUrl")),
      } as CharacterData;
      next.set(row.id, character);
    }
    previous = next;
    return [...next.values()].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  };
}
