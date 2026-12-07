import { useEffect, useState } from "react";
import {
  subscribeGroupSheetOptions,
  subscribeGroupSheet,
  settleSceneBoon,
  type GroupSheetOption,
} from "@/lib/firebase/groupSheet";
import type { CampaignSystem } from "@/lib/systems/types";
import { BOON_TYPE_LABELS, type GroupSheetData } from "@/lib/systems/groupSheet";
import { useSceneAction } from "./useSceneAction";
import { useAuth } from "@/components/providers/AuthProvider";

export function SceneFavors({
  campaign,
  system,
  npcId,
  name,
  scene,
}: {
  campaign: string;
  system: CampaignSystem;
  npcId: string;
  name: string;
  scene: string;
}) {
  const [options, setOptions] = useState<GroupSheetOption[]>([]),
    [sheetId, select] = useState("main"),
    [sheet, setSheet] = useState<GroupSheetData | null>(null);
  const [loadError, setLoadError] = useState(""),
    { busy, error, run } = useSceneAction(),
    { user } = useAuth();
  useEffect(
    () => subscribeGroupSheetOptions(campaign, system, setOptions, (e) => setLoadError(e.message)),
    [campaign, system],
  );
  useEffect(
    () => subscribeGroupSheet(campaign, system, setSheet, (e) => setLoadError(e.message), sheetId),
    [campaign, system, sheetId],
  );
  const boons =
    sheet?.id === sheetId
      ? sheet.vampire.boons.filter(
          (b) =>
            b.debtorNpcId === npcId ||
            b.creditorNpcId === npcId ||
            (!b.debtorNpcId && b.debtor.trim().toLocaleLowerCase() === name.trim().toLocaleLowerCase()) ||
            (!b.creditorNpcId && b.creditor.trim().toLocaleLowerCase() === name.trim().toLocaleLowerCase()),
        )
      : [];
  return (
    <details className="scene-tool">
      <summary>Favores da coterie · {boons.filter((b) => b.status === "active").length} em aberto</summary>
      <div className="scene-form">
        {options.length > 1 && (
          <label>
            Coterie
            <select value={sheetId} onChange={(e) => select(e.target.value)}>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {boons.map((b) => (
          <article key={b.id}>
            <strong>
              {b.debtor} deve a {b.creditor} · {BOON_TYPE_LABELS[b.type]}
            </strong>
            <p>{b.reason}</p>
            {b.status === "settled" ? (
              <small>
                Quitada · {b.settlement?.price} {b.settlement?.scene}
              </small>
            ) : (
              <form
                className="scene-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  const price = String(new FormData(e.currentTarget).get("price")).trim();
                  if (user && price)
                    void run(() => settleSceneBoon(campaign, sheetId, user.uid, b.id, scene, price));
                }}
              >
                <label>
                  Preço da cobrança
                  <input name="price" required maxLength={500} />
                </label>
                <button className="btn-accent" disabled={busy}>
                  Cobrar favor nesta cena
                </button>
              </form>
            )}
          </article>
        ))}
        {!boons.length && <p>Nenhum favor ligado a {name} nesta coterie.</p>}
        {(error || loadError) && <p role="alert">{error || loadError}</p>}
      </div>
    </details>
  );
}
