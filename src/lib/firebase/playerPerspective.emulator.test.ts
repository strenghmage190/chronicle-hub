import { deleteApp, initializeApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  getFirestore,
  terminate,
  type Firestore,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { safeUuid } from "@/lib/utils";
import { loadPerspective } from "./playerPerspective";

let db: Firestore, uid: string;
vi.mock("./config", () => ({
  requireFirebaseDb: () => db,
  getFirebaseAuth: () => ({ currentUser: { uid } }),
}));

const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)(
  "limita a prévia aos jogadores da mesa e aos campos que eles podem ver",
  async () => {
    if (!/^127\.0\.0\.1:\d+$/.test(host!)) throw Error("Use o emulador local");
    const projectId = "demo-vampiras-qa",
      campaign = safeUuid();
    const base =
      "http://" +
      host +
      "/v1/projects/" +
      projectId +
      "/databases/(default)/documents/campaigns/" +
      campaign;
    async function seed(
      path: string,
      values: Record<string, string | boolean | string[]>,
    ) {
      const fields = Object.fromEntries(
        Object.entries(values).map(([k, v]) => [
          k,
          Array.isArray(v)
            ? {
                arrayValue: {
                  values: v.map((stringValue) => ({ stringValue })),
                },
              }
            : typeof v === "boolean"
              ? { booleanValue: v }
              : { stringValue: v },
        ]),
      );
      const response = await fetch(base + path, {
        method: "PATCH",
        headers: {
          Authorization: "Bearer owner",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fields }),
      });
      expect(response.ok).toBe(true);
    }
    const users = ["gm", "co", "a", "b", "outside"];
    const apps = users.map((u) => initializeApp({ projectId }, campaign + u));
    const clients = apps.map((app, i) => {
      const client = getFirestore(app);
      connectFirestoreEmulator(
        client,
        "127.0.0.1",
        Number(host!.split(":")[1]),
        { mockUserToken: { sub: users[i] } },
      );
      return client;
    });
    const login = (id: string) => {
      uid = id;
      db = clients[users.indexOf(id)];
    };
    try {
      await seed("", {
        storytellerId: "gm",
        memberIds: users.slice(0, 4),
        playerCartographyMode: true,
      });
      await Promise.all([
        ...users
          .slice(1)
          .map((id) =>
            seed("/members/" + id, {
              role: id === "co" ? "storyteller" : "player",
              displayName: id,
            }),
          ),
        seed("/npcs/h", { name: "Oculto", visibilityState: "hidden" }),
        seed("/npcs/p", { name: "Pista", visibilityState: "partial" }),
        seed("/npcs/r", { name: "Aliada", visibilityState: "revealed" }),
        seed("/npcDetails/p", { publicBio: "Reservado" }),
        seed("/npcDetails/r", {
          publicBio: "Público\n:::segredo\nReservado",
          motivations: "Reservado",
        }),
        seed("/characters/c", {
          name: "Privada",
          userId: "a",
          isPrivate: true,
        }),
        seed("/characters/l", { name: "Legado" }),
        seed("/documents/d", {
          title: "Pessoal",
          submittedBy: "a",
          isVisible: false,
        }),
        seed("/sessions/s", { title: "Rascunho", isPublished: false }),
        seed("/mapTerritories/m", { name: "Mestre", isVisible: true }),
        seed("/mapTerritories/p", { name: "Porto", mapId: "player_map" }),
        seed("/relationNodes/n", {
          entityId: "p",
          entityType: "npc",
          isVisible: true,
        }),
        seed("/relationNodes/c", {
          entityId: "c",
          entityType: "character",
          isVisible: true,
        }),
        seed("/relations/e", {
          sourceNodeId: "n",
          targetNodeId: "c",
          label: "Aliados",
          isVisible: true,
        }),
      ]);
      login("gm");
      const page = await loadPerspective(campaign, uid, "npcs", "a", null);
      expect(page.members.map((m) => m.uid)).toEqual(["a", "b"]);
      expect(page.rows.map((r) => [r.title, r.body])).toEqual([
        ["Pista", ""],
        ["Aliada", "Público"],
      ]);
      expect(JSON.stringify(page)).not.toContain("Reservado");
      await seed("/npcDetails/r", {
        publicBio: "Reservado",
        quickStats: "Privado",
      });
      expect(
        (await loadPerspective(campaign, uid, "npcs", "a", "p")).rows[0].body,
      ).toBe("");
      expect(
        (
          await loadPerspective(campaign, uid, "characters", "b", null)
        ).rows.map((r) => r.title),
      ).toEqual(["Legado"]);
      expect(
        (await loadPerspective(campaign, uid, "relations", "", null)).rows[0]
          .audience,
      ).toEqual(["a"]);
      expect(
        (await loadPerspective(campaign, uid, "relations", "b", null)).rows,
      ).toEqual([]);
      expect(
        (await loadPerspective(campaign, uid, "sessions", "a", null)).rows,
      ).toEqual([]);
      expect(
        (
          await loadPerspective(campaign, uid, "mapTerritories", "a", null)
        ).rows.map((r) => r.title),
      ).toEqual(["Porto"]);
      await expect(
        loadPerspective(campaign, uid, "npcs", "outside", null),
      ).rejects.toThrow();
      login("co");
      expect(
        (await loadPerspective(campaign, uid, "documents", "", null)).rows[0]
          .audience,
      ).toEqual(["a"]);
      await seed("/members/co", { role: "player" });
      await expect(
        loadPerspective(campaign, uid, "characters", "a", null),
      ).rejects.toThrow();
      for (const id of ["a", "outside"]) {
        login(id);
        await expect(
          loadPerspective(campaign, uid, "npcs", "", null),
        ).rejects.toThrow();
        await expect(
          loadPerspective(campaign, "gm", "npcs", "", null),
        ).rejects.toThrow();
      }
    } finally {
      await Promise.all(clients.map(terminate));
      await Promise.all(apps.map(deleteApp));
    }
  },
  30000,
);
