import { castFromShield } from "./ordemRitual";
import { normalizeOrdemData } from "../systems/ordem";
import { parseOrdemRitual } from "../systems/ordemRitualParser";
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
  updateDoc,
  where,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCharacter } from "./characters";
import { createCombatSession } from "./beyondersCombat";
import { createCampaign, joinCampaignByCode, updateCampaignSettings } from "./campaigns";
import { logDiceRoll, logSecretDiceRoll, logV20WillpowerRoll } from "./dice";
import { writeMasterPage, watchMasterPages } from "./ordemNotes";
import { saveCombat } from "./ordemCombat";
import { saveInitiativeState } from "./live";
import { finishScene } from "./sceneJournal";
import { commitClue, loadClue, timelineClue } from "./ordemClues";
import type { TimelineEvent } from "@/lib/v5/types";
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
    db = gm;
    const scratch = doc(gm, "campaigns", id, "secrets", "campaign_shield");
    await setDoc(scratch, {entityType:"campaign",entityId:"shield",content:"Rascunho antigo",updatedBy:master.uid,updatedAt:serverTimestamp()});
    const page = {id:"note1", title:"Torre", text:"Segredo", pinned:false};
    await writeMasterPage(id,master.uid,null,page);
    const pinned = {...page,pinned:true};
    await writeMasterPage(id,master.uid,page,pinned);
    await expect(writeMasterPage(id,master.uid,page,null)).rejects.toThrow();
    const pages = await new Promise((resolve,reject) => {
      const stop = watchMasterPages(id, rows => {stop();resolve(rows);},reject);
    });
    expect(pages).toEqual([pinned]);
    db = participant;
    await expect(getDoc(doc(participant,"campaigns",id,"secrets","ordem-note-note1"))).rejects.toThrow();
    await expect(writeMasterPage(id,player.uid,null,{...page,id:"illegal"})).rejects.toThrow();
    db = gm;
    await writeMasterPage(id,master.uid,pinned,null);
    expect((await getDoc(scratch)).get("content")).toBe("Rascunho antigo");
    const prior = (await getDoc(live)).get("updatedAt");
    const record = doc(participant, "campaigns", id, "secrets", "ordem-combat");
    await saveCombat(id, master.uid, { ...state, updatedAt: prior }, "", "Segredo");
    await expect(saveCombat(id, master.uid, { ...state, updatedAt: prior }, "", "Conflito")).rejects.toThrow();
    expect((await getDoc(doc(gm, record.path))).get("content")).toBe("Segredo");
    expect((await getDoc(doc(participant, live.path))).get("entries")).toEqual(state.entries);
    await expect(getDoc(record)).rejects.toThrow();
    await expect(setDoc(record, {entityType:"campaign", entityId:id, content:"", updatedBy:player.uid, updatedAt:serverTimestamp()})).rejects.toThrow();
    db = participant;
    const publicClues = query(
      collection(participant, "campaigns", id, "timelineEvents"),
      where("isVisible", "==", true),
    );
    expect((await getDocs(publicClues)).size).toBe(0);
    db = gm;
    await updateTimelineEvent(id, clue, { isVisible: true });
    expect((await getDocs(publicClues)).size).toBe(1);
    const read = async (key: string) => {
      const snap = await getDoc(doc(events, key));
      return timelineClue({ ...snap.data(), id: key } as TimelineEvent, 0);
    };
    const old = await read(clue);
    await commitClue(id, master.uid, old, { ...old, secret: "Só o mestre" }, false);
    expect((await read(clue)).revealed).toBe(true);
    const loaded = await loadClue(id, old);
    expect(loaded.secret).toBe("Só o mestre");
    await commitClue(id, master.uid, loaded, { ...loaded, object: "Envelope", text: "Alterado", npcs: ["lia"] }, false);
    expect((await getDocs(publicClues)).empty).toBe(true);
    await expect(commitClue(id, master.uid, old, old, true)).rejects.toThrow("A pista mudou");
    const revised = await read(clue);
    expect(revised).toMatchObject({ scene: "Torre", object: "Envelope", npcs: ["lia"], revealed: false });
    await commitClue(id, master.uid, revised, revised, true);
    const visible = (await getDocs(publicClues)).docs[0].data();
    expect(visible.summary).toBe("Alterado");
    expect(JSON.stringify(visible)).not.toContain("Só o mestre");
    await expect(getDoc(doc(participant, "campaigns", id, "secrets", "timeline_" + clue))).rejects.toThrow();
    const draft = { id: 0, scene: "Arquivo", title: "Registro", text: "Eco", secret: "", revealed: false, kind: "fita" as const };
    const key = await commitClue(id, master.uid, draft, { ...draft, secret: "Isolada" }, false);
    expect(await loadClue(id, await read(key))).toMatchObject({ kind: "fita", secret: "Isolada", revealed: false });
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


