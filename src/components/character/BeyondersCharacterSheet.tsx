"use client";
import { SheetVisibility } from "./shared/SheetVisibility";

import { Arsenal } from "@/components/compendium/Arsenal";

import { SheetReferenceCatalog, type ReferenceEntry } from "./SheetReferenceCatalog";
import { caminhosData } from "../../../packages/beyonders-sheet/data/beyonders-data";
import { PATHWAY_DISPLAY_NAMES } from "../../../packages/beyonders-sheet/data/pathwayChoices";
import { availablePaths } from "../../../packages/beyonders-sheet/data/pathwayPermissions";
import { combatRollDetails } from "@/lib/systems/beyondersCombatV2";
import type { CombatRollContext } from "../../../packages/beyonders-sheet/combat";
import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { setActiveCharacter, clearActiveCharacter } from "@/lib/dice/activeCharacter";
import { payBeyondersRoll } from "@/lib/firebase/beyondersDice";
import { beyondersSheetOptions } from "@/lib/dice/sheetOptions";
import { useRouter, useSearchParams } from "next/navigation";
import { collection, doc, FieldPath, onSnapshot, runTransaction, serverTimestamp, writeBatch, waitForPendingWrites } from "firebase/firestore";
import { BeyondersDiceFrame } from "@/components/dice/BeyondersDicePanel";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { mergeSheetRows } from "@/lib/systems/sheetPatch";
import { saveBeyondersWorkshop } from "@/lib/firebase/beyondersWorkshop";
import Sheet from "../../../packages/beyonders-sheet";
import type { SheetProps } from "../../../packages/beyonders-sheet";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { markRoll, publicRollData, logDiceRoll, logSecretDiceRoll } from "@/lib/firebase/dice";
import { uploadImageToCloudinary } from "@/lib/upload/cloudinary";
import { beyonderProfile, decodeAgent, cleanSheetValue } from "@/lib/systems/beyonders";

// Local snapshots and transaction reads can enumerate the same Firestore map in different orders.
function sheetSignature(value: unknown) {
  return JSON.stringify(cleanSheetValue(value), (_, item) =>
    item && typeof item === "object" && !Array.isArray(item)
      ? Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]]))
      : item);
}

