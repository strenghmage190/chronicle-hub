import { safeUuid } from "@/lib/utils";
import { deleteApp, initializeApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  doc,
  getDocFromServer,
  getFirestore,
  terminate,
  updateDoc,
  type Firestore,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createTimelineEvent, updateTimelineEvent } from "./timeline";
import { createNpc, deleteNpc } from "./wiki";
import {
  adjustNpcEnemyHp,
  saveNpcStatblock,
  sendEnemyToInitiative,
  subscribeNpcStatblock,
} from "./npcStatblocks";
import { ASSIMILACAO_INSTINCTS, ASSIMILACAO_PRACTICES, ASSIMILACAO_KNOWLEDGES } from "../systems/assimilacao";
import { enemyPreset } from "../wiki/enemies";
import { drawInfectedMutations, infectedStatblock, INFECTED_SIZES } from "../systems/infectedForge";
import { ASSIMILACAO_ART_GALLERY } from "../systems/assimilacaoArt";

let db: Firestore;
vi.mock("./config", () => ({
  requireFirebaseDb: () => db,
  getFirebaseDb: () => db,
}));
const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host).each(["generic", "beyonders", "assimilacao", "etmos", "ordem_paranormal"] as const)(
  "%s mantém a ficha revelada privada, cria atomicamente e separa os PV de cada cópia",
  async (system) => {
    const projectId = "demo-vampiras-qa",
      campaign = safeUuid();
    const url =
      "http://" +
      host +
      "/v1/projects/" +
      projectId +
      "/databases/(default)/documents/campaigns/" +
      campaign;
    expect(
      (
        await fetch(url, {
          method: "PATCH",
          headers: {
            Authorization: "Bearer owner",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fields: {
              storytellerId: { stringValue: "gm" },
              memberIds: {
                arrayValue: {
                  values: ["gm", "player"].map((stringValue) => ({
                    stringValue,
                  })),
                },
              },
            },
          }),
        })
      ).ok,
    ).toBe(true);
    const apps = ["gm", "player"].map((uid) =>
      initializeApp({ projectId }, uid + campaign),
    );
    const clients = apps.map((app, i) => {
      const client = getFirestore(app),
        [address, port] = host!.split(":");
      connectFirestoreEmulator(client, address, Number(port), {
        mockUserToken: { sub: i ? "player" : "gm" },
      });
      return client;
    });
    try {
      const [gm, player] = clients;
      db = gm;
      const input = {
        name: "Sentinela",
        status: "alive",
        visibilityState: "revealed",
        relationship: "hostile",
        avatarUrl: null,
        affiliation: "",
        factionId: null,
        locationId: null,
        roleTitle: "",
        publicBio: "",
      } as const;
      const block = system === "etmos" ? enemyPreset(system, "standard", "Planta predatória") : enemyPreset(system);
      const ref = (client: Firestore, col: string, id: string) =>
        doc(client, "campaigns", campaign, col, id);
      const read = async (client: Firestore, col: string, id: string) =>
        (await getDocFromServer(ref(client, col, id))).data();
      await expect(
        createNpc(campaign, input, { ...block, hpMax: 0 }, true),
      ).rejects.toMatchObject({ code: "permission-denied" });
      expect(await read(gm, "liveState", "initiative")).toBeUndefined();
      const id = await createNpc(campaign, input, block, true, {uid:"gm",content:"pista privada"});
      expect((await read(gm, "secrets", "npc_"+id))?.content).toBe("pista privada");
      await expect(read(player,"secrets","npc_"+id)).rejects.toMatchObject({code:"permission-denied"});
      expect(JSON.stringify(await read(player,"npcDetails",id))).not.toContain("pista privada");
      expect(
        (await read(player, "npcDetails", id))?.quickStats,
      ).toBeUndefined();
      await expect(read(player, "npcStatblocks", id)).rejects.toMatchObject({
        code: "permission-denied",
      });
      await expect(
        updateDoc(ref(player, "npcStatblocks", id), { hpCurrent: 1 }),
      ).rejects.toMatchObject({ code: "permission-denied" });
      await sendEnemyToInitiative(campaign, id, 2);
      const initiative = await read(player, "liveState", "initiative");
      expect(initiative?.active).toBe(system !== "ordem_paranormal");
      if (system === "ordem_paranormal") {
        const clue = await createTimelineEvent(campaign, {
          era: "Investigação · Arquivo", title: "Fita", summary: "Gravação", eventType: "mystery",
          orderIndex: 0, inGameDate: "", linkedNpcIds: [], linkedLocationIds: [], linkedFactionIds: [], isVisible: false,
        });
        await expect(read(player, "timelineEvents", clue)).rejects.toMatchObject({code: "permission-denied"});
        await expect(updateDoc(ref(player, "timelineEvents", clue), {isVisible: true})).rejects.toMatchObject({code: "permission-denied"});
        await updateTimelineEvent(campaign, clue, {isVisible: true});
        expect((await read(player, "timelineEvents", clue))?.title).toBe("Fita");
        await updateTimelineEvent(campaign, clue, {isVisible: false});
        await expect(read(player, "timelineEvents", clue)).rejects.toMatchObject({code: "permission-denied"});
      }
      const entries = initiative!.entries;
      expect(entries).toHaveLength(2);
      expect(Object.keys(entries[0]).sort()).toEqual(
        [
          "conditions",
          "id",
          "initiative",
          "kind",
          "name",
          "notes",
          "npcId",
        ].sort(),
      );
      await Promise.all([
        adjustNpcEnemyHp(campaign, id, "hp", -1),
        adjustNpcEnemyHp(campaign, id, "hp", -1),
      ]);
      expect((await read(gm, "npcStatblocks", id))?.hpCurrent).toBe(
        block.hpMax - 2,
      );
      expect(
        (await read(gm, "npcStatblocks", entries[1].npcId))?.hpCurrent,
      ).toBe(block.hpMax);
      const occultEnemy = await createNpc(
        campaign,
        { ...input, name: "Beyonder oculto", visibilityState: "hidden" },
        enemyPreset("beyonders"),
      );
      await sendEnemyToInitiative(campaign, occultEnemy);
      await sendEnemyToInitiative(campaign, occultEnemy);
      expect((await read(gm, "npcStatblocks", occultEnemy))?.system).toBe("beyonders");
      expect((await read(player, "liveState", "initiative"))?.entries.filter(
        (entry: { npcId: string }) => entry.npcId === occultEnemy,
      )).toMatchObject([{ name: "Ameaça desconhecida", npcId: occultEnemy }]);
      await expect(read(player, "npcStatblocks", occultEnemy)).rejects.toMatchObject({
        code: "permission-denied",
      });
      if (system === "assimilacao") {
        const ratings = { influencia: 0, reacao: 4, medicina: 2 };
        const updated = {...block, assimilationRatings: ratings};
        await saveNpcStatblock(campaign,id,updated,block);
        expect((await read(gm,"npcStatblocks",id))?.assimilationRatings).toEqual(ratings);
        expect((await read(gm,"npcStatblocks",id))?.hpCurrent).toBe(block.hpMax - 2);
        await expect(read(player,"npcStatblocks",id)).rejects.toMatchObject({code:"permission-denied"});
        await expect(updateDoc(ref(player,"npcStatblocks",id),{assimilationRatings:ratings})).rejects.toMatchObject({code:"permission-denied"});
        await expect(updateDoc(ref(gm,"npcStatblocks",id),{assimilationRatings:{reacao:9}})).rejects.toMatchObject({code:"permission-denied"});
        await expect(saveNpcStatblock(campaign,id,{...block,assimilationRatings:{reacao:2}},block)).rejects.toThrow("Este campo mudou");
        await Promise.all(["armas","atletismo"].map(key =>
          saveNpcStatblock(campaign,id,{...block,assimilationRatings:{[key]:2}},block)));
        expect((await read(gm,"npcStatblocks",id))?.assimilationRatings).toEqual({...ratings,armas:2,atletismo:2});
        await saveNpcStatblock(campaign,id,{...block,assimilationRatings:{influencia:0,reacao:8}},updated);
        expect((await read(gm,"npcStatblocks",id))?.assimilationRatings).toEqual({influencia:0,reacao:8,armas:2,atletismo:2});
        const mutationCodes = drawInfectedMutations(3, () => 0);
        expect(new Set(mutationCodes).size).toBe(3);
        expect(() => infectedStatblock(INFECTED_SIZES[3], [...mutationCodes, mutationCodes[0]])).toThrow();
        const forged = infectedStatblock(INFECTED_SIZES[3], mutationCodes);
        const art = ASSIMILACAO_ART_GALLERY.find((item) => item.category === "infectados")!;
        const infectedId = await createNpc(campaign, {
          ...input, name: "Colosso do brejo", visibilityState: "hidden", avatarUrl: art.src,
        }, forged, true);
        expect(await read(gm, "npcStatblocks", infectedId)).toMatchObject({
          system: "assimilacao", archetype: "Porte Colosso", tier: "boss",
          assimilationMutationCodes: mutationCodes, disciplinesOrPowers: forged.disciplinesOrPowers,
        });
        const keys = [...ASSIMILACAO_INSTINCTS,...ASSIMILACAO_PRACTICES,...ASSIMILACAO_KNOWLEDGES];
        const all = Object.fromEntries(keys.map(({key},i) => [key,i % 9]));
        expect(Object.keys(all)).toHaveLength(18);
        for (const target of [id, infectedId]) {
          const original = (await getDocFromServer(ref(gm, "npcStatblocks", target))).data() as typeof block;
          await saveNpcStatblock(campaign,target,{...original,assimilationRatings:all},original);
          expect((await read(gm,"npcStatblocks",target))?.assimilationRatings).toEqual(all);
          await expect(read(player,"npcStatblocks",target)).rejects.toMatchObject({code:"permission-denied"});
        }
        // Simulate a second client editing the statblock while the panel is closed.
        const changed = await fetch(url + "/npcStatblocks/" + id + "?updateMask.fieldPaths=assimilationRatings.medicina", {
          method: "PATCH",
          headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
          body: JSON.stringify({ fields: {
            assimilationRatings: { mapValue: { fields: { medicina: { integerValue: "5" } } } },
          } }),
        });
        expect(changed.ok).toBe(true);
        expect(all.medicina).not.toBe(5);
        const firstValue = await new Promise<number | undefined>((resolve, reject) => {
          const stop = subscribeNpcStatblock(campaign, id, value => {
            stop();
            resolve(value?.assimilationRatings?.medicina);
          }, reject);
        });
        expect(firstValue).toBe(5);
        expect(await read(gm, "npcs", infectedId)).toMatchObject({ avatarUrl: art.src });
        await expect(read(player, "npcs", infectedId)).rejects.toMatchObject({ code: "permission-denied" });
        await expect(read(player, "npcStatblocks", infectedId)).rejects.toMatchObject({ code: "permission-denied" });
        const publicEntry = (await read(player, "liveState", "initiative"))?.entries
          .find((entry: { npcId: string }) => entry.npcId === infectedId);
        expect(publicEntry).toEqual({
          id: infectedId, npcId: infectedId, name: "Ameaça desconhecida", initiative: 10,
          kind: "npc", conditions: [], notes: "",
        });
      }
      const oldId = await createNpc(campaign, input);
      const seeded = await fetch(
        url + "/npcDetails/" + oldId + "?updateMask.fieldPaths=quickStats",
        {
          method: "PATCH",
          headers: {
            Authorization: "Bearer owner",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fields: { quickStats: { stringValue: system === "assimilacao" ? "Garras: 2d6+1d10" : system === "ordem_paranormal" ? "Garras: 2d20+5" : "Garras: 2d6+1" } },
          }),
        },
      );
      expect(seeded.ok).toBe(true);
      await expect(read(player, "npcDetails", oldId)).rejects.toMatchObject({
        code: "permission-denied",
      });
      await saveNpcStatblock(campaign, oldId, block, null);
      expect(
        (await read(player, "npcDetails", oldId))?.quickStats,
      ).toBeUndefined();
      expect(
        (await read(gm, "npcStatblocks", oldId))?.attacks.at(-1)?.name,
      ).toBe("Garras");
      await deleteNpc(campaign, id);
      expect(await read(gm, "npcStatblocks", id)).toBeUndefined();
    } finally {
      await Promise.all(clients.map(terminate));
      await Promise.all(apps.map(deleteApp));
    }
  },
  30000,
);
