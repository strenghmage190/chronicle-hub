import { collection, doc, onSnapshot, runTransaction, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { shieldResourcePatch, type ShieldAgent } from "@/lib/systems/beyondersShield";
export type ActingMark = {
  id: string;
  characterId: string;
  characterName: string;
  principle: string;
  moment: string;
  roll: string;
  status: "pending" | "reviewed";
  points: number;
};
const marks = (campaign: string) => collection(requireFirebaseDb(), "campaigns", campaign, "actingMarks");
export function watchMarks(campaign: string, next: (items: ActingMark[]) => void, fail: (e: Error) => void) {
  if (!getFirebaseDb()) {
    next([]);
    return () => {};
  }
  return onSnapshot(
    marks(campaign),
    (s) => next(s.docs.map((d) => ({ ...d.data(), id: d.id }) as ActingMark)),
    fail,
  );
}
export async function markActing(
  campaign: string,
  id: string,
  input: Pick<ActingMark, "characterId" | "characterName" | "principle" | "moment" | "roll">,
) {
  await setDoc(doc(marks(campaign), id), {
    ...input,
    status: "pending",
    points: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
export async function reviewActing(campaign: string, id: string, points: number) {
  if (!Number.isSafeInteger(points) || points < 0 || points > 50) throw Error("Escolha de 0 a 50 pontos.");
  const db = requireFirebaseDb(),
    ref = doc(marks(campaign), id);
  await runTransaction(db, async (tx) => {
    const mark = (await tx.get(ref)).data() as ActingMark | undefined;
    if (mark?.status !== "pending") throw Error("Esta atuação já foi revisada.");
    if (points) {
      const sheet = doc(db, "campaigns", campaign, "characters", mark.characterId, "beyonders", "sheet");
      const agent = (await tx.get(sheet)).get("agent") as ShieldAgent | undefined;
      if (!agent?.character) throw Error("A ficha está indisponível.");
      tx.update(sheet, shieldResourcePatch(agent, "points", points));
    }
    tx.update(ref, { status: "reviewed", points, updatedAt: serverTimestamp() });
  });
}
