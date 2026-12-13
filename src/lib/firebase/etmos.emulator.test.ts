import type { User } from "firebase/auth";
import { initializeApp, deleteApp } from "firebase/app";
import { connectFirestoreEmulator, doc, getDocFromServer, getFirestore, updateDoc } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCampaign, joinCampaignByCode, updateCampaignSettings } from "./campaigns";
import { bestiary, creature, profile } from "../systems/etmosDesk";
import { readInitiativeState, saveInitiativeState } from "./live";
import { createCharacter } from "./characters";
import { logSecretDiceRoll } from "./dice";
import { applyEtmosPair, commitEtmos, commitClass } from "./etmos";
import { normalizeEtmos, initialEtmos, adjust } from "../systems/etmos";
import { receivedItem, activateItem } from "../systems/etmosItems";
import { sampleEtmos } from "../systems/etmosLexicon";
import { exam, mark, recordSegment, reactTo } from "../systems/etmosSchool";
let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));
const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)(
  "Etmos · mesa, criação, módulo opcional, recursos concorrentes e histórico",
  async () => {
    const url = new URL("http://" + host);
    expect(["127.0.0.1", "localhost"]).toContain(url.hostname);
    function client(uid: string) {
      const app = initializeApp({ projectId: "demo-vampiras" }, uid);
      const connection = getFirestore(app);
      connectFirestoreEmulator(connection, url.hostname, +url.port, { mockUserToken: { sub: uid } });
      return { app, connection, user: { uid, displayName: uid, email: uid + "@example.org" } as User };
    }
    const gm = client("etmos-gm"),
      player = client("etmos-player"),
      visitor = client("etmos-visitor");
    try {
      db = gm.connection;
      const { id, inviteCode } = await createCampaign(gm.user, {
        name: "Brasilis",
        system: "etmos",
        theme: "etmos-mural",
      });
      await updateCampaignSettings(id, {
        etmosLineages: "Maré · Respirar na água",
        etmosPrepared: true,
        etmosSource: true,
        etmosFocus: true,
        etmosScarcity: true,
        etmosProezas: true,
        etmosFamiliar: true,
        etmosStudy: true,
      });
      const room = doc(db, "campaigns", id);
      expect((await getDocFromServer(room)).get("etmosProezas")).toBe(true);
      expect((await getDocFromServer(room)).get("etmosStudy")).toBe(true);
      await expect(updateDoc(room, { etmosLineages: "x".repeat(1201) })).rejects.toMatchObject({
        code: "permission-denied",
      });
      await expect(updateDoc(room, { etmosFamiliar: 1 })).rejects.toMatchObject({
        code: "permission-denied",
      });
      await expect(updateDoc(room, { system: "etmos-not-valid" })).rejects.toMatchObject({
        code: "permission-denied",
      });
      const model = bestiary.find(b => b.name === "Planta predatória avançada")!;
      const plant = { ...creature(model, "plant", () => 0), name: "Dália" };
      const scene = { active: true, round: 1, turnIndex: 0, sceneName: "Jardim", entries: [plant] };
      await saveInitiativeState(id, scene, await readInitiativeState(id));
      db = player.connection;
      await joinCampaignByCode(player.user, inviteCode);
      const shared = await readInitiativeState(id);
      expect(shared.entries[0]).toMatchObject(plant);
      expect(profile(shared.entries[0])).toEqual(model);
      await expect(saveInitiativeState(id, { ...scene, entries: [] })).rejects.toMatchObject({
        code: "permission-denied",
      });
      db = visitor.connection;
      await expect(readInitiativeState(id)).rejects.toMatchObject({ code: "permission-denied" });
      db = player.connection;
      await expect(
        updateCampaignSettings(id, {
          etmosLineages: "Nova",
          etmosPrepared: false,
          etmosProezas: false,
          etmosStudy: false,
          etmosFamiliar: false,
        }),
      ).rejects.toMatchObject({
        code: "permission-denied",
      });
      const char = await createCharacter({
        campaignId: id,
        userId: player.user.uid,
        name: "Rosa",
        playerName: "Cris",
        system: "etmos",
        clan: "Mundano",
        concept: "Orador",
        initialSystemData: { ...initialEtmos(), ...sampleEtmos },
      });
      const log = {
        system: "etmos" as const,
        rollerName: "Rosa",
        rollerUid: player.user.uid,
        label: "Corpo",
        summary: "2d6 + 2",
        details: { characterId: char },
        outcome: "success",
        rollType: "etmos_test",
      };
      await Promise.all([
        commitEtmos(id, char, (d) => adjust(d, "stress", 2), log),
        commitEtmos(id, char, (d) => adjust(d, "effort", 1)),
      ]);
      const path = "campaigns/" + id + "/characters/" + char;
      expect((await getDocFromServer(doc(gm.connection, path))).get("systemData")).toMatchObject({
        stress: 2,
        effort: 1,
        traits: sampleEtmos.traits,
      });
      const dose = receivedItem("dose", "Garrafa", "Sorte Engarrafada", true, "");
      await commitEtmos(id, char, (v) => ({ ...v, items: [dose] }));
      const drink = () => commitEtmos(id, char, (v) => activateItem(v, v.items[0], 0));
      const attempts = await Promise.allSettled([drink(), drink()]);
      expect(attempts.filter((x) => x.status === "fulfilled")).toHaveLength(1);
      expect((await getDocFromServer(doc(gm.connection, path))).get("systemData")).toMatchObject({
        effort: 5, // ajuste inicial + 3 da dose + 1 de Dedicado no primeiro ganho do dia
        dedicated: true,
        items: [{ charges: 0 }],
      });
      await expect(getDocFromServer(doc(visitor.connection, path))).rejects.toMatchObject({
        code: "permission-denied",
      });
      db = gm.connection;
      const friend = await createCharacter({
        campaignId: id,
        userId: gm.user.uid,
        name: "Sol",
        playerName: "Mestre",
        system: "etmos",
        clan: "Mundano",
        concept: "Orador",
        initialSystemData: { ...initialEtmos(), wounds: 2 },
      });
      const read = async (idChar: string) =>
        normalizeEtmos(
          (await getDocFromServer(doc(gm.connection, "campaigns", id, "characters", idChar))).get(
            "systemData",
          ),
        );
      await commitEtmos(id, char, (v) => ({
        ...v,
        items: [receivedItem("p", "Kit", "Cura Menor", true, "")],
      }));
      const aa = await read(char),
        bb = await read(friend);
      const heal = () => applyEtmosPair(id, char, friend, "Cura Menor", 1, [aa, bb]);
      db = player.connection;
      await expect(heal()).rejects.toBeDefined();
      db = gm.connection;
      expect((await read(char)).items[0].charges).toBe(10);
      const parallel = await Promise.allSettled([heal(), heal()]);
      expect(parallel.filter((x) => x.status === "fulfilled")).toHaveLength(1);
      expect((await read(char)).items[0].charges).toBe(9);
      expect((await read(friend)).wounds).toBe(1);
      db = player.connection;
      await commitEtmos(id, char, (v) => recordSegment(mark(v, "Mental", "Enigma"), "Estudo"));
      const grade = () => commitEtmos(id, char, (v) => exam(v, 10, false));
      const exams = await Promise.allSettled([grade(), grade()]);
      expect(exams.filter((x) => x.status === "fulfilled")).toHaveLength(1);
      await commitEtmos(id, char, (v) => reactTo(v, "Magia", 1));
      expect(await read(char)).toMatchObject({
        marks: ["Mental · Enigma"],
        Mental: 1,
        reactions: 1,
        studyBonus: 1,
        exam: "Aprovado",
        effort: 6,
        stress: 2,
      });
      db = gm.connection;
      await commitClass(id, [char, friend], d=>adjust(d,"effort",1));
      expect((await getDocFromServer(doc(db, path))).get("systemData.effort")).toBe(7);
      db = player.connection;
      await expect(commitClass(id, [char, friend], d=>({...d,effort:0}))).rejects.toMatchObject({
        code: "permission-denied",
      });
      db = gm.connection;
      expect((await getDocFromServer(doc(db, path))).get("systemData.effort")).toBe(7);
      await commitClass(id, [char, friend], d=>({...d,effort:0}));
      expect((await getDocFromServer(doc(db, path))).get("systemData.effort")).toBe(0);
      const secret = await logSecretDiceRoll(id, { ...log, rollerUid: gm.user.uid });
      await expect(
        getDocFromServer(doc(player.connection, "campaigns", id, "secretDiceLogs", secret)),
      ).rejects.toMatchObject({ code: "permission-denied" });
    } finally {
      await Promise.all([gm, player, visitor].map((c) => deleteApp(c.app)));
    }
  },
  30000,
);
