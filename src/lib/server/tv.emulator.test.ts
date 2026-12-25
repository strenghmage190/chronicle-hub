import { Firestore } from "@google-cloud/firestore";
import { expect, it } from "vitest";
import {
  TvDenied,
  checkTvQuota,
  exchangeTv,
  issueTv,
  manageTv,
  readTv,
} from "./tv";

const host = process.env.FIRESTORE_EMULATOR_HOST ?? "";
it.skipIf(!/^(127\.0\.0\.1|localhost):\d+$/.test(host))(
  "autoriza, troca uma vez, isola e revoga duas TVs",
  async () => {
    const db = new Firestore({ projectId: "demo-vampiras" });
    const campaign = db.collection("campaigns").doc();
    const cid = campaign.id;
    try {
      await campaign.set({
        storytellerId: "mestre",
        memberIds: ["mestre", "co", "jogador"],
        inviteCode: "privado",
      });
      await campaign
        .collection("members")
        .doc("co")
        .set({ role: "storyteller" });
      await campaign
        .collection("liveState")
        .doc("spotlight")
        .set({ active: true, title: "Névoa", triggeredBy: "privado" });
      await campaign
        .collection("whispers")
        .doc("mestre")
        .set({ title: "privado" });
      await campaign
        .collection("secretDiceLogs")
        .doc("segredo")
        .set({ createdAt: new Date(), label: "privado" });
      await expect(issueTv(db, cid, "jogador")).rejects.toThrow(TvDenied);
      await expect(issueTv(db, cid, "intruso")).rejects.toThrow(TvDenied);
      const a = await issueTv(db, cid, "mestre");
      const b = await issueTv(db, cid, "co");
      const one = await exchangeTv(db, a.code);
      const two = await exchangeTv(db, b.code);
      await expect(exchangeTv(db, a.code)).rejects.toThrow(TvDenied);
      expect((await readTv(db, a.id, one.token)).frame).toBeNull();
      await expect(
        manageTv(db, "approve", "outra", "mestre", a.id, one.pin),
      ).rejects.toThrow(TvDenied);
      await expect(
        manageTv(db, "approve", cid, "mestre", a.id, "errado"),
      ).rejects.toThrow(TvDenied);
      await manageTv(db, "approve", cid, "mestre", a.id, one.pin);
      await manageTv(db, "approve", cid, "co", b.id, two.pin);
      await expect(readTv(db, a.id, two.token)).rejects.toThrow(TvDenied);
      await manageTv(db, "revoke", cid, "mestre", a.id, "");
      await expect(readTv(db, a.id, one.token)).rejects.toThrow(TvDenied);
      const result = await readTv(db, b.id, two.token);
      expect(result.frame?.scene?.title).toBe("Névoa");
      expect(JSON.stringify(result)).not.toContain("privado");
      await campaign.update({ memberIds: ["mestre"] });
      await expect(readTv(db, b.id, two.token)).rejects.toThrow(TvDenied);
      const old = await issueTv(db, cid, "mestre");
      await db
        .collection("tvDevices")
        .doc(old.id)
        .update({ expires: new Date(0) });
      await expect(exchangeTv(db, old.code)).rejects.toThrow(TvDenied);
      for (let n = 0; n < 10; n++) await checkTvQuota(db, cid);
      await expect(checkTvQuota(db, cid)).rejects.toThrow(TvDenied);
    } finally {
      await db.terminate();
    }
  },
  30_000,
);
