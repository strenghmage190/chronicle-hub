import type { User } from "firebase/auth";
import { initializeApp } from "firebase/app";
import {
  connectFirestoreEmulator,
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
