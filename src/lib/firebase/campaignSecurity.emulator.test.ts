import { createCharacter, updateCharacter } from "./characters";
import { logDiceRoll, logV20WillpowerRoll } from "./dice";
import { defaultArticleLayout, defaultWikiLayout, type WikiLayout } from "@/lib/wiki/homeLayout";
import { createFaction, createLocation, createNpc, saveWikiHighlights } from "./wiki";
import { saveWikiLayout } from "./wikiLayout";
import type { User } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { collection,query,where,getDocs,connectFirestoreEmulator, deleteDoc, doc, getDocFromServer, getFirestore, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCampaign, joinCampaignByCode, removeCampaignMember, updateCampaignSettings, updateCampaignMemberRole } from "./campaigns";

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
  const { createTimelineEvent, readTimelineHistory, applyRulerChange, commentOnEvent, updateTimelineEvent } = await import("./timeline");
  const { getDefaultWorldCalendar } = await import("../diary/worldCalendar");
  const gm = client("calendar-gm");
  const player = client("calendar-player");
  db = gm.connection;
  const { id, inviteCode } = await createCampaign(gm.user, { name: "Tempo", system: "generic", theme: "obsidian" });
  const worldCalendar = { ...getDefaultWorldCalendar("generic"), currentYear: 0, moons: [], leapEvery: 4, firstSeason:"summer" as const, eclipseEvery:6 };
  await updateCampaignSettings(id, { worldCalendar });
  const event = await createTimelineEvent(id, {
    title: "Eclipse", era: "Antiga", orderIndex: 0, summary: "", inGameDate: "",
    markerColor:"#af1032", markerIcon:"moon", markerBackground:"dots", repeat:"yearly", tags: "céu", durationDays: 3, calendarYear: 0, calendarMonth: 0, calendarDay: 1,
    eventType: "lore", isVisible: false, linkedNpcIds: [], linkedFactionIds: [], linkedLocationIds: [],
  });
  const stored = doc(db,"campaigns",id,"timelineEvents",event);
  expect((await getDocFromServer(stored)).get("markerColor")).toBe("#af1032");
  await expect(updateDoc(stored,{markerColor:"invalid"})).rejects.toMatchObject({code:"permission-denied"});
  const author = {uid:gm.user.uid, displayName:gm.user.uid};
  const reader = {uid:player.user.uid, displayName:player.user.uid};
  await commentOnEvent(id, event, "Oculto", author);
  db = player.connection;
  await joinCampaignByCode(player.user, inviteCode);
  const ref = doc(db, "campaigns", id, "timelineEvents", event);
  expect((await getDocFromServer(doc(db, "campaigns", id))).get("worldCalendar.currentYear")).toBe(0);
  await expect(getDocFromServer(ref)).rejects.toMatchObject({ code: "permission-denied" });
  await expect(commentOnEvent(id, event, "Antes", reader)).rejects.toMatchObject({ code: "permission-denied" });
  await expect(updateCampaignSettings(id, { worldCalendar: { ...worldCalendar, currentYear: 1 } })).rejects.toMatchObject({ code: "permission-denied" });
  db = gm.connection;
  await updateTimelineEvent(id, event, { isVisible: true });
  db = player.connection;
  expect((await getDocFromServer(ref)).get("comments")).toMatchObject([{text:"Oculto",uid:author.uid}]);
  await expect(commentOnEvent(id,event,"Forjado",author)).rejects.toMatchObject({code:"permission-denied"});
  await expect(readTimelineHistory(id)).rejects.toMatchObject({code:"permission-denied"});
  await commentOnEvent(id, event, "Outro", reader, 0);
  expect((await getDocFromServer(ref)).get("comments")).toMatchObject([{text:"Oculto"}, {text:"Outro", reply:0, author:reader.displayName}]);
  await expect(updateTimelineEvent(id, event, { title: "Troca" })).rejects.toMatchObject({ code: "permission-denied" });
  await expect(setDoc(ref, { comments: ["Troca", "Outro", "Mais"], updatedAt: serverTimestamp() }, { merge: true }))
    .rejects.toMatchObject({ code: "permission-denied" });
  db = gm.connection;
  await applyRulerChange(id, event, { calendarDay: 1 }, { calendarDay: 4 });
  await expect(applyRulerChange(id, event, { calendarDay: 1 }, { calendarDay: 2 })).rejects.toThrow("Marco alterado");
  await applyRulerChange(id, event, { calendarDay: 4 }, { calendarDay: 1 });
  expect((await getDocFromServer(ref)).get("comments")).toMatchObject([{text:"Oculto"}, {text:"Outro", reply:0, author:reader.displayName}]);
  expect((await readTimelineHistory(id))[0]).toMatchObject({action:"Data",after:{calendarDay:1}});
  const { publishWorldClock } = await import("./live");
  await publishWorldClock(id, { day: 2 });
  expect((await getDocFromServer(doc(db, "campaigns", id))).get("worldCalendar.currentDay")).toBe(worldCalendar.currentDay + 1);
  const { createSessionEntry, updateSessionEntry } = await import("./diary");
  const legacy = await createSessionEntry(id, {
    sessionNumber: 2, title: "Antes", inGameDate: "Na primeira noite", realDate: "",
    activeQuests: [], isPublished: false, summary: "",
  });
  await updateSessionEntry(id, legacy, { title: "Prólogo" });
  const legacyRef = doc(db, "campaigns", id, "sessions", legacy);
  const saved = await getDocFromServer(legacyRef);
  expect(saved.get("title")).toBe("Prólogo");
  expect(saved.get("inGameDate")).toBe("Na primeira noite");
  expect(saved.get("isPublished")).toBe(false);
  expect(saved.get("calendarYear")).toBeUndefined();
  await expect(updateSessionEntry(id, legacy, { calendarYear: 0 })).rejects.toMatchObject({ code: "permission-denied" });
  await expect(getDocFromServer(doc(player.connection, "campaigns", id, "sessions", legacy)))
    .rejects.toMatchObject({ code: "permission-denied" });
  const session = await createSessionEntry(id, { sessionNumber: 1, title: "Dia", inGameDate: "", realDate: "",
    activeQuests: [], isPublished: true, summary: "", calendarYear: 0, calendarMonth: 0, calendarDay: 1 });
  expect((await getDocFromServer(doc(player.connection, "campaigns", id, "sessions", session))).get("calendarYear")).toBe(0);
}, 30000);

