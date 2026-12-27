import { saveSecretBlocks } from "./wikiSecrets";
import { wikiSecretKeys, loadDesk, writeCards, accessRecords } from "./wikiWorkspace";
import {
  scheduleDelivery,
  watchDelivery,
  cancelDelivery,
  pendingDeliveries,
} from "./wikiDelivery";
import { recordReveal, listWikiDrafts, wikiPage } from "./wikiStudio";
import {
  updateBook,
  loadBook,
  currentWhisper,
  revokeWhisper,
} from "./wikiSession";
import { serverTimestamp } from "firebase/firestore";
import { createSessionEntry } from "./diary";
import {
  saveWikiArticle,
  saveWikiSetting,
  loadWikiSetting,
  saveWikiDraft,
  loadWikiDraft,
  loadWikiVersions,
  subscribePrivateFields,
  savePrivateFields,
  setWikiArchived,
  scheduleWiki,
  loadReveals,
} from "./wikiStudio";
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
import {
  moveWikiImage,
  savePrivateGallery,
  deleteFaction,
  deleteLocation,
  deleteNpc,
  loadPrivateGallery,
  createNpc,
  updateNpc,
  createFaction,
  createLocation,
  updateFaction,
  updateLocation,
} from "./wiki";
import { appearanceOf, wikiStyle } from "../wiki/wikiStyle";
import { publishSpotlight } from "./live";
import { setDoc } from "firebase/firestore";
let db: Firestore;
vi.mock("./config", () => ({
  requireFirebaseDb: () => db,
  getFirebaseDb: () => db,
}));
const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)(
  "separa detalhes, campos públicos e projeção individual da Wiki",
  async () => {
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
                  values: ["gm", "player", "other", "co"].map(
                    (stringValue) => ({
                      stringValue,
                    }),
                  ),
                },
              },
            },
          }),
        })
      ).ok,
    ).toBe(true);
    const users = ["gm", "player", "other", "co", "outsider", "anonymous"];
    const apps = users.map((uid) =>
      initializeApp({ projectId }, uid + campaign),
    );
    const clients = apps.map((app, i) => {
      const client = getFirestore(app),
        [address, port] = host!.split(":");
      connectFirestoreEmulator(client, address, Number(port), {
        ...(users[i] === "anonymous" ? {} : { mockUserToken: { sub: users[i] } }),
      });
      return client;
    });
    try {
      const [gm, player, other, co, outsider, anonymous] = clients;
      expect(
        (
          await fetch(url + "/members/co", {
            method: "PATCH",
            headers: {
              Authorization: "Bearer owner",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              fields: { role: { stringValue: "storyteller" } },
            }),
          })
        ).ok,
      ).toBe(true);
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
      const ref = (client: Firestore, col: string, id: string) =>
        doc(client, "campaigns", campaign, col, id);
      const read = async (client: Firestore, col: string, id: string) =>
        (await getDocFromServer(ref(client, col, id))).data();

      const id = await createNpc(campaign, input);
      await saveWikiDraft(campaign, "npc", id, "gm", { name: "Rascunho" });
      expect(await listWikiDrafts(campaign, "gm")).toEqual([
        { kind: "npc", id },
      ]);
      await expect(
        read(co, "wikiDraftIndex/gm/items", "npc_" + id),
      ).rejects.toMatchObject({ code: "permission-denied" });
      await saveWikiDraft(campaign, "npc", id, "gm", null);
      expect(await listWikiDrafts(campaign, "gm")).toEqual([]);
      await saveWikiSetting(campaign, "desk", [{ text: "reservado" }], []);
      await expect(read(player, "wikiSettings", "desk")).rejects.toMatchObject({
        code: "permission-denied",
      });
      const legacyCard = { id: "legacy", links: ["npc:" + id], text: "antigo" };
      await saveWikiSetting(campaign, "desk", [legacyCard]);
      const old = await loadDesk(campaign);
      expect(old).toContainEqual(legacyCard);
      const revised = { ...legacyCard, text: "atual", revision: 1 };
      await writeCards(campaign, [legacyCard], [revised]);
      await expect(
        writeCards(campaign, [legacyCard], [revised]),
      ).rejects.toThrow();
      expect(
        (await loadDesk(campaign)).filter((x) => x.id === "legacy"),
      ).toEqual([revised]);
      const removed = { ...revised, revision: 2, deleted: true };
      await writeCards(campaign, [revised], [removed]);
      await expect(
        writeCards(campaign, [revised], [removed]),
      ).rejects.toThrow();
      const restored = { ...removed, revision: 3, deleted: false };
      await writeCards(campaign, [removed], [restored]);
      const many = Array.from({ length: 101 }, (_, i) => ({
        ...revised,
        id: "bulk-" + i,
      }));
      await writeCards(campaign, [], many);
      const linked = await loadDesk(campaign, "npc:" + id);
      expect(linked).toHaveLength(102);
      expect(linked).toContainEqual(restored);
      await expect(read(player, "wikiCards", "legacy")).rejects.toMatchObject({
        code: "permission-denied",
      });
      const clock = { ...revised, type: "clock", id: "threat", ticks: 0, max: 4 };
      await writeCards(campaign, [], [clock]);
      expect(await loadDesk(campaign, undefined, "clock")).toEqual([clock]);
      await writeCards(campaign, [clock], [{ ...clock, revision: 2, ticks: 1 }]);
      await setDoc(ref(gm, "secrets", "npc_" + id), {
        entityType: "npc", entityId: id, content: "teste", updatedAt: serverTimestamp(), updatedBy: "gm",
      });
      expect(await wikiSecretKeys(campaign)).toEqual(["npc:" + id]);
      db = player;
      await expect(wikiSecretKeys(campaign)).rejects.toMatchObject({ code: "permission-denied" });
      await expect(loadDesk(campaign, undefined, "clock")).rejects.toMatchObject({ code: "permission-denied" });
      await expect(writeCards(campaign, [clock], [{ ...clock, revision: 2, ticks: 1 }])).rejects.toMatchObject({ code: "permission-denied" });
      await expect(accessRecords(campaign)).rejects.toMatchObject({
        code: "permission-denied",
      });
      db = gm;
      const payload = {
        kind: "npc",
        title: "Segredo",
        imageUrl: null,
        body: "pista",
        triggeredBy: "gm",
      } as const;
      const record = "npc:" + id,
        now = Date.now();
      const scheduled = await scheduleDelivery(
        campaign,
        record,
        ["player"],
        now + 60000,
        now + 120000,
        payload,
      );
      const direct = await scheduleDelivery(
        campaign,
        record,
        ["player"],
        now - 2000,
        now + 60000,
        payload,
      );
      const message = (client: Firestore, event: string) =>
        read(
          client,
          "wikiDeliveries/u_player/events/" + event + "/content",
          "message",
        );
      expect((await message(player, direct))?.body).toBe("pista");
      await expect(message(player, scheduled)).rejects.toMatchObject({
        code: "permission-denied",
      });
      await expect(message(clients[2], direct)).rejects.toMatchObject({
        code: "permission-denied",
      });
      await expect(read(player, "wikiOutbox", direct)).rejects.toMatchObject({
        code: "permission-denied",
      });
      const expires = await scheduleDelivery(
        campaign,
        record,
        ["player"],
        now,
        Date.now() + 500,
        payload,
      );
      await new Promise((resolve) => setTimeout(resolve, 1600));
      await expect(message(player, expires)).rejects.toMatchObject({
        code: "permission-denied",
      });
      const pending = await pendingDeliveries(campaign, record);
      expect(pending.map((x) => x.id)).toEqual([direct, scheduled]);
      db = player;
      let received: string | undefined;
      const stopDelivery = watchDelivery(campaign, "player", (row) => {
        received = row?.body;
      });
      try {
        await vi.waitFor(() => expect(received).toBe("pista"), {
          timeout: 5000,
        });
        db = gm;
        await cancelDelivery(campaign, pending[0]);
        await vi.waitFor(() => expect(received).toBeUndefined(), {
          timeout: 5000,
        });
      } finally {
        stopDelivery();
        db = gm;
      }
      await Promise.all(
        Array.from({ length: 23 }, (_, i) =>
          recordReveal(campaign, "npc", "page", "gm", "Resumo " + i),
        ),
      );
      const first = await wikiPage(campaign, "npc", "page", "wikiReveals");
      expect(first.rows).toHaveLength(20);
      const second = await wikiPage(
        campaign,
        "npc",
        "page",
        "wikiReveals",
        first.cursor,
      );
      expect(second.cursor).toBeUndefined();
      expect(
        new Set([...first.rows, ...second.rows].map((row) => row.summary)).size,
      ).toBe(23);
      await expect(message(player, direct)).rejects.toMatchObject({
        code: "permission-denied",
      });
      expect(
        (await wikiPage(campaign, "npc", id, "wikiVersions")).rows,
      ).toEqual([]);
      const style = wikiStyle({
        finish: {
          header: "npc",
          shadow: "soft",
          opacity: 0,
          title: "#ffeeaa",
          contrast: true,
        },
        layouts: [{ title: "Leitura", design: appearanceOf({}) }],
        palette: { paper: "#221133", ink: "#ffffff" },
        font: "mono",
        intensity: 0,
        columns: 3,
        portraitX: 0,
        portraitZoom: 170,
        x: 0,
        hideEmpty: false,
        fields: [{ label: "Voz", value: "grave" }],
      });
      const hidden = {id:"first",title:"Pista",text:"Cofre",recipients:[]};
      const single = {id:"second",title:"Local",text:"Porto",recipients:["player"]};
      const all = {id:"third",title:"Encontro",text:"Hoje",recipients:"all" as const};
      const blocks = [hidden, single, all];
      const grant = (client:Firestore, category="discoveries", uid="table") =>
        read(client, "wikiAccess/npc/records/"+id+"/"+category, uid);
      const denied = { code: "permission-denied" };
      await saveSecretBlocks(campaign,"npc",id,[],blocks);
      expect((await read(gm,"secrets","npc_"+id))?.content).toBe("teste");
      expect(await wikiSecretKeys(campaign)).toHaveLength(4);
      expect((await read(co,"wikiSecrets","npc_"+id))?.items).toEqual(blocks);
      expect((await grant(player,"secrets","player"))?.items).toEqual([{id:"second",title:"Local",text:"Porto"}]);
      expect((await grant(other))?.items).toEqual([{id:"third",title:"Encontro",text:"Hoje"}]);
      expect(await grant(other,"secrets","other")).toBeUndefined();
      for (const client of [outsider,anonymous]) {
        await expect(grant(client)).rejects.toMatchObject(denied);
        await expect(read(client,"wikiSecrets","npc_"+id)).rejects.toMatchObject(denied);
      }
      await expect(saveSecretBlocks(campaign,"npc",id,blocks,[{...single,recipients:["outsider"]}])).rejects.toThrow("jogadores");
      await expect(grant(other,"secrets","player")).rejects.toMatchObject(denied);
      await expect(read(player,"wikiSecrets","npc_"+id)).rejects.toMatchObject(denied);
      await expect(setDoc(ref(player,"wikiAccess/npc/records/"+id+"/discoveries","table"),{items:[]})).rejects.toMatchObject(denied);
      await expect(getDocFromServer(doc(player,"campaigns",safeUuid(),"wikiAccess","npc","records",id,"discoveries","table"))).rejects.toMatchObject(denied);
      await expect(saveSecretBlocks(campaign,"npc",id,[],[])).rejects.toThrow("outra janela");
      await updateNpc(
        campaign,
        id,
        { visibilityState: "partial" },
        { wikiStyle: style },
      );
      await expect(grant(player)).rejects.toMatchObject(denied);
      await expect(grant(player,"secrets","player")).rejects.toMatchObject(denied);
      await saveSecretBlocks(campaign,"npc",id,blocks,[hidden]);
      await expect(saveSecretBlocks(campaign,"npc",id,[hidden],[all])).rejects.toThrow("Revele");
      expect((await read(player, "npcs", id))?.wikiStyle).toBeUndefined();
      await expect(read(player, "npcDetails", id)).rejects.toMatchObject(
        denied,
      );
      await updateNpc(campaign, id, { visibilityState: "revealed" });
      expect(await grant(player)).toBeUndefined();
      expect(await grant(player,"secrets","player")).toBeUndefined();
      await saveSecretBlocks(campaign,"npc",id,[hidden],[]);
      expect((await read(player, "npcDetails", id))?.wikiStyle).toEqual(style);
      const image = {
        id: "photo",
        caption: "Pista",
        url: "https://example.org/a.webp",
      };
      await updateNpc(campaign, id, {}, { gallery: [image] });
      await moveWikiImage(campaign, "npc", id, image, true);
      const stale = { id, ...input, gallery: [image] };
      await expect(
        saveWikiArticle(campaign, "npc", stale, { gallery: [image] }, "gm"),
      ).rejects.toThrow("outra janela");
      await expect(
        saveWikiArticle(
          campaign,
          "npc",
          { ...stale, gallery: [] },
          { gallery: [image] },
          "gm",
        ),
      ).rejects.toThrow("outra janela");
      await saveWikiDraft(
        campaign,
        "npc",
        id,
        "gm",
        { name: "Vigia" },
        { name: input.name },
      );
      await expect(
        saveWikiDraft(
          campaign,
          "npc",
          id,
          "gm",
          { name: "Conflito" },
          {},
          null,
        ),
      ).rejects.toThrow("outro dispositivo");
      await saveWikiSetting(campaign, "fields", [style], []);
      await expect(saveWikiSetting(campaign, "fields", [], [])).rejects.toThrow(
        "outra janela",
      );
      await expect(
        read(player, "wikiSettings", "fields"),
      ).rejects.toMatchObject(denied);
      db = co;
      expect(await loadWikiSetting(campaign, "fields")).toEqual([style]);
      await expect(
        loadWikiDraft(campaign, "npc", id, "gm"),
      ).rejects.toMatchObject(denied);
      db = gm;
      expect((await loadWikiDraft(campaign, "npc", id, "gm"))?.patch.name).toBe(
        "Vigia",
      );
      await saveWikiArticle(
        campaign,
        "npc",
        stale,
        { name: "Vigia" },
        "gm",
        true,
      );
      expect(await loadWikiDraft(campaign, "npc", id, "gm")).toBeNull();
      expect((await loadWikiVersions(campaign, "npc", id))[0].patch.name).toBe(
        input.name,
      );
      await expect(
        saveWikiArticle(
          campaign,
          "npc",
          stale,
          { name: "Versão antiga" },
          "gm",
        ),
      ).rejects.toThrow("outra janela");
      db = player;
      await expect(loadWikiVersions(campaign, "npc", id)).rejects.toMatchObject(
        denied,
      );
      await expect(
        setWikiArchived(campaign, "npc", id, "archive"),
      ).rejects.toMatchObject(denied);
      db = gm;
      const privateImage = {
        ...image,
        privateCaption: "Exclusiva do Mestre",
        recipients: ["player"],
      };
      await savePrivateGallery(campaign, "npc", id, [image], [privateImage]);
      const access = (client: Firestore, category: string) =>
        getDocFromServer(
          doc(
            client,
            "campaigns",
            campaign,
            "wikiAccess",
            "npc",
            "records",
            id,
            category,
            "player",
          ),
        );
      expect(
        (await accessRecords(campaign)).some(
          (r) =>
            r.id === id &&
            r.kind === "npc" &&
            r.items[0]?.recipients?.includes("player"),
        ),
      ).toBe(true);
      expect((await access(player, "images")).data()?.items).toEqual([image]);
      await expect(access(clients[2], "images")).rejects.toMatchObject(denied);
      const expiresAt = new Date(Date.now() + 60000).toISOString();
      const expired = new Date(Date.now() - 60000).toISOString();
      const timed = { ...privateImage, album: "Pistas", expiresAt };
      const past = { ...privateImage, id: "past", expiresAt: expired };
      await savePrivateGallery(
        campaign,
        "npc",
        id,
        [privateImage],
        [timed, past],
      );
      expect((await access(player, "images")).data()?.items).toEqual([]);
      const limited = (client: Firestore, time: string) =>
        getDocFromServer(
          doc(
            client,
            "campaigns",
            campaign,
            "wikiAccess",
            "npc",
            "records",
            id,
            "images",
            "player",
            "temporary",
            String(Date.parse(time)),
          ),
        );
      expect(
        (await limited(player, expiresAt)).data()?.items[0].privateCaption,
      ).toBeUndefined();
      expect((await limited(player, expiresAt)).data()?.items[0].album).toBe(
        "Pistas",
      );
      await expect(limited(player, expired)).rejects.toMatchObject(denied);
      await expect(limited(clients[2], expiresAt)).rejects.toMatchObject(
        denied,
      );
      await savePrivateGallery(
        campaign,
        "npc",
        id,
        [timed, past],
        [privateImage],
      );
      await expect(limited(player, expiresAt)).rejects.toMatchObject(denied);
      await updateBook(campaign, id, "gm", 0, [
        {
          category: "secret",
          text: "Pista",
          date: "2026-12-26",
          session: 1,
          id: "a",
        },
      ]);
      await expect(read(player, "wikiBooks", id)).rejects.toMatchObject(denied);
      db = co;
      expect((await loadBook(campaign, id)).entries[0].text).toBe("Pista");
      await expect(updateBook(campaign, id, "co", 0, [])).rejects.toThrow(
        "outra janela",
      );
      db = gm;
      const session = (client: Firestore) =>
        doc(
          client,
          "campaigns",
          campaign,
          "wikiEditors",
          "npc_" + id,
          "sessions",
          "first",
        );
      await setDoc(session(gm), {
        uid: "gm",
        name: "Mestre",
        seen: serverTimestamp(),
      });
      await expect(getDocFromServer(session(player))).rejects.toMatchObject(
        denied,
      );
      expect((await getDocFromServer(session(co))).data()?.uid).toBe("gm");
      await savePrivateFields(
        campaign,
        "npc",
        id,
        [{ ...style.fields[0], recipients: ["player"] }],
        [],
      );
      expect((await access(player, "fields")).data()?.items[0].value).toBe(
        "grave",
      );
      await expect(access(clients[2], "fields")).rejects.toMatchObject(denied);
      await expect(
        read(player, "wikiFields", "npc_" + id),
      ).rejects.toMatchObject(denied);
      const granted = { ...style.fields[0], recipients: ["player"] };
      const accessUntil = new Date(Date.now() + 2200).toISOString();
      const temporary = {
        label: "Prazo",
        value: "oculto",
        expiresAt: accessUntil,
        recipients: ["player"],
      };
      await savePrivateFields(
        campaign,
        "npc",
        id,
        [granted, temporary],
        [granted],
      );
      db = player;
      let visible: string[] = [];
      const stop = subscribePrivateFields(
        campaign,
        "npc",
        id,
        "player",
        (items) => {
          visible = items.map((f) => f.value);
        },
        () => {
          visible = [];
        },
      );
      try {
        await vi.waitFor(() => expect(visible).toEqual(["grave", "oculto"]), {
          timeout: 1800,
        });
        await vi.waitFor(() => expect(visible).toEqual(["grave"]), {
          timeout: 3300,
        });
      } finally {
        stop();
        db = gm;
      }
      await setWikiArchived(campaign, "npc", id, "trash");
      await expect(access(player, "fields")).rejects.toMatchObject(denied);
      await expect(read(player, "npcs", id)).rejects.toMatchObject(denied);
      await setWikiArchived(campaign, "npc", id, null);
      expect((await read(gm, "npcs", id))?.visibilityState).toBe("hidden");
      await scheduleWiki(campaign, "npc", id, 5);
      await createSessionEntry(campaign, {
        sessionNumber: 5,
        isPublished: true,
        title: "Cinco",
        summary: "Resumo",
        realDate: "2026-12-26",
        inGameDate: "Ontem",
        activeQuests: [],
      });
      expect((await read(player, "npcs", id))?.visibilityState).toBe(
        "revealed",
      );
      expect((await loadReveals(campaign, "npc", id))[0]).toContain("sessão 5");
      await savePrivateGallery(campaign, "npc", id, [privateImage], [image]);
      expect((await access(player, "images")).exists()).toBe(false);
      expect(await loadPrivateGallery(campaign, "npc", id)).toEqual([image]);
      expect((await read(player, "npcDetails", id))?.gallery).toEqual([]);
      await expect(
        read(player, "wikiGalleries", "npc_" + id),
      ).rejects.toMatchObject(denied);
      await expect(
        setDoc(ref(player, "wikiGalleries", "npc_" + id), { images: [] }),
      ).rejects.toMatchObject(denied);
      await expect(
        moveWikiImage(campaign, "npc", id, image, true),
      ).rejects.toThrow();
      await moveWikiImage(campaign, "npc", id, image, false);
      expect((await read(player, "npcDetails", id))?.gallery).toEqual([image]);
      await savePrivateGallery(campaign, "npc", id, [], [image]);
      await expect(
        savePrivateGallery(campaign, "npc", id, [], []),
      ).rejects.toThrow("outra janela");
      expect(await loadPrivateGallery(campaign, "npc", id)).toEqual([image]);
      await savePrivateGallery(campaign, "npc", id, [image], []);
      const f = await createFaction(campaign, {
        name: "F",
        crestUrl: null,
        philosophy: "",
        leaderName: "",
        territories: "",
        isVisible: false,
      });
      const l = await createLocation(campaign, {
        name: "L",
        district: "",
        imageUrl: null,
        factionId: null,
        controllerNpcId: null,
        rules: "",
        description: "",
        isVisible: false,
      });
      await updateLocation(campaign, l, { wikiStyle: style });
      await updateFaction(campaign, f, { wikiStyle: style });
      await updateDoc(ref(co, "locations", l), {
        coverUrl: "https://example.org/place.png",
        imageUrl: "https://example.org/photo.png",
        parentLocationId: "parent",
        linkedSubMapId: "map",
        locationType: "city",
        factionId: f,
        controllerNpcId: id,
        tags: ["cidade"],
        gallery: [],
        atmosphere: "Chuva",
        hooks: "Portão",
        wikiRank: 3,
        wikiStyle: style,
      });
      for (const [col, key] of [
        ["locations", l],
        ["factions", f],
      ]) {
        await expect(read(player, col, key)).rejects.toMatchObject(denied);
        const kind = col === "locations" ? "location" : "faction";
        const published = () => read(player,"wikiAccess/"+kind+"/records/"+key+"/discoveries","table");
        await expect(saveSecretBlocks(campaign,kind,key,[],[all])).rejects.toThrow("Revele");
        await updateDoc(ref(gm, col, key), { isVisible: true });
        db = co;
        await saveSecretBlocks(campaign,kind,key,[],[all]);
        expect((await published())?.items).toHaveLength(1);
        db = gm;
        await saveSecretBlocks(campaign,kind,key,[all],[]);
        expect(await published()).toBeUndefined();
        expect((await read(player, col, key))?.wikiStyle).toEqual(style);
        await expect(
          updateDoc(ref(player, col, key), { wikiStyle: style }),
        ).rejects.toMatchObject(denied);
        await expect(
          updateDoc(ref(gm, col, key), { wikiStyle: { ...style, zoom: 500 } }),
        ).rejects.toMatchObject(denied);
      }
      for (const [kind, key, remove] of [
        ["npc", id, deleteNpc],
        ["faction", f, deleteFaction],
        ["location", l, deleteLocation],
      ] as const) {
        await savePrivateGallery(campaign, kind, key, [], [image]);
        await expect(
          read(player, "wikiGalleries", kind + "_" + key),
        ).rejects.toMatchObject(denied);
        await remove(campaign, key);
        expect(
          await read(gm, "wikiGalleries", kind + "_" + key),
        ).toBeUndefined();
      }
      await fetch(url + "/members/player", {
        method: "PATCH",
        headers: {
          Authorization: "Bearer owner",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fields: { uid: { stringValue: "player" } } }),
      });
      await publishSpotlight(campaign, {
        kind: "npc",
        title: "Pista",
        body: "Mensagem",
        triggeredBy: "gm",
        targetUid: "player",
      });
      expect((await read(player, "whispers", "player"))?.body).toBe("Mensagem");
      const whisper = await currentWhisper(campaign, "player");
      await revokeWhisper(campaign, "player", whisper!.stamp, "gm");
      expect((await read(player, "whispers", "player"))?.body).toBe("");
      await expect(
        revokeWhisper(campaign, "player", whisper!.stamp, "gm"),
      ).rejects.toThrow("mudou");
      await expect(
        read(clients[2], "whispers", "player"),
      ).rejects.toMatchObject(denied);
      await expect(
        setDoc(ref(player, "whispers", "other"), { body: "x" }),
      ).rejects.toMatchObject(denied);
      await expect(
        getDocFromServer(doc(gm, "campaigns", safeUuid(), "npcDetails", id)),
      ).rejects.toMatchObject(denied);
    } finally {
      await Promise.all(clients.map(terminate));
      await Promise.all(apps.map(deleteApp));
    }
  },
  30000,
);
