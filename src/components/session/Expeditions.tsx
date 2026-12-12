"use client";
import { ExpeditionLog } from "./ExpeditionLog";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { refugeExpeditionParty } from "@/lib/systems/refugeWorkers";
import { emptyCargo, type Expedition } from "@/lib/systems/expedition";
import { REFUGIO_RESERVE_TYPE_META, type GroupSheetData } from "@/lib/systems/groupSheet";
import { recordExpedition, watchExpeditions } from "@/lib/firebase/expeditions";
import { safeUuid } from "@/lib/utils";
import { useSceneAction } from "./useSceneAction";
import type { CharacterData } from "@/lib/v5/types";
import "../live/encounter.css";

function cargo(f: FormData, prefix: string) {
  const result = emptyCargo();
  for (const { key } of REFUGIO_RESERVE_TYPE_META) result[key] = Number(f.get(prefix + key) ?? 0);
  return result;
}
export function Expeditions({
  sheet,
  characters,
  canEdit,
}: {
  sheet: GroupSheetData;
  characters: CharacterData[];
  canEdit: boolean;
}) {
  const { user } = useAuth(),
    { busy, error, run } = useSceneAction();
  const [rows, setRows] = useState<Expedition[]>([]),
    [loadError, setLoadError] = useState("");
  useEffect(
    () => watchExpeditions(sheet.campaignId, sheet.id, setRows, (e) => setLoadError(e.message)),
    [sheet.campaignId, sheet.id],
  );
  const availableParty = [...characters, ...refugeExpeditionParty(sheet.assimilacao.workers)];
  return (
    <details className="scene-tool">
      <summary>Expedições do Refúgio · {rows.filter((r) => r.status === "away").length} em campo</summary>
      <div className="scene-form">
        {rows
          .filter((r) => r.status === "away")
          .map((r) => (
            <details key={r.id}>
              <summary>{r.title} · em campo</summary>
              <ExpeditionLog trip={r} campaignId={sheet.campaignId} sheetId={sheet.id} uid={canEdit ? user?.uid : undefined} />
            </details>
          ))}
        {canEdit && (
          <details>
            <summary>Preparar saída</summary>
            <form
              className="scene-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!user) return;
                const form = e.currentTarget,
                  f = new FormData(form);
                void run(async () => {
                  const party = availableParty
                    .filter((c) => f.getAll("party").includes(c.id))
                    .map(({ id, name }) => ({ id, name }));
                  if (!party.length) throw Error("Escolha quem participa da expedição.");
                  const title = String(f.get("title")).trim();
                  if (!title) throw Error("Informe o destino.");
                  await recordExpedition(sheet.campaignId, sheet.id, user.uid, {
                    id: safeUuid(),
                    title,
                    party,
                    carried: cargo(f, "take"),
                    status: "away",
                  });
                  form.reset();
                });
              }}
            >
              <label>
                Destino
                <input name="title" required maxLength={120} />
              </label>
              <fieldset>
                <legend>Participantes</legend>
                {availableParty.map((c) => (
                  <label key={c.id} className="scene-check">
                    <input type="checkbox" name="party" value={c.id} />
                    {c.name}
                  </label>
                ))}
              </fieldset>
              <fieldset className="scene-cargo">
                <legend>Retirar das reservas</legend>
                {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => (
                  <label key={key}>
                    {label} ({sheet.assimilacao.reserveBreakdown[key]})
                    <input
                      name={"take" + key}
                      type="number"
                      min={0}
                      max={sheet.assimilacao.reserveBreakdown[key]}
                      defaultValue={0}
                    />
                  </label>
                ))}
              </fieldset>
              <button className="btn-accent" disabled={busy || !availableParty.length}>
                Registrar saída
              </button>
            </form>
          </details>
        )}
        {rows.some((r) => r.status === "returned") && (
          <details>
            <summary>Expedições concluídas</summary>
            {rows
              .filter((r) => r.status === "returned")
              .map((r) => (
                <details key={r.id}>
                  <summary>{r.title}</summary>
                  <ExpeditionLog trip={r} campaignId={sheet.campaignId} sheetId={sheet.id} />
                </details>
              ))}
          </details>
        )}
        {(error || loadError) && <p role="alert">{error || loadError}</p>}
      </div>
    </details>
  );
}
