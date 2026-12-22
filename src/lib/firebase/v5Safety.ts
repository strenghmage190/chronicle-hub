import { doc, onSnapshot, runTransaction, serverTimestamp, setDoc } from "firebase/firestore";
import { requireFirebaseDb } from "./config";

export const safetyInstructions = {
  TROCA: "Vamos mudar este trecho da cena. Ninguém precisa explicar o motivo.",
  PULA: "Vamos pular este trecho sem descrevê-lo. Combinem de onde continuar.",
  PARE: "Interrompam a cena agora. Retomem apenas quando todos estiverem confortáveis.",
};
export type SafetyAction = keyof typeof safetyInstructions;
export type SafetyNotice = { action: SafetyAction; id: string };
const safetyRef = (campaign: string) =>
  doc(requireFirebaseDb(), "campaigns", campaign, "liveState", "v5Safety");

export function signalSafety(campaign: string, action: SafetyAction, id: string) {
  return setDoc(safetyRef(campaign), { action, id, updatedAt: serverTimestamp() });
}

export function resumeScene(campaign: string, id: string) {
  const ref = safetyRef(campaign);
  return runTransaction(requireFirebaseDb(), async (tx) => {
    const current = await tx.get(ref);
    if (current.get("id") === id) tx.update(ref, { action: "RETOMAR", updatedAt: serverTimestamp() });
  });
}

export function watchSafety(
  campaign: string,
  show: (notice: SafetyNotice | null) => void,
  error: (e: Error) => void,
) {
  return onSnapshot(
    safetyRef(campaign),
    { includeMetadataChanges: true },
    (snap) => {
      if (snap.metadata.fromCache && !snap.metadata.hasPendingWrites) return;
      const data = snap.data();
      show(
        data && Object.hasOwn(safetyInstructions, data.action) ? { id: data.id, action: data.action } : null,
      );
    },
    error,
  );
}
