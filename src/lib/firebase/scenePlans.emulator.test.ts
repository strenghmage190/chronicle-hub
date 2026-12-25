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

import { collection, getDocsFromServer, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { updateCampaignMemberRole } from "./campaigns";
import { publishWorldClock } from "./live";
import {
  decideScene, saveScene, startScene, subscribeDue, type SceneDraft, type ScenePlan,
} from "./scenePlans";

it.skipIf(!host)("separa preparação, projeção e decisão privada com confirmação única", async () => {
  const gm = client("prep-owner");
  const player = client("prep-player");
  const stranger = client("prep-outsider");
  db = gm.connection;
  const {id, inviteCode} = await createCampaign(gm.user, {
    name:"Preparação", system:"assimilacao", theme:"obsidian",
  });
  const draft: SceneDraft = {
    title:"segredo", clue:"segredo", conditions:"segredo", encounterId:"",
    scenario:"Rua", body:"Chove", imageUrl:null, trackUrl:"", order:1,
    npcIds:[], hook:"segredo", delay:3, basis:"clock", sessionNumber:2,
  };
  const key = await saveScene(id,draft);
  const ref = (group:string, key:string) => doc(db,"campaigns",id,group,key);
  const read = async () => ({...(await getDocFromServer(ref("scenePlans",key))).data(),id:key}) as ScenePlan;
  const scene = await read();
  const denied = {code:"permission-denied"};
  db = stranger.connection;
  await expect(read()).rejects.toMatchObject(denied);
  db = player.connection;
  await joinCampaignByCode(player.user,inviteCode);
  await expect(read()).rejects.toMatchObject(denied);
  await expect(setDoc(ref("scenePlans","fake"),scene)).rejects.toMatchObject(denied);
  await expect(startScene(id,scene,player.user.uid)).rejects.toMatchObject(denied);

  db = gm.connection;
  await updateCampaignMemberRole(id,player.user.uid,"storyteller");
  db = player.connection;
  await startScene(id,scene,player.user.uid);
  db = gm.connection;
  await updateCampaignMemberRole(id,player.user.uid,"player");
  db = player.connection;
  await expect(read()).rejects.toMatchObject(denied);
  const spotlight = await getDocFromServer(ref("liveState","spotlight"));
  const track = await getDocFromServer(ref("liveState","soundtrack"));
  expect(spotlight.get("title")).toBe("Rua");
  expect(track.get("playing")).toBe(false);
  expect(track.get("updatedAt")).toEqual(spotlight.get("updatedAt"));
  expect(JSON.stringify([spotlight.data(),track.data()])).not.toContain("segredo");

  db = gm.connection;
  const pending = await read();
  await expect(decideScene(id,pending,gm.user.uid,"confirmed")).rejects.toThrow(/venceu/);
  await publishWorldClock(id,{day:4});
  await new Promise<void>((resolve,reject) => {
    const stop = subscribeDue(id,4,0,hasDue => { if (hasDue) { stop(); resolve(); } },reject);
  });
  const confirm = () => decideScene(id,pending,gm.user.uid,"confirmed");
  const results = await Promise.allSettled([confirm(),confirm()]);
  expect(results.filter(r => r.status==="fulfilled")).toHaveLength(1);
  const records = await getDocsFromServer(collection(db,"campaigns",id,"sceneDecisions"));
  const sessions = await getDocsFromServer(collection(db,"campaigns",id,"sessions"));
  expect(records.size).toBe(1);
  expect(sessions.size).toBe(1);
  expect(sessions.docs[0].get("isPublished")).toBe(false);
  expect(sessions.docs[0].get("activeQuests")[0].text).toBe("segredo");
  await expect(updateDoc(records.docs[0].ref,{day:0})).rejects.toMatchObject(denied);
  const lost = await saveScene(id,draft);
  await updateDoc(ref("scenePlans",lost),{revision:2,npcIds:["removed"],updatedAt:serverTimestamp()});
  await expect(startScene(id,{...scene,id:lost,revision:2},gm.user.uid,false,spotlight.get("updatedAt"))).rejects.toThrow(/removido/);

  db = player.connection;
  await expect(getDocFromServer(ref("sessions",sessions.docs[0].id))).rejects.toMatchObject(denied);
  await expect(getDocFromServer(ref("sceneDecisions",records.docs[0].id))).rejects.toMatchObject(denied);
}, 30000);
