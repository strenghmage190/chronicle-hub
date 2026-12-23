import { doc, onSnapshot, runTransaction } from "firebase/firestore";
import { requireFirebaseDb } from "./config";
import { queueHomebrewWrite } from "./homebrew";
import {
  artifactPath,
  artifactRows,
  fromArtifactRow,
  toArtifactRow,
  inventoryPath,
  inventoryRows,
  fromGearRow,
  toGearRow,
} from "@/lib/compendium/sheetGear";
import type { CompendiumItem } from "@/lib/compendium/schema";
import type { CampaignSystem } from "@/lib/systems/types";
import { applyGearAction, templateItem, type GearAction } from "@/lib/compendium/forgeEffects";
import { safeUuid } from "@/lib/utils";

function sheet(campaign: string, id: string, system: CampaignSystem) {
  const ref = doc(requireFirebaseDb(), "campaigns", campaign, "characters", id);
  return system === "beyonders" ? doc(ref, "beyonders", "sheet") : ref;
}
export function observeGear(
  campaign: string,
  id: string,
  system: CampaignSystem,
  receive: (items: CompendiumItem[]) => void,
  fail: (error: Error) => void,
) {
  return onSnapshot(
    sheet(campaign, id, system),
    (snapshot) => {
      const get = (path: string) => snapshot.get(path);
      receive(
        snapshot.exists()
          ? [
              ...inventoryRows(system, get).map((row) =>
                fromGearRow(system, row),
              ),
              ...(system === "beyonders"
                ? artifactRows(get).map(fromArtifactRow)
                : []),
            ]
          : [],
      );
    },
    fail,
  );
}
export async function saveSheetGear(
  campaign: string,
  id: string,
  userId: string,
  item: CompendiumItem,
  editId?: string,
  share = false,
  adjust?: (latest: CompendiumItem) => CompendiumItem,
  expected?: CompendiumItem,
  operation?: GearAction,
) {
  const ref = sheet(campaign, id, item.sistema);
  const shareId = safeUuid("hb");
  const instanceId = safeUuid("gear");
  // Reuse the same random draws across transaction retries.
  const draws: number[] = [];
  return runTransaction(requireFirebaseDb(), async (tx) => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists()) throw new Error("Ficha indisponível.");
    const get = (path: string) => snapshot.get(path);
    const items = inventoryRows(item.sistema, get);
    const artifacts = item.sistema === "beyonders" ? artifactRows(get) : [];
    const wasArtifact = item.sistema === "beyonders" && editId?.startsWith("artifact-");
    const rows = wasArtifact ? artifacts : items;
    const index = rows.findIndex((row) => (wasArtifact ? "artifact-" : "") + row.id === editId);
    if (editId && index < 0) throw new Error("Este item foi removido da ficha.");
    const old = rows[index];
    const latest = old && (wasArtifact ? fromArtifactRow(old) : fromGearRow(item.sistema, old));
    if (expected && latest && fingerprint(expected) !== fingerprint(latest))
      throw new Error("O item mudou na ficha. Reabra a forja para editar a versão atual.");
    if (operation && (!latest || latest.sistema !== item.sistema || !expected))
      throw new Error("Reabra o item antes de usar.");
    let cursor = 0;
    const effect =
      operation && latest
        ? applyGearAction(latest, operation, get, () => (draws[cursor++] ??= Math.random()))
        : undefined;
    const next =
      effect?.item ?? (adjust && latest ? adjust(latest) : editId ? item : templateItem(item));
    const artifact =
      item.sistema === "beyonders" && next.equipamento?.campos.Classe === "Artefato Selado";
    const target = artifact ? artifacts : items;
    const moving = !!old && Boolean(wasArtifact) !== artifact;
    if ((!old || moving) && target.length >= 200)
      throw new Error("O inventário chegou a 200 itens.");
    const key =
      old && !moving
        ? old.id
        : item.sistema === "beyonders"
          ? Math.max(Date.now(), ...target.map((row) => Number(row.id) || 0)) + 1
          : instanceId;
    const updated = target.slice();
    const value = artifact
      ? toArtifactRow(next, key, moving ? undefined : old)
      : toGearRow(next, key, moving ? undefined : old);
    if (!old || moving) updated.push(value);
    else updated[index] = value;
    const regularPath = inventoryPath(item.sistema);
    tx.update(ref, {
      ...effect?.patch,
      [artifact ? artifactPath : regularPath]: updated,
      ...(moving && {
        [wasArtifact ? artifactPath : regularPath]: rows.filter((_, i) => i !== index),
      }),
    });
    if (share)
      queueHomebrewWrite(tx, campaign, userId, {
        ...templateItem(next),
        id: shareId,
        origem: "homebrew",
        livro_fonte: "Homebrew da Campanha",
      });
    return effect?.report ?? [];
  });
}

function fingerprint(item: CompendiumItem) {
  return JSON.stringify(item, (_, value) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(
          Object.entries(value).sort(([a], [b]) => a.localeCompare(b)),
        )
      : value,
  );
}
