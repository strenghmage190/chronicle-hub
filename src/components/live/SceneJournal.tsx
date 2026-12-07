"use client";
import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { subscribeDiceLogs } from "@/lib/firebase/dice";
import { finishScene, type SceneRecord } from "@/lib/firebase/sceneJournal";
import { ActingReview } from "@/components/session/ActingReview";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";

export function SceneJournal({
  campaignId,
  scene,
  characters,
  close,
}: {
  campaignId: string;
  scene: SceneRecord;
  characters?: CharacterData[];
  close(): void;
}) {
  const [body, setBody] = useState(`Rodada ${scene.round}\nParticipantes: ${scene.names.join(", ")}`);
  const [rolls, setRolls] = useState<DiceLogEntry[]>([]);
  const [selected, select] = useState<DiceLogEntry[]>([]);
  const [publish, setPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => subscribeDiceLogs(campaignId, setRolls, (e) => setError(e.message)), [campaignId]);
  const summary = [body.trim(), ...selected.map((r) => `${r.rollerName} · ${r.label}: ${r.summary}`)]
    .filter(Boolean)
    .join("\n");
  async function finish() {
    setBusy(true);
    setError("");
    try {
      await finishScene(campaignId, scene, summary, publish);
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao registrar a cena.");
      setBusy(false);
    }
  }
  return (
    <Modal
      open
      title="Encerrar e registrar no Diário"
      subtitle={scene.title}
      onClose={() => {
        if (!busy) close();
      }}
    >
      <div className="scene-form">
        <label>
          Resumo e consequências
          <textarea rows={5} maxLength={10000} value={body} onChange={(e) => setBody(e.target.value)} />
        </label>
        <details>
          <summary>Incluir rolagens públicas recentes ({selected.length})</summary>
          {rolls.length === 0 && <p>Nenhuma rolagem pública recente.</p>}
          {rolls.map((r) => (
            <label className="scene-check" key={r.id}>
              <input
                type="checkbox"
                checked={selected.some((x) => x.id === r.id)}
                onChange={(e) =>
                  select(e.target.checked ? [...selected, r] : selected.filter((x) => x.id !== r.id))
                }
              />
              {r.rollerName} · {r.label} · {r.summary}
            </label>
          ))}
        </details>
        {scene.arenaId && characters && (
          <ActingReview
            reviewOnly
            campaign={campaignId}
            characters={characters}
            source={null}
            close={() => {}}
          />
        )}
        <label className="scene-check">
          <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} />
          Publicar este registro para os jogadores
        </label>
        {error && <p role="alert">{error}</p>}
        {summary.length > 10000 && <p>Reduza o registro para até 10.000 caracteres.</p>}
        <button className="btn-accent" disabled={busy || !summary || summary.length > 10000} onClick={finish}>
          {busy ? "Registrando…" : publish ? "Encerrar e publicar" : "Encerrar e guardar no Diário privado"}
        </button>
      </div>
    </Modal>
  );
}
