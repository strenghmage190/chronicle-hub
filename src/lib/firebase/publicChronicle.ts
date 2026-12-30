import {
  runTransaction,
  doc,
  getDocFromServer,
  serverTimestamp,
} from "firebase/firestore";
import type { Campaign, PublicChronicleRecord } from "@/lib/v5/types";
import { exportCampaignSnapshot } from "./campaigns";
import { getFirebaseDb, requireFirebaseDb } from "./config";

export function slugifyShareSlug(raw: string, fallbackId?: string): string {
  const normalized = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56);
  const base = normalized.length >= 4 ? normalized : `cronica-${(fallbackId ?? "mesa").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8) || "viva"}`;
  return base.slice(0, 64);
}

export async function publishPublicChronicle(
  campaign: Campaign,
  uid: string,
  desiredSlug?: string
): Promise<string> {
  const db = requireFirebaseDb();
  const shareSlug = slugifyShareSlug(
    desiredSlug?.trim() || campaign.publicShareSlug || campaign.name,
    campaign.id
  );

  // Strict public export (never includeOwnerArchive)
  const { json } = await exportCampaignSnapshot(campaign, false);

  const ref = doc(db, "campaigns", campaign.id);
  await runTransaction(db, async tx => {
    const current = await tx.get(ref);
    const previous = current.get("publicShareSlug") ?? null;
    if (previous !== (campaign.publicShareSlug ?? null))
      throw new Error("O endereço mudou em outra janela. Reabra o portal.");
    if (previous && previous !== shareSlug) {
      const old = doc(db, "publicChronicles", previous);
      if ((await tx.get(old)).get("campaignId") === campaign.id) tx.delete(old);
    }
    tx.set(doc(db, "publicChronicles", shareSlug), {
      shareSlug, campaignId: campaign.id, publishedBy: uid,
      publishedAt: serverTimestamp(), cover: current.get("journalCover") ?? null,
      chronicle: json,
    });
    tx.update(ref, { publicShareSlug: shareSlug, updatedAt: serverTimestamp() });
  });
  return shareSlug;
}

export async function unpublishPublicChronicle(
  campaignId: string,
  shareSlug: string
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId);
  await runTransaction(db, async tx => {
    if (!shareSlug || (await tx.get(ref)).get("publicShareSlug") !== shareSlug)
      throw new Error("O endereço mudou em outra janela. Reabra o portal.");
    const portal = doc(db, "publicChronicles", shareSlug);
    if ((await tx.get(portal)).get("campaignId") === campaignId) tx.delete(portal);
    tx.update(ref, { publicShareSlug: null, updatedAt: serverTimestamp() });
  });
}

export async function fetchPublicChronicle(
  shareSlug: string
): Promise<PublicChronicleRecord | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  const clean = shareSlug.trim().toLowerCase();
  if (!/^[a-z0-9-]{4,64}$/.test(clean)) return null;
  const snap = await getDocFromServer(doc(db, "publicChronicles", clean));
  if (!snap.exists()) return null;
  return snap.data() as PublicChronicleRecord;
}
