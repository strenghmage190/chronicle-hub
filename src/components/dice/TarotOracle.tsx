"use client";

import { useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { BEYONDERS_TAROT_DECK, drawTarot, type TarotDraw } from "@/lib/systems/beyondersAssets";
import { logDiceRoll, logSecretDiceRoll } from "@/lib/firebase/dice";
import { publishSpotlight } from "@/lib/firebase/live";
import { formatFirebaseError } from "@/lib/firebase/auth";

const positions = ["Passado", "Presente", "Futuro"];

export function TarotSpread({ cards }: { cards: TarotDraw[] }) {
  return <div className="flex justify-center gap-2" aria-live="polite">
    {cards.map(({ id, reversed }, i) => {
      const card = BEYONDERS_TAROT_DECK.find(item => item.id === id);
      if (!card) return null;
      return <figure key={id} className="tarot-reveal min-w-0 flex-1 text-center">
        <img src={card.src} alt={card.name} className={`mx-auto max-h-[54vh] w-full object-contain ${reversed ? "rotate-180" : ""}`} />
        <figcaption className="text-sm">{cards.length === 3 && <strong className="block">{positions[i]}</strong>}
          {card.name} <span className="inline-block rounded bg-zinc-800 px-1.5 text-xs text-white">{reversed ? "Invertida" : "Normal"}</span>
        </figcaption>
      </figure>;
    })}
  </div>;
}

export function TarotOracle({ secret = false }: { secret?: boolean } = {}) {
  const { campaign, member, isStoryteller } = useCampaign();
  const { pushToast } = useToast();
  const [majors, setMajors] = useState(false);
  const [cards, setCards] = useState<TarotDraw[]>([]);
  const [busy, setBusy] = useState(false);
  const [drawNumber, setDrawNumber] = useState(0);

  async function draw(count: 1 | 3) {
    setBusy(true);
    const next = drawTarot(count, majors);
    const summary = next.map(({ id, reversed }) =>
      BEYONDERS_TAROT_DECK.find(card => card.id === id)!.name + (reversed ? " (Invertida)" : " (Normal)")).join(" · ");
    try {
      await (secret && isStoryteller ? logSecretDiceRoll : logDiceRoll)(campaign.id, { rollerUid: member.uid, rollerName: member.displayName, system: "beyonders",
        rollType: "tarot", label: "Adivinhação (Tarô)", summary, outcome: "concluída", details: { cards: next, majors } });
      setCards(next);
      setDrawNumber(n => n + 1);
    } catch (err) {
      pushToast({ title: "Falha ao registrar a tiragem", description: formatFirebaseError(err), variant: "error" });
    } finally { setBusy(false); }
  }

  async function project() {
    setBusy(true);
    try {
      await publishSpotlight(campaign.id, { kind: "custom", title: "Adivinhação (Tarô)", tarot: cards, triggeredBy: member.uid });
      pushToast({ title: "Profecia projetada", variant: "success" });
    } catch (err) {
      pushToast({ title: "Falha ao projetar", description: formatFirebaseError(err), variant: "error" });
    } finally { setBusy(false); }
  }

  return <div className="space-y-3 py-2">
    {secret && isStoryteller && <p>Tiragem secreta</p>}
    <label>Baralho <select value={majors ? "major" : "all"} onChange={e => setMajors(e.target.value === "major")}>
      <option value="all">Baralho completo (78)</option><option value="major">Só Arcanos Maiores (22)</option>
    </select></label>
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={busy} className="btn-ghost-glass px-3 py-2" onClick={() => draw(1)}>Sortear 1 carta</button>
      <button type="button" disabled={busy} className="btn-ghost-glass px-3 py-2" onClick={() => draw(3)}>Passado / Presente / Futuro</button>
    </div>
    <TarotSpread key={drawNumber} cards={cards} />
    {isStoryteller && cards.length > 0 && <button type="button" disabled={busy} className="btn-accent px-3 py-2" onClick={project}>Projetar no Spotlight</button>}
  </div>;
}
