import { initializeApp } from "firebase/app";
import type { User } from "firebase/auth";
import { connectFirestoreEmulator, doc, getDoc, getFirestore } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { ASSIMILACAO_BUILDING_CATALOG } from "../systems/groupSheet";
import { createCampaign, joinCampaignByCode } from "./campaigns";
import {
  purchaseRefugeBuilding, adjustGroupProjectStep, adjustAssimilacaoReserveType,
  adjustAssimilacaoStat,
  adjustGroupNumericField,
  adjustRefugeBudget,
  adjustGroupResourceBar,
  createGroupSheet,
  saveGroupSheetSection,
  subscribeGroupSheetOptions,
  subscribeRefugeLocations,
  type GroupSheetOption,
} from "./groupSheet";

let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));

const host = process.env.FIRESTORE_EMULATOR_HOST;
const systems = ["vtm_v5", "vtm_v20", "ordem_paranormal", "generic", "assimilacao"] as const;

it.skipIf(!host).each(systems)("mantém membros e recursos independentes em %s", async (system) => {
  const master = { uid: "gm-grupos", displayName: "Mestre", email: "gm@example.org" } as User;
  db = getFirestore(initializeApp({ projectId: "demo-vampiras" }, system));
  const endpoint = new URL("http://" + host);
  connectFirestoreEmulator(db, endpoint.hostname, Number(endpoint.port), { mockUserToken: { sub: master.uid } });
  const { id } = await createCampaign(master, { name: "Mesa", system });
  const list = (mainName?: string) => new Promise<GroupSheetOption[]>((resolve, reject) => {
    const stop = subscribeGroupSheetOptions(id, system, (options) => {
      if (mainName && options[0]?.name !== mainName) return; // A listener may first replay its local cache.
      stop(); resolve(options);
    }, reject);
  });
  expect((await list()).map((option) => option.id)).toEqual(["main"]);
  if (system === "assimilacao") {
    const wall = ASSIMILACAO_BUILDING_CATALOG.find(b => b.category === "defesa")!;
    const purchases = await Promise.allSettled([1, 2].map(() => purchaseRefugeBuilding(id, master.uid, "main", wall, "grant", false, 3, { q: 1, r: -1 })));
    const success = purchases.find(p => p.status === "fulfilled");
    expect(success).toBeDefined();
    expect(purchases.filter(p => p.status === "rejected")).toHaveLength(1);
    if (success?.status === "fulfilled") {
      await adjustGroupProjectStep(id, master.uid, success.value, 3, system);
      const main = await getDoc(doc(db, "campaigns", id, "groupSheets", "main"));
      expect(main.get("assimilacao.projects")).toEqual([]);
      expect(main.get("assimilacao.buildings")).toEqual([expect.objectContaining({ id: success.value, hexQ: 1, hexR: -1, built: true })]);
      expect(main.get("assimilacao.stats.defense.max")).toBe(3);
    }
    await adjustAssimilacaoReserveType(id, master.uid, "wood", 1, system);
  }
  const second = await createGroupSheet(id, system, master.uid, "Torre");
  await saveGroupSheetSection(id, master.uid, { name: "Centro" }, system);
  const read = (sheetId: string) => getDoc(doc(db, "campaigns", id, "groupSheets", sheetId));
  expect((await read(second)).get("memberIds")).toEqual([]);
  await saveGroupSheetSection(id, master.uid, { memberIds: ["aurora"], imageUrl: "/images/themes/victorian-occult.jpg" }, system, second);
  expect(await list("Centro")).toEqual([{ id: "main", name: "Centro" }, { id: second, name: "Torre" }]);
  if (system === "assimilacao") {
    await adjustAssimilacaoStat(id, master.uid, "population", "current", 1, system, second);
    expect((await read("main")).get("assimilacao.stats.population.current")).toBe(2);
    expect((await read(second)).get("assimilacao.stats.population.current")).toBe(3);
    await adjustAssimilacaoStat(id, master.uid, "population", "current", -1, system, second);
    await adjustAssimilacaoStat(id, master.uid, "population", "max", 1, system, second);
    expect((await read(second)).get("assimilacao.stats.population")).toEqual({ current: 2, max: 5 });

    const initialWater = (await read(second)).get("assimilacao.reserveBreakdown.water");
    await adjustAssimilacaoReserveType(id, master.uid, "water", 1, system, second);
    expect((await read(second)).get("assimilacao.reserveBreakdown.water")).toBe(initialWater + 1);
    await adjustAssimilacaoReserveType(id, master.uid, "water", -1, system, second);
    expect((await read(second)).get("assimilacao.reserveBreakdown.water")).toBe(initialWater);

    const project = { id: "muro", title: "Muro", current: 0, max: 1, completed: false };
    await saveGroupSheetSection(id, master.uid, { "assimilacao.projects": [project] }, system, second);
    await adjustGroupProjectStep(id, master.uid, project.id, 1, system, second);
    expect((await read(second)).get("assimilacao.projects")).toHaveLength(0);
    expect((await read(second)).get("assimilacao.buildings")[0]).toMatchObject({id: project.id, built: true});
  } else if (system === "vtm_v5" || system === "vtm_v20") {
    await adjustGroupNumericField(id, master.uid, "vampire.domain.chasse", 1, 0, 5, system, second);
    expect((await read("main")).get("vampire.domain.chasse")).toBe(0);
    expect((await read(second)).get("vampire.domain.chasse")).toBe(1);
  } else {
    const resource = system === "ordem_paranormal" ? "budget" : "supplies";
    await adjustGroupResourceBar(id, master.uid, resource, -1, system, second);
    expect((await read("main")).get("team.resources")[0].current).toBe(3);
    expect((await read(second)).get("team.resources")[0].current).toBe(2);
  }
  expect((await read("main")).get("memberIds")).toBeNull();
  expect((await read(second)).get("memberIds")).toEqual(["aurora"]);
  expect((await read("main")).get("imageUrl")).toBeNull();
  expect((await read(second)).get("imageUrl")).toBe("/images/themes/victorian-occult.jpg");
  expect((await read(second)).get("allowPlayerEdit")).toBe(false);
}, 30000);

