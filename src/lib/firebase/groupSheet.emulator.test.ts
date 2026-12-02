import { initializeApp } from "firebase/app";
import type { User } from "firebase/auth";
import { connectFirestoreEmulator, doc, getDoc, getFirestore } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCampaign } from "./campaigns";
import {
  adjustAssimilacaoStat,
  createRefuge,
  saveGroupSheetSection,
  subscribeRefuges,
  type RefugeOption,
} from "./groupSheet";

let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));

const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)("mantém o refúgio principal e salva ajustes no refúgio selecionado", async () => {
  const master = { uid: "gm-refugios", displayName: "Mestre", email: "gm@example.org" } as User;
  db = getFirestore(initializeApp({ projectId: "demo-vampiras" }, "refugios"));
  const endpoint = new URL("http://" + host);
  connectFirestoreEmulator(db, endpoint.hostname, Number(endpoint.port), { mockUserToken: { sub: master.uid } });
  const { id } = await createCampaign(master, { name: "Assentamentos", system: "assimilacao" });
  const list = () => new Promise<RefugeOption[]>((resolve, reject) => {
    const stop = subscribeRefuges(id, (options) => { stop(); resolve(options); }, reject);
  });
  expect((await list()).map((option) => option.id)).toEqual(["main"]);
  const second = await createRefuge(id, master.uid, "Torre");
  await saveGroupSheetSection(id, master.uid, { name: "Fazenda" }, "assimilacao");
  await adjustAssimilacaoStat(id, master.uid, "population", "current", 1, "assimilacao", second);
  expect(await list()).toEqual([{ id: "main", name: "Fazenda" }, { id: second, name: "Torre" }]);
  const read = (sheetId: string) => getDoc(doc(db, "campaigns", id, "groupSheets", sheetId));
  expect((await read("main")).get("assimilacao.stats.population.current")).toBe(2);
  expect((await read(second)).get("assimilacao.stats.population.current")).toBe(3);
  expect((await read(second)).get("allowPlayerEdit")).toBe(false);
}, 30000);
