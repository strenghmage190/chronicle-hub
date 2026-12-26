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
import { wikiStyle } from "../wiki/wikiStyle";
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
                  values: ["gm", "player", "other"].map((stringValue) => ({
                    stringValue,
                  })),
                },
              },
            },
          }),
        })
      ).ok,
    ).toBe(true);
    const apps = ["gm", "player", "other"].map((uid) =>
      initializeApp({ projectId }, uid + campaign),
    );
    const clients = apps.map((app, i) => {
      const client = getFirestore(app),
        [address, port] = host!.split(":");
      connectFirestoreEmulator(client, address, Number(port), {
        mockUserToken: { sub: ["gm", "player", "other"][i] },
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
      const ref = (client: Firestore, col: string, id: string) =>
        doc(client, "campaigns", campaign, col, id);
      const read = async (client: Firestore, col: string, id: string) =>
        (await getDocFromServer(ref(client, col, id))).data();

      const id = await createNpc(campaign, input);
      const style = wikiStyle({
        x: 0,
        hideEmpty: false,
        fields: [{ label: "Voz", value: "grave" }],
      });
      await updateNpc(
        campaign,
        id,
        { visibilityState: "partial" },
        { wikiStyle: style },
      );
      const denied = { code: "permission-denied" };
      expect((await read(player, "npcs", id))?.wikiStyle).toBeUndefined();
      await expect(read(player, "npcDetails", id)).rejects.toMatchObject(
        denied,
      );
      await updateNpc(campaign, id, { visibilityState: "revealed" });
      expect((await read(player, "npcDetails", id))?.wikiStyle).toEqual(style);
      const image = {
        id: "photo",
        caption: "Pista",
        url: "https://example.org/a.webp",
      };
      await updateNpc(campaign, id, {}, { gallery: [image] });
      await moveWikiImage(campaign, "npc", id, image, true);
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
      for (const [col, key] of [
        ["locations", l],
        ["factions", f],
      ]) {
        await expect(read(player, col, key)).rejects.toMatchObject(denied);
        await updateDoc(ref(gm, col, key), { isVisible: true });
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
