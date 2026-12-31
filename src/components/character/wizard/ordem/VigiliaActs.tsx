"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCharacter } from "@/lib/firebase/characters";
import type { OrdemWizardStepsProps } from "../OrdemWizardSteps";
import { creationDraftKey, draftField, useRitualDraft } from "../useRitualDraft";
import { VigiliaWizard } from "./VigiliaWizard";
import { prepareVigilia } from "./vigiliaActs";

export function VigiliaActs(props: OrdemWizardStepsProps) {
  const { campaign, userId, onCreated, onClose, defaultPlayerName } = props;
  const [manual, setManual] = useState(false);
  const [scene, setScene] = useState("");
  const [failed, setFailed] = useState(false);
  const [state, setState] = useState<Record<string, unknown>>({});
  const [player, setPlayer] = useState("");
  const [photo, setPhoto] = useState("");
  const [agent, setAgent] = useState<ReturnType<typeof prepareVigilia>>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const { pushToast } = useToast();
  const host = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const draft = useRitualDraft(creationDraftKey("ordem_paranormal", campaign.id, userId) + ":vigilia:atos", {
    state: draftField(state, setState),
    player: draftField(player, setPlayer),
    photo: draftField(photo, (saved) => setPhoto(sanitizeImageUrl(saved) || "")),
  });

  useEffect(() => {
    const controller = new AbortController();
    fetch("/vigilia-atos.html", { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw Error();
        const html = await res.text();
        if (!html.includes('id="film"')) throw Error();
        setScene(html);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const dialog = host.current;
    if (!dialog || manual) return;
    dialog.showModal();
    return () => dialog.close();
  }, [manual]);

  useEffect(() => {
    function receive(e: MessageEvent) {
      if (
        !frame.current ||
        e.source !== frame.current.contentWindow ||
        e.origin !== "null" ||
        e.data?.channel !== "vigilia" ||
        agent ||
        lock.current
      )
        return;
      const { type, state: next } = e.data;
      if (type === "exit") return onClose();
      if (type === "manual") return setManual(true);
      if (!next || typeof next !== "object" || Array.isArray(next)) return;
      if (type === "draft") setState(next);
      if (type === "confirm") {
        try {
          const result = prepareVigilia(next);
          if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
          setError("");
          setAgent(result);
        } catch {
          pushToast({ title: "Confira as escolhas e a carga do agente.", variant: "error" });
        }
      }
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [agent, onClose, pushToast]);

  async function submit() {
    if (!agent || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const id = await createCharacter({
        ...agent,
        system: "ordem_paranormal",
        campaignId: campaign.id,
        userId,
        playerName: player.trim() || defaultPlayerName,
        initialCharacter: { avatarUrl: sanitizeImageUrl(photo) || null },
      });
      draft.clear();
      pushToast({ title: "Credencial da Vigília arquivada", variant: "success" });
      onCreated(id);
    } catch (err) {
      setError(formatFirebaseError(err));
      lock.current = false;
      setBusy(false);
    }
  }
  if (manual) return <VigiliaWizard {...props} />;
  if (typeof document === "undefined") return null;
  return createPortal(
    <dialog
      ref={host}
      aria-label="Criação de agente da Vigília"
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-none bg-black p-0 text-stone-100"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) {
          if (agent) setAgent(undefined);
          else onClose();
        }
      }}
    >
      {scene ? (
        <iframe
          ref={frame}
          title="Três batidas · Contos da Vigília"
          className="block h-full w-full border-0"
          inert={!!agent}
          sandbox="allow-scripts"
          allow="fullscreen *"
          srcDoc={scene}
          onLoad={() => {
            if (state.page !== undefined)
              frame.current?.contentWindow?.postMessage({ type: "resume", state }, "*");
          }}
        />
      ) : (
        <div className="grid h-full place-content-center gap-6 text-center">
          <p role="status">{failed ? "A cena não carregou." : "Abrindo a cabana…"}</p>
          {failed && <button onClick={() => setManual(true)}>Abrir ficha manual</button>}
          <button onClick={onClose}>Voltar</button>
        </div>
      )}
      <Modal
        open={!!agent}
        title={agent?.name ?? ""}
        eyebrow="Contos da Vigília · Nível 1"
        subtitle={agent?.clan + " · " + agent?.concept}
        onClose={() => {
          if (!busy) setAgent(undefined);
        }}
        footer={
          <div className="flex items-center justify-between gap-3">
            <button type="button" disabled={busy} onClick={() => setAgent(undefined)}>
              Revisar
            </button>
            <button
              type="button"
              className="border border-current px-4 py-3 font-semibold"
              disabled={busy}
              onClick={submit}
            >
              {busy ? "Registrando…" : "Criar personagem"}
            </button>
          </div>
        }
      >
        <div className="grid gap-4">
          <label className="grid gap-2">
            Jogador
            <input
              className="border-b border-current bg-transparent py-2"
              maxLength={80}
              value={player}
              placeholder={defaultPlayerName}
              onChange={(e) => setPlayer(e.target.value)}
            />
          </label>
          <ImageUpload
            label="Retrato do agente (opcional)"
            value={photo || null}
            onChange={(url) => setPhoto(url || "")}
            showPreview
          />
          {error && <p role="alert">{error}</p>}
        </div>
      </Modal>
    </dialog>,
    document.body,
  );
}