it.skipIf(!host)("permite a primeira escrita do jogador e reserva o orçamento e concessões ao Mestre", async () => {
  const endpoint = new URL("http://" + host);
  const client = (uid: string) => {
    const store = getFirestore(initializeApp({projectId: "demo-vampiras"}, uid));
    connectFirestoreEmulator(store, endpoint.hostname, Number(endpoint.port), {mockUserToken: {sub: uid}});
    return store;
  };
  const gm = {uid: "oficina-gm", displayName: "Mestre", email: "gm@example.org"} as User;
  const player = {uid: "oficina-jogador", displayName: "Jogador", email: "player@example.org"} as User;
  const masterDb = client(gm.uid);
  db = masterDb;
  const {id, inviteCode} = await createCampaign(gm, {name: "Oficina", system: "assimilacao"});
  const playerDb = client(player.uid);
  db = playerDb;
  await joinCampaignByCode(player, inviteCode);
  await adjustAssimilacaoStat(id, player.uid, "population", "current", -1, "assimilacao");
  await adjustAssimilacaoReserveType(id, player.uid, "water", 1, "assimilacao");
  const ref = doc(db, "campaigns", id, "groupSheets", "main");
  expect((await getDoc(ref)).get("assimilacao.stats.population.current")).toBe(1);
  await expect(adjustRefugeBudget(id, player.uid, 1)).rejects.toMatchObject({code: "permission-denied"});
  await expect(purchaseRefugeBuilding(id, player.uid, "main", ASSIMILACAO_BUILDING_CATALOG[0], "grant", false, 3)).rejects.toMatchObject({code: "permission-denied"});
  await purchaseRefugeBuilding(id, player.uid, "main", ASSIMILACAO_BUILDING_CATALOG[0], "points", false, 3);
  db = masterDb;
  const outpost = await createGroupSheet(id, "assimilacao", gm.uid, "Farol", { q: 6, r: -3 });
  db = playerDb;
  const position = { "assimilacao.mapPosition": { q: -2, r: 4 } };
  await expect(saveGroupSheetSection(id, player.uid, position, "assimilacao", outpost)).rejects.toMatchObject({ code: "permission-denied" });
  await saveGroupSheetSection(id, player.uid, position, "assimilacao");
  await new Promise<void>((resolve, reject) => {
    const stop = subscribeRefugeLocations(id, (locations) => {
      if (locations.length !== 2) return;
      stop();
      try {
        expect(locations).toEqual(expect.arrayContaining([
          expect.objectContaining({ id: "main", position: { q: -2, r: 4 } }),
          expect.objectContaining({ id: outpost, position: { q: 6, r: -3 }, allowPlayerEdit: false }),
        ]));
        resolve();
      } catch (error) { reject(error); }
    }, reject);
  });
  db = masterDb;
  await saveGroupSheetSection(id, gm.uid, {allowPlayerEdit: false}, "assimilacao");
  db = playerDb;
  await expect(adjustAssimilacaoReserveType(id, player.uid, "water", 1, "assimilacao")).rejects.toMatchObject({code: "permission-denied"});
}, 30000);


it.skipIf(!host)("ajusta o orçamento legado a partir dos 12 pontos exibidos", async () => {
  const master = { uid: "gm-refugio-legado", displayName: "Mestre", email: "gm@example.org" } as User;
  const endpoint = new URL("http://" + host);
  db = getFirestore(initializeApp({ projectId: "demo-vampiras" }, master.uid));
  connectFirestoreEmulator(db, endpoint.hostname, Number(endpoint.port), { mockUserToken: { sub: master.uid } });
  const { id } = await createCampaign(master, { name: "Refúgio legado", system: "assimilacao" });
  const ref = doc(db, "campaigns", id, "groupSheets", "main");
  await saveGroupSheetSection(id, master.uid, { assimilacao: { population: 2, morale: 3 } }, "assimilacao");

  await adjustRefugeBudget(id, master.uid, 1);
  expect((await getDoc(ref)).get("assimilacao")).toEqual({ population: 2, morale: 3, creationPointsTotal: 13 });
  await adjustRefugeBudget(id, master.uid, -1);
  expect((await getDoc(ref)).get("assimilacao.creationPointsTotal")).toBe(12);
}, 30000);
