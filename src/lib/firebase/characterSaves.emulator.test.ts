import { deleteApp, initializeApp } from "firebase/app";
import type { User } from "firebase/auth";
import { connectFirestoreEmulator, doc, getDocFromServer, getFirestore, terminate } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCampaign, joinCampaignByCode } from "./campaigns";
import { createCharacter, updateCharacter } from "./characters";
import { createCharacterSaveQueue } from "@/components/character/characterSaveQueue";

let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));
const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)(
  "aplica cliques em ordem ao saldo mais recente sem sobrescrever alterações do Mestre",
  async () => {
    const url = new URL("http://" + host);
    expect(["127.0.0.1", "localhost"]).toContain(url.hostname);
    const clients = ["mestre", "dono", "outro"].map((role) => {
      const uid = "fila-" + role;
      const app = initializeApp({ projectId: "demo-vampiras" }, uid);
      const connection = getFirestore(app);
      connectFirestoreEmulator(connection, url.hostname, +url.port, { mockUserToken: { sub: uid } });
      return { app, connection, user: { uid, displayName: role, email: uid + "@example.org" } as User };
    });
    const [master, owner, other] = clients;
    try {
      db = master.connection;
      const { id, inviteCode } = await createCampaign(master.user, { name: "Fila", system: "generic" });
      for (const client of [other, owner]) {
        db = client.connection;
        await joinCampaignByCode(client.user, inviteCode);
      }
      const bar = { id: "a", label: "Luz", max: 10, current: 3, color: "amber" };
      const char = await createCharacter({
        campaignId: id,
        userId: owner.user.uid,
        name: "Ana",
        playerName: "Dona",
        system: "generic",
        initialSystemData: { resources: [bar] },
      });
      const queue = createCharacterSaveQueue((patch) => updateCharacter(id, char, patch));
      for (const delta of [5, -1])
        queue.add({ resourceEdits: [{ resourceId: bar.id, delta }], systemDataPatch: { resources: [bar] } });
      queue.add({ concept: "Novo" });
      db = master.connection;
      await updateCharacter(id, char, {
        systemDataPatch: { resources: [{ ...bar, current: 9 }], notes: "Outra edição" },
      });
      db = owner.connection;
      await queue.flush();
      expect(queue.getState()).toBe("saved");
      db = other.connection;
      await expect(updateCharacter(id, char, { concept: "Sem acesso" })).rejects.toMatchObject({
        code: "permission-denied",
      });
      db = owner.connection;
      const current = await getDocFromServer(doc(db, "campaigns", id, "characters", char));
      expect(current.data()).toMatchObject({
        concept: "Novo",
        systemData: { notes: "Outra edição", resources: [{ ...bar, current: 9 }] },
      });
    } finally {
      await Promise.all(
        clients.map(async (c) => {
          await terminate(c.connection);
          await deleteApp(c.app);
        }),
      );
    }
  },
  30000,
);
