import { initializeApp } from "firebase/app";
import type { User } from "firebase/auth";
import { connectFirestoreEmulator, doc, getDoc, getFirestore } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCampaign } from "./campaigns";
import {
  adjustAssimilacaoStat,
  adjustGroupNumericField,
  adjustGroupResourceBar,
  createGroupSheet,
  saveGroupSheetSection,
  subscribeGroupSheetOptions,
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
  const list = () => new Promise<GroupSheetOption[]>((resolve, reject) => {
    const stop = subscribeGroupSheetOptions(id, system, (options) => { stop(); resolve(options); }, reject);
  });
  expect((await list()).map((option) => option.id)).toEqual(["main"]);
  const second = await createGroupSheet(id, system, master.uid, "Torre");
  await saveGroupSheetSection(id, master.uid, { name: "Centro" }, system);
  const read = (sheetId: string) => getDoc(doc(db, "campaigns", id, "groupSheets", sheetId));
  expect((await read(second)).get("memberIds")).toEqual([]);
  await saveGroupSheetSection(id, master.uid, { memberIds: ["aurora"], imageUrl: "/images/themes/victorian-occult.jpg" }, system, second);
  expect(await list()).toEqual([{ id: "main", name: "Centro" }, { id: second, name: "Torre" }]);
  if (system === "assimilacao") {
    await adjustAssimilacaoStat(id, master.uid, "population", "current", 1, system, second);
    expect((await read("main")).get("assimilacao.stats.population.current")).toBe(2);
    expect((await read(second)).get("assimilacao.stats.population.current")).toBe(3);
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
