import { initializeApp, deleteApp } from "firebase/app";
import type { User } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, terminate } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCampaign, joinCampaignByCode } from "./campaigns";
import { createCampaignDocument, subscribeCampaignDocuments } from "./documents";
import { createFamilyTree, subscribeFamilyTrees } from "./familyTrees";
import { createNpc, subscribeNpcDirectory } from "./wiki";
import { clearLiveStore, getLiveStoreSize } from "./liveStore";

const host = process.env.FIRESTORE_EMULATOR_HOST;
let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ getFirebaseDb: () => db, requireFirebaseDb: () => db }));

function client(uid: string) {
  const app = initializeApp({ projectId: "demo-vampiras" }, uid);
  const connection = getFirestore(app);
  const url = new URL("http://" + host);
  connectFirestoreEmulator(connection, url.hostname, Number(url.port), { mockUserToken: { sub: uid } });
  return { app, connection, user: { uid, email: uid + "@example.org", displayName: uid } as User };
}

it.skipIf(!host)("combina registros próprios e publicados sem duplicar nem revelar os de outro autor", async () => {
  const owner = client("lists-owner");
  const player = client("lists-reader");
  const stops: Array<() => void> = [];
  try {
    db = owner.connection;
    const { id, inviteCode } = await createCampaign(owner.user, "Listas");
    for (const visibilityState of ["hidden", "revealed", "partial"] as const) {
      await createNpc(id, { name: visibilityState, visibilityState, status: "alive", relationship: "hostile",
        avatarUrl: null, roleTitle: "", affiliation: "", publicBio: "", locationId: null, factionId: null });
    }
    for (const account of [owner, player]) {
      db = account.connection;
      if (account === player) await joinCampaignByCode(player.user, inviteCode);
      for (const isVisible of [false, true]) {
        const uid = account.user.uid;
        const name = uid + (isVisible ? "-public" : "-draft");
        await createFamilyTree(id, { name, isVisible, createdBy: uid, mode: "family", scope: "character" });
        await createCampaignDocument(id, { title: name, submittedBy: uid, isVisible, submittedByName: uid,
          description: "", tags: [], source: "hub", sourceCardId: null, imageUrl: null });
      }
    }
    const errors: Error[] = [];
    const fail = (e: Error) => errors.push(e);
    let docs: string[] = [], trees: string[] = [], people: string[] = [];
    stops.push(
      subscribeCampaignDocuments(id, false, player.user.uid, rows => { docs = rows.map(row => row.title); }, fail),
      subscribeFamilyTrees(id, false, player.user.uid, rows => { trees = rows.map(row => row.name); }, fail),
      subscribeNpcDirectory(id, false, rows => { people = rows.map(row => row.name); }, fail),
      subscribeNpcDirectory(id, false, () => {}, fail),
    );
    const expected = ["lists-owner-public", "lists-reader-draft", "lists-reader-public"];
    await vi.waitFor(() => {
      expect(errors).toEqual([]);
      expect(docs).toEqual(expected);
      expect(trees).toEqual(expected);
      expect(people).toEqual(["partial", "revealed"]);
      expect(getLiveStoreSize()).toBe(3);
    }, { timeout: 5000 });
  } finally {
    stops.forEach(stop => stop());
    clearLiveStore();
    for (const account of [player, owner]) {
      await terminate(account.connection);
      await deleteApp(account.app);
    }
  }
}, 30000);