it.skipIf(!host)("limita os medidores ao sistema da mesa e ao Mestre, e gasta FdV V20 com o registro", async () => {
  const master = { uid: "tension-gm", displayName: "Mestre", email: "tension-gm@example.org" } as User;
  const player = { uid: "tension-player", displayName: "Jogador", email: "tension-player@example.org" } as User;
  const url = new URL("http://" + host);
  const connect = (user: User) => {
    const client = getFirestore(initializeApp({ projectId: "demo-vampiras" }, user.uid + Math.random()));
    connectFirestoreEmulator(client, url.hostname, Number(url.port), { mockUserToken: { sub: user.uid } });
    return client;
  };
  const gm = connect(master);
  db = gm;
  const ordem = await createCampaign(master, { name: "Operação Vigília", system: "ordem_paranormal" });
  const membrane = doc(gm, "campaigns", ordem.id, "liveState", "membrane");
  await updateCampaignSettings(ordem.id, { ordemEdition: "vigilia" });
  expect((await getDoc(doc(gm, "campaigns", ordem.id))).get("ordemEdition")).toBe("vigilia");
  await setDoc(membrane, { value: 2, updatedAt: serverTimestamp() });
  await setDoc(membrane, { value: 4, updatedAt: serverTimestamp() });
  await setDoc(membrane, { value: 4, current: 0, limit: 4, updatedAt: serverTimestamp() });
  await expect(setDoc(membrane, { value: 4, current: 5, limit: 4, updatedAt: serverTimestamp() })).rejects.toThrow();
  await expect(setDoc(membrane, { value: 5, updatedAt: serverTimestamp() })).rejects.toThrow();
  await expect(setDoc(doc(gm, "campaigns", ordem.id, "liveState", "collapsePressure"),
    { value: 1, updatedAt: serverTimestamp() })).rejects.toThrow();

  const participant = connect(player);
  db = participant;
  await joinCampaignByCode(player, ordem.inviteCode);
  await expect(updateCampaignSettings(ordem.id, { ordemEdition: "legado" })).rejects.toThrow();
  const peerMembrane = doc(participant, "campaigns", ordem.id, "liveState", "membrane");
  expect((await getDoc(peerMembrane)).data()).toMatchObject({ value: 4, current: 0 });
  await expect(setDoc(peerMembrane, { value: 1, updatedAt: serverTimestamp() })).rejects.toThrow();

  db = gm;
  const test = { rollerUid: master.uid, rollerName: "Mestre", system: "ordem_paranormal" as const,
    rollType: "ordem_check", label: "Vigor", summary: "Teste da mesa", details: { dice: [3, 6] }, outcome: "success" };
  const privateId = await logSecretDiceRoll(ordem.id, test);
  const privateLog = doc(gm, "campaigns", ordem.id, "secretDiceLogs", privateId);
  expect((await getDoc(privateLog)).get("details.dice")).toEqual([3, 6]);
  await expect(getDoc(doc(participant, privateLog.path))).rejects.toMatchObject({ code: "permission-denied" });
  db = participant;
  await expect(logSecretDiceRoll(ordem.id, { ...test, rollerUid: player.uid })).rejects.toMatchObject({ code: "permission-denied" });
  db = gm;
  await new Promise(resolve => setTimeout(resolve, 300));
  const sharedId = await logDiceRoll(ordem.id, test);
  expect((await getDocs(collection(participant, "campaigns", ordem.id, "diceLogs"))).docs.map(d => d.id)).toEqual([sharedId]);
  const { id } = await createCampaign(master, { name: "Domínio da Vigília", system: "vtm_v20" });
  const characterId = await createCharacter({ campaignId: id, system: "vtm_v20", userId: master.uid,
    name: "Lia Duarte", playerName: "Lia", initialSystemData: { willpowerTemp: 1 } });
  const entry = { rollerUid: master.uid, rollerName: "Lia", system: "vtm_v20" as const,
    rollType: "v20_pool", label: "Vigília", summary: "Um sucesso", details: { successes: 1 }, outcome: "success" };
  const attempts = await Promise.allSettled([
    logV20WillpowerRoll(id, characterId, false, entry),
    logV20WillpowerRoll(id, characterId, false, entry),
  ]);
  expect(attempts.map(attempt => attempt.status).sort()).toEqual(["fulfilled", "rejected"]);
  expect((await getDoc(doc(gm, "campaigns", id, "characters", characterId))).get("systemData.willpowerTemp")).toBe(0);
  expect((await getDocs(collection(gm, "campaigns", id, "diceLogs"))).size).toBe(1);
}, 15000);