it.skipIf(!host)("personaliza a Wiki sem revelar destaques ocultos e impede alterações por jogadores", async () => {
  const owner = client("wiki-owner");
  const deputy = client("wiki-deputy");
  const player = client("wiki-reader");
  db = owner.connection;
  const { id, inviteCode } = await createCampaign(owner.user, { name: "Wiki", system: "beyonders", theme: "dark-fantasy" });
  const npc = await createNpc(id, {
    name: "Segredo", avatarUrl: null, visibilityState: "hidden", status: "alive", relationship: "neutral",
    roleTitle: "", affiliation: "", factionId: null, locationId: null, publicBio: "",
  });
  const faction = await createFaction(id, { name: "Ordem", crestUrl: null, philosophy: "", leaderName: "", territories: "", isVisible: true });
  const location = await createLocation(id, { name: "Porto", district: "", imageUrl: null, factionId: null, controllerNpcId: null, rules: "", description: "", isVisible: true });
  const picks = [{ type: "npc", id: npc }, { type: "location", id: location }, { type: "faction", id: faction }] as const;
  await saveWikiHighlights(id, [], [...picks]);
  const cards = Array.from({ length: 6 }, (_, i) => ({
    title: "Nota " + i, ...(i === 0 ? { hidden: true, heading: false } : {}), text: "", link: "https://example.org/story", width: 2, image: "/images/test.webp",
  }));
  await updateCampaignSettings(id, { wikiBannerUrl: "/images/wiki.webp" });
  const layout: WikiLayout = { position: "right", hidden: ["title"], columns: 4, featuredIndex: 2, shortcuts: ["map"], blocks: ["title", ...cards, "banner", "search", "catalog"] };
  await saveWikiLayout(id, layout, defaultWikiLayout);
  await expect(updateDoc(doc(db, "campaigns", id, "wikiSettings", "home"), { featuredIndex: 11 })).rejects.toMatchObject({ code: "permission-denied" });
  const article: WikiLayout = { position: "left", hidden: ["gallery"], blocks: [...cards, ...defaultArticleLayout.blocks] };
  for (const pick of picks) await saveWikiLayout(id, article, defaultArticleLayout, pick);
  await expect(saveWikiLayout(id, layout, defaultWikiLayout)).rejects.toThrow("outra janela");
  await expect(updateDoc(doc(db, "campaigns", id, "wikiSettings", "home"), {
    blocks: ["banner", "title", "search", "catalog", { ...cards[0], link: "javascript:alert(1)" }],
  })).rejects.toMatchObject({ code: "permission-denied" });
  db = deputy.connection;
  await joinCampaignByCode(deputy.user, inviteCode);
  db = player.connection;
  await joinCampaignByCode(player.user, inviteCode);
  const campaign = doc(db, "campaigns", id);
  const place = doc(campaign, "locations", location);
  expect((await getDocFromServer(campaign)).get("wikiBannerUrl")).toBe("/images/wiki.webp");
  expect((await getDocFromServer(doc(campaign, "wikiSettings", "home"))).get("blocks")[1]).toEqual(cards[0]);
  expect((await getDocFromServer(place)).get("wikiRank")).toBe(2);
  const denied = { code: "permission-denied" };
  await expect(getDocFromServer(doc(campaign, "npcs", npc))).rejects.toMatchObject(denied);
  await expect(getDocFromServer(doc(campaign, "npcs", npc, "wikiSettings", "layout"))).rejects.toMatchObject(denied);
  expect((await getDocFromServer(doc(place, "wikiSettings", "layout"))).data()).toEqual(article);
  await expect(saveWikiLayout(id, defaultArticleLayout, article, picks[1])).rejects.toMatchObject(denied);
  await expect(saveWikiHighlights(id, [], [picks[1]])).rejects.toMatchObject(denied);
  await expect(saveWikiLayout(id, defaultWikiLayout, layout)).rejects.toMatchObject(denied);
  await expect(updateCampaignSettings(id, { wikiBannerUrl: null })).rejects.toMatchObject(denied);
  db = owner.connection;
  const npcRef = doc(db, "campaigns", id, "npcs", npc);
  const npcLayout = doc(campaign, "npcs", npc, "wikiSettings", "layout");
  await updateDoc(npcRef, { visibilityState: "partial" });
  await expect(getDocFromServer(npcLayout)).rejects.toMatchObject(denied);
  await updateDoc(npcRef, { visibilityState: "revealed" });
  expect((await getDocFromServer(npcLayout)).data()).toEqual(article);
  await updateDoc(npcRef, { visibilityState: "hidden" });
  await expect(getDocFromServer(npcLayout)).rejects.toMatchObject(denied);
  await expect(updateDoc(doc(db, place.path), { wikiRank: 7 })).rejects.toMatchObject(denied);
  await expect(updateDoc(doc(db, campaign.path), { wikiBannerUrl: "javascript:alert(1)" })).rejects.toMatchObject(denied);
  await updateCampaignMemberRole(id, deputy.user.uid, "storyteller");
  db = deputy.connection;
  await saveWikiLayout(id, defaultWikiLayout, layout);
  await saveWikiLayout(id, defaultArticleLayout, article, picks[2]);
  await saveWikiHighlights(id, [...picks], [picks[2]]);
  await updateCampaignSettings(id, { wikiBannerUrl: null });
  expect((await getDocFromServer(place)).get("wikiRank")).toBeUndefined();
  expect((await getDocFromServer(doc(campaign, "factions", faction))).get("wikiRank")).toBe(1);
  expect((await getDocFromServer(campaign)).get("wikiBannerUrl")).toBeNull();
}, 30000);

