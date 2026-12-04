"use client";
import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import {
  resolvePendingChallenge,
  subscribeMyPendingChallenges,
} from "@/lib/firebase/beyondersCombat";
import type { BeyondersPendingChallenge } from "@/lib/systems/beyondersArena";

export default function BeyondersChallengeListener({
  campaignId,
  uid,
}: {
  campaignId: string;
  uid: string;
}) {
  const [rows, setRows] = useState<BeyondersPendingChallenge[]>([]);
  const [rolling, setRolling] = useState("");
  const { pushToast } = useToast();
  useEffect(
    () =>
      subscribeMyPendingChallenges(campaignId, uid, setRows, (e) =>
        pushToast({ title: e.message, variant: "error" }),
      ),
    [campaignId, uid, pushToast],
  );
  const c = rows.find((c) => c.status === "pending");
  if (!c || rows.some((row) => row.id === rolling && row.status === "pending"))
    return null;
  const postpone = () => {
    void resolvePendingChallenge(campaignId, c.id).catch((e) =>
      pushToast({ title: e.message, variant: "error" }),
    );
  };
  return (
    <Modal
      open
      title="Selo do Destino"
      subtitle={c.characterName}
      onClose={postpone}
    >
      <h3>{c.label}</h3>
      <p>{c.narrative}</p>
      <p>
        {c.attributeKey} {c.skillKey} · Modificador {c.modifier} · Dificuldade{" "}
        {c.difficulty}
      </p>
      <div className="mt-4 flex gap-3">
        <button
          className="btn-accent"
          onClick={() => {
            setRolling(c.id);
            requestDiceRoll({
              label: c.label,
              challengeId: c.id,
              characterId: c.characterId,
              characterName: c.characterName,
              attributeKey: c.attributeKey,
              skillKey: c.skillKey,
              beyondersModifier: c.modifier,
              onRollCancel: () => setRolling(""),
            });
          }}
        >
          Rolar teste
        </button>
        <button onClick={postpone}>Adiar</button>
      </div>
    </Modal>
  );
}
