import { useRef, useState } from "react";
import { mutationByCode } from "@/lib/compendium/assimilacao";
import { manifestAssimilation } from "@/lib/firebase/characters";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { getAcquiredMutationLevels, type AssimilacaoSheetData } from "@/lib/systems/assimilacao";
import { remainingSymbols, type ManifestationAction } from "@/lib/systems/assimilacaoManifestation";
import { AssimilationGlyph } from "../AssimilationGlyph";

const glyphs = { A: "sucesso", B: "adaptacao", C: "pressao" } as const;

export function AssimRollHand({
  campaign,
  character,
  data,
  gm,
}: {
  campaign: string;
  character: string;
  data: AssimilacaoSheetData;
  gm: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState("");
  async function update(action: ManifestationAction) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await manifestAssimilation(campaign, character, action);
    } catch (e) {
      setError(formatFirebaseError(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const pending = Object.values(data.pendingAssimilationDraws).reduce((a, b) => a + b, 0);
  const hand = new Set(data.mutationHand.filter((code) => !data.passedMutationCards.includes(code)));
  if (Object.values(data.mutationBudget).some(Boolean)) {
    for (const m of data.mutations) hand.add(m.cardCode);
  }
  return (
    <div className="ar-hand">
      <div className="ar-reserve">
        {pending > 0 && (
          <button disabled={busy} onClick={() => update({ type: "draw" })}>
            Sortear cartas ({pending})
          </button>
        )}
        {gm && (
          <button disabled={busy} onClick={() => update({ type: "grant" })}>
            +1 Singular ♣
          </button>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {hand.size > 0 && (
        <div className="ar-reserve">
          Símbolos disponíveis
          {(["A", "B", "C"] as const).map((key) => (
            <b key={key}>
              <AssimilationGlyph kind={glyphs[key]} /> {data.mutationBudget[key]}
            </b>
          ))}
        </div>
      )}
      {Array.from(hand, (code) => {
        const card = mutationByCode.get(code);
        if (!card) return null;
        const owned = getAcquiredMutationLevels(data.mutations.find((m) => m.cardCode === code));
        return (
          <div key={code}>
            <button
              className="ar-card"
              aria-expanded={open === code}
              onClick={() => setOpen(open === code ? "" : code)}
            >
              {code} · {card.name} {open === code ? "▴" : "▾"}
            </button>
            {open === code &&
              card.levels.map((ability, i) => {
                const active = owned.includes(i + 1);
                const eligible = data.assimilationLevel >= ability.minimum;
                const canPay = remainingSymbols(data.mutationBudget, ability.cost);
                return (
                  <div key={i} className="ar-choice">
                    <strong>
                      {ability.name} {ability.minimum > 0 && "· A " + ability.minimum + "+"}
                    </strong>
                    <p>{ability.effect}</p>
                    <button
                      disabled={busy || active || !eligible || !canPay}
                      onClick={() => update({ type: "acquire", code, level: i + 1 })}
                    >
                      {active
                        ? "✓ Ativa"
                        : !eligible
                          ? "Requisito pendente"
                          : !canPay
                            ? "Símbolos insuficientes"
                            : "Adquirir"}
                      {Array.from(ability.cost, (s, j) => (
                        <AssimilationGlyph key={j} kind={glyphs[s as keyof typeof glyphs]} />
                      ))}
                    </button>
                  </div>
                );
              })}
          </div>
        );
      })}
    </div>
  );
}
