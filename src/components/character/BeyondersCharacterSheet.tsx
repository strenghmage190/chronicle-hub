"use client";

import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, FieldPath, onSnapshot, serverTimestamp, runTransaction, writeBatch, waitForPendingWrites } from "firebase/firestore";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { mergeSheetRows } from "@/lib/systems/sheetPatch";
import { saveBeyondersWorkshop } from "@/lib/firebase/beyondersWorkshop";
import Sheet from "../../../packages/beyonders-sheet";
import type { SheetProps } from "../../../packages/beyonders-sheet";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { logDiceRoll, logSecretDiceRoll } from "@/lib/firebase/dice";
import { uploadImageToCloudinary } from "@/lib/upload/cloudinary";
import { decodeAgent, cleanSheetValue } from "@/lib/systems/beyonders";

export function BeyondersCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, member } = useCampaign();
  const router = useRouter();
  const params = useSearchParams();
  const openDiceRequested = params.get("dados") === "1";
  const sheetRef = useMemo(() => doc(requireFirebaseDb(), "campaigns", campaign.id,
    "characters", characterId, "beyonders", "sheet"), [campaign.id, characterId]);
  const [agent, setAgent] = useState<SheetProps["agent"] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [saveStatus, setSaveStatus] = useState<SheetProps["saveStatus"]>("idle");
  const [permissions, setPermissions] = useState<Record<string, unknown>>({});
  const [secretRoll, setSecretRoll] = useState(false);
  const isMainStoryteller = campaign.storytellerId === member.uid;
  const lastWrite = useRef(0);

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

  const writeFields = useCallback((prefix: string[], patch: Record<string, unknown>) => {
    const fields = Object.entries(patch).filter(([, value]) => value !== undefined);
    if (!fields.length) return;
    const write = ++lastWrite.current;
    setSaveStatus("saving");
    const [[first, value], ...rest] = fields;
    const args = rest.flatMap(([key, val]) =>
      [new FieldPath(...prefix, key), cleanSheetValue(val)]);
    const batch = writeBatch(requireFirebaseDb());
    batch.update(sheetRef, new FieldPath(...prefix, first), cleanSheetValue(value), ...args);
    const characterRef = sheetRef.parent.parent;
    if (characterRef && prefix[1] === "character" && typeof patch.name === "string") {
      batch.update(characterRef, { name: patch.name, updatedAt: serverTimestamp() });
    }
    void batch.commit()
      .then(() => { if (write === lastWrite.current) setSaveStatus("saved"); })
      .catch(() => { setSaveStatus("error"); });
  }, [sheetRef]);

  const updateAgent = useCallback((patch: Record<string, unknown>) => writeFields(["agent"], patch), [writeFields]);
  const updateCharacter = useCallback((patch: Record<string, unknown>) => {
    if (!patch.inventory || !agent) return writeFields(["agent", "character"], patch);
    const inventory = patch.inventory as Record<string, unknown>;
    const previousInventory = agent.character?.inventory ?? {};
    const revision = ++lastWrite.current;
    setSaveStatus("saving");
    void runTransaction(requireFirebaseDb(), async tx => {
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
    }).then(() => { if (revision === lastWrite.current) setSaveStatus("saved"); })
      .catch(() => { if (revision === lastWrite.current) setSaveStatus("error"); });
  }, [agent, sheetRef, writeFields]);
  const saveNow = async () => {
    try {
      await waitForPendingWrites(requireFirebaseDb());
      setSaveStatus(status => status === "error" ? status : "saved");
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
      details: { characterId, characterName: roll.character_name ?? "",
        dice: cleanSheetValue(roll.raw_results ?? []),
        totals: cleanSheetValue(roll.final_totals ?? {}),
        narrative: cleanSheetValue(roll.roll_data ?? {}) },
    });
  };

  if (loadError) return <p role="alert">{loadError}</p>;
  if (!agent) return <p role="status">Carregando ficha Beyonders…</p>;
  return (
    <section className="beyonders-sheet" aria-label="Ficha Beyonders"
      style={{ "--cor-tema-jogador": agent.customization?.highlightColor ?? agent.character?.pathwayColor } as CSSProperties}>
      <Sheet openCombat={params.get("aba") === "combate"} openDiceRequested={openDiceRequested} agent={agent} campaignId={campaign.id} permissions={permissions} saveStatus={saveStatus}
        secretRoll={secretRoll} onSecretRollChange={isMainStoryteller ? setSecretRoll : undefined}
        saveWorkshop={saveWorkshop} openWorkshopRoll={openWorkshopRoll} saveNow={saveNow} updateAgent={updateAgent} updateCharacter={updateCharacter}
        handleFinalizeRoll={handleFinalizeRoll} uploadAvatar={uploadImageToCloudinary}
        goBackToAgents={() => router.push("/c/" + campaign.id + "/characters")} />
    </section>
  );
}
