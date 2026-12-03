"use client";

import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, FieldPath, onSnapshot, serverTimestamp, writeBatch, waitForPendingWrites } from "firebase/firestore";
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
  const openDiceRequested = useSearchParams().get("dados") === "1";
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
  const updateCharacter = useCallback((patch: Record<string, unknown>) => writeFields(["agent", "character"], patch), [writeFields]);
  const saveNow = async () => {
    try {
      await waitForPendingWrites(requireFirebaseDb());
      setSaveStatus(status => status === "error" ? status : "saved");
    } catch { setSaveStatus("error"); }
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
      <Sheet openDiceRequested={openDiceRequested} agent={agent} campaignId={campaign.id} permissions={permissions} saveStatus={saveStatus}
        secretRoll={secretRoll} onSecretRollChange={isMainStoryteller ? setSecretRoll : undefined}
        saveNow={saveNow} updateAgent={updateAgent} updateCharacter={updateCharacter}
        handleFinalizeRoll={handleFinalizeRoll} uploadAvatar={uploadImageToCloudinary}
        goBackToAgents={() => router.push("/c/" + campaign.id + "/characters")} />
    </section>
  );
}