it.skipIf(!host)("isola destinatários, movimenta lotes e dispara a Wiki só na hora marcada",async()=>{
  const {createTimelineEvent,applyRulerChanges,updateTimelineEvent}=await import("./timeline");
  const {advanceHour,setEffect,executeEffect}=await import("./narrative");
  const {normalizeWorldCalendar}=await import("../diary/worldCalendar");
  const gm=client("time-owner"),player=client("time-reader"),other=client("time-other");
  db=gm.connection;
  const {id,inviteCode}=await createCampaign(gm.user,{name:"Horas",system:"generic",theme:"obsidian"});
  for(const who of [player,other]){db=who.connection;await joinCampaignByCode(who.user,inviteCode)}
  db=gm.connection;
  const worldCalendar=normalizeWorldCalendar({currentYear:0,currentDay:1,currentMonth:0,currentHour:0,seasonNames:["Sal"]});
  await updateCampaignSettings(id,{worldCalendar});
  const data={title:"Noite",summary:"",era:"Arco",inGameDate:"",eventType:"lore" as const,isVisible:false,orderIndex:0,calendarYear:0,calendarMonth:0,calendarDay:1,hour:1,linkedNpcIds:[],linkedLocationIds:[],linkedFactionIds:[]};
  const secret=await createTimelineEvent(id,{...data,recipientUid:player.user.uid});
  const second=await createTimelineEvent(id,data);
  const ref=(who:typeof gm)=>doc(who.connection,"campaigns",id,"timelineEvents",secret);
  expect((await getDocFromServer(ref(player))).get("title")).toBe("Noite");
  const inbox=(who:typeof gm)=>getDocs(query(collection(who.connection,"campaigns",id,"timelineEvents"),where("recipientUid","==",player.user.uid)));
  expect((await inbox(player)).size).toBe(1);
  await expect(inbox(other)).rejects.toMatchObject({code:"permission-denied"});
  await expect(getDocFromServer(ref(other))).rejects.toMatchObject({code:"permission-denied"});
  await expect(updateTimelineEvent(id,secret,{isVisible:true})).rejects.toMatchObject({code:"permission-denied"});
  const moves=[secret,second].map(id=>({id,before:{orderIndex:0},after:{orderIndex:5}}));
  await applyRulerChanges(id,moves);
  await expect(applyRulerChanges(id,[{...moves[0],before:{orderIndex:5},after:{orderIndex:9}},moves[1]])).rejects.toThrow();
  expect((await getDocFromServer(ref(gm))).get("orderIndex")).toBe(5);
  const npc=await createNpc(id,{name:"Dália",visibilityState:"hidden",status:"alive",relationship:"neutral",avatarUrl:null,roleTitle:"",affiliation:"",factionId:null,locationId:null,publicBio:""});
  const target=doc(db,"campaigns",id,"npcs",npc);
  await setEffect(id,second,{kind:"npcs",target:npc,faction:""});
  await expect(getDocFromServer(doc(player.connection,"campaigns",id,"timelineEffects",second))).rejects.toMatchObject({code:"permission-denied"});
  await executeEffect(id,second);
  expect((await getDocFromServer(target)).get("visibilityState")).toBe("hidden");
  await advanceHour(id,worldCalendar);
  await executeEffect(id,second);
  expect((await getDocFromServer(target)).get("visibilityState")).toBe("revealed");
  expect((await getDocFromServer(doc(db,"campaigns",id,"timelineEffects",second))).exists()).toBe(false);
  const faction=await createFaction(id,{name:"Ordem",crestUrl:null,philosophy:"",leaderName:"",territories:"",isVisible:true});
  const pin=doc(db,"campaigns",id,"mapPins","porto");
  const zone=doc(db,"campaigns",id,"mapTerritories","sul");
  const base={campaignId:id,color:"#aabbee",lat:0,lng:0,mapId:"main",createdAt:serverTimestamp(),updatedAt:serverTimestamp()};
  await setDoc(pin,{...base,label:"Porto",subtitle:"",description:"",category:"location",isVisible:false,isSecret:true});
  await setDoc(zone,{...base,name:"Sul",radius:10,notes:"",isVisible:true});
  await setEffect(id,second,{kind:"mapPins",target:pin.id,faction:""});
  await executeEffect(id,second);
  expect((await getDocFromServer(doc(player.connection,pin.path))).get("isSecret")).toBe(false);
  await setEffect(id,second,{kind:"mapTerritories",target:zone.id,faction});
  await executeEffect(id,second);
  expect((await getDocFromServer(zone)).get("factionId")).toBe(faction);
  await removeCampaignMember(id,player.user.uid);
  await expect(getDocFromServer(ref(player))).rejects.toMatchObject({code:"permission-denied"});
},30000);

