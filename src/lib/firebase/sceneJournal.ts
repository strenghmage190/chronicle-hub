import { collection, doc, runTransaction, serverTimestamp, Timestamp } from "firebase/firestore";
import { requireFirebaseDb } from "./config";
import { DEFAULT_INITIATIVE_STATE } from "./live";

export type SceneRecord = {
  arenaId?: string;
  revision: unknown;
  title: string;
  round: number;
  names: string[];
};

export async function finishScene(campaignId: string, scene: SceneRecord, summary: string, publish: boolean) {
  const db = requireFirebaseDb();
  const campaign = doc(db, "campaigns", campaignId);
  const source = scene.arenaId
    ? doc(campaign, "combatSessions", scene.arenaId)
    : doc(campaign, "liveState", "initiative");
  const event = doc(collection(campaign, "timelineEvents"));
  await runTransaction(db, async (tx) => {
    const data = (await tx.get(source)).data();
    const version = data?.updatedAt;
    const matches =
      version instanceof Timestamp
        ? scene.revision instanceof Timestamp && version.isEqual(scene.revision)
        : version === scene.revision;
    if (!data || !matches || (scene.arenaId ? data.status === "finished" : !data.entries.length))
      throw new Error("A cena mudou. Feche a revisão e abra novamente para conferir o estado atual.");
    tx.set(event, {
      campaignId,
      title: scene.title,
      era: "Cenas",
      eventType: "combat",
      orderIndex: 0,
      inGameDate: "",
      summary,
      linkedNpcIds: [],
      linkedLocationIds: [],
      linkedFactionIds: [],
      isVisible: publish,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (scene.arenaId) tx.update(source, { status: "finished", updatedAt: serverTimestamp() });
    else tx.set(source, { ...DEFAULT_INITIATIVE_STATE, updatedAt: serverTimestamp() });
  });
}
