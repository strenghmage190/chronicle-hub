import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  type Transaction,
} from "firebase/firestore";
import type {
  CampaignInitiativeState,
  InitiativeEntry,
  NpcEnemyStatblock,
} from "@/lib/v5/types";
import { adjustEnemyTrack, enemyRoll, type EnemyTrack } from "@/lib/wiki/enemies";
import { npcChanges } from "../wiki/npcEdits";
import { DEFAULT_INITIATIVE_STATE } from "./live";
import { requireFirebaseDb } from "./config";

export const statblockRef = (campaign: string, npc: string) =>
  doc(requireFirebaseDb(), "campaigns", campaign, "npcStatblocks", npc);
export function subscribeNpcStatblock(
  campaign: string,
  npc: string,
  change: (b: NpcEnemyStatblock | null) => void,
  error: (e: Error) => void,
) {
  return onSnapshot(
    statblockRef(campaign, npc),
    { includeMetadataChanges: true },
    (snap) => {
      // A reopened private sheet can still have a pre-transaction cache entry.
      if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
      change(snap.exists() ? (snap.data() as NpcEnemyStatblock) : null);
    },
    error,
  );
}
export function deleteNpcStatblock(campaign: string, npc: string) {
  return deleteDoc(statblockRef(campaign, npc));
}
export function saveNpcStatblock(
  campaign: string,
  npc: string,
  block: NpcEnemyStatblock,
  original: NpcEnemyStatblock | null,
) {
  const ref = statblockRef(campaign, npc);
  return runTransaction(requireFirebaseDb(), async (tx) => {
    const current = (await tx.get(ref)).data();
    if (Boolean(current) !== Boolean(original))
      throw new Error("A ficha mudou. Reabra a edição.");
    if (!original) {
      const detailRef = doc(
        requireFirebaseDb(),
        "campaigns",
        campaign,
        "npcDetails",
        npc,
      );
      const detail = (await tx.get(detailRef)).data();
      const legacy = String(detail?.quickStats ?? "");
      const rating = String(detail?.systemProfile?.["VD ou NEX"] ?? "");
      if (legacy || rating) {
        const attacks = [...block.attacks];
        const notes = [block.exceptions];
        for (const [i, line] of legacy.split("\n").entries()) {
          const parts = /^(.+?)\s*[:·—]\s*(.+)$/.exec(line.trim());
          if (
            parts &&
            attacks.length < 40 &&
            enemyRoll(block.system, "NPC", parts[1], parts[2])
          ) {
            attacks.push({
              id: "legacy-" + i,
              name: parts[1].trim(),
              poolOrFormula: parts[2].trim(),
              damageFormula: "",
              notes: "",
            });
          } else notes.push(line);
        }
        tx.set(ref, {
          ...block,
          ...(rating && /^\d{1,4}$/.test(rating) ? { vd: Number(rating) } : {}),
          attributes: [
            block.attributes,
            rating && "VD ou NEX anterior: " + rating,
          ]
            .filter(Boolean)
            .join("\n"),
          attacks,
          exceptions: notes.filter(Boolean).join("\n"),
        });
        tx.update(
          doc(requireFirebaseDb(), "campaigns", campaign, "npcs", npc),
          { updatedAt: serverTimestamp() },
        );
        tx.update(detailRef, {
          ...(legacy ? { quickStats: deleteField() } : {}),
          ...(rating ? { "systemProfile.VD ou NEX": deleteField() } : {}),
        });
      } else tx.set(ref, block);
      return;
    }
    const { fields, ratings } = npcChanges(original, block, current as NpcEnemyStatblock);
    const patch: Record<string, unknown> = { ...fields };
    for (const [key, value] of ratings)
      patch["assimilationRatings." + key] = value ?? deleteField();
    if (Object.keys(patch).length) tx.update(ref, patch);
  });
}
export function adjustNpcEnemyHp(
  campaign: string,
  npc: string,
  track: EnemyTrack,
  delta: number,
) {
  const ref = statblockRef(campaign, npc);
  return runTransaction(requireFirebaseDb(), async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error("Ficha de combate indisponível.");
    tx.update(
      ref,
      adjustEnemyTrack(snap.data() as NpcEnemyStatblock, track, delta),
    );
  });
}
export function enemyEntry(npcId: string, name: string): InitiativeEntry {
  return {
    id: npcId,
    npcId,
    name: name.slice(0, 100),
    initiative: 10,
    kind: "npc",
    conditions: [],
    notes: "",
  };
}
export async function appendEnemies(
  tx: Transaction,
  campaign: string,
  entries: InitiativeEntry[],
  { numberFirst = false, preserveBanner = false } = {},
) {
  const ref = doc(
    requireFirebaseDb(),
    "campaigns",
    campaign,
    "liveState",
    "initiative",
  );
  const state =
    ((await tx.get(ref)).data() as CampaignInitiativeState | undefined) ??
    DEFAULT_INITIATIVE_STATE;
  const additions = entries.filter(
    (item) => !state.entries.some((e) => e.npcId === item.npcId),
  );
  if (state.entries.length + additions.length > 60)
    throw new Error("A iniciativa comporta até 60 participantes.");
  tx.set(ref, {
    ...state,
    active: preserveBanner ? state.active : true,
    entries: [
      ...state.entries.map((e) =>
        numberFirst && e.npcId === entries[0].npcId
          ? { ...e, name: entries[0].name }
          : e,
      ),
      ...additions,
    ],
    updatedAt: serverTimestamp(),
  });
}
export async function sendEnemyToInitiative(
  campaign: string,
  npc: string,
  quantity = 1,
) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10)
    throw new Error("Escolha entre 1 e 10 participantes.");
  const db = requireFirebaseDb();
  const base = doc(db, "campaigns", campaign);
  const clones = Array.from({ length: quantity - 1 }, () =>
    doc(collection(base, "npcs")),
  );
  await runTransaction(db, async (tx) => {
    const [identity, detail, stats] = await Promise.all([
      tx.get(doc(base, "npcs", npc)),
      tx.get(doc(base, "npcDetails", npc)),
      tx.get(statblockRef(campaign, npc)),
    ]);
    if (!identity.exists() || !detail.exists() || !stats.exists())
      throw new Error("Ficha de inimigo indisponível.");
    const visibleName =
      identity.data().visibilityState === "hidden"
        ? "Ameaça desconhecida"
        : String(identity.data().name);
    const { copiesCreated = 0, ...copyStats } = stats.data();
    const firstCopy = Number(copiesCreated) + 2;
    const baseName = visibleName.slice(0, 93);
    await appendEnemies(
      tx,
      campaign,
      [
        enemyEntry(npc, clones.length ? baseName + " #1" : visibleName),
        ...clones.map((ref, i) =>
          enemyEntry(ref.id, baseName + " #" + (firstCopy + i)),
        ),
      ],
      { numberFirst: clones.length > 0, preserveBanner: copyStats.system === "ordem_paranormal" },
    );
    if (clones.length)
      tx.update(statblockRef(campaign, npc), {
        copiesCreated: Number(copiesCreated) + clones.length,
      });
    clones.forEach((ref, i) => {
      tx.set(ref, {
        ...identity.data(),
        name:
          (identity.data().name as string).slice(0, 114) +
          " #" +
          (firstCopy + i),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      tx.set(doc(base, "npcDetails", ref.id), {
        ...detail.data(),
        npcId: ref.id,
        updatedAt: serverTimestamp(),
      });
      tx.set(statblockRef(campaign, ref.id), copyStats);
    });
  });
}
