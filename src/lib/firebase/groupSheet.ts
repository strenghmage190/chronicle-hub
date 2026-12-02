import {
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { getFirebaseDb, requireFirebaseDb } from "@/lib/firebase/config";
import { subscribeCached } from "@/lib/firebase/liveStore";
import type { CampaignSystem } from "@/lib/systems/types";
import {
  applyNumericDelta,
  applyProjectStep,
  applyRefugioStatDelta,
  createDefaultGroupSheet,
  normalizeGroupSheet,
  type GroupSheetData,
  type RefugioReserveTypeKey,
  type RefugioStatKey,
} from "@/lib/systems/groupSheet";

function groupSheetDocRef(campaignId: string) {
  return doc(requireFirebaseDb(), "campaigns", campaignId, "groupSheets", "main");
}

function getNestedNumber(obj: Record<string, unknown>, dotPath: string, fallback: number): number {
  const parts = dotPath.split(".");
  let cursor: unknown = obj;
  for (const part of parts) {
    if (!cursor || typeof cursor !== "object") return fallback;
    cursor = (cursor as Record<string, unknown>)[part];
  }
  return typeof cursor === "number" && Number.isFinite(cursor) ? cursor : fallback;
}

function setNestedValue(obj: Record<string, unknown>, dotPath: string, value: unknown): void {
  const parts = dotPath.split(".");
  let cursor: Record<string, unknown> = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    if (!cursor[key] || typeof cursor[key] !== "object") {
      cursor[key] = {};
    }
    cursor = cursor[key] as Record<string, unknown>;
  }
  cursor[parts[parts.length - 1]] = value;
}

export function subscribeGroupSheet(
  campaignId: string,
  system: CampaignSystem,
  onData: (sheet: GroupSheetData) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(createDefaultGroupSheet(campaignId, system));
    return () => {};
  }

  return subscribeCached<GroupSheetData>(
    `groupSheet:${campaignId}:${system}`,
    (emitData, emitError) =>
      onSnapshot(
        doc(db, "campaigns", campaignId, "groupSheets", "main"),
        (snap) => {
          if (!snap.exists()) {
            emitData(createDefaultGroupSheet(campaignId, system));
            return;
          }
          emitData(
            normalizeGroupSheet(
              snap.data() as Partial<GroupSheetData>,
              campaignId,
              system
            )
          );
        },
        (err) => emitError(err)
      ),
    onData,
    onError
  );
}

/**
 * Updates only the edited dot-notation fields on `groupSheets/main`,
 * seeding defaults on first write so Firestore rules invariants hold.
 */
export async function saveGroupSheetSection(
  campaignId: string,
  userId: string,
  fields: Record<string, unknown>,
  system: CampaignSystem
): Promise<void> {
  const ref = groupSheetDocRef(campaignId);
  const existing = await getDoc(ref);
  if (!existing.exists()) {
    const base = createDefaultGroupSheet(campaignId, system) as unknown as Record<string, unknown>;
    for (const [key, val] of Object.entries(fields)) {
      setNestedValue(base, key, val);
    }
    await setDoc(ref, {
      ...base,
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    });
    return;
  }

  await updateDoc(ref, {
    ...fields,
    updatedBy: userId,
    updatedAt: serverTimestamp(),
  });
}

export async function setGroupSheetAllowPlayerEdit(
  campaignId: string,
  userId: string,
  allowPlayerEdit: boolean,
  system: CampaignSystem
): Promise<void> {
  await saveGroupSheetSection(campaignId, userId, { allowPlayerEdit }, system);
}

