import { doc, onSnapshot, serverTimestamp, updateDoc, type Unsubscribe } from "firebase/firestore";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import type { CharacterData } from "@/lib/v5/types";
import { getFirebaseAuth, getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCampaign, subscribeCampaignMembership } from "./campaigns";
import { visibleCharacters } from "./visibleCharacters";
import { createCharacterRosterReader } from "./characterRoster";
import { subscribeCached } from "./liveStore";
import { countKey, rememberCharacterCount } from "./characterCountCache";

export function subscribeCampaignCharacters(
  campaignId: string,
  onData: (characters: CharacterData[]) => void,
  onError?: (err: Error) => void,
  includeMemorials = false,
): Unsubscribe {
  const db = getFirebaseDb();
  const uid = getFirebaseAuth()?.currentUser?.uid;
  if (!db || !uid) {
    onData([]);
    return () => {};
  }

  return subscribeCached<CharacterData[]>(
    JSON.stringify(["characters", campaignId, uid]),
    (emit, fail) => {
      let stop: Unsubscribe | undefined;
      let master: boolean | undefined;
      let primary: boolean | undefined;
      let delegated: boolean | undefined;
      let generation = 0;
      const error = (err: Error) => {
        emit([]);
        fail(err);
      };
      function refresh() {
        if (!db || !uid || primary === undefined || delegated === undefined || master === (primary || delegated)) return;
        master = primary || delegated;
        const key = countKey(campaignId, uid, master);
        const current = ++generation;
        if (stop) { stop(); emit([]); }
        const readRoster = createCharacterRosterReader();
        stop = onSnapshot(visibleCharacters(db, campaignId, uid, master),
          { includeMetadataChanges: true },
          snap => {
            if (generation !== current) return;
            const items = readRoster(snap);
            if (!items) return;
            rememberCharacterCount(key, items.length);
            emit(items);
          },
          err => { if (generation === current) error(err); });
      }
      const campaign = subscribeCampaign(campaignId, row => {
        primary = row?.storytellerId === uid;
        refresh();
      }, error);
      const membership = subscribeCampaignMembership(campaignId, uid, row => {
        delegated = row?.role === "storyteller";
        refresh();
      }, error);
      return () => { generation++; stop?.(); campaign(); membership(); };
    },
    includeMemorials ? onData : items => onData(items.filter(c => !c.assimilationMemorialAt)),
    onError, 0
  );
}

export function subscribeCharacter(
  campaignId: string,
  characterId: string,
  onData: (character: CharacterData | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  const uid = getFirebaseAuth()?.currentUser?.uid;
  if (!db || !uid) {
    onData(null);
    return () => {};
  }
  return subscribeCached<CharacterData | null>(
    JSON.stringify(["character", campaignId, characterId, uid]),
    (emit, fail) => onSnapshot(
      doc(db, "campaigns", campaignId, "characters", characterId),
      { includeMetadataChanges: true },
      snap => {
        if (snap.metadata.fromCache) return;
        emit(snap.exists() ? {
          ...snap.data(), id: snap.id, avatarUrl: sanitizeImageUrl(snap.get("avatarUrl")),
        } as CharacterData : null);
      },
      err => { emit(null); fail(err); }
    ),
    onData, onError, 0
  );
}

export function setCharacterPrivacy(campaignId: string, characterId: string, isPrivate: boolean) {
  return updateDoc(doc(requireFirebaseDb(), "campaigns", campaignId, "characters", characterId),
    { isPrivate, updatedAt: serverTimestamp() });
}