export function BeyondersCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, member } = useCampaign();
  const router = useRouter();
  const params = useSearchParams();
  const openDiceRequested = params?.get("dados") === "1";
  const sheetRef = useMemo(() => doc(requireFirebaseDb(), "campaigns", campaign.id,
    "characters", characterId, "beyonders", "sheet"), [campaign.id, characterId]);
  type Agent = SheetProps["agent"];
  const [snapshotAgent, setAgent] = useState<Agent | null>(null);
  const [local, setLocal] = useState<Array<(value: Agent) => Agent>>([]);
  const agent = useMemo(() => snapshotAgent && local.reduce((value, apply) => apply(value), snapshotAgent), [snapshotAgent, local]);
  const inventoryWrites = useRef(Promise.resolve());
  const [secretRoll, setSecretRoll] = useState(false);
  useEffect(() => {
    if (!agent) return;
    setActiveCharacter({ id: characterId, campaignId: campaign.id, system: "beyonders",
      name: agent.character?.name ?? "Beyonder", beyonders: {...beyondersSheetOptions(agent), secret:secretRoll} });
    return () => clearActiveCharacter(characterId);
  }, [agent, campaign.id, characterId, secretRoll]);
  const [loadError, setLoadError] = useState("");
  const [saveStatus, setSaveStatus] = useState<SheetProps["saveStatus"]>("idle");
  const [permissions, setPermissions] = useState<Record<string, unknown>>({});
  const isMainStoryteller = campaign.storytellerId === member.uid;
  const outstanding = useRef(0);
  const failed = useRef(false);
  const track = useCallback((apply: (value: Agent) => Agent, write: Promise<unknown>) => {
    if (!outstanding.current++) failed.current = false;
    setLocal(current => [...current, apply]);
    setSaveStatus("saving");
    void write.catch(() => { failed.current = true; }).finally(() => {
      setLocal(current => current.filter(item => item !== apply));
      if (!--outstanding.current) setSaveStatus(failed.current ? "error" : "saved");
    });
  }, []);

  useEffect(() => onSnapshot(sheetRef, (snapshot) => {
    if (!snapshot.exists()) {
      setAgent(null);
      setLoadError("A ficha Beyonders ainda não foi carregada nesta campanha.");
      return;
    }
    const data = snapshot.data();
    setAgent({ ...decodeAgent(data.agent), id: characterId });
    setLoadError("");
  }, () => {
    setAgent(null);
    setLoadError("Não foi possível abrir a ficha com esta conta.");
  }), [sheetRef, characterId]);

  useEffect(() => {
    const db = requireFirebaseDb();
    const character = doc(db, "campaigns", campaign.id, "characters", characterId);
    let stopMember: (() => void) | undefined;
    let owner: string | undefined;
    const clear = () => { stopMember?.(); stopMember = undefined; owner = undefined; setPermissions({}); };
    const stopCharacter = onSnapshot(character, snapshot => {
      const uid = snapshot.data()?.userId;
      if (uid === owner) return;
      clear();
      if (!uid) return;
      owner = uid;
      stopMember = onSnapshot(doc(db, "campaigns", campaign.id, "members", uid),
        snap => setPermissions(snap.data()?.beyondersPermissions ?? {}), () => setPermissions({}));
    }, clear);
    return () => { stopCharacter(); stopMember?.(); };
  }, [campaign.id, characterId]);

  useEffect(() => {
    const directoryRef = sheetRef.parent.parent;
    if (!directoryRef) return;
    // Older characters stored the pathway only in the restricted sheet.
    void runTransaction(requireFirebaseDb(), async transaction => {
      const entry = await transaction.get(directoryRef);
      if (!entry.exists() || typeof entry.get("systemData.pathway") === "string") return;
      const sheet = await transaction.get(sheetRef);
      if (!sheet.exists()) return;
      const profile = beyonderProfile(sheet.get("agent"));
      transaction.update(directoryRef, {
        "systemData.pathway": profile.pathway,
        ...(!entry.get("avatarUrl") && profile.avatarUrl && { avatarUrl: profile.avatarUrl }),
      });
    }).catch(() => { /* The next authorized visit retries offline migrations. */ });
  }, [sheetRef]);

  const writeFields = useCallback((prefix: string[], patch: Record<string, unknown>) => {
    const fields = Object.entries(patch).filter(([, value]) => value !== undefined);
    if (!fields.length) return;
    const [[first, value], ...rest] = fields;
    const args = rest.flatMap(([key, val]) =>
      [new FieldPath(...prefix, key), cleanSheetValue(val)]);
    const batch = writeBatch(requireFirebaseDb());
    batch.update(sheetRef, new FieldPath(...prefix, first), cleanSheetValue(value), ...args);
    const characterRef = sheetRef.parent.parent;
    if (characterRef && prefix[1] === "character") {
      const summary: Record<string, string> = {};
      if (typeof patch.name === "string") summary.name = patch.name;
      if (typeof patch.pathway === "string") summary["systemData.pathway"] = patch.pathway;
      if (typeof patch.avatarUrl === "string" && patch.avatarUrl.length <= 1000) summary.avatarUrl = patch.avatarUrl;
      if (Object.keys(summary).length) batch.update(characterRef, { ...summary, updatedAt: serverTimestamp() });
    }
    const values = Object.fromEntries(fields);
    track(current => prefix.length === 1
      ? { ...current, ...values }
      : { ...current, character: { ...current.character, ...values } }, batch.commit());
  }, [sheetRef, track]);

  const updateAgent = useCallback((patch: Record<string, unknown>) => writeFields(["agent"], patch), [writeFields]);
  const updateCharacter = useCallback((patch: Record<string, unknown>) => {
    if (!patch.inventory || !agent) return writeFields(["agent", "character"], patch);
    const inventory = patch.inventory as Record<string, unknown>;
    const previousInventory = agent.character?.inventory ?? {};
    const write = inventoryWrites.current.then(() => runTransaction(requireFirebaseDb(), async tx => {
      const snap = await tx.get(sheetRef);
      if (!snap.exists()) throw new Error("Ficha indisponível.");
      const latest = snap.get("agent");
      for (const [key, value] of Object.entries(inventory)) {
        const fallbackKey = key === "items" ? "inventory" : key;
        const before = previousInventory[key] ?? agent[fallbackKey];
        if (JSON.stringify(before) === JSON.stringify(value)) continue;
        const current = latest.character?.inventory?.[key] ?? latest[fallbackKey];
        const rows = key === "diagrams" || key === "artifacts";
        const merged = rows && Array.isArray(value) ? mergeSheetRows(before ?? [], value, current ?? []) : value;
        tx.update(sheetRef, new FieldPath("agent", "character", "inventory", key), cleanSheetValue(merged));
      }
      for (const [key, value] of Object.entries(patch)) {
        if (key !== "inventory" && value !== undefined) tx.update(sheetRef, new FieldPath("agent", "character", key), cleanSheetValue(value));
      }
      if (sheetRef.parent.parent && typeof patch.name === "string") {
        tx.update(sheetRef.parent.parent, { name: patch.name, updatedAt: serverTimestamp() });
      }
    }));
    inventoryWrites.current = write.catch(() => {});
    track(current => ({
      ...current,
      character: { ...current.character, ...patch, inventory: { ...current.character?.inventory, ...inventory } },
    }), write);
  }, [agent, sheetRef, writeFields, track]);
  const saveNow = async () => {
    try {
      await inventoryWrites.current;
      await waitForPendingWrites(requireFirebaseDb());
      if (!outstanding.current) setSaveStatus(failed.current ? "error" : "saved");
    } catch { setSaveStatus("error"); }
  };

  const saveWorkshop: SheetProps["saveWorkshop"] = change => saveBeyondersWorkshop(sheetRef, change);

  const openWorkshopRoll: SheetProps["openWorkshopRoll"] = config => {
    let active = true;
    requestDiceRoll({
      characterId, characterName: agent?.character?.name, label: config.actionName,
      secret: isMainStoryteller && secretRoll,
      beyondersPool: { d6: config.attrPool, d10: config.skillPool + (config.bonusPool ?? 0), d12: 0 },
      onRollCancel: () => {
        if (active) config.onCancel?.();
        active = false;
      },
      onBeyondersSaved: (...totals) => {
        if (!active) return false;
        active = false;
        config.onRollComplete?.(...totals);
        return true;
      },
    });
  };

  const handleFinalizeRoll: SheetProps["handleFinalizeRoll"] = async (roll) => {
    const logRoll = isMainStoryteller && secretRoll ? logSecretDiceRoll : logDiceRoll;
    await logRoll(campaign.id, {
      rollerUid: member.uid, rollerName: member.displayName, system: "beyonders",
      rollType: "narrative", label: String(roll.roll_name || "Dados Narrativos"),
      summary: String(roll.result || "Rolagem concluída"), outcome: "concluída",
      details: { ...combatRollDetails((roll.roll_data ?? {}) as Parameters<typeof combatRollDetails>[0],
          roll.rollContext as CombatRollContext | undefined, roll.damageFormula as string | undefined),
        characterId, characterName: roll.character_name ?? "",
        dice: cleanSheetValue(roll.raw_results ?? []),
        totals: cleanSheetValue(roll.final_totals ?? {}),
        narrative: cleanSheetValue(roll.roll_data ?? {}) },
    });
  };

  const commitPotion: SheetProps["commitPotion"] = async ({ source, patch, label, scene, digestion, stability }) => {
    const db = requireFirebaseDb();
    const logs = collection(db, "campaigns", campaign.id, "diceLogs");
    const event = doc(logs);
    const test = doc(logs);
    const summary = label + (digestion === null ? "" : " (Digestão " + digestion + "%)");
    const author = { rollerUid: member.uid, rollerName: member.displayName, system: "beyonders" as const };
    const date = new Date().toISOString();
    await runTransaction(db, async tx => {
      const snap = await tx.get(sheetRef);
      if (!snap.exists()) throw new Error("Ficha indisponível.");
      const latest = { ...decodeAgent(snap.get("agent")), id: characterId };
      // A prepared potion belongs to the exact sheet the player reviewed.
      if (sheetSignature(latest) !== sheetSignature(source))
        throw new Error("A ficha mudou durante o preparo. Reabra o ritual para conferir os ganhos.");
      const next = { ...snap.get("agent"), ...patch,
        potionHistory: [...(source.potionHistory ?? []), { id: event.id, date, summary, scene }] };
      tx.update(sheetRef, { agent: cleanSheetValue(next) });
      const directory = sheetRef.parent.parent!;
      tx.update(directory, { "systemData.pathway": next.character.pathway, updatedAt: serverTimestamp() });
      markRoll(tx, member.uid, event, stability ? test : undefined);
      tx.set(event, publicRollData(campaign.id, { ...author, label, summary: source.character.name + " · " + summary,
        rollType: "ritual", outcome: "concluído", details: { characterId, sequence: next.character.sequence, pathway: beyonderProfile(next).pathway } }));
      if (stability) tx.set(test, publicRollData(campaign.id, { ...author, label: "Teste de Estabilidade",
        summary: stability.successes + " sucesso(s) · " + stability.corruption + " corrupção",
        rollType: "narrative", outcome: "rolado", details: { characterId, ritualId: event.id, ...stability } }));
    });
  };

  const referenceEntries = useMemo<ReferenceEntry[]>(() => {
    const visible = new Set(availablePaths(caminhosData, member?.beyondersPermissions ?? {}).map(path => path.pathway));
    return caminhosData.filter(path => visible.has(path.pathway)).flatMap(path => {
      const name = PATHWAY_DISPLAY_NAMES[path.pathway] || path.pathway;
      return (path.poderesInatos ?? []).map((power, index) => ({
        id: path.pathway + "-" + index, name: power.nome, family: name, section: name,
        rank: String(power.seq).match(/\d+/)?.[0],
        description: [power.desc, power.bonus, power.burden].filter(Boolean).join("\n\n"),
      }));
    });
  }, [member?.beyondersPermissions]);

  if (loadError) return <p role="alert">{loadError}</p>;
  if (!agent) return <p role="status">Carregando ficha Beyonders…</p>;
  return (
    <section className="beyonders-sheet" aria-label="Ficha Beyonders"
      style={{ "--cor-tema-jogador": agent.customization?.highlightColor ?? agent.character?.pathwayColor } as CSSProperties}>
      <Sheet catalogAction={<><SheetVisibility /><Arsenal compact characterId={characterId}/><SheetReferenceCatalog system="beyonders" entries={referenceEntries} /></>} openCombat={params?.get("aba") === "combate"} openDiceRequested={openDiceRequested} frameDiceRoller={roller => (
        <BeyondersDiceFrame campaignId={campaign.id}
          characters={[{ id: characterId, campaignId: campaign.id, system: "beyonders", name: agent.character.name, avatarUrl: agent.character.avatarUrl ?? null }]} secretRoll={secretRoll} onSecretChange={isMainStoryteller ? setSecretRoll : undefined}
          identity={<span className="loom-sheet-badge">{agent.character.name}</span>}>{roller}</BeyondersDiceFrame>
      )} commitPotion={commitPotion} payForSync={() => payBeyondersRoll(campaign.id, characterId, true, 0, false)} agent={agent} campaignId={campaign.id} permissions={permissions} saveStatus={saveStatus}
        secretRoll={secretRoll} onSecretRollChange={isMainStoryteller ? setSecretRoll : undefined}
        saveWorkshop={saveWorkshop} openWorkshopRoll={openWorkshopRoll} saveNow={saveNow} updateAgent={updateAgent} updateCharacter={updateCharacter}
        handleFinalizeRoll={handleFinalizeRoll} uploadAvatar={uploadImageToCloudinary}
        goBackToAgents={() => router.push("/c/" + campaign.id + "/characters")} />
    </section>
  );
}
