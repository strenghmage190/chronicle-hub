import { doc, onSnapshot } from "firebase/firestore";
import { combatResources } from "../../../packages/beyonders-sheet/combat";
import { decodeAgent } from "@/lib/systems/beyonders";
import { requireFirebaseDb } from "./config";

export function subscribeBeyondersResources(
  campaignId: string,
  characterId: string,
  onChange: (resources: ReturnType<typeof combatResources> | null) => void,
) {
  const ref = doc(requireFirebaseDb(), "campaigns", campaignId, "characters", characterId, "beyonders", "sheet");
  return onSnapshot(ref, snapshot => {
    const raw = snapshot.data()?.agent;
    onChange(raw?.character ? combatResources(decodeAgent(raw)) : null);
  }, () => onChange(null));
}
