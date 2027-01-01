import { openRefuge, sendChoice, finishRefuge } from "./ordemRest";
import { advanceInitiativeCharacter } from "./ordemCommands";
import {saveCombat,applyCombatImpact} from "./ordemCombat";
import {emptyImpact,targetOf} from "../systems/ordemImpact";
import type { CampaignInitiativeState } from "../v5/types";
import { saveGamma, advanceGammaGroup } from "./gamma";
import { initial, finish } from "@/components/character/gamma";
import { arsenalCommit } from "./ordemArsenal";
import { attackPool, attackRecord, damage, damageRecord, remainingAmmo } from "@/components/devkit/ordemCombat";
import { updateCampaignSettings } from "./campaigns";
import { logDiceRoll, logSecretDiceRoll, subscribeDiceLogs, subscribeSecretDiceLogs } from "./dice";
import { actionPayload, rollPayload } from "@/components/storyteller/ordemRollLog";
import { recordTest } from "@/components/devkit/ordemTable";
import { pool } from "@/components/devkit/ordemRoll";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Dice3DOverlay } from "@/components/dice/Dice3DOverlay";
import { OrdemInitiativeShortcuts } from "@/components/live/OrdemInitiativeShortcuts";
import { skillCatalog } from "@/components/devkit/ordemSkillCatalog";
import { deleteApp, initializeApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  runTransaction,
  doc,
  getDocFromServer,
  getFirestore,
  setDoc,
  serverTimestamp,
  updateDoc,
  terminate,
  type Firestore,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { newAgent, prepareAgent } from "@/components/character/wizard/ordemCreation";
import { archiveSceneFields, adjustDossier, readOrdemDossier } from "@/components/character/ordemDossierData";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
import { characterResources } from "./sessionResources";
import { settleCampaignEditors } from "./pendingCampaignWrites";
import { safeUuid } from "@/lib/utils";
import { adjustOrdemResource, createCharacter, updateCharacter } from "./characters";

let db: Firestore;
vi.mock("./config", () => ({
  getFirebaseDb: () => db,
  requireFirebaseDb: () => db,
  getFirebaseAuth: () => ({ currentUser: { uid: "reader" } }),
}));

const host = process.env.FIRESTORE_EMULATOR_HOST;
async function fixture() {
    const address = new URL("http://" + host);
    expect(["localhost", "127.0.0.1"]).toContain(address.hostname);
    const projectId = "demo-vampiras";
    const id = safeUuid();
    const root = `http://${host}/v1/projects/${projectId}/databases/(default)/documents/campaigns/${id}`;
    const members = ["gm", "owner", "reader", "co"];
    async function seed(path: string, fields: object) {
      const result = await fetch(root + path, {
        method: "PATCH",
        headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
        body: JSON.stringify({ fields }),
      });
      expect(result.ok).toBe(true);
    }
    await seed("", {
      system: { stringValue: "ordem_paranormal" },
      storytellerId: { stringValue: "gm" },
      memberIds: { arrayValue: { values: members.map((stringValue) => ({ stringValue })) } },
    });
    await seed("/members/co", { role: { stringValue: "storyteller" } });
    const clients = [...members, "outside"].map((uid) => {
      const client = getFirestore(initializeApp({ projectId }, uid + id));
      connectFirestoreEmulator(client, address.hostname, Number(address.port), {
        mockUserToken: { sub: uid },
      });
      return client;
    });
    return { clients, seed, members, id };
}

it.skipIf(!host)(
  "Somente Mestre e Co-Mestre escolhem a edição de Ordem na ficha",
  async () => {
    const { clients, seed, members, id } = await fixture();
    const [gm, owner, reader, co, outside] = clients;

    try {
      db = owner;
      const params = {
        system: "ordem_paranormal" as const,
        campaignId: id,
        userId: "owner",
        name: "Ana",
        playerName: "Jogadora",
      };

      const key = await createCharacter(params);
      const ref = (client: Firestore) => doc(client, "campaigns", id, "characters", key);
      const denied = { code: "permission-denied" };
      const setEdition = (edition: string) =>
        updateCharacter(id, key, { systemDataPatch: { ordemEdition: edition } });
      await expect(setEdition("legado")).rejects.toMatchObject(denied);
      await expect(createCharacter({ ...params, initialSystemData: { ordemEdition: "vigilia" } })).rejects.toMatchObject(denied);
      await seed("", {
        system: { stringValue: "ordem_paranormal" },
        ordemEdition: { stringValue: "vigilia" },
        storytellerId: { stringValue: "gm" },
        memberIds: { arrayValue: { values: members.map((stringValue) => ({ stringValue })) } },
      });
      const second = await createCharacter({ ...params, initialSystemData: { ordemEdition: "vigilia" } });
      expect((await getDocFromServer(doc(owner, "campaigns", id, "characters", second))).get("systemData.ordemEdition")).toBe("vigilia");
      await expect(createCharacter({ ...params, initialSystemData: { ordemEdition: "legado" } })).rejects.toMatchObject(denied);
      await expect(setEdition("vigilia")).rejects.toMatchObject(denied);
      db = gm;
      const agent = doc(gm, "campaigns", id, "characters", second);
      const snapshot = (await getDocFromServer(agent)).data() as CharacterData;
      characterResources.add(agent.path, snapshot, char => ({
        systemData: adjustDossier(char, "vigilia", "pd", 1),
      }), () => {});
      await settleCampaignEditors(id);
      const reopened = await getDocFromServer(doc(owner, agent.path));
      expect(reopened.get("systemData.ordemDossiers.vigilia.meters.pd")).toBe(1);
      expect(reopened.get("systemData.pvCurrent")).toBe(snapshot.systemData?.pvCurrent);
      await setEdition("vigilia");
      await expect(setEdition("invalida")).rejects.toMatchObject(denied);
      db = owner;
      await updateCharacter(id, key, { systemDataPatch: { peCurrent: 0 } });
      expect((await getDocFromServer(ref(owner))).get("systemData.ordemEdition")).toBe("vigilia");
      await expect(updateDoc(ref(owner), { systemData: {} })).rejects.toMatchObject(denied);
      for (const client of [reader, outside]) {
        await expect(updateDoc(ref(client), { "systemData.ordemEdition": "arquivo" })).rejects.toMatchObject(
          denied,
        );
      }
      const sin=(client:Firestore)=>doc(ref(client),"gammaSecrets","sin");
      await setDoc(sin(owner),{text:"Segredo de teste"});
      expect((await getDocFromServer(sin(gm))).get("text")).toBe("Segredo de teste");
      const relation=(degree:number)=>updateDoc(ref(owner),{"systemData.ordemDossiers.vigilia.gamma":{access:{reader:0},bonds:[{uid:"reader",degree}]}});
      await relation(2);
      await expect(getDocFromServer(sin(reader))).rejects.toMatchObject(denied);
      await relation(3);
      expect((await getDocFromServer(sin(reader))).get("text")).toBe("Segredo de teste");
      await expect(setDoc(sin(reader),{text:"alterado"})).rejects.toMatchObject(denied);
      await expect(getDocFromServer(sin(outside))).rejects.toMatchObject(denied);
      await relation(1);
      await expect(getDocFromServer(sin(reader))).rejects.toMatchObject(denied);
      const action = (uid: string) =>
        saveGamma(id, key, uid, "Ana", { ...initial, analysis: 2, rev: 1 }, {}, 1, 0);
      for (const client of [reader, outside]) {
        db = client;
        await expect(action("reader")).rejects.toMatchObject(denied);
      }
      db = owner;
      await action("owner");
      await expect(action("owner")).rejects.toThrow("Ficha alterada");
      const pending = {
        id: "abc",
        name: "Inspecionar",
        attr: "men",
        dt: 7,
        faces: [8, 6],
        raw: [5, 6],
        rolls: [5, 6],
        fear: 0,
        modifier: 0,
        attack: false,
        damage: 0,
        rerolled: false,
        cost: 0,
      };
      await saveGamma(id, key, "owner", "Ana", { ...initial, analysis: 2, rev: 2, pending }, {}, 1, 0);
      const last = finish(pending, [6, 6], -1, false);
      const publish = () =>
        saveGamma(id, key, "owner", "Ana", { ...initial, analysis: 1, rev: 3, last }, {}, 1, 0, last);
      await publish();
      await expect(publish()).rejects.toThrow("Ficha alterada");
      const saved = (await getDocFromServer(ref(gm))).get("systemData.ordemDossiers.vigilia.gamma");
      expect(saved).toMatchObject({ analysis: 1, last: { total: 12, outcome: "Sucesso crítico" } });
      db = reader;
      const other = await createCharacter({ ...params, userId: "reader", name: "Bia", initialSystemData: { ordemEdition: "vigilia" } });
      db = gm;
      await updateCharacter(id, other, { systemDataPatch: { ordemEdition: "vigilia" } });
      const offer = {
        id: "reacao",
        target: other,
        kind: "Prontidão" as const,
        test: pending.id,
        bond: "",
        amount: 0,
        delivered: false,
        index: 0,
      };
      db = reader;
      await saveGamma(id, other, "reader", "Bia", { ...initial, pending, rev: 1 }, {}, 1, 0);
      db = owner;
      await saveGamma(id, key, "owner", "Ana", { ...saved, offer, rev: 4 }, { "meters.pd": 2 }, 1, 0, undefined, {
        id: other,
        rev: 1,
      });
      db = reader;
      const receipt = { id: offer.id, source: key, status: "aceita" as const, index: 0 };
      await saveGamma(id, other, "reader", "Bia", { ...initial, pending, receipt, rev: 2 }, {}, 1, 0, undefined, {
        id: key,
        rev: 4,
      });
      db = owner;
      const deliver = (rev: number) =>
        saveGamma(
          id,
          key,
          "owner",
          "Ana",
          { ...saved, offer: { ...offer, delivered: true, amount: 3 }, readyUsed: true, rev: 5 },
          { "meters.pd": 0 },
          1,
          2,
          undefined,
          { id: other, rev },
        );
      await expect(deliver(1)).rejects.toThrow("Reação expirada");
      await deliver(2);
      await expect(deliver(2)).rejects.toThrow("Ficha alterada");
      db = reader;
      await saveGamma(
        id,
        other,
        "reader",
        "Bia",
        {
          ...initial,
          pending: { ...pending, rolls: [3, 6] },
          receipt: { ...receipt, status: "aplicada" },
          rev: 3,
        },
        {},
        1,
        0,
        undefined,
        { id: key, rev: 5 },
      );
      db = gm;
      await expect(
        advanceGammaGroup(
          id,
          [
            { id: key, rev: 5 },
            { id: other, rev: 3 },
          ],
          "cena",
        ),
      ).rejects.toThrow("pendente");
      await advanceGammaGroup(id, [{ id: key, rev: 5 }], "rodada");
      expect((await getDocFromServer(ref(owner))).get("systemData.ordemDossiers.vigilia.gamma")).toMatchObject({
        round: 2,
        readyUsed: false,
      });
      db = co;
      await setEdition("legado");
      expect((await getDocFromServer(ref(owner))).get("systemData.ordemEdition")).toBe("legado");
      for (const edition of ["vigilia", "legado"] as const) {
        await seed("", {
          system: { stringValue: "ordem_paranormal" }, ordemEdition: { stringValue: edition },
          storytellerId: { stringValue: "gm" },
          memberIds: { arrayValue: { values: members.map(stringValue => ({ stringValue })) } },
        });
        db = owner;
        const beta = edition === "vigilia";
        const weapon = beta ? "Gládio" : "Pistola";
        const draft = newAgent(edition);
        Object.assign(draft, { name: "Ana", role: "Analista", origin: "Investigador", trail: "Exorcista",
          gear: [weapon], pv: 22, pd: 12, values: beta ? { fis: 10, Luta: 8 }
            : { agi: 3, for: 1, int: 1, pre: 1, vig: 3, Luta: 15, Reflexos: 5 } });
        const { data, errors } = prepareAgent(edition, draft);
        expect(Object.values(errors).flat()).toEqual([]);
        const agentId = await createCharacter({ ...params, initialSystemData: data, isPrivate: true });
        const saved = (client: Firestore) => getDocFromServer(doc(client, "campaigns", id, "characters", agentId));
        await expect(saved(reader)).rejects.toMatchObject(denied);
        await updateCharacter(id, agentId, { systemDataPatch: { [`ordemDossiers.${edition}.meters.pv`]: 0 } });
        const sheet = readOrdemDossier((await saved(gm)).data() as CharacterData, edition);
        expect(sheet.meters.pv).toBe(0);
        expect(sheet.meters.pvMax).toBe(beta ? 22 : 16);
        expect(sheet.equipped.map(w => w.name)).toEqual([weapon]);
        expect(sheet.value("Luta")).toBe(beta ? 8 : 15);
      }
    } finally {
      await Promise.all(
        clients.map(async (client) => {
          await terminate(client);
          await deleteApp(client.app);
        }),
      );
    }
  },
  30000,
);

it.skipIf(!host)("Mestre troca o manual de uma campanha antiga sem editar as fichas ou outros campos", async () => {
  const { clients, id, seed } = await fixture();
  const [gm, player, , co, outside] = clients;
  const ref = (client: Firestore) => doc(client, "campaigns", id);
  const denied = { code: "permission-denied" };
  try {
    db = gm;
    for (const ordemEdition of ["vigilia", "legado", "arquivo"] as const) {
      await updateCampaignSettings(id, { ordemEdition });
      expect((await getDocFromServer(ref(player))).get("ordemEdition")).toBe(ordemEdition);
    }
    await updateCampaignSettings(id,{ordemFear:true,ordemWounds:false});
    expect((await getDocFromServer(ref(player))).data()).toMatchObject({ordemFear:true,ordemWounds:false});
    await updateCampaignSettings(id,{ordemWounds:true});
    expect((await getDocFromServer(ref(co))).data()).toMatchObject({ordemFear:true,ordemWounds:true});
    await expect(updateDoc(ref(gm),{ordemWounds:"sim",updatedAt:serverTimestamp()})).rejects.toMatchObject(denied);
    for (const client of [player, co, outside]) {
      db = client;
      await expect(updateCampaignSettings(id,{ordemFear:false})).rejects.toMatchObject(denied);
      await expect(updateCampaignSettings(id, { ordemEdition: "legado" })).rejects.toMatchObject(denied);
    }
    for (const patch of [{ ordemEdition: "invalida" }, { ordemEdition: "vigilia", storytellerId: "owner" }]) {
      await expect(updateDoc(ref(gm), { ...patch, updatedAt: serverTimestamp() })).rejects.toMatchObject(denied);
    }
    db = gm;
    for (const system of ["ordem_paranormal", "vtm_v5"]) {
      await seed("", {
        system: { stringValue: system }, storytellerId: { stringValue: "gm" },
        archived: { booleanValue: system === "ordem_paranormal" },
      });
      await expect(updateCampaignSettings(id, { ordemEdition: "vigilia" })).rejects.toMatchObject(denied);
      await expect(updateCampaignSettings(id,{ordemWounds:true})).rejects.toMatchObject(denied);
    }
  } finally {
    await Promise.all(clients.map(client => deleteApp(client.app)));
  }
}, 30000);

it.skipIf(!host)("Iniciativa de Ordem sincroniza dados públicos nos dois sentidos e isola os secretos", async () => {
  const { clients, id } = await fixture();
  const [gm, player] = clients;
  const stop: (() => void)[] = [];
  try {
    const notice = (entry: DiceLogEntry) => renderToStaticMarkup(createElement(Dice3DOverlay, {
      entry, showDice: true, onDismiss: () => {},
    }));
    let table: DiceLogEntry[] = [], screen: DiceLogEntry[] = [], secrets: DiceLogEntry[] = [];
    db = player;
    stop.push(subscribeDiceLogs(id, rows => { table = rows; }));
    db = gm;
    stop.push(subscribeDiceLogs(id, rows => { screen = rows; }));
    stop.push(subscribeSecretDiceLogs(id, rows => { secrets = rows; }, undefined, true));
    for (const edition of ["arquivo", "vigilia", "legado"] as const) {
      const beta = edition === "vigilia";
      db = gm;
      await updateCampaignSettings(id, { ordemEdition: edition });
      db = player;
      const key = await createCharacter({
        campaignId: id, userId: "owner", system: "ordem_paranormal", name: "Ana", playerName: "Jogadora",
        initialSystemData: beta ? { ordemEdition: edition, ordemDossiers: { vigilia: { values: { fis: 8, Luta: 4 } } } }
          : { ordemEdition: edition, attributes: { for: 2 } },
      });
      const snap = await getDocFromServer(doc(gm, "campaigns", id, "characters", key));
      const character = { ...snap.data(), id: key } as CharacterData;
      const shortcuts = renderToStaticMarkup(createElement(OrdemInitiativeShortcuts, { character }));
      const { attrs, list } = skillCatalog(edition);
      const skill = list.find(item => item.name === "Luta")!;
      const attribute = attrs.find(item => item.key === skill.attr)!;
      expect(shortcuts).toContain(attribute.label);
      expect(shortcuts).toContain('value="Luta"');
      const { value } = readOrdemDossier(character, edition);
      const dice = pool(edition, value(attribute.key), value(skill.name));
      expect(dice.faces).toEqual(beta ? [8, 4] : [20, 20]);
      const input = (uid: string, secret: boolean) => rollPayload(recordTest({
        actor: character.name, attribute: attribute.label, skill: skill.name, secret,
        dice, rolls: [7, 3], dt: 10,
      }), uid, uid, key);
      db = gm;
      const pub = await logDiceRoll(id, input("gm", false));
      await vi.waitFor(() => expect(table[0]?.id).toBe(pub), { timeout: 5000 });
      expect(notice(table[0]).match(/<small>d[0-9]+<\/small>/g)).toEqual(dice.faces.map(n => "<small>d" + n + "</small>"));
      db = player;
      const reply = await logDiceRoll(id, input("owner", false));
      await vi.waitFor(() => expect(screen[0]?.id).toBe(reply), { timeout: 5000 });
      await new Promise(resolve => setTimeout(resolve, 300)); // Janela de 250 ms por usuário.
      db = gm;
      const hidden = await logSecretDiceRoll(id, input("gm", true));
      await vi.waitFor(() => expect(secrets[0]).toMatchObject({ id: hidden, isSecret: true }), { timeout: 5000 });
      expect(notice(secrets[0])).toBe("");
      const denied = { code: "permission-denied" };
      await expect(getDocFromServer(doc(player, "campaigns", id, "secretDiceLogs", hidden))).rejects.toMatchObject(denied);
      db = player;
      await expect(logSecretDiceRoll(id, input("owner", true))).rejects.toMatchObject(denied);
      expect(table.map(row => row.id)).not.toContain(hidden);
      await new Promise(resolve => setTimeout(resolve, 300));
    }
    expect(table).toHaveLength(6);
    expect(secrets).toHaveLength(3);
  } finally {
    stop.forEach(unsubscribe => unsubscribe());
    await Promise.all(clients.map(client => deleteApp(client.app)));
  }
}, 30000);

it.skipIf(!host)("Arsenal e iniciativa disputam o último disparo sem duplicar custo, dano ou histórico", async () => {
  const { clients, id } = await fixture();
  const [gm, player] = clients;
  const stop: (() => void)[] = [];
  let publicRows: DiceLogEntry[] = [], secretRows: DiceLogEntry[] = [];
  try {
    db = player;
    stop.push(subscribeDiceLogs(id, rows => { publicRows = rows; }));
    db = gm;
    stop.push(subscribeSecretDiceLogs(id, rows => { secretRows = rows; }, undefined, true));
    for (const edition of ["arquivo", "legado", "vigilia"] as const) {
      db = gm;
      await updateCampaignSettings(id, { ordemEdition: edition });
      db = player;
      const name = { arquivo: "Revólver", legado: "Pistola", vigilia: "Balista" }[edition];
      const beta = edition === "vigilia";
      const key = await createCharacter({
        campaignId: id, userId: "owner", system: "ordem_paranormal", name: "Ana", playerName: "Jogadora",
        initialSystemData: {
          ...(edition === "arquivo" ? {} : { ordemEdition: edition }), peMax: 8, peCurrent: 6,
          ordemDossiers: { [edition]: { bag: { [name]: { quantity: 1, equipped: true } },
            ammo: { [name]: 1 }, meters: { pe: 6, pd: 4 }, pdLimit: 4, peLimit: 8 } },
        },
      });
      const read = async () => readOrdemDossier((await getDocFromServer(
        doc(player, "campaigns", id, "characters", key))).data() as CharacterData, edition);
      const sheet = await read();
      const gun = sheet.equipped[0];
      const actor = { id: key, edition, ammo: sheet.ammo, cursed: false, unit: beta ? "PD" : "PE" };
      const master = arsenalCommit(id, { uid: "gm", displayName: "Mestre" }, { ...actor, fromShield: true });
      const owner = arsenalCommit(id, { uid: "owner", displayName: "Jogadora" }, actor);
      const dice = attackPool(edition, gun, beta ? 8 : 2, beta ? 4 : 5, 0);
      const attack = attackRecord(dice, gun, [7, 3], 5);
      await expect(owner(gun, attack, 2, true)).rejects.toMatchObject({ code: "permission-denied" });
      expect((await read()).ammo[name]).toBe(1);
      db = gm;
      const first = master(gun, attack, 2, false);
      db = player;
      const results = await Promise.allSettled([first, owner(gun, attack, 2, false)]);
      expect(results.filter(r => r.status === "fulfilled")).toHaveLength(1);
      await vi.waitFor(() => expect(publicRows[0]?.details?.characterId).toBe(key));
      expect(publicRows.filter(r => r.details?.characterId === key)).toHaveLength(1);
      const after = await read();
      expect(remainingAmmo(gun, after.ammo)).toBe(0);
      expect(beta ? after.meters.pd : after.meters.pe).toBe(beta ? 2 : 4);
      await new Promise(resolve => setTimeout(resolve, 310));
      db = gm;
      const harm = damage(gun, 0, false, attack.dice);
      const record = damageRecord(gun, harm, harm.faces.map(() => 3), attack.dice, dice.faces);
      await master(gun, record, 0, true);
      await vi.waitFor(() => expect(secretRows[0]?.details).toMatchObject({
        characterId: key, edition, total: record.total, diceSides: record.diceSides,
      }));
      expect(publicRows.some(row => row.rollType === "ordem_damage")).toBe(false);
      db = player;
      await arsenalCommit(id, { uid: "owner", displayName: "Jogadora" }, { ...actor, ammo: after.ammo })(gun, "reload", 0, false);
      const reloaded = await read();
      expect(reloaded.ammo[name]).toBe(gun.capacity);
      expect(beta ? reloaded.meters.pd : reloaded.meters.pe).toBe(beta ? 2 : 4);
    }
  } finally {
    stop.forEach(unsubscribe => unsubscribe());
    await Promise.all(clients.map(client => deleteApp(client.app)));
  }
}, 30000);

it.skipIf(!host)("Ataques personalizados registram o dano público e isolam o teste secreto do mestre", async () => {
  const { clients, id } = await fixture();
  const [gm, player] = clients;
  try {
    db = gm;
    for (const edition of ["arquivo","vigilia","legado"] as const) {
      const member = { uid:"gm", displayName:"Mestre" };
      const attack = actionPayload(member, edition, "Guia", "Ana", "Garras", {
        formula: edition === "vigilia" ? "d8+d6" : "2d20+3", rolls:[7,3], total:10,
        faces: edition === "vigilia" ? [8,6] : [20,20], verdict:"Sucesso", difficulty:9,
      });
      const hidden = await logSecretDiceRoll(id, attack);
      await expect(getDocFromServer(doc(player,"campaigns",id,"secretDiceLogs",hidden)))
        .rejects.toMatchObject({ code:"permission-denied" });
      await new Promise(resolve => setTimeout(resolve, 300));
      const damage = actionPayload(member, edition, "Guia", "Ana", "Garras", {
        formula:"2d6", rolls:[2,4], faces:[6,6], total:6, verdict:"Dano",
      });
      const pub = await logDiceRoll(id, damage);
      const seen = await getDocFromServer(doc(player,"campaigns",id,"diceLogs",pub));
      expect(seen.data()).toMatchObject({ rollType:"ordem_damage", details: { edition, target:"Ana", total:6 } });
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  } finally {
    await Promise.all(clients.map(client => deleteApp(client.app)));
  }
}, 30000);

it.skipIf(!host)("impacto de Ordem exige Mestre e não duplica dano na confirmação concorrente",async()=>{
  const { clients,id }=await fixture();
  const [gm, owner, reader, co, outside]=clients;
  try {
    db=owner;
    const key=await createCharacter({system:"ordem_paranormal",campaignId:id,userId:"owner",name:"Ana",playerName:"Jogadora",
      initialSystemData:{ordemEdition:"arquivo",pvCurrent:12,pvMax:20,other:false}});
    const row={id:"alvo",kind:"pc" as const,characterId:key,name:"Ana",initiative:3,conditions:[],notes:""};
    const ref=doc(gm,"campaigns",id,"liveState","initiative");
    await setDoc(ref,{active:true,sceneName:"Sala",entries:[row],round:1,turnIndex:0,updatedAt:serverTimestamp()});
    const scene=(await getDocFromServer(ref)).data() as CampaignInitiativeState;
    const p={...emptyImpact,target:targetOf(row),amount:5,condition:"Caído",rounds:2};
    const log=await logDiceRoll(id,{rollerUid:"owner",rollerName:"Ana",system:"ordem_paranormal",rollType:"ordem_damage",
      label:"Ataque",summary:"Dano",details:{edition:"arquivo",characterId:key,impact:p,total:5},outcome:"event"});
    db=reader;
    const denied={code:"permission-denied"};
    await expect(applyCombatImpact(id,"reader",scene,"",p,log)).rejects.toMatchObject(denied);
    await expect(getDocFromServer(doc(outside,"campaigns",id,"diceLogs",log))).rejects.toMatchObject(denied);
    db=gm;
    const results=await Promise.allSettled([1,2].map(()=>applyCombatImpact(id,"gm",scene,"",p,log)));
    if (results.every(r=>r.status==="rejected")) throw results[0].reason;
    expect(results.filter(r=>r.status==="fulfilled")).toHaveLength(1);
    const journal=(await getDocFromServer(doc(gm,"campaigns",id,"secrets","ordem-combat"))).get("content");
    db=co;
    await expect(applyCombatImpact(id,"co",scene,journal,p,log)).rejects.toThrow("já aplicado");
    const saved=(await getDocFromServer(doc(owner,"campaigns",id,"characters",key))).data() as CharacterData;
    expect(saved.systemData).toMatchObject({pvCurrent:7,other:false});
    expect(readOrdemDossier(saved,"arquivo").meters.effects).toMatchObject([{name:"Caído",rounds:2}]);
    await saveCombat(id,"co",{...scene,round:2},journal,journal);
    const after=(await getDocFromServer(doc(owner,"campaigns",id,"characters",key))).data() as CharacterData;
    expect(readOrdemDossier(after,"arquivo").meters.effects).toMatchObject([{name:"Caído",rounds:1}]);
    await expect(applyCombatImpact(id,"co",scene,journal,p)).rejects.toThrow("combate mudou");
    const threat={id:"ameaca",kind:"other" as const,name:"Sombra",initiative:1,conditions:[],notes:""};
    await updateDoc(ref,{entries:[row,threat],updatedAt:serverTimestamp()});
    const current=(await getDocFromServer(ref)).data() as CampaignInitiativeState;
    await applyCombatImpact(id,"co",current,journal,{...p,target:targetOf(threat)});
    const secret=(await getDocFromServer(doc(co,"campaigns",id,"secrets","ordem-combat"))).get("content");
    expect(JSON.parse(secret).rows[1]).toMatchObject({hp:15,effects:[{name:"Caído",rounds:2}]});
    const visible=await getDocFromServer(doc(reader,"campaigns",id,"liveState","initiative"));
    expect(visible.get("entries")[1]).toEqual(threat);
    await expect(getDocFromServer(doc(reader,"campaigns",id,"secrets","ordem-combat"))).rejects.toMatchObject(denied);
  } finally {
    await Promise.all(clients.map(async client=>{await terminate(client); await deleteApp(client.app);}));
  }
},30000);

it.skipIf(!host)("aplica as opções atuais de Horror na transação e preserva a cena ao reabrir",async()=>{
  const {clients,id}=await fixture();
  const [gm,owner,,co]=clients;
  try {
    db=owner;
    const key=await createCharacter({system:"ordem_paranormal",campaignId:id,userId:"owner",name:"Ana",playerName:"Jogadora",
      initialSystemData:{ordemEdition:"arquivo",pvCurrent:20,pvMax:20,sanCurrent:2,sanMax:10}});
    const row={id:"alvo",kind:"pc" as const,characterId:key,name:"Ana",initiative:3,conditions:[],notes:""};
    const ref=doc(gm,"campaigns",id,"liveState","initiative");
    await setDoc(ref,{active:true,sceneName:"Sala",entries:[row],round:1,turnIndex:0,updatedAt:serverTimestamp()});
    const scene=(await getDocFromServer(ref)).data() as CampaignInitiativeState;
    const read=async()=>readOrdemDossier((await getDocFromServer(doc(owner,"campaigns",id,"characters",key))).data() as CharacterData,"arquivo").meters;
    const p={...emptyImpact,target:targetOf(row),amount:10};
    db=gm;
    await updateCampaignSettings(id,{ordemFear:false,ordemWounds:true});
    await expect(applyCombatImpact(id,"gm",scene,"",p)).resolves.toContain("DT 17");
    const hit=await read();
    expect(hit.pv).toBe(10);
    expect(hit.horrorLog).toHaveLength(1);
    expect(hit.fearCount).toBe(0);
    await updateCampaignSettings(id,{ordemFear:true,ordemWounds:false});
    db=co;
    await expect(applyCombatImpact(id,"co",scene,"",{...p,type:"Mental",amount:2})).resolves.toContain("2d10");
    expect(await read()).toMatchObject({fearCount:1});
    expect((await read()).horrorLog).toHaveLength(2);
    db=gm;
    await updateCampaignSettings(id,{ordemFear:false});
    await applyCombatImpact(id,"gm",scene,"",{...p,type:"Mental",amount:20});
    expect((await read()).fearCount).toBe(1);
    expect((await getDocFromServer(ref)).get("entries")).toEqual([row]);
    await updateCampaignSettings(id,{ordemWounds:true});
    await updateDoc(doc(gm,"campaigns",id,"characters",key),{
      "systemData.pvMax":10,"systemData.pvCurrent":10,
      "systemData.ordemDossiers.arquivo.meters.effects":[{name:"Em chamas",kind:"condition",note:"Fogo",rounds:1}],
      updatedAt:serverTimestamp(),
    });
    await runTransaction(gm,tx=>advanceInitiativeCharacter(tx,id,scene,{...scene,round:2},[],sides=>sides===6?5:1));
    const burned=await read();
    expect(burned.pv).toBe(5);
    expect(burned.effects).toMatchObject([{wound:"vig"}]);
    expect(burned.horrorLog[0]).toContain("Dano massivo · 5 PV");
  }finally{
    await Promise.all(clients.map(client=>deleteApp(client.app)));
  }
},30000);

it.skipIf(!host)("interlúdio preserva a ficha entre jogador e Mestre e recusa outro jogador",async()=>{
  const {clients,id}=await fixture();
  const [gm,owner,reader]=clients;
  try {
    db=owner;
    const key=await createCharacter({system:"ordem_paranormal",campaignId:id,userId:"owner",name:"Ana",playerName:"Jogadora"});
    const read=async(client:Firestore)=>readOrdemDossier(
      (await getDocFromServer(doc(client,"campaigns",id,"characters",key))).data() as CharacterData,"arquivo").meters;
    await updateCharacter(id,key,{systemDataPatch:{pvCurrent:1,peCurrent:0,sanCurrent:0,pvMax:25,
      "ordemDossiers.arquivo.meters.effortSpent":2,"ordemDossiers.arquivo.meters.effects":[{name:"Ferimento",kind:"injuries",note:"",wound:"vig"}]}});
    const before=await read(owner);
    const first=archiveSceneFields(before,{pv:7,effects:[],lastRest:"Tratamento + sono"});
    db=reader;
    await expect(updateCharacter(id,key,{systemDataPatch:first})).rejects.toMatchObject({code:"permission-denied"});
    expect((await read(owner)).pv).toBe(1);
    db=owner;
    await updateCharacter(id,key,{systemDataPatch:first});
    const after=await read(gm);
    expect(after).toMatchObject({pv:7,pvMax:25,pe:0,san:0,effects:[],lastRest:"Tratamento + sono"});
    db=gm;
    await updateCharacter(id,key,{systemDataPatch:archiveSceneFields(after,{san:4,lastRest:"Relaxar"})});
    expect(await read(owner)).toMatchObject({pv:7,pe:0,san:4,lastRest:"Relaxar"});
    await updateCharacter(id,key,{systemDataPatch:{pdCurrent:12,pdMax:10,"optionalRules.determinationPoints":true,
      "ordemDossiers.arquivo.meters.tempPD":2}});
    db=owner;
    await adjustOrdemResource(id,key,"pd",-1);
    expect(await read(gm)).toMatchObject({pd:11,tempPD:1,lastRest:"Relaxar"});
  }finally{
    await Promise.all(clients.map(client=>deleteApp(client.app)));
  }
},30000);

it.skipIf(!host)("interlúdio coletivo isola planos, sincroniza participantes e resiste ao encerramento concorrente",async()=>{
  const {clients,id,seed,members}=await fixture();
  const [gm,owner,reader,co,outside]=clients;
  try{
    async function agent(userId:string,client:Firestore) {
      db=client;
      const key=await createCharacter({system:"ordem_paranormal",campaignId:id,userId,name:userId,playerName:userId});
      await updateCharacter(id,key,{systemDataPatch:{nex:35,pvCurrent:1,pvMax:40,sanCurrent:0,sanMax:30,peCurrent:0,peMax:30}});
      return key;
    }
    const a=await agent("owner",owner),b=await agent("reader",reader);
    const current=(client:Firestore)=>doc(client,"campaigns",id,"ordemRest","current");
    const entry=(client:Firestore,k:string)=>doc(current(client),"choices",k);
    const denied={code:"permission-denied"};
    const read=async(k:string)=>(await getDocFromServer(doc(gm,"campaigns",id,"characters",k))).get("systemData");
    const plan={first:"dormir",second:"relaxar",meal:"nutritivo",extra:"",targets:[],patient:"",wound:null} as const;
    db=owner;
    await expect(openRefuge(id,[a,b],"normal",false)).rejects.toMatchObject(denied);
    db=gm;
    const scene=await openRefuge(id,[a,b],"normal",false);
    await expect(getDocFromServer(current(outside))).rejects.toMatchObject(denied);
    db=owner;
    await sendChoice(id,scene.round,a,{...plan,targets:[]});
    const response=(await getDocFromServer(entry(owner,a))).data()!;
    await expect(getDocFromServer(entry(reader,a))).rejects.toMatchObject(denied);
    await expect(setDoc(entry(reader,a),response)).rejects.toMatchObject(denied);
    await expect(setDoc(entry(owner,a),{...response,choice:{...plan,assisted:true}})).rejects.toMatchObject(denied);
    await expect(updateDoc(current(owner),{phase:"closed"})).rejects.toMatchObject(denied);
    db=gm;
    await expect(finishRefuge(id,scene.round)).rejects.toThrow(/ações/);
    expect((await read(a)).pvCurrent).toBe(1);
    db=reader;
    await sendChoice(id,scene.round,b,{...plan,targets:[]});
    db=owner;
    await expect(finishRefuge(id,scene.round)).rejects.toThrow();
    db=co;
    const first=finishRefuge(id,scene.round);
    db=gm;
    const results=await Promise.allSettled([first,finishRefuge(id,scene.round)]);
    expect(results.filter(x=>x.status==="fulfilled")).toHaveLength(1);
    for(const key of [a,b]) expect(await read(key)).toMatchObject({pvCurrent:8,peCurrent:7,sanCurrent:8});
    expect((await getDocFromServer(entry(owner,a))).get("receipt.record")).toContain("Companhia");
    const again=await openRefuge(id,[a],"luxuosa",false);
    db=owner;
    await expect(sendChoice(id,scene.round,a,{...plan,targets:[]})).rejects.toThrow();
    await expect(setDoc(entry(owner,a),response)).rejects.toMatchObject(denied);
    await sendChoice(id,again.round,a,{...plan,targets:[]});
    db=gm;
    await finishRefuge(id,again.round,true);
    expect((await read(a)).pvCurrent).toBe(8);
    await seed("",{archived:{booleanValue:true},system:{stringValue:"ordem_paranormal"},storytellerId:{stringValue:"gm"},
      memberIds:{arrayValue:{values:members.filter(u=>u!=="owner").map(stringValue=>({stringValue}))}}});
    await expect(getDocFromServer(entry(owner,a))).rejects.toMatchObject(denied);
    await expect(openRefuge(id,[b],"normal",false)).rejects.toThrow();
  }finally{await Promise.all(clients.map(client=>deleteApp(client.app)))}
},30000);

it.skipIf(!host)("Travessia cria no Arquivo, reabre com o Mestre e recusa usuário externo", async () => {
  const { prepareTravessia } = await import("@/components/character/wizard/ordem/travessia");
  const { buildOrdemOfficialItems } = await import("@/lib/compendium/systems/ordem");
  const { clients, id } = await fixture();
  const [gm, owner,,, outside] = clients;
  try {
    db = owner;
    const { name, clan, concept, initialSystemData } = prepareTravessia({
      name:"Ana", classe:"Ocultista", origem:"Investigador", trilha:"Lâmina Paranormal",
      patente:"Recruta", nex:0, level:14, stage:1, pd:true, ammo:false, affinity:"",
      limits:{PV:42,PD:76}, attributes:[1,0,3,3,2], skills:{Ocultismo:15}, perito:[],
      powers:[{nome:"Lâmina Maldita"}], rituals:["Amaldiçoar Arma (Conhecimento)"], items:[],
    }, buildOrdemOfficialItems());
    const params = { system:"ordem_paranormal" as const, userId:"owner", campaignId:id,
      playerName:"Jogadora", name, clan, concept, initialSystemData };
    const key = await createCharacter(params);
    const sheet = (client:Firestore) => doc(client,"campaigns",id,"characters",key);
    await updateCharacter(id,key,{name:"Ana Silva"});
    for (const client of [owner,gm]) {
      const saved = (await getDocFromServer(sheet(client))).data() as CharacterData;
      const agent = readOrdemDossier(saved,"arquivo");
      expect(saved.name).toBe("Ana Silva");
      expect(agent.experience).toBe(14);
      expect(agent.meters).toMatchObject({nex:0, pd:76});
      expect(agent.values).toMatchObject({Ocultismo:15, for:0});
      expect(saved.systemData?.optionalRules).toMatchObject({ammoTracking:false});
      expect(agent.learned).toContain("Amaldiçoar Arma (Conhecimento)");
    }
    await expect(getDocFromServer(sheet(outside))).rejects.toMatchObject({code:"permission-denied"});
    db = outside;
    await expect(createCharacter({...params,userId:"outside"})).rejects.toMatchObject({code:"permission-denied"});
  } finally {
    await Promise.all(clients.map(client=>deleteApp(client.app)));
  }
}, 30000);
