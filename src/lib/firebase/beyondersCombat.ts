import { safeUuid } from "@/lib/utils";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  type Query,
} from "firebase/firestore";
import { requireFirebaseDb } from "./config";
import { markRoll, publicRollData } from "./dice";
import {
  collectNewChaosFromDiceLogs,
  rollCorruption,
  emptyChaos,
  type BeyondersChaosPool,
  type BeyondersCombatSession,
  type BeyondersPendingChallenge,
  type ChaosRoll,
} from "../systems/beyondersArena";

const group = (campaign: string, name: string) =>
  collection(requireFirebaseDb(), "campaigns", campaign, name);
const orb = (campaign: string) =>
  doc(group(campaign, "liveState"), "chaosPool");
type Failure = (error: Error) => void;
function listen<T>(q: Query, next: (rows: T[]) => void, error: Failure) {
  return onSnapshot(
    q,
    (snap) => next(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T)),
    error,
  );
}
export function subscribeCombatSessions(
  campaign: string,
  next: (rows: BeyondersCombatSession[]) => void,
  error: Failure,
) {
  return listen(group(campaign, "combatSessions"), next, error);
}
export async function createCombatSession(
  campaignId: string,
  name: string,
  location = "",
) {
  const ref = doc(group(campaignId, "combatSessions"));
  await setDoc(ref, {
    id: ref.id,
    campaignId,
    name: name.trim(),
    location,
    status: "active",
    round: 0,
    roundStarter: "beyonders",
    activePhase: "idle",
    combatants: [],
    objectives: [],
    notes: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}
export async function updateCombatSession(
  campaign: string,
  id: string,
  transition: (s: BeyondersCombatSession) => BeyondersCombatSession,
) {
  const ref = doc(group(campaign, "combatSessions"), id);
  await runTransaction(requireFirebaseDb(), async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw Error("Sessão excluída.");
    const before = snap.data() as BeyondersCombatSession;
    const after = transition(before);
    if (after !== before)
      tx.set(ref, { ...after, updatedAt: serverTimestamp() });
  });
}
export const deleteCombatSession = (campaign: string, id: string) =>
  deleteDoc(doc(group(campaign, "combatSessions"), id));
export function subscribeChaosPool(
  campaign: string,
  next: (p: BeyondersChaosPool) => void,
  error: Failure,
) {
  return onSnapshot(
    orb(campaign),
    (s) => next(s.exists() ? (s.data() as BeyondersChaosPool) : emptyChaos),
    error,
  );
}
export function subscribeChaosRolls(
  campaign: string,
  next: (logs: ChaosRoll[]) => void,
  error: Failure,
) {
  return onSnapshot(
    query(group(campaign, "diceLogs"), where("system", "==", "beyonders")),
    { includeMetadataChanges: true },
    (snap) => {
      const changes = snap
        .docChanges({ includeMetadataChanges: true })
        .filter(
          (c) => c.type !== "removed" && !c.doc.metadata.hasPendingWrites,
        );
      if (changes.length)
        next(
          changes.map(({doc}) => ({ id: doc.id, details: doc.get("details") ?? {}, label: doc.get("label"), rollerName: doc.get("rollerName"), createdAtMs: doc.get("createdAt")?.toMillis() })).filter(rollCorruption),
        );
    },
    error,
  );
}
export async function syncChaosFromRolls(campaign: string, logs: ChaosRoll[]) {
  const ref = orb(campaign);
  for (let i = 0; i < logs.length; i += 100) {
    const batch = logs.slice(i, i + 100);
    await runTransaction(requireFirebaseDb(), async (tx) => {
      const snap = await tx.get(ref);
      const pool = snap.exists()
        ? (snap.data() as BeyondersChaosPool)
        : emptyChaos;
      if (pool.autoEnabled === false) return;
      const candidates = batch.filter(
        (r) => !pool.processedRollIds.includes(r.id),
      );
      // Receipts preserve idempotence when an old roll has left the bounded pool document.
      const receipts = await Promise.all(
        candidates.map((r) => tx.get(doc(ref, "rollReceipts", r.id))),
      );
      const fresh = candidates.filter((_, index) => !receipts[index].exists());
      const next = collectNewChaosFromDiceLogs(pool, fresh);
      if (next === pool) return;
      for (const r of fresh.filter(r => next.processedRollIds.includes(r.id)))
        tx.set(doc(ref, "rollReceipts", r.id), { processed: true });
      tx.set(ref, {
        ...next,
        processedRollIds: next.processedRollIds.slice(-512),
        updatedAt: serverTimestamp(),
      });
    });
  }
}
export function setAutoChaos(campaign: string, enabled: boolean) {
  const ref = orb(campaign);
  return runTransaction(requireFirebaseDb(), async tx => {
    const snap = await tx.get(ref);
    const pool = snap.exists() ? snap.data() as BeyondersChaosPool : emptyChaos;
    if ((pool.autoEnabled ?? true) === enabled) return;
    tx.set(ref, { ...pool, autoEnabled: enabled, ...(enabled && { autoAfter: serverTimestamp() }), updatedAt: serverTimestamp() });
  });
}
export async function adjustChaosPool(
  campaign: string,
  delta: number,
  label: string,
  reason: string,
  id = safeUuid("caos"),
) {
  if (!Number.isSafeInteger(delta) || !delta)
    throw Error("Informe um ajuste inteiro diferente de zero.");
  const ref = orb(campaign);
  const entry = {
    id,
    createdAtMs: Date.now(),
    label,
    delta,
    reason,
  };
  return runTransaction(requireFirebaseDb(), async (tx) => {
    const snap = await tx.get(ref);
    const pool = snap.exists()
      ? (snap.data() as BeyondersChaosPool)
      : emptyChaos;
    if (pool.history.some(item => item.id === id)) return pool;
    if (pool.points + delta < 0) throw Error("Caos insuficiente.");
    const next = {
      ...pool,
      points: pool.points + delta,
      history: [...pool.history, entry].slice(-60),
    };
    tx.set(ref, { ...next, updatedAt: serverTimestamp() });
    return next;
  });
}
type ChallengeInput = Omit<
  BeyondersPendingChallenge,
  "id" | "status" | "createdAt" | "updatedAt" | "resultSummary"
>;
export async function createPendingChallenge(input: ChallengeInput) {
  const ref = doc(group(input.campaignId, "pendingChallenges"));
  await setDoc(ref, {
    ...input,
    id: ref.id,
    status: "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
export function subscribeMyPendingChallenges(
  c: string,
  uid: string,
  next: (rows: BeyondersPendingChallenge[]) => void,
  error: Failure,
) {
  return listen(
    query(group(c, "pendingChallenges"), where("targetUid", "==", uid)),
    next,
    error,
  );
}
export function subscribeCampaignPendingChallenges(
  c: string,
  next: (rows: BeyondersPendingChallenge[]) => void,
  error: Failure,
) {
  return listen(group(c, "pendingChallenges"), next, error);
}
export async function resolvePendingChallenge(
  campaign: string,
  id: string,
  roll?: Parameters<typeof publicRollData>[1],
) {
  const ref = doc(group(campaign, "pendingChallenges"), id);
  const log = doc(group(campaign, "diceLogs"));
  await runTransaction(requireFirebaseDb(), async (tx) => {
    const challenge = (await tx.get(ref)).data() as
      | BeyondersPendingChallenge
      | undefined;
    if (challenge?.status !== "pending")
      throw Error("O decreto já foi encerrado.");
    if (roll && roll.details.characterId !== challenge.characterId)
      throw Error("Ficha diferente do alvo do decreto.");
    const summary = roll
      ? (Number(roll.details.sucessos) >= challenge.difficulty
          ? "Sucesso"
          : "Falha") +
        " · DT " +
        challenge.difficulty +
        " · " +
        roll.summary
      : "";
    if (roll) markRoll(tx, roll.rollerUid, log);
    if (roll)
      tx.set(
        log,
        publicRollData(campaign, {
          ...roll,
          summary,
          details: { ...roll.details, challengeId: id },
        }),
      );
    tx.update(ref, {
      status: roll ? "resolved" : "postponed",
      resultSummary: summary.slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  });
}
export const cancelPendingChallenge = (c: string, id: string) =>
  deleteDoc(doc(group(c, "pendingChallenges"), id));
