import type { User } from "firebase/auth";
import { deleteApp, initializeApp } from "firebase/app";
import { connectFirestoreEmulator, doc, getFirestore, getDocFromServer, serverTimestamp, setDoc, terminate } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCampaign, exportCampaignSnapshot, joinCampaignByCode, removeCampaignMember } from "./campaigns";

let current: ReturnType<typeof client>;
vi.mock("./config", () => ({
  getFirebaseDb: () => current.db,
  requireFirebaseDb: () => current.db,
  getFirebaseAuth: () => ({ currentUser: current.user }),
}));
const host = process.env.FIRESTORE_EMULATOR_HOST;
function client(uid: string) {
  const app = initializeApp({ projectId: "demo-vampiras" }, uid);
  const db = getFirestore(app);
  const url = new URL("http://" + host);
  connectFirestoreEmulator(db, url.hostname, Number(url.port), { mockUserToken: { sub: uid } });
  return { app, db, user: { uid, displayName: uid, email: uid + "@example.org" } as User };
}

it.skipIf(!host)("separa a crônica compartilhada do arquivo privado e respeita revogação", async () => {
  const owner = client("export-owner");
  const player = client("export-player");
  try {
    current = owner;
    const { id, inviteCode } = await createCampaign(owner.user, "Crônica");
    const campaign = { id, storytellerId: owner.user.uid };
    for (const isVisible of [true, false]) {
      const title = isVisible ? "Compartilhado" : "Rascunho";
      await setDoc(doc(owner.db, "campaigns", id, "documents", title), {
        campaignId: id, title, description: "", imageUrl: null, tags: [], source: "hub",
        submittedBy: owner.user.uid, submittedByName: "Narrador", isVisible,
        createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
    }
    current = player;
    await joinCampaignByCode(player.user, inviteCode);
    const playerCopy = await exportCampaignSnapshot(campaign);
    expect(playerCopy.json.documents.map(item => item.title)).toEqual(["Compartilhado"]);
    expect(JSON.stringify(playerCopy)).not.toContain(inviteCode);
    await expect(exportCampaignSnapshot(campaign, true)).rejects.toThrow("Acesso");
    current = owner;
    const shared = await exportCampaignSnapshot(campaign);
    expect(shared.json.documents).toEqual(playerCopy.json.documents);
    const archive = await exportCampaignSnapshot(campaign, true);
    expect(archive.json.documents).toHaveLength(2);
    expect(archive.json).toHaveProperty("storytellerArchive");
    expect(archive.json.campaign).not.toHaveProperty("inviteCode");
    await removeCampaignMember(id, player.user.uid);
    current = player;
    await expect(exportCampaignSnapshot(campaign)).rejects.toMatchObject({ code: "permission-denied" });
  } finally {
    for (const { db, app } of [owner, player]) {
      await terminate(db);
      await deleteApp(app);
    }
  }
}, 30000);

it.skipIf(!host)("troca o endereço do portal, impede colisões e revoga a publicação ativa", async () => {
  const { publishPublicChronicle, unpublishPublicChronicle } = await import("./publicChronicle");
  const owner = client("portal-owner");
  const reader = client("portal-reader");
  try {
    current = owner;
    const { id } = await createCampaign(owner.user, "Estação");
    const ref = doc(owner.db, "campaigns", id);
    const campaign = { ...(await getDocFromServer(ref)).data(), id } as import("@/lib/v5/types").Campaign;
    const read = (slug: string) => getDocFromServer(doc(reader.db, "publicChronicles", slug));
    await publishPublicChronicle(campaign, owner.user.uid, "estacao-a");
    expect((await read("estacao-a")).exists()).toBe(true);
    const active = { ...campaign, publicShareSlug: "estacao-a" };
    await publishPublicChronicle(active, owner.user.uid, "estacao-b");
    expect((await read("estacao-a")).exists()).toBe(false);
    await expect(publishPublicChronicle(active, owner.user.uid, "estacao-a")).rejects.toThrow("outra janela");
    await expect(unpublishPublicChronicle(id, "estacao-a")).rejects.toThrow();
    const other = await createCampaign(owner.user, "Outra campanha");
    await expect(publishPublicChronicle({...campaign, id:other.id}, owner.user.uid, "estacao-b")).rejects.toThrow();
    expect((await read("estacao-b")).get("campaignId")).toBe(id);
    expect((await getDocFromServer(ref)).get("publicShareSlug")).toBe("estacao-b");
    await unpublishPublicChronicle(id, "estacao-b");
    expect((await read("estacao-b")).exists()).toBe(false);
    await expect(setDoc(doc(owner.db, "publicChronicles", "inativo"), {
      shareSlug:"inativo", campaignId:id, publishedBy:owner.user.uid, publishedAt:serverTimestamp(), chronicle:{},
    })).rejects.toMatchObject({code:"permission-denied"});
  } finally {
    for (const {db,app} of [owner, reader]) { await terminate(db); await deleteApp(app); }
  }
}, 30000);
