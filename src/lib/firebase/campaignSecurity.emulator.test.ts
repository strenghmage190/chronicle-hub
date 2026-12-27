import type { User } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { connectFirestoreEmulator, deleteDoc, doc, getDocFromServer, getFirestore, serverTimestamp, setDoc } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCampaign, joinCampaignByCode, removeCampaignMember, updateCampaignMemberRole } from "./campaigns";

let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));
const host = process.env.FIRESTORE_EMULATOR_HOST;

function client(uid: string) {
  const app = initializeApp({ projectId: "demo-vampiras" }, uid);
  const connection = getFirestore(app);
  const url = new URL("http://" + host);
  connectFirestoreEmulator(connection, url.hostname, Number(url.port), { mockUserToken: { sub: uid } });
  return { connection, user: { uid, displayName: uid, email: uid + "@example.org" } as User };
}

it.skipIf(!host)("reserva o ID, restringe a gestão ao titular e revoga o convite na expulsão", async () => {
  const owner = client("campaign-owner");
  const deputy = client("campaign-deputy");
  const member = client("campaign-member");
  db = owner.connection;
  const { id, inviteCode } = await createCampaign({ ...owner.user, displayName: "M".repeat(81) }, { name: "AH", system: "beyonders", theme: "dark-fantasy" });
  const campaignRef = doc(db, "campaigns", id);
  await expect(deleteDoc(campaignRef)).rejects.toMatchObject({ code: "permission-denied" });
  await expect(deleteDoc(doc(db, "campaignIds", id))).rejects.toMatchObject({ code: "permission-denied" });
  db = deputy.connection;
  await joinCampaignByCode(deputy.user, inviteCode);
  db = member.connection;
  await joinCampaignByCode(member.user, inviteCode);
  db = owner.connection;
  await updateCampaignMemberRole(id, deputy.user.uid, "storyteller");
  db = deputy.connection;
  await expect(updateCampaignMemberRole(id, member.user.uid, "storyteller"))
    .rejects.toMatchObject({ code: "permission-denied" });
  db = owner.connection;
  await removeCampaignMember(id, deputy.user.uid);
  const nextCode = (await getDocFromServer(campaignRef)).get("inviteCode");
  expect(nextCode).not.toBe(inviteCode);
  db = deputy.connection;
  await expect(joinCampaignByCode(deputy.user, inviteCode)).rejects.toThrow("não encontrado");
  await expect(getDocFromServer(doc(db, "campaigns", id))).rejects.toMatchObject({ code: "permission-denied" });
  await expect(joinCampaignByCode(deputy.user, nextCode)).resolves.toMatchObject({ id });
}, 30000);

it.skipIf(!host)("aplica a cota de convites por conta nas regras do banco", async () => {
  const { connection, user } = client("campaign-invite-quota");
  const ref = doc(connection, "inviteAttempts", user.uid);
  const code = "MESA-ABCDEFGHJKLMNPQR";
  await setDoc(ref, { code, startedAt: serverTimestamp(), count: 1 });
  const startedAt = (await getDocFromServer(ref)).get("startedAt");
  for (let count = 2; count <= 20; count++) {
    await setDoc(ref, { code, startedAt, count });
  }
  await expect(setDoc(ref, { code, startedAt, count: 21 })).rejects.toMatchObject({ code: "permission-denied" });
  await expect(setDoc(ref, { code, startedAt: serverTimestamp(), count: 1 }))
    .rejects.toMatchObject({ code: "permission-denied" });
});

it.skipIf(!host)("compartilha calendário e comentários só com o público autorizado", async () => {
  const { updateCampaignSettings } = await import("./campaigns");
  const { createTimelineEvent, commentOnEvent, updateTimelineEvent } = await import("./timeline");
  const { getDefaultWorldCalendar } = await import("../diary/worldCalendar");
  const gm = client("calendar-gm");
  const player = client("calendar-player");
  db = gm.connection;
  const { id, inviteCode } = await createCampaign(gm.user, { name: "Tempo", system: "generic", theme: "obsidian" });
  const worldCalendar = { ...getDefaultWorldCalendar("generic"), currentYear: 0, moons: [], leapEvery: 4 };
  await updateCampaignSettings(id, { worldCalendar });
  const event = await createTimelineEvent(id, {
    title: "Eclipse", era: "Antiga", orderIndex: 0, summary: "", inGameDate: "",
    tags: "céu", durationDays: 3, calendarYear: 0, calendarMonth: 0, calendarDay: 1,
    eventType: "lore", isVisible: false, linkedNpcIds: [], linkedFactionIds: [], linkedLocationIds: [],
  });
  await commentOnEvent(id, event, "Oculto");
  db = player.connection;
  await joinCampaignByCode(player.user, inviteCode);
  const ref = doc(db, "campaigns", id, "timelineEvents", event);
  expect((await getDocFromServer(doc(db, "campaigns", id))).get("worldCalendar.currentYear")).toBe(0);
  await expect(getDocFromServer(ref)).rejects.toMatchObject({ code: "permission-denied" });
  await expect(updateCampaignSettings(id, { worldCalendar: { ...worldCalendar, currentYear: 1 } })).rejects.toMatchObject({ code: "permission-denied" });
  db = gm.connection;
  await updateTimelineEvent(id, event, { isVisible: true });
  db = player.connection;
  expect((await getDocFromServer(ref)).get("comments")).toEqual(["Oculto"]);
  await expect(commentOnEvent(id, event, "Outro")).rejects.toMatchObject({ code: "permission-denied" });
}, 30000);