it.skipIf(!host)("conjuração do Escudo grava uma única rolagem e impede débito concorrente ou por outro jogador", async () => {
  const master = { uid:"op-gm", displayName:"Mestre", email:"op-gm@example.org" } as User;
  const player = { uid:"op-player", displayName:"Agente", email:"op-player@example.org" } as User;
  const url = new URL("http://" + host);
  function connect(uid:string) {
    const client = getFirestore(initializeApp({projectId:"demo-vampiras"}, uid + Math.random()));
    connectFirestoreEmulator(client, url.hostname, Number(url.port), {mockUserToken:{sub:uid}});
    return client;
  }
  const gm = connect(master.uid);
  db = gm;
  const {id, inviteCode} = await createCampaign(master, {name:"Eco",system:"ordem_paranormal"});
  const ritual = {id:"eco", name:"Eco", element:"Medo" as const, circle:1, costPe:1, execution:"Padrão", range:"Curto", description:""};
  const agent = await createCharacter({campaignId:id, userId:master.uid, system:"ordem_paranormal",
    name:"Lia", playerName:"Lia", initialSystemData:{rituals:[ritual],peCurrent:1}});
  const sheet = doc(gm,"campaigns",id,"characters",agent);
  const rolls = collection(gm,"campaigns",id,"diceLogs");
  const data = normalizeOrdemData((await getDoc(sheet)).get("systemData"));
  const cast = (uid:string) => castFromShield(id,uid,agent,data,ritual,parseOrdemRitual(ritual).versions[0]);
  db = connect(player.uid);
  await joinCampaignByCode(player,inviteCode);
  await expect(cast(player.uid)).rejects.toMatchObject({code:"permission-denied"});
  expect((await getDocs(rolls)).size).toBe(0);
  db = gm;
  const results = await Promise.allSettled([cast(master.uid),cast(master.uid)]);
  expect(results.map(r => r.status).sort()).toEqual(["fulfilled","rejected"]);
  expect((await getDoc(sheet)).get("systemData.peCurrent")).toBe(0);
  expect((await getDocs(rolls)).size).toBe(1);
  await updateDoc(sheet, {
    updatedAt: serverTimestamp(),
    "systemData.optionalRules.determinationPoints": true,
    "systemData.pdCurrent": 1,
  });
  const pd = normalizeOrdemData((await getDoc(sheet)).get("systemData"));
  // A janela de rolagens da campanha exige 250 ms entre publicações.
  await new Promise(resolve => setTimeout(resolve, 300));
  await castFromShield(id, master.uid, agent, pd, ritual, parseOrdemRitual(ritual).versions[0]);
  expect((await getDoc(sheet)).get("systemData.pdCurrent")).toBe(0);
  expect((await getDocs(rolls)).size).toBe(2);
}, 45000);
