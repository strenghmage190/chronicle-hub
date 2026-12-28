import { updateCampaignSettings } from "./campaigns";
import { logDiceRoll, logSecretDiceRoll, subscribeDiceLogs, subscribeSecretDiceLogs } from "./dice";
import { rollPayload } from "@/components/storyteller/ordemRollLog";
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
  doc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  updateDoc,
  terminate,
  type Firestore,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { newAgent, prepareAgent } from "@/components/character/wizard/ordemCreation";
import { adjustDossier, readOrdemDossier } from "@/components/character/ordemDossierData";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
import { characterResources } from "./sessionResources";
import { settleCampaignEditors } from "./pendingCampaignWrites";
import { safeUuid } from "@/lib/utils";
import { createCharacter, updateCharacter } from "./characters";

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
      const params = { system: "ordem_paranormal" as const, campaignId: id, userId: "owner", name: "Ana", playerName: "Jogadora" };

      const key = await createCharacter(params);
      const ref = (client: Firestore) => doc(client, "campaigns", id, "characters", key);
      const denied = { code: "permission-denied" };
      const setEdition = (edition: string) => updateCharacter(id, key, { systemDataPatch: { ordemEdition: edition } });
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
        await expect(updateDoc(ref(client), { "systemData.ordemEdition": "arquivo" })).rejects.toMatchObject(denied);
      }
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
    for (const client of [player, co, outside]) {
      db = client;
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
