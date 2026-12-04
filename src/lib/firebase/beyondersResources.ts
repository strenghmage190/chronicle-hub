import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { combatResources } from "../../../packages/beyonders-sheet/combat";
import { decodeAgent } from "@/lib/systems/beyonders";
import { requireFirebaseDb } from "./config";

export async function loadBeyondersResources(campaignId: string, characterId: string) {
  const ref = doc(requireFirebaseDb(), "campaigns", campaignId, "characters", characterId, "beyonders", "sheet");
  const raw = (await getDoc(ref)).get("agent");
  if (!raw?.character) throw Error("Ficha Beyonders indisponível.");
  const agent = decodeAgent(raw);
  return {...combatResources(agent), initiative: Number(raw.character.initiative) || 0};
}

export function subscribeBeyondersResources(
  campaignId: string,
  characterId: string,
  onChange: (resources: ReturnType<typeof combatResources> | null, agent?: Record<string, unknown>) => void,
) {
  const ref = doc(requireFirebaseDb(), "campaigns", campaignId, "characters", characterId, "beyonders", "sheet");
  return onSnapshot(ref, snapshot => {
    const raw = snapshot.data()?.agent;
    const agent = raw?.character ? decodeAgent(raw) : undefined;
    onChange(agent ? combatResources(agent) : null, agent);
  }, () => onChange(null));
}
