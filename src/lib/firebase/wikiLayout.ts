import { onSnapshot, runTransaction } from "firebase/firestore";
import { wikiLayoutRef } from "./wiki";
import { requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";
import { readWikiLayout, layoutSchema, type WikiTarget, type WikiLayout } from "@/lib/wiki/homeLayout";

export function subscribeWikiLayout(
  campaignId: string, uid: string, gm: boolean, receive: (layout: WikiLayout) => void, onError: (error: Error) => void, target?: WikiTarget,
) {
  const ref = wikiLayoutRef(campaignId, target);
  return subscribeCached<WikiLayout>(
    JSON.stringify(["wiki-layout", ref.path, uid, gm]),
    (emit, fail) => onSnapshot(ref, snapshot => emit(readWikiLayout(snapshot.data(), !!target)), fail),
    receive, onError,
  );
}

export async function saveWikiLayout(campaignId: string, layout: WikiLayout, initial: WikiLayout, target?: WikiTarget) {
  const db = requireFirebaseDb();
  const ref = wikiLayoutRef(campaignId, target);
  const wikiLayoutSchema = layoutSchema(!!target);
  const next = wikiLayoutSchema.parse(layout);
  await runTransaction(db, async tx => {
    const current = readWikiLayout((await tx.get(ref)).data(), !!target);
    if (JSON.stringify(current) !== JSON.stringify(wikiLayoutSchema.parse(initial))) {
      throw new Error("O layout mudou em outra janela. Reabra o editor para ver a nova versão.");
    }
    tx.set(ref, next);
  });
}
