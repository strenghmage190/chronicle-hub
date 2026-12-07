import { initializeApp } from "firebase/app";
import type { User } from "firebase/auth";
import {
  collection,
  connectFirestoreEmulator,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCharacter } from "./characters";
import { createCombatSession } from "./beyondersCombat";
import { createCampaign, joinCampaignByCode } from "./campaigns";
import { saveInitiativeState } from "./live";
import { finishScene } from "./sceneJournal";
import { createTimelineEvent, updateTimelineEvent } from "./timeline";
import { adjustAssimilacaoReserveType, saveGroupSheetSection, settleSceneBoon } from "./groupSheet";
import { recordExpedition } from "./expeditions";
import { markActing, reviewActing } from "./actingMarks";
import { emptyCargo } from "../systems/expedition";
import { createDefaultGroupSheet } from "../systems/groupSheet";

let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));
const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)(
  "registra a cena uma vez, protege pistas e confirma retornos, cobranças e atuações",
  async () => {
    const master = { uid: "session-gm", displayName: "Mestre", email: "gm@example.org" } as User;
    const player = { uid: "session-player", displayName: "Jogador", email: "j@example.org" } as User;
    const as = (uid: string) => {
      const conn = getFirestore(initializeApp({ projectId: "demo-vampiras" }, uid + Math.random()));
      const url = new URL("http://" + host);
      connectFirestoreEmulator(conn, url.hostname, Number(url.port), { mockUserToken: { sub: uid } });
      return conn;
    };
    const gm = as(master.uid),
      participant = as(player.uid);
    db = gm;
    const { id, inviteCode } = await createCampaign(master, { name: "Oficina", system: "ordem_paranormal" });
    const state = {
      active: true,
      sceneName: "A torre",
      round: 2,
      turnIndex: 0,
      entries: [
        {
          id: "a",
          name: "Alba",
          initiative: 12,
          kind: "pc" as const,
          conditions: ["Caído"],
          deadlines: [{ label: "Caído", anchor: "a", round: 3 }],
          notes: "",
        },
      ],
    };
    await saveInitiativeState(id, state);
    const live = doc(gm, "campaigns", id, "liveState", "initiative"),
      version = (await getDoc(live)).get("updatedAt");
    const scene = { title: state.sceneName, round: 2, revision: version, names: ["Alba"] };
    await finishScene(id, scene, "O guardião escapou.", false);
    await expect(finishScene(id, scene, "Duplicado", false)).rejects.toThrow();
    expect((await getDoc(live)).get("entries")).toEqual([]);
    const events = collection(gm, "campaigns", id, "timelineEvents");
    expect((await getDocs(events)).size).toBe(1);
    const clue = await createTimelineEvent(id, {
      title: "Chave",
      era: "Investigação · Torre",
      eventType: "mystery",
      inGameDate: "",
      orderIndex: 0,
      summary: "Na gaveta",
      linkedFactionIds: [],
      linkedLocationIds: [],
      linkedNpcIds: [],
      isVisible: false,
    });
    db = participant;
    await joinCampaignByCode(player, inviteCode);
    const publicClues = query(
      collection(participant, "campaigns", id, "timelineEvents"),
      where("isVisible", "==", true),
    );
    expect((await getDocs(publicClues)).size).toBe(0);
    db = gm;
    await updateTimelineEvent(id, clue, { isVisible: true });
    expect((await getDocs(publicClues)).size).toBe(1);
    const refuge = (await createCampaign(master, { name: "Refúgio", system: "assimilacao" })).id;
    await adjustAssimilacaoReserveType(refuge, master.uid, "water", 5, "assimilacao");
    const group = doc(db, "campaigns", refuge, "groupSheets", "main"),
      stock = async () => (await getDoc(group)).get("assimilacao.reserveBreakdown.water");
    const before = await stock(),
      load = { ...emptyCargo(), water: 3 };
    const trip = {
      id: "trip",
      title: "Poço",
      status: "away" as const,
      party: [{ id: "a", name: "Alba" }],
      carried: load,
    };
    await recordExpedition(refuge, "main", master.uid, trip);
    expect(await stock()).toBe(before - 3);
    const report = {
      consumed: { ...emptyCargo(), water: 1 },
      found: { ...emptyCargo(), water: 2 },
      wounds: "Alba ferida",
    };
    await recordExpedition(refuge, "main", master.uid, trip, report);
    await expect(recordExpedition(refuge, "main", master.uid, trip, report)).rejects.toThrow();
    expect(await stock()).toBe(before + 1);
    const vamp = (await createCampaign(master, { name: "Noite", system: "vtm_v5" })).id;
    const vampire = createDefaultGroupSheet(vamp, "vtm_v5").vampire;
    vampire.boons = [
      { id: "favor", debtor: "Ana", creditor: "Alba", status: "active", type: "minor", reason: "Abrigo" },
    ];
    await saveGroupSheetSection(vamp, master.uid, { vampire }, "vtm_v5");
    await settleSceneBoon(vamp, "main", master.uid, "favor", "A torre", "Uma passagem");
    await expect(settleSceneBoon(vamp, "main", master.uid, "favor", "A torre", "Outra")).rejects.toThrow();
    const bey = (await createCampaign(master, { name: "Névoa", system: "beyonders" })).id;
    await markActing(bey, "m", {
      characterId: "c",
      characterName: "Alba",
      principle: "Vigiar",
      moment: "Ficou de guarda",
      roll: "",
    });
    await expect(reviewActing(bey, "m", 1)).rejects.toThrow();
    expect((await getDoc(doc(db, "campaigns", bey, "actingMarks", "m"))).get("status")).toBe("pending");
    await reviewActing(bey, "m", 0);
    await expect(reviewActing(bey, "m", 0)).rejects.toThrow();
    const charId = await createCharacter({
      campaignId: bey,
      userId: master.uid,
      playerName: "Ana",
      name: "Alba",
      system: "beyonders",
    });
    const sheet = doc(gm, "campaigns", bey, "characters", charId, "beyonders", "sheet");
    const start = Number((await getDoc(sheet)).get("agent.character.paDisponivel") ?? 0);
    await markActing(bey, "real", {
      characterId: charId,
      characterName: "Alba",
      principle: "Vigiar",
      moment: "Protegeu a ponte",
      roll: "test",
    });
    const decisions = await Promise.allSettled([reviewActing(bey, "real", 2), reviewActing(bey, "real", 2)]);
    expect(decisions.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect((await getDoc(sheet)).get("agent.character.paDisponivel")).toBe(start + 2);
    const arenaId = await createCombatSession(bey, "Conflito do porto");
    const arena = doc(gm, "campaigns", bey, "combatSessions", arenaId);
    await finishScene(
      bey,
      { arenaId, revision: (await getDoc(arena)).get("updatedAt"), title: "Porto", round: 1, names: [] },
      "O porto foi salvo.",
      true,
    );
    expect((await getDoc(arena)).get("status")).toBe("finished");
    const generic = await createCampaign(master, { name: "Arena", system: "generic" });
    const t = doc(gm, "campaigns", generic.id, "encounterTemplates", "modelo");
    await setDoc(t, { name: "Torre", entries: state.entries, createdAt: serverTimestamp() });
    db = participant;
    await joinCampaignByCode(player, generic.inviteCode);
    await expect(getDoc(doc(participant, t.path))).rejects.toMatchObject({ code: "permission-denied" });
  },
  90000,
);
