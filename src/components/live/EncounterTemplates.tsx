import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebaseDb, requireFirebaseDb } from "@/lib/firebase/config";
import {
  snapshotEncounter,
  instantiateEncounter,
  type EncounterTemplate,
} from "@/lib/systems/encounterTemplates";
import { saveInitiativeState } from "@/lib/firebase/live";
import type { CampaignInitiativeState, CharacterData } from "@/lib/v5/types";
import { useSceneAction } from "@/components/session/useSceneAction";

export function EncounterTemplates({
  campaign,
  state,
  characters,
}: {
  campaign: string;
  state: CampaignInitiativeState;
  characters: CharacterData[];
}) {
  const [items, setItems] = useState<EncounterTemplate[]>([]),
    [loadError, setLoadError] = useState("");
  const { busy, error, run } = useSceneAction();
  useEffect(() => {
    const db = getFirebaseDb();
    if (!db) return;
    return onSnapshot(
      collection(db, "campaigns", campaign, "encounterTemplates"),
      (s) => setItems(s.docs.map((d) => ({ ...d.data(), id: d.id }) as EncounterTemplate)),
      (e) => setLoadError(e.message),
    );
  }, [campaign]);
  return (
    <details className="scene-tool">
      <summary>Encontros reutilizáveis · {items.length}</summary>
      <div className="scene-form">
        {!!state.entries.length && (
          <form
            className="scene-form"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget,
                name = String(new FormData(form).get("name")).trim();
              if (name)
                void run(async () => {
                  await setDoc(
                    doc(collection(requireFirebaseDb(), "campaigns", campaign, "encounterTemplates")),
                    {
                      name,
                      entries: snapshotEncounter(state.entries, characters, state.round),
                      createdAt: serverTimestamp(),
                    },
                  );
                  form.reset();
                });
            }}
          >
            <label>
              Nome do modelo
              <input name="name" required maxLength={120} defaultValue={state.sceneName} />
            </label>
            <button className="btn-ghost-glass" disabled={busy}>
              Salvar participantes, reservas e condições
            </button>
          </form>
        )}
        {items.map((t) => (
          <article key={t.id} className="scene-actions">
            <strong>{t.name}</strong>
            <small>{t.entries.length} participantes</small>
            <button
              className="btn-accent"
              disabled={busy || !!state.entries.length}
              onClick={() =>
                run(() =>
                  saveInitiativeState(
                    campaign,
                    {
                      sceneName: t.name,
                      entries: instantiateEncounter(t),
                      round: 1,
                      turnIndex: 0,
                      active: false,
                    },
                    state,
                  ),
                )
              }
            >
              Preparar cópia
            </button>
          </article>
        ))}
        {!items.length && <p>Prepare um encontro e salve sua formação como modelo.</p>}
        {!!items.length && !!state.entries.length && (
          <small>Encerre a cena atual para abrir uma cópia independente.</small>
        )}
        {(error || loadError) && <p role="alert">{error || loadError}</p>}
      </div>
    </details>
  );
}