it.skipIf(!host)("grava a edição inicial apenas em campanhas de Ordem", async () => {
  for (const edition of ["arquivo", "vigilia", "legado", "generic"] as const) {
    const owner = client("edition-" + edition + "-" + Date.now());
    db = owner.connection;
    const { id } = await createCampaign(owner.user, {
      name: "Arquivo de campo",
      system: edition === "generic" ? "generic" : "ordem_paranormal",
      ordemEdition: edition === "generic" ? "vigilia" : edition,
    });
    const saved = await getDocFromServer(doc(db, "campaigns", id));
    expect(saved.data()?.ordemEdition).toBe(edition === "generic" ? undefined : edition);
  }
}, 20000);

it.skipIf(!host)("aceita o códice V20 e restringe a troca de tema ao Mestre", async () => {
  const gm = client("codex-gm");
  const player = client("codex-player");
  db = gm.connection;
  const { id, inviteCode } = await createCampaign(gm.user, { name: "Códice", system: "vtm_v20" });
  const ref = doc(db, "campaigns", id);
  expect((await getDocFromServer(ref)).get("theme")).toBe("emerald-codex");
  db = player.connection;
  await joinCampaignByCode(player.user, inviteCode);
  await expect(updateDoc(doc(db, "campaigns", id), { theme: "obsidian" }))
    .rejects.toMatchObject({ code: "permission-denied" });
  await updateDoc(ref, { theme: "obsidian" });
  await updateDoc(ref, { theme: "emerald-codex" });
  await expect(updateDoc(ref, { theme: "unknown" })).rejects.toMatchObject({ code: "permission-denied" });
  expect((await getDocFromServer(doc(db, "campaigns", id))).get("theme")).toBe("emerald-codex");
}, 30000);

