import { safeUuid } from "@/lib/utils";
import {
  collection,
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { getFirebaseDb, requireFirebaseDb } from "@/lib/firebase/config";
import { subscribeCached } from "@/lib/firebase/liveStore";
import type { CampaignSystem } from "@/lib/systems/types";
import {
  applyNumericDelta,
  advanceRefugeProject, editRefugeBuilding,
  startRefugeBuilding,
  type RefugePayment,
  type RefugeBlueprint,
  applyRefugioStatDelta,
  type AssimilacaoGroupData,
  createDefaultGroupSheet,
  normalizeGroupSheet,
  placeRefugeBuilding,
  type GroupSheetData,
  type RefugioReserveTypeKey,
  type RefugioStatKey,
} from "@/lib/systems/groupSheet";

function groupSheetDocRef(campaignId: string, sheetId: string) {
  return doc(requireFirebaseDb(), "campaigns", campaignId, "groupSheets", sheetId);
}

export type GroupSheetOption = Pick<GroupSheetData, "id" | "name">;

export function subscribeGroupSheetOptions(
  campaignId: string,
  system: CampaignSystem,
  onData: (options: GroupSheetOption[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  const main = createDefaultGroupSheet(campaignId, system);
  if (!db) {
    onData([main]);
    return () => {};
  }
  return onSnapshot(collection(db, "campaigns", campaignId, "groupSheets"), (snapshot) => {
    const options = snapshot.docs.map((entry) => ({
      id: entry.id,
      name: entry.data().name || main.name,
    }));
    const primary = options.find(({ id }) => id === "main") ?? { id: main.id, name: main.name };
    const others = options.filter(({ id }) => id !== "main");
    onData([primary, ...others.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))]);
  }, onError);
}

export type RefugeLocation = GroupSheetOption & {
  position: { q: number; r: number } | null;
  allowPlayerEdit: boolean;
};

export function subscribeRefugeLocations(campaignId: string, onData: (items: RefugeLocation[]) => void, onError: (error: Error) => void) {
  const main = createDefaultGroupSheet(campaignId, "assimilacao");
  const primary = { id: main.id, name: main.name, allowPlayerEdit: main.allowPlayerEdit, position: { q: 0, r: 0 } };
  const db = getFirebaseDb();
  if (!db) {
    onData([primary]);
    return () => {};
  }
  return onSnapshot(collection(db, "campaigns", campaignId, "groupSheets"), (snapshot) => {
    const locations = snapshot.docs.map((doc) => {
      const sheet = normalizeGroupSheet(doc.data(), campaignId, "assimilacao", doc.id);
      return { id: sheet.id, name: sheet.name, allowPlayerEdit: sheet.allowPlayerEdit,
        position: sheet.assimilacao.mapPosition ?? (sheet.id === main.id ? primary.position : null) };
    });
    if (!locations.some((sheet) => sheet.id === main.id)) locations.unshift(primary);
    onData(locations);
  }, onError);
}

export async function createGroupSheet(campaignId: string, system: CampaignSystem, userId: string, name: string, position?: { q: number; r: number }) {
  const ref = doc(collection(requireFirebaseDb(), "campaigns", campaignId, "groupSheets"));
  const trimmed = name.trim();
  if (!trimmed || trimmed.length > 160) throw new Error("Use um nome de 1 a 160 caracteres.");
  const sheet = createDefaultGroupSheet(campaignId, system, ref.id);
  if (position) sheet.assimilacao.mapPosition = position;
  await setDoc(ref, {
    ...sheet,
    name: trimmed,
    memberIds: [],
    allowPlayerEdit: false,
    updatedBy: userId,
    updatedAt: serverTimestamp(),
  });
  return ref.id;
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
  onError?: (err: Error) => void,
  sheetId = "main"
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(createDefaultGroupSheet(campaignId, system, sheetId));
    return () => {};
  }

  return subscribeCached<GroupSheetData>(
    `groupSheet:${campaignId}:${system}:${sheetId}`,
    (emitData, emitError) =>
      onSnapshot(
        doc(db, "campaigns", campaignId, "groupSheets", sheetId),
        (snap) => {
          if (!snap.exists()) {
            emitData(createDefaultGroupSheet(campaignId, system, sheetId));
            return;
          }
          emitData(
            normalizeGroupSheet(
              snap.data() as Partial<GroupSheetData>,
              campaignId,
              system,
              sheetId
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
 * Updates only the edited dot-notation fields on the selected group sheet,
 * seeding defaults on first write so Firestore rules invariants hold.
 */
export async function saveGroupSheetSection(
  campaignId: string,
  userId: string,
  fields: Record<string, unknown>,
  system: CampaignSystem,
  sheetId = "main",
  expectedBoons?:GroupSheetData["vampire"]["boons"]
): Promise<void> {
  const ref = groupSheetDocRef(campaignId, sheetId);
  await runTransaction(requireFirebaseDb(), async tx => {
    const snap = await tx.get(ref);
    if (fields["vampire.boons"] && expectedBoons) {
      const current=normalizeGroupSheet(snap.data(),campaignId,system,sheetId).vampire.boons;
      if (JSON.stringify(current)!==JSON.stringify(expectedBoons)) throw Error("Os favores mudaram em outra tela. Reabra a edição para conferir as cobranças.");
    }
    const audit = {updatedBy: userId, updatedAt: serverTimestamp()};
    if (snap.exists()) {
      tx.update(ref, {...fields, ...audit});
    } else {
      const base = createDefaultGroupSheet(campaignId, system, sheetId) as unknown as Record<string, unknown>;
      for (const [key, value] of Object.entries(fields)) setNestedValue(base, key, value);
      tx.set(ref, {...base, ...audit});
    }
  });
}

export async function setGroupSheetAllowPlayerEdit(
  campaignId: string,
  userId: string,
  allowPlayerEdit: boolean,
  system: CampaignSystem,
  sheetId = "main"
): Promise<void> {
  await saveGroupSheetSection(campaignId, userId, { allowPlayerEdit }, system, sheetId);
}

export async function adjustGroupNumericField(
  campaignId: string,
  userId: string,
  fieldPath: string,
  delta: number,
  min: number,
  max: number,
  system: CampaignSystem,
  sheetId = "main"
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = groupSheetDocRef(campaignId, sheetId);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) {
      const base = createDefaultGroupSheet(campaignId, system, sheetId) as unknown as Record<string, unknown>;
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
    if (next === current) throw new Error("O valor já está no limite permitido.");
    tx.update(ref, {
      [fieldPath]: next,
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    });
  });
}

async function transactRefuge<T>(
  campaignId: string,
  userId: string,
  system: CampaignSystem,
  sheetId: string,
  change: (data: AssimilacaoGroupData) => { data: Partial<AssimilacaoGroupData>; result: T },
) {
  const ref = groupSheetDocRef(campaignId, sheetId);
  return runTransaction(requireFirebaseDb(), async (tx) => {
    const snap = await tx.get(ref);
    const sheet = normalizeGroupSheet(snap.data(), campaignId, system, sheetId);
    const { data, result } = change(sheet.assimilacao);
    const audit = { updatedBy: userId, updatedAt: serverTimestamp() };
    if (snap.exists()) {
      const current = sheet.assimilacao;
      const fields = Object.fromEntries(
        (Object.keys(data) as (keyof AssimilacaoGroupData)[])
          .filter((key) => data[key] !== current[key])
          .map((key) => [`assimilacao.${key}`, data[key]])
      );
      if (Object.keys(fields).length) tx.update(ref, { ...fields, ...audit });
    } else {
      tx.set(ref, { ...sheet, assimilacao: { ...sheet.assimilacao, ...data }, ...audit });
    }
    return result;
  });
}

export function purchaseRefugeBuilding(campaignId: string, userId: string, sheetId: string,
  plan: RefugeBlueprint, payment: RefugePayment, completed: boolean, steps: number, sector?: { q: number; r: number }) {
  const id = safeUuid();
  return transactRefuge(campaignId, userId, "assimilacao", sheetId, data => {
    const started = startRefugeBuilding(data, plan, id, payment, steps);
    const placed = sector ? placeRefugeBuilding(started, id, sector.q, sector.r) : started;
    return {data: completed ? advanceRefugeProject(placed, id, steps) : placed, result: id};
  });
}

export function updateRefugeBuilding(campaignId: string, userId: string, sheetId: string, id: string, action: "remove" | "upgrade" | "downgrade") {
  return transactRefuge(campaignId, userId, "assimilacao", sheetId, data => ({data: editRefugeBuilding(data, id, action), result: undefined}));
}

export function moveRefugeBuildingHex(
  campaignId: string,
  userId: string,
  sheetId: string,
  buildingId: string,
  q: number,
  r: number
) {
  return transactRefuge(campaignId, userId, "assimilacao", sheetId, (data) => ({
    data: placeRefugeBuilding(data, buildingId, q, r),
    result: undefined,
  }));
}

export function adjustGroupProjectStep(campaignId: string, userId: string, projectId: string,
  delta: number, system: CampaignSystem, sheetId = "main") {
  return transactRefuge(campaignId, userId, system, sheetId, data => {
    const next = advanceRefugeProject(data, projectId, delta);
    return {data: next, result: !next.projects.some(p => p.id === projectId)};
  });
}

export async function adjustGroupResourceBar(
  campaignId: string,
  userId: string,
  barId: string,
  delta: number,
  system: CampaignSystem,
  sheetId = "main"
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = groupSheetDocRef(campaignId, sheetId);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const normalized = normalizeGroupSheet(
      snap.exists() ? (snap.data() as Partial<GroupSheetData>) : null,
      campaignId,
      system,
      sheetId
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

export function adjustRefugeBudget(
  campaignId: string,
  userId: string,
  delta: number,
  sheetId = "main",
): Promise<void> {
  return transactRefuge(campaignId, userId, "assimilacao", sheetId, (data) => {
    const creationPointsTotal = applyNumericDelta(data.creationPointsTotal, delta, 0, 200);
    if (creationPointsTotal === data.creationPointsTotal) {
      throw new Error("O orçamento já está no limite permitido.");
    }
    return { data: { creationPointsTotal }, result: undefined };
  });
}

export function adjustAssimilacaoStat(
  campaignId: string,
  userId: string,
  statKey: RefugioStatKey,
  bound: "current" | "max",
  delta: number,
  system: CampaignSystem,
  sheetId = "main",
): Promise<void> {
  return transactRefuge(campaignId, userId, system, sheetId, (data) => {
    const stats = applyRefugioStatDelta(data.stats, statKey, bound, delta);
    if (stats[statKey][bound] === data.stats[statKey][bound]) {
      throw new Error("A característica já está no limite permitido.");
    }
    return {
      data: { stats, population: stats.population.current, morale: stats.morale.current },
      result: undefined,
    };
  });
}

export function adjustAssimilacaoReserveType(
  campaignId: string,
  userId: string,
  resourceKey: RefugioReserveTypeKey,
  delta: number,
  system: CampaignSystem,
  sheetId = "main",
): Promise<void> {
  return transactRefuge(campaignId, userId, system, sheetId, (data) => {
    const current = data.reserveBreakdown[resourceKey];
    const next = applyNumericDelta(current, delta, 0, 999);
    if (current === next) throw new Error("O estoque já está no limite permitido.");
    return {
      data: { reserveBreakdown: { ...data.reserveBreakdown, [resourceKey]: next } },
      result: undefined,
    };
  });
}

export async function settleSceneBoon(campaign:string,sheetId:string,uid:string,boonId:string,scene:string,price:string) {
  const ref=groupSheetDocRef(campaign,sheetId);
  await runTransaction(requireFirebaseDb(),async tx=>{
    const snap=await tx.get(ref);
    const boons=(snap.get("vampire.boons")??[]) as GroupSheetData["vampire"]["boons"];
    if(!boons.some(b=>b.id===boonId && b.status==="active")) throw Error("Este favor já foi quitado ou removido.");
    tx.update(ref,{"vampire.boons":boons.map(b=>b.id===boonId?{...b,status:"settled",settlement:{scene,price}}:b),
      updatedAt:serverTimestamp(),updatedBy:uid});
  });
}
