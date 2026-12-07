"use client";

import { CollectibleArcanaCard } from "@/components/rpg/CollectibleArcanaCard";
import type { CampaignMember } from "@/lib/v5/types";
import { useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import {
  BEYONDERS_TAROT_DECK,
  drawTarot,
  getPathwaySymbol,
  type TarotDraw,
} from "@/lib/systems/beyondersAssets";
import { logDiceRoll, logSecretDiceRoll } from "@/lib/firebase/dice";
import { publishSpotlight } from "@/lib/firebase/live";
import { formatFirebaseError } from "@/lib/firebase/auth";

const positions = ["Passado", "Presente", "Futuro"];

export function TarotSpread({ cards }: { cards: TarotDraw[] }) {
  return (
    <div className="flex justify-center gap-2" aria-live="polite">
      {cards.map(({ id, reversed }, i) => {
        const card = BEYONDERS_TAROT_DECK.find((item) => item.id === id);
        if (!card) return null;
        return (
          <div key={`${id}:${i}`} className="tarot-reveal min-w-0 flex-1">
            <CollectibleArcanaCard theme={{system: "lotm"}} title={card.name}
              inscription={cards.length === 3 ? positions[i] : "Tarô"}
              subtitle={reversed ? "Invertida" : "Normal"}
              art={<img src={card.src} alt="" className={reversed ? "rotate-180" : ""} />}>
              {card.arcana === "major" ? "Arcano maior" : `Arcano menor · ${card.suit}`}
              {card.pathwayKey && <p>Caminho · {getPathwaySymbol(card.pathwayKey)?.name}</p>}

            </CollectibleArcanaCard>
          </div>
        );
      })}
    </div>
  );
}

export function TarotOracle({
  secret = false,
  members,
  modal = false,
  onSecretChange,
}: { secret?: boolean; members?: CampaignMember[]; modal?: boolean; onSecretChange?: (value: boolean) => void } = {}) {
  const { campaign, member, isStoryteller } = useCampaign();
  const { pushToast } = useToast();
  const [majors, setMajors] = useState(false);
  const [cards, setCards] = useState<TarotDraw[]>([]);
  const [busy, setBusy] = useState(false);
  const [drawNumber, setDrawNumber] = useState(0);

  const [privateDraw, setPrivateDraw] = useState(secret);
  const [question, setQuestion] = useState("");
  const [drawTitle, setDrawTitle] = useState("");
  const [recipient, setRecipient] = useState("");

  async function draw(count: 1 | 3) {
    setBusy(true);
    const next = drawTarot(count, majors);
    const summary = next
      .map(
        ({ id, reversed }) =>
          BEYONDERS_TAROT_DECK.find((card) => card.id === id)!.name +
          (reversed ? " (Invertida)" : " (Normal)"),
      )
      .join(" · ");
    try {
      await (
        (members ? privateDraw : secret) && isStoryteller
          ? logSecretDiceRoll
          : logDiceRoll
      )(campaign.id, {
        rollerUid: member.uid,
        rollerName: member.displayName,
        system: "beyonders",
        rollType: "tarot",
        label: question.trim() || "Adivinhação (Tarô)",
        summary,
        outcome: "concluída",
        details: { cards: next, majors },
      });
      setDrawTitle(question.trim() || "Adivinhação (Tarô)");
      setCards(next);
      setDrawNumber((n) => n + 1);
    } catch (err) {
      pushToast({
        title: "Falha ao registrar a tiragem",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  async function project(targetUid?: string) {
    setBusy(true);
    try {
      await publishSpotlight(campaign.id, {
        kind: "custom",
        title: drawTitle,
        targetUid,
        tarot: cards,
        triggeredBy: member.uid,
      });
      pushToast({ title: "Profecia projetada", variant: "success" });
    } catch (err) {
      pushToast({
        title: "Falha ao projetar",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={modal ? "loom-oracle" : "space-y-3 py-2"}>
      {modal && <header className="loom-view-title">
        <h2>Oráculo do Clube do Tarô</h2>
        <p>Uma carta para o presságio, três para ler o tempo.</p>
      </header>}
      <label className="block text-sm">
        Pergunta / Presságio
        <input
          className="input-dark mt-1 w-full rounded-lg px-3 py-2"
          maxLength={160}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
      </label>
      {modal && onSecretChange ? (
        <label className="loom-secret-toggle"><input className="native-checkbox" type="checkbox" checked={secret} onChange={event => onSecretChange(event.target.checked)} />Sigilosa (só Mestre)</label>
      ) : members && isStoryteller ? (
        <label className="block text-sm">
          Registrar tiragem
          <select
            className="input-dark ml-2 rounded p-1"
            value={privateDraw ? "private" : "public"}
            onChange={(e) => setPrivateDraw(e.target.value === "private")}
          >
            <option value="private">Sigilosa (só mestre)</option>
            <option value="public">Pública (mesa)</option>
          </select>
        </label>
      ) : (
        secret && isStoryteller && <p>Tiragem secreta</p>
      )}
      <fieldset>
        <legend>Baralho</legend>
        <div className={modal ? "loom-segments" : undefined}>
        {[false, true].map((major) => (
          <button
            className="rounded px-2 py-1 text-sm aria-pressed:bg-amber-100/15 aria-pressed:text-amber-200"
            key={String(major)}
            aria-pressed={major === majors}
            onClick={() => setMajors(major)}
          >
            {major ? "Arcanos Maiores (22)" : "Baralho completo (78)"}
          </button>
        ))}
        </div>
      </fieldset>
      <div className="loom-draw-actions flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          className="btn-ghost-glass px-3 py-2"
          onClick={() => draw(1)}
        >
          Sortear 1 carta
        </button>
        <button
          type="button"
          disabled={busy}
          className="btn-ghost-glass px-3 py-2"
          onClick={() => draw(3)}
        >
          Passado / Presente / Futuro
        </button>
      </div>
      <TarotSpread key={drawNumber} cards={cards} />
      {isStoryteller && cards.length > 0 && (
        <button
          type="button"
          disabled={busy}
          className="btn-accent px-3 py-2"
          onClick={() => project()}
        >
          {modal ? "Projetar no Spotlight" : "Projetar na mesa"}
        </button>
      )}
      {modal && cards.length > 0 && <button type="button" className="loom-new-draw" disabled={busy} onClick={() => setCards([])}>Nova Tiragem</button>}
      {members && isStoryteller && cards.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Destinatário do tarô"
            className="input-dark rounded p-2 text-xs"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
          >
            <option value="">Escolher jogador</option>
            {members
              .filter((m) => m.uid !== member.uid)
              .map((m) => (
                <option key={m.uid} value={m.uid}>
                  {m.displayName}
                </option>
              ))}
          </select>
          <button
            disabled={!recipient || busy}
            className="btn-ghost-glass rounded px-2 text-xs disabled:opacity-50"
            onClick={() => project(recipient)}
          >
            Sussurrar ao jogador
          </button>
        </div>
      )}
    </div>
  );
}