it.skipIf(!host)("restringe gastos e testes V20 em ficha alheia ao Mestre", async () => {
  const gm = client("v20-gm");
  const owner = client("v20-owner");
  const other = client("v20-other");
  db = gm.connection;
  const { id, inviteCode } = await createCampaign(gm.user, { name: "Corte", system: "vtm_v20" });
  db = owner.connection;
  await joinCampaignByCode(owner.user, inviteCode);
  const characterId = await createCharacter({
    campaignId: id, userId: owner.user.uid, name: "Lia", playerName: "Ana", system: "vtm_v20",
    initialSystemData: { bloodPoolCurrent: 1, willpowerTemp: 1 },
  });
  const ref = doc(db, "campaigns", id, "characters", characterId);
  const roll = (user: User, rollType: string) => ({
    rollerUid: user.uid, rollerName: "Narrador", system: "vtm_v20" as const,
    rollType, label: "Autocontrole", summary: "Um sucesso", details: { characterId }, outcome: "success",
  });
  const spendBlood = () => updateCharacter(id, characterId, { systemDataPatch: { bloodPoolCurrent: 0 } });
  db = other.connection;
  await joinCampaignByCode(other.user, inviteCode);
  await expect(spendBlood()).rejects.toMatchObject({ code: "permission-denied" });
  await expect(logV20WillpowerRoll(id, characterId, false, roll(other.user, "v20_pool")))
    .rejects.toMatchObject({ code: "permission-denied" });
  await expect(logDiceRoll(id, roll(other.user, "v20_frenzy"))).rejects.toMatchObject({ code: "permission-denied" });
  expect((await getDocFromServer(ref)).get("systemData")).toMatchObject({ bloodPoolCurrent: 1, willpowerTemp: 1 });
  db = gm.connection;
  await spendBlood();
  await logV20WillpowerRoll(id, characterId, false, roll(gm.user, "v20_pool"));
  await new Promise(resolve => setTimeout(resolve, 300));
  const frenzyId = await logDiceRoll(id, roll(gm.user, "v20_frenzy"));
  expect((await getDocFromServer(ref)).get("systemData")).toMatchObject({ bloodPoolCurrent: 0, willpowerTemp: 0 });
  expect((await getDocFromServer(doc(owner.connection, "campaigns", id, "diceLogs", frenzyId)))
    .get("details.characterId")).toBe(characterId);
}, 30000);
