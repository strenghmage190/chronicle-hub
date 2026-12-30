import type { User } from "firebase/auth";
import { initializeApp } from "firebase/app";
import {
  writeBatch,
  updateDoc,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCampaign, joinCampaignByCode, updateCampaignSettings } from "./campaigns";
import { createCanvasBoard, deleteCanvasBoard, updateCanvasBoard } from "./canvasBoards";
import { clearJournalPageAnnotations, saveJournalPageAnnotations } from "./journalAnnotations";
import { createMapPin } from "./map";
import { createTimelineEvent } from "./timeline";

let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));
const host = process.env.FIRESTORE_EMULATOR_HOST;

function client(uid: string | null, label: string) {
  const app = initializeApp({ projectId: "demo-vampiras" }, label);
  const connection = getFirestore(app);
  const url = new URL("http://" + host);
  connectFirestoreEmulator(
    connection,
    url.hostname,
    Number(url.port),
    uid ? { mockUserToken: { sub: uid } } : undefined
  );
  return {
    connection,
    user: uid ? ({ uid, displayName: uid, email: `${uid}@example.org` } as User) : null,
  };
}

it.skipIf(!host)("valida regras VVD (Fases 0-6): calendário, capa, quadros, tinta, eventos, áudio no mapa e portal público", async () => {
  const gm = client("vvd-gm", "vvd-gm");
  const player = client("vvd-player", "vvd-player");
  const outsider = client("vvd-outsider", "vvd-outsider");
  const anon = client(null, "vvd-anon");

  db = gm.connection;
  const { id: campaignId, inviteCode } = await createCampaign(gm.user!, {
    name: "Crônica VVD",
    system: "vtm_v5",
    theme: "dark-fantasy",
  });

  db = player.connection;
  await joinCampaignByCode(player.user!, inviteCode);

  // 1. worldCalendar, journalCover e publicShareSlug em campaigns/{id}
  db = gm.connection;
  await updateCampaignSettings(campaignId, {
    worldCalendar: {
      name: "Calendário Noturno",
      currentYear: 2026,
      currentMonth: 0,
      currentDay: 12,
      weekDays: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
      months: [{ name: "Outubro", days: 31 }],
      eras: [{ id: "e1", name: "Sangue Novo", startYear: 2025, color: "#9e1b32" }],
      moonCycleDays: 28,
      moonName: "Lua Carmesim",
    },
    journalCover: {
      material: "leather",
      color: "#180d12",
      trimColor: "#9e1b32",
      title: "Crônica VVD",
      subtitle: "Diário da Mesa",
      clasp: "wax",
    },
  });

  db = player.connection;
  await expect(
    updateDoc(doc(db, "campaigns", campaignId), { publicShareSlug: "hack-slug" })
  ).rejects.toMatchObject({ code: "permission-denied" });

  // 2. canvasBoards: Mestre cria visível e oculto; jogador lê apenas visível e não escreve
  db = gm.connection;
  const publicBoardId = await createCanvasBoard(campaignId, {
    title: "Quadro Público",
    isVisible: true,
    createdBy: gm.user!.uid,
    items: [{ id: "i1", kind: "note", title: "Pista", content: "Detalhe", x: 40, y: 50, width: 220 }],
    edges: [],
  });
  const secretBoardId = await createCanvasBoard(campaignId, {
    title: "Quadro Secreto",
    isVisible: false,
    createdBy: gm.user!.uid,
    items: [],
    edges: [],
  });

  db = player.connection;
  const publicSnap = await getDocFromServer(doc(db, "campaigns", campaignId, "canvasBoards", publicBoardId));
  expect(publicSnap.exists()).toBe(true);
  await expect(
    getDocFromServer(doc(db, "campaigns", campaignId, "canvasBoards", secretBoardId))
  ).rejects.toMatchObject({ code: "permission-denied" });
  await expect(
    createCanvasBoard(campaignId, { title: "Invasão", isVisible: true, createdBy: player.user!.uid })
  ).rejects.toMatchObject({ code: "permission-denied" });
  await expect(
    updateCanvasBoard(campaignId, publicBoardId, { title: "Alterado" })
  ).rejects.toMatchObject({ code: "permission-denied" });
  await expect(deleteCanvasBoard(campaignId, publicBoardId)).rejects.toMatchObject({
    code: "permission-denied",
  });

  // 3. journalAnnotations: membros escrevem e leem; outsider negado; só Mestre deleta
  await saveJournalPageAnnotations(
    campaignId,
    "session-1",
    [
      {
        id: "st1",
        tool: "pen",
        color: "#1a1612",
        width: 3,
        points: [
          { x: 10, y: 10 },
          { x: 50, y: 50 },
        ],
        authorUid: player.user!.uid,
        authorName: "Jogador",
      },
    ],
    player.user!.uid
  );
  await expect(clearJournalPageAnnotations(campaignId, "session-1")).rejects.toMatchObject({
    code: "permission-denied",
  });

  db = outsider.connection;
  await expect(
    getDocFromServer(doc(db, "campaigns", campaignId, "journalAnnotations", "session-1"))
  ).rejects.toMatchObject({ code: "permission-denied" });
  await expect(
    saveJournalPageAnnotations(campaignId, "session-1", [], outsider.user!.uid)
  ).rejects.toMatchObject({ code: "permission-denied" });

  db = gm.connection;
  await clearJournalPageAnnotations(campaignId, "session-1");

  // 4. timelineEvents & mapPins com novos campos
  const evId = await createTimelineEvent(campaignId, {
    era: "Sangue Novo",
    orderIndex: 10,
    endOrderIndex: 20,
    eraColor: "#9e1b32",
    calendarYear: 2026,
    calendarMonth: 0,
    calendarDay: 12,
    inGameDate: "12 Out",
    title: "Encontro no Elísio",
    eventType: "political",
    summary: "Pacto firmado.",
    linkedNpcIds: [],
    linkedLocationIds: [],
    linkedFactionIds: [],
    isVisible: true,
  });
  expect(evId).toBeTruthy();

  const pinId = await createMapPin(campaignId, {
    mapId: "main",
    label: "Catedral",
    subtitle: "Ponto seguro",
    category: "shelter",
    color: "#9e1b32",
    lat: -23.55,
    lng: -46.63,
    isSecret: false,
    isVisible: true,
    visibilityMode: "always_visible",
    ambientAudioUrl: "https://audio.example.com/rain.mp3",
    ambientAudioLabel: "Chuva",
    createdBy: gm.user!.uid,
    createdByName: "Mestre",
  });
  expect(pinId).toBeTruthy();

  // 5. publicChronicles/{shareSlug}: Mestre publica; anônimo lê; jogador não escreve/deleta; Mestre deleta
  const slug = "cronica-vvd-teste";
  const publish = writeBatch(db);
  publish.update(doc(db, "campaigns", campaignId), { publicShareSlug: slug, updatedAt: serverTimestamp() });
  publish.set(doc(db, "publicChronicles", slug), {
    shareSlug: slug,
    campaignId,
    publishedBy: gm.user!.uid,
    publishedAt: serverTimestamp(),
    cover: {
      material: "leather",
      color: "#180d12",
      trimColor: "#9e1b32",
      title: "Crônica VVD",
      subtitle: "Pública",
      clasp: "wax",
    },
    chronicle: {
      exportedAt: "2026-12-22T00:00:00.000Z",
      campaign: { id: campaignId, name: "Crônica VVD", description: "Pública" },
      sessions: [],
      timelineEvents: [],
      characters: [],
      npcs: [],
      factions: [],
      locations: [],
      documents: [],
      mapPins: [],
      familyTrees: [],
      homebrewItems: [],
      mapZones: [],
      mapConfigs: [],
      mapTerritories: [],
      mapRoutes: [],
      mapLabels: [],
    },
  });

  await publish.commit();
  db = anon.connection;
  const publicPortalSnap = await getDocFromServer(doc(db, "publicChronicles", slug));
  expect(publicPortalSnap.exists()).toBe(true);
  expect(publicPortalSnap.get("campaignId")).toBe(campaignId);

  db = player.connection;
  await expect(deleteDoc(doc(db, "publicChronicles", slug))).rejects.toMatchObject({
    code: "permission-denied",
  });

  db = gm.connection;
  await deleteDoc(doc(db, "publicChronicles", slug));
}, 40000);
