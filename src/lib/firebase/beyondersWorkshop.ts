import { runTransaction, type DocumentReference } from "firebase/firestore";
import type { WorkshopChange } from "../../../packages/beyonders-sheet/contract";
import { cleanSheetValue } from "../systems/beyonders";
import { workshopUpdates } from "../systems/beyondersWorkshop";

export function saveBeyondersWorkshop(sheet: DocumentReference, change: WorkshopChange) {
  return runTransaction(sheet.firestore, async tx => {
    const snapshot = await tx.get(sheet);
    if (!snapshot.exists()) throw new Error("Ficha indisponível.");
    const updates = workshopUpdates(snapshot.get("agent"), change);
    for (const [path, value] of Object.entries(updates)) tx.update(sheet, path, cleanSheetValue(value));
  });
}
