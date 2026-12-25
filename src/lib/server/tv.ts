import { createHash, randomBytes, randomInt } from "node:crypto";
import type { Firestore, Transaction } from "@google-cloud/firestore";
import { projectTv } from "../tv/projection";

const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const pairLifetime = 120_000;
const accessLifetime = 4 * 60 * 60_000;
const lease = 30_000;

export class TvDenied extends Error {}

async function authorize(
  db: Firestore,
  tx: Transaction,
  campaignId: string,
  uid: string,
) {
  if (!/^[\w-]{1,128}$/.test(campaignId) || !uid || uid.includes("/"))
    throw new TvDenied();
  const ref = db.collection("campaigns").doc(campaignId);
  const campaign = (await tx.get(ref)).data();
  if (!campaign || campaign.archived) throw new TvDenied();
  if (
    campaign.storytellerId !== uid &&
    !(
      Array.isArray(campaign.memberIds) &&
      campaign.memberIds.includes(uid) &&
      (await tx.get(ref.collection("members").doc(uid))).get("role") ===
        "storyteller"
    )
  )
    throw new TvDenied();
  return { campaign, ref };
}

// Quota is committed separately so a rejected pairing also counts.
export async function checkTvQuota(db: Firestore, bucket: string) {
  const ref = db.collection("tvAttempts").doc(hash(bucket));
  await db.runTransaction(async (tx) => {
    const minute = Math.floor(Date.now() / 60_000);
    const current = (await tx.get(ref)).data();
    const count = current?.minute === minute ? current.count + 1 : 1;
    if (count > 10) throw new TvDenied();
    tx.set(ref, {
      minute,
      count,
      expires: new Date(Date.now() + pairLifetime),
    });
  });
}

export async function issueTv(db: Firestore, campaignId: string, uid: string) {
  const code = randomBytes(6).toString("hex").toUpperCase();
  const id = hash(code);
  return db.runTransaction(async (tx) => {
    await authorize(db, tx, campaignId, uid);
    const expires = new Date(Date.now() + pairLifetime);
    tx.create(db.collection("tvDevices").doc(id), {
      campaignId,
      uid,
      expires,
      status: "issued",
    });
    return { id, code, expires: expires.getTime() };
  });
}

export async function exchangeTv(db: Firestore, code: string) {
  if (!/^[A-F0-9]{12}$/.test(code)) throw new TvDenied();
  const id = hash(code);
  const token = randomBytes(32).toString("hex");
  const pin = String(randomInt(100000, 1000000));
  return db.runTransaction(async (tx) => {
    const ref = db.collection("tvDevices").doc(id);
    const state = (await tx.get(ref)).data();
    if (state?.status !== "issued" || state.expires.toMillis() <= Date.now())
      throw new TvDenied();
    await authorize(db, tx, state.campaignId, state.uid);
    tx.update(ref, { tokenHash: hash(token), pin, status: "pending" });
    return { id, pin, token };
  });
}

export async function manageTv(
  db: Firestore,
  action: "approve" | "revoke" | "status",
  campaignId: string,
  uid: string,
  id: string,
  pin: string,
) {
  if (!/^[a-f0-9]{64}$/.test(id)) throw new TvDenied();
  return db.runTransaction(async (tx) => {
    const ref = db.collection("tvDevices").doc(id);
    const state = (await tx.get(ref)).data();
    if (state?.campaignId !== campaignId || state.uid !== uid)
      throw new TvDenied();
    if (action === "revoke") {
      tx.delete(ref);
      return { status: "revoked" };
    }
    await authorize(db, tx, campaignId, uid);
    const now = Date.now();
    if (state.expires.toMillis() <= now || state.leaseUntil <= now)
      throw new TvDenied();
    if (action === "approve") {
      if (state.status !== "pending" || !pin || state.pin !== pin)
        throw new TvDenied();
      tx.update(ref, {
        status: "active",
        expires: new Date(now + accessLifetime),
        leaseUntil: now + lease,
      });
      return { status: "active", pin };
    }
    if (state.status === "active") tx.update(ref, { leaseUntil: now + lease });
    return { status: state.status, pin: state.pin };
  });
}

export async function readTv(db: Firestore, id: string, token: string) {
  if (![id, token].every((s) => /^[a-f0-9]{64}$/.test(s))) throw new TvDenied();
  return db.runTransaction(
    async (tx) => {
      const state = (await tx.get(db.collection("tvDevices").doc(id))).data();
      if (
        !state ||
        state.tokenHash !== hash(token) ||
        state.expires.toMillis() <= Date.now()
      )
        throw new TvDenied();
      if (state.status === "pending") return { frame: null };
      if (state.status !== "active" || !(state.leaseUntil > Date.now()))
        throw new TvDenied();
      const { campaign, ref } = await authorize(
        db,
        tx,
        state.campaignId,
        state.uid,
      );
      const live = ref.collection("liveState");
      const [scene, initiative, track] = await tx.getAll(
        live.doc("spotlight"),
        live.doc("initiative"),
        live.doc("soundtrack"),
      );
      const rolls = await tx.get(
        ref.collection("diceLogs").orderBy("createdAt", "desc").limit(1),
      );
      return {
        frame: projectTv(
          campaign,
          scene.data(),
          initiative.data(),
          track.data(),
          rolls.docs[0]?.data(),
        ),
      };
    },
    { readOnly: true },
  );
}
