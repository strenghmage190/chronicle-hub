import { useEffect, useState, type ComponentProps } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { beyonderProfile } from "@/lib/systems/beyonders";
import { getPathwaySymbolSrc } from "@/lib/systems/beyondersAssets";
import { MiniSheetCardShell } from "./MiniSheetPrimitives";

type Props = Pick<
  ComponentProps<typeof MiniSheetCardShell>,
  "character" | "campaignId" | "onAdjustXp" | "onWhisper" | "onSecret"
>;
export function BeyondersMiniSheet(props: Props) {
  const { character, campaignId } = props;
  const [stats, setStats] = useState<Record<string, unknown>>({});
  const [error, setError] = useState(false);
  useEffect(
    () =>
      onSnapshot(
        doc(requireFirebaseDb(), "campaigns", campaignId, "characters", character.id, "beyonders", "sheet"),
        (snap) => {
          setStats(snap.get("agent.character") ?? {});
          setError(false);
        },
        () => {
          setStats({});
          setError(true);
        },
      ),
    [campaignId, character.id],
  );
  const pathway =
    beyonderProfile({ character: stats }).pathway || String(character.systemData?.pathway ?? "");
  const symbol = getPathwaySymbolSrc(pathway);
  function val(k: string) {
    return typeof stats[k] === "number" ? String(stats[k]) : "—";
  }
  return (
    <MiniSheetCardShell
      {...props}
      subtitle={character.playerName}
      accentBarClass="from-amber-400/70 to-transparent"
    >
      <div className="flex items-center gap-2">
        {symbol && <img src={symbol} alt="" className="size-10 object-contain" />}
        <strong>{pathway || "Sem caminho"}</strong>
      </div>
      {error ? (
        <p>Não foi possível carregar os recursos da ficha.</p>
      ) : (
        <dl className="grid grid-cols-2 gap-2 text-sm">
          {[
            ["Sequência", val("sequence")],
            ["Vitalidade", val("vitality")],
            ["Espiritualidade", val("spirituality")],
            ["Humanidade / Divindade", val("humanity") + " / " + val("divinity")],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-zinc-400">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </MiniSheetCardShell>
  );
}
