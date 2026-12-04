import { initializeApp } from "firebase/app";
import type { User } from "firebase/auth";
import { connectFirestoreEmulator, doc, getDoc, getFirestore } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { logDiceRoll } from "./dice";
import { createCampaign } from "./campaigns";
import { setAutoChaos, subscribeChaosRolls, syncChaosFromRolls } from "./beyondersCombat";

let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));
const host = process.env.FIRESTORE_EMULATOR_HOST;

it.skipIf(!host)("duas transações disputando o mesmo recibo creditam uma vez", async () => {
  db = getFirestore(initializeApp({projectId:"demo-vampiras"}, "caos"));
  const url = new URL("http://" + host);
  const master = {uid:"gm-caos",displayName:"Mestre",email:"gm@example.org"} as User;
  connectFirestoreEmulator(db,url.hostname,Number(url.port),{mockUserToken:{sub:master.uid}});
  const {id} = await createCampaign(master,{name:"Teste do Caos",system:"beyonders"});
  const roll = {id:"mesma-rolagem",details:{corruption:8},label:"Pimenteira", rollerName:"Vaz"};
  await Promise.all([syncChaosFromRolls(id,[roll]),syncChaosFromRolls(id,[roll])]);
  const ref = doc(db,"campaigns",id,"liveState","chaosPool");
  const result = await getDoc(ref);
  expect(result.get("points")).toBe(8);
  expect(result.get("history")).toHaveLength(1);
  const received = new Promise<void>((resolve, reject) => {
    const stop = subscribeChaosRolls(id, logs => {
      if (!logs.length) return;
      stop();
      syncChaosFromRolls(id, logs).then(resolve, reject);
    }, reject);
  });
  await logDiceRoll(id, {rollerUid:master.uid, rollerName:"Vaz", system:"beyonders", rollType:"narrative",
    label:"Adaga", outcome:"concluída", summary:"2 Corrupção", details:{totals:{corrupcao:2}}});
  await received;
  await setAutoChaos(id,false);
  await syncChaosFromRolls(id,[{...roll,id:"pausada"}]);
  await setAutoChaos(id,true);
  await syncChaosFromRolls(id,[{...roll,id:"pausada",createdAtMs:1}]);
  expect((await getDoc(ref)).get("points")).toBe(10);
}, 30000);
