"use client";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/oswald";
import { safeUuid } from "@/lib/utils";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  resumeScene,
  safetyInstructions,
  signalSafety,
  watchSafety,
  type SafetyAction,
  type SafetyNotice,
} from "@/lib/firebase/v5Safety";

export function SafetyControls() {
  const { campaign, isStoryteller } = useCampaign();
  const [error, fail] = useState("");
  if (!isStoryteller) return null;
  return (
    <div className="night-safety" role="group" aria-label="Segurança da cena">
      {(Object.keys(safetyInstructions) as SafetyAction[]).map((action) => (
        <button
          type="button"
          key={action}
          onClick={() => {
            fail("");
            void signalSafety(campaign.id, action, safeUuid()).catch((e) => fail(formatFirebaseError(e)));
          }}
        >
          {action}
        </button>
      ))}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export function TableSafety() {
  const { campaign, isStoryteller } = useCampaign();
  const [notice, show] = useState<SafetyNotice | null>(null);
  const [error, fail] = useState("");
  const [attempt, retry] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(
    () => watchSafety(campaign.id, show, (e) => fail(formatFirebaseError(e))),
    [campaign.id, attempt],
  );
  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node || !notice) return;
    node.showModal();
    return () => node.close();
  }, [notice?.id]);
  if (!notice)
    return error ? (
      <button
        className="night-toast"
        onClick={() => {
          fail("");
          retry((n) => n + 1);
        }}
      >
        Avisos indisponíveis · Reconectar
      </button>
    ) : null;
  return (
    <dialog
      ref={dialog}
      className="night-stop"
      role="alertdialog"
      aria-labelledby="night-stop-title"
      aria-describedby="night-stop-copy"
      onCancel={(event) => event.preventDefault()}
    >
      <h2 id="night-stop-title">{notice.action}</h2>
      <p id="night-stop-copy">{safetyInstructions[notice.action]}</p>
      <button
        type="button"
        onClick={() => {
          if (!isStoryteller) {
            show(null);
            return;
          }
          fail("");
          void resumeScene(campaign.id, notice.id).catch((e) => fail(formatFirebaseError(e)));
        }}
      >
        {isStoryteller ? "Retomar a cena" : "Entendi · aguardar o Narrador"}
      </button>
      {error && <p role="alert">{error}</p>}
    </dialog>
  );
}
