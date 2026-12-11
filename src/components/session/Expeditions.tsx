"use client";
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
              <p>{r.party.map((p) => p.name).join(", ")}</p>
              <form
                className="scene-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!user) return;
                  const f = new FormData(e.currentTarget);
                  void run(() =>
                    recordExpedition(sheet.campaignId, sheet.id, user.uid, r, {
                      consumed: cargo(f, "used"),
                      found: cargo(f, "found"),
                      wounds: String(f.get("wounds") ?? "").trim(),
                    }),
                  );
                }}
              >
                <table>
                  <thead>
                    <tr>
                      <th>Suprimento</th>
                      <th>Levou</th>
                      <th>Consumiu</th>
                      <th>Achou</th>
                    </tr>
                  </thead>
                  <tbody>
                    {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => (
                      <tr key={key}>
                        <th>{label}</th>
                        <td>{r.carried[key]}</td>
                        <td>
                          <input
                            type="number"
                            aria-label={label + " consumido"}
                            name={"used" + key}
                            min={0}
                            max={r.carried[key]}
                            defaultValue={0}
                            disabled={!canEdit}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            aria-label={label + " encontrado"}
                            name={"found" + key}
                            min={0}
                            max={999}
                            defaultValue={0}
                            disabled={!canEdit}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {canEdit && (
                  <>
                    <label>
                      Ferimentos e ocorrências
                      <textarea name="wounds" maxLength={2000} />
                    </label>
                    <button className="btn-accent" disabled={busy}>
                      Confirmar retorno e atualizar reservas
                    </button>
                  </>
                )}
              </form>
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
              <button className="btn-accent" disabled={busy || !characters.length}>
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
                <article key={r.id}>
                  <h3>{r.title}</h3>
                  <small>{r.party.map((p) => p.name).join(", ")}</small>
                  <p>
                    {REFUGIO_RESERVE_TYPE_META.filter(({ key }) => r.consumed?.[key] || r.found?.[key])
                      .map(
                        ({ key, label }) =>
                          `${label}: ${r.consumed?.[key] ?? 0} consumido, ${r.found?.[key] ?? 0} encontrado`,
                      )
                      .join(" · ")}
                  </p>
                  <p>{r.wounds}</p>
                </article>
              ))}
          </details>
        )}
        {(error || loadError) && <p role="alert">{error || loadError}</p>}
      </div>
    </details>
  );
}
