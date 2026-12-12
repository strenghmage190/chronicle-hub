import type { User } from "firebase/auth";
import { initializeApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  disableNetwork,
  enableNetwork,
  doc,
  getDocFromServer,
  getFirestore,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCampaign, joinCampaignByCode } from "./campaigns";
import {
  deletePlayerWhisper,
  markPlayerWhisperRead,
  publishSoundtrack,
  publishSpotlight,
  subscribeSpotlight,
  publishWorldClock,
  sendPlayerWhisper,
} from "./live";

let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));
const host = process.env.FIRESTORE_EMULATOR_HOST;

function client(uid: string) {
  const app = initializeApp({ projectId: "demo-vampiras" }, uid);
  const connection = getFirestore(app);
  const url = new URL("http://" + host);
  connectFirestoreEmulator(connection, url.hostname, Number(url.port), {
    mockUserToken: { sub: uid },
  });
  return {
    connection,
    user: { uid, displayName: uid, email: uid + "@example.org" } as User,
  };
}

it.skipIf(!host)(
  "valida worldClock, soundtrack e playerWhispers nas regras do Firestore",
  async () => {
    const owner = client("live-owner");
    const member = client("live-member");

    db = owner.connection;
    const { id: campaignId, inviteCode } = await createCampaign(owner.user, {
      name: "Mesa Ao Vivo",
      system: "assimilacao",
      theme: "obsidian",
    });

    db = member.connection;
    await joinCampaignByCode(member.user, inviteCode);

    // Player cannot publish worldClock or soundtrack
    await expect(publishWorldClock(campaignId, { day: 3 })).rejects.toMatchObject({
      code: "permission-denied",
    });
    await expect(
      publishSoundtrack(campaignId, {
        title: "Tema",
        url: "https://example.org/theme.mp3",
        sceneTag: "Tensão",
        playing: true,
      })
    ).rejects.toMatchObject({ code: "permission-denied" });

    // Storyteller publishes worldClock and soundtrack
    db = owner.connection;
    await publishWorldClock(campaignId, {
      day: 14,
      period: "noite",
      clockText: "22:40",
      season: "outono",
      weather: "chuva",
      dawnCountdown: null,
      notes: "Chuva fina",
    });
    const clockSnap = await getDocFromServer(
      doc(db, "campaigns", campaignId, "liveState", "worldClock")
    );
    expect(clockSnap.get("day")).toBe(14);

    await publishSoundtrack(campaignId, {
      title: "Chuva na Mata",
      url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      sceneTag: "Exploração",
      playing: true,
    });
    const soundSnap = await getDocFromServer(
      doc(db, "campaigns", campaignId, "liveState", "soundtrack")
    );
    expect(soundSnap.get("playing")).toBe(true);

    // Player sends secret whisper to GM; GM marks it read; player cannot mark readByGm
    db = member.connection;
    const whisperId = await sendPlayerWhisper(campaignId, {
      senderUid: member.user.uid,
      senderName: "Alice",
      characterName: "Elena",
      message: "Revisto o corpo discretamente",
    });
    await expect(markPlayerWhisperRead(campaignId, whisperId, true)).rejects.toMatchObject({
      code: "permission-denied",
    });

    db = owner.connection;
    await markPlayerWhisperRead(campaignId, whisperId, true);
    const wSnap = await getDocFromServer(
      doc(db, "campaigns", campaignId, "playerWhispers", whisperId)
    );
    expect(wSnap.get("readByGm")).toBe(true);
    await expect(deletePlayerWhisper(campaignId, whisperId)).resolves.toBeUndefined();
  },
  30000
);

it.skipIf(!host)("separa a cena da mesa da mensagem individual", async () => {
  const owner = client("scene-owner");
  const recipient = client("scene-recipient");
  const observer = client("scene-observer");
  db = owner.connection;
  const { id, inviteCode } = await createCampaign(owner.user, "Projeção");
  for (const member of [recipient, observer]) {
    db = member.connection;
    await joinCampaignByCode(member.user, inviteCode);
  }
  db = owner.connection;
  const scene = { kind: "custom" as const, triggeredBy: owner.user.uid };
  await publishSpotlight(id, { ...scene, title: "Mesa" });
  await publishSpotlight(id, { ...scene, title: "Individual", targetUid: recipient.user.uid });
  db = recipient.connection;
  const messages: Array<string | null> = [];
  const stop = subscribeSpotlight(id, value => {
    messages.push(value?.targetUid === recipient.user.uid ? value.title : null);
  }, undefined, recipient.user.uid);
  try {
    await vi.waitFor(() => expect(messages).toContain("Individual"), { timeout: 5000 });
    await disableNetwork(recipient.connection);
    await vi.waitFor(() => expect(messages.at(-1)).toBeNull());
    await enableNetwork(recipient.connection);
    await vi.waitFor(() => expect(messages.at(-1)).toBe("Individual"), { timeout: 5000 });
    const shared = await getDocFromServer(doc(observer.connection, "campaigns", id, "liveState", "spotlight"));
    expect(shared.get("title")).toBe("Mesa");
    await expect(getDocFromServer(doc(observer.connection, "campaigns", id, "whispers", recipient.user.uid)))
      .rejects.toMatchObject({ code: "permission-denied" });
  } finally {
    stop();
  }
}, 30000);
