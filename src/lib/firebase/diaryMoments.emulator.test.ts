import { deleteApp, initializeApp, type FirebaseApp } from "firebase/app";
import {
  collection, connectFirestoreEmulator, doc, getDocFromServer, getDocsFromServer,
  getFirestore, serverTimestamp, setDoc, terminate, type Firestore,
} from "firebase/firestore";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { safeUuid } from "@/lib/utils";
import type { SessionMoment } from "@/lib/v5/types";
import { createSessionEntry, createSessionMoment, subscribeSessionMoments, updateSessionEntry } from "./diary";
import { publishSpotlight } from "./live";

const host = process.env.FIRESTORE_EMULATOR_HOST;
const projectId = "demo-vampiras-qa";
const campaignId = safeUuid();
let db: Firestore;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));

describe.skipIf(!host)("Momentos e projeções da campanha", () => {
  const apps: FirebaseApp[] = [];
  const clients: Firestore[] = [];
  const author = { authorUid: "player", authorName: "Íris da Várzea" };
  const denied = { code: "permission-denied" };

  async function seed(path: string, fields: Record<string, unknown>) {
    const response = await fetch(
      `http://${host}/v1/projects/${projectId}/databases/(default)/documents/${path}`,
      {
        method: "PATCH",
        headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
        body: JSON.stringify({ fields }),
      },
    );
    expect(response.ok).toBe(true);
  }

  beforeAll(async () => {
    const campaignPath = `campaigns/${campaignId}`;
    await seed(campaignPath, {
      storytellerId: { stringValue: "gm" },
      memberIds: { arrayValue: { values: ["gm", "player"].map((uid) => ({ stringValue: uid })) } },
    });
    await seed(`${campaignPath}/members/player`, {
      uid: { stringValue: "player" },
      displayName: { stringValue: author.authorName },
      role: { stringValue: "player" },
    });
    const [address, port] = host!.split(":");
    for (const uid of ["gm", "player", "outsider"]) {
      const app = initializeApp({ projectId }, uid + campaignId);
      apps.push(app);
      const client = getFirestore(app);
      connectFirestoreEmulator(client, address, Number(port), { mockUserToken: { sub: uid } });
      clients.push(client);
    }
  });

  afterAll(async () => {
    await Promise.all(clients.map(terminate));
    await Promise.all(apps.map(deleteApp));
  });

  it("vincula o momento à sessão publicada e à identidade do membro", async () => {
    const [gm, player, outsider] = clients;
    const session = { title: "Travessia da ponte", realDate: "", inGameDate: "", summary: "Resumo", activeQuests: [] };
    db = gm;
    const publishedId = await createSessionEntry(campaignId, { ...session, sessionNumber: 3, isPublished: true });
    const hiddenId = await createSessionEntry(campaignId, { ...session, sessionNumber: 4, isPublished: false });
    const text = "Relaxa, essa ponte aguenta.";
    db = player;
    await createSessionMoment(campaignId, publishedId, { ...author, text });
    const moments = await new Promise<SessionMoment[]>((resolve, reject) => {
      const stop = subscribeSessionMoments(campaignId, publishedId, 40,
        (entries) => { if (entries.length) { stop(); resolve(entries); } },
        (error) => { stop(); reject(error); },
      );
    });
    expect(moments).toMatchObject([{ ...author, text }]);
    await expect(createSessionMoment(campaignId, publishedId, { ...author, authorName: "Mestre", text })).rejects.toMatchObject(denied);
    await expect(createSessionMoment(campaignId, publishedId, { ...author, authorUid: "gm", text })).rejects.toMatchObject(denied);
    await expect(createSessionMoment(campaignId, hiddenId, { ...author, text })).rejects.toMatchObject(denied);
    const path = ["campaigns", campaignId, "sessions", publishedId, "moments"] as const;
    await expect(setDoc(doc(collection(player, ...path)), { ...author, text: " \n ", createdAt: serverTimestamp() })).rejects.toMatchObject(denied);
    await expect(getDocsFromServer(collection(outsider, ...path))).rejects.toMatchObject(denied);

    db = gm;
    await updateSessionEntry(campaignId, publishedId, { isPublished: false });
    await expect(getDocsFromServer(collection(player, ...path))).rejects.toMatchObject(denied);
  }, 30000);

  it("deixa o Mestre projetar uma nota e os jogadores apenas lerem a projeção", async () => {
    const [gm, player, outsider] = clients;
    const input = {
      kind: "mutation" as const,
      title: "Olho Fendido",
      subtitle: "Íris da Várzea",
      body: "A pupila se divide sob uma luz forte.",
      triggeredBy: "gm",
    };
    db = gm;
    await publishSpotlight(campaignId, input);
    const path = ["campaigns", campaignId, "liveState", "spotlight"] as const;
    const shown = (await getDocFromServer(doc(player, ...path))).data();
    expect(shown).toMatchObject({ ...input, active: true, imageUrl: null });
    db = player;
    await expect(publishSpotlight(campaignId, { ...input, triggeredBy: "player" })).rejects.toMatchObject(denied);
    await expect(getDocFromServer(doc(outsider, ...path))).rejects.toMatchObject(denied);
  }, 30000);
});
