import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import type { Campaign, PublicChronicleRecord } from "@/lib/v5/types";
import { exportCampaignSnapshot, updateCampaignSettings } from "./campaigns";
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

  await setDoc(doc(db, "publicChronicles", shareSlug), {
    shareSlug,
    campaignId: campaign.id,
    publishedBy: uid.trim().slice(0, 128),
    publishedAt: serverTimestamp(),
    cover: campaign.journalCover ?? null,
    chronicle: json,
  });

  if (campaign.publicShareSlug !== shareSlug) {
    await updateCampaignSettings(campaign.id, { publicShareSlug: shareSlug });
  }

  return shareSlug;
}

export async function unpublishPublicChronicle(
  campaignId: string,
  shareSlug: string
): Promise<void> {
  const db = requireFirebaseDb();
  if (shareSlug.trim()) {
    await deleteDoc(doc(db, "publicChronicles", shareSlug.trim()));
  }
  await updateCampaignSettings(campaignId, { publicShareSlug: null });
}

export async function fetchPublicChronicle(
  shareSlug: string
): Promise<PublicChronicleRecord | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  const clean = shareSlug.trim().toLowerCase();
  if (!/^[a-z0-9-]{4,64}$/.test(clean)) return null;
  const snap = await getDoc(doc(db, "publicChronicles", clean));
  if (!snap.exists()) return null;
  return snap.data() as PublicChronicleRecord;
}