export async function adjustGroupNumericField(
  campaignId: string,
  userId: string,
  fieldPath: string,
  delta: number,
  min: number,
  max: number,
  system: CampaignSystem
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = groupSheetDocRef(campaignId);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) {
      const base = createDefaultGroupSheet(campaignId, system) as unknown as Record<string, unknown>;
      const current = getNestedNumber(base, fieldPath, min);
      setNestedValue(base, fieldPath, applyNumericDelta(current, delta, min, max));
      tx.set(ref, {
        ...base,
        updatedBy: userId,
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const data = snap.data() as Record<string, unknown>;
    const current = getNestedNumber(data, fieldPath, min);
    const next = applyNumericDelta(current, delta, min, max);
    tx.update(ref, {
      [fieldPath]: next,
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function adjustGroupProjectStep(
  campaignId: string,
  userId: string,
  projectId: string,
  delta: number,
  system: CampaignSystem
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = groupSheetDocRef(campaignId);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const normalized = normalizeGroupSheet(
      snap.exists() ? (snap.data() as Partial<GroupSheetData>) : null,
      campaignId,
      system
    );
    const nextProjects = applyProjectStep(normalized.assimilacao.projects, projectId, delta);

    if (!snap.exists()) {
      tx.set(ref, {
        ...normalized,
        assimilacao: { ...normalized.assimilacao, projects: nextProjects },
        updatedBy: userId,
        updatedAt: serverTimestamp(),
      });
      return;
    }

    tx.update(ref, {
      "assimilacao.projects": nextProjects,
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function adjustGroupResourceBar(
  campaignId: string,
  userId: string,
  barId: string,
  delta: number,
  system: CampaignSystem
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = groupSheetDocRef(campaignId);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const normalized = normalizeGroupSheet(
      snap.exists() ? (snap.data() as Partial<GroupSheetData>) : null,
      campaignId,
      system
    );
    const nextResources = normalized.team.resources.map((bar) =>
      bar.id === barId
        ? { ...bar, current: applyNumericDelta(bar.current, delta, 0, bar.max) }
        : bar
    );

    if (!snap.exists()) {
      tx.set(ref, {
        ...normalized,
        team: { ...normalized.team, resources: nextResources },
        updatedBy: userId,
        updatedAt: serverTimestamp(),
      });
      return;
    }

    tx.update(ref, {
      "team.resources": nextResources,
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function adjustAssimilacaoStat(
  campaignId: string,
  userId: string,
  statKey: RefugioStatKey,
  bound: "current" | "max",
  delta: number,
  system: CampaignSystem
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = groupSheetDocRef(campaignId);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const normalized = normalizeGroupSheet(
      snap.exists() ? (snap.data() as Partial<GroupSheetData>) : null,
      campaignId,
      system
    );
    const nextStats = applyRefugioStatDelta(normalized.assimilacao.stats, statKey, bound, delta);

    if (!snap.exists()) {
      tx.set(ref, {
        ...normalized,
        assimilacao: {
          ...normalized.assimilacao,
          stats: nextStats,
          population: nextStats.population.current,
          morale: nextStats.morale.current,
        },
        updatedBy: userId,
        updatedAt: serverTimestamp(),
      });
      return;
    }

    tx.update(ref, {
      "assimilacao.stats": nextStats,
      "assimilacao.population": nextStats.population.current,
      "assimilacao.morale": nextStats.morale.current,
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function adjustAssimilacaoReserveType(
  campaignId: string,
  userId: string,
  resourceKey: RefugioReserveTypeKey,
  delta: number,
  system: CampaignSystem
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = groupSheetDocRef(campaignId);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const normalized = normalizeGroupSheet(
      snap.exists() ? (snap.data() as Partial<GroupSheetData>) : null,
      campaignId,
      system
    );
    const nextBreakdown = {
      ...normalized.assimilacao.reserveBreakdown,
      [resourceKey]: applyNumericDelta(
        normalized.assimilacao.reserveBreakdown[resourceKey],
        delta,
        0,
        999
      ),
    };

    if (!snap.exists()) {
      tx.set(ref, {
        ...normalized,
        assimilacao: {
          ...normalized.assimilacao,
          reserveBreakdown: nextBreakdown,
        },
        updatedBy: userId,
        updatedAt: serverTimestamp(),
      });
      return;
    }

    tx.update(ref, {
      "assimilacao.reserveBreakdown": nextBreakdown,
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    });
  });
}
