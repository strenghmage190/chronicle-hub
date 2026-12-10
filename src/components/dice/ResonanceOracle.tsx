"use client";
import { useState } from "react";
import { publishSpotlight } from "@/lib/firebase/live";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { V5ActiveResonance } from "@/lib/v5/types";

type Card = { role: string; title: string; body: string; image: string };
const pick = <T,>(items: T[]) =>
  items[Math.floor(Math.random() * items.length)];

const HUMORS = [
  ["Colérico", "Raiva e paixão", "Potência e Rapidez"],
  ["Melancólico", "Tristeza e reflexão", "Fortitude e Ofuscação"],
  ["Sanguíneo", "Euforia e entusiasmo", "Presença e Feitiçaria de Sangue"],
  ["Fleumático", "Calma e controle", "Auspícios e Dominação"],
] as const;

function draw(): { cards: Card[]; resonance: V5ActiveResonance } {
  const [humor, tone, disciplines] = pick([...HUMORS]);
  const strength = pick([
    "Insignificante",
    "Passageira",
    "Intensa",
    "Discrasia",
  ]);
  const [prey, body] = pick([
    ["O policial corrupto", "Um rádio esquecido chia sob o balcão."],
    ["A artista solitária", "Há tinta fresca nas mãos e um retrato inacabado."],
    ["O fugitivo", "Um bilhete de trem, comprado só de ida."],
    ["Sangue animal", "Um vaso animal disponível na cena."],
    ["Bolsa de sangue", "Uma bolsa refrigerada, sem temperamento humano."],
  ]);
  const ordinary = prey === "Sangue animal" || prey === "Bolsa de sangue";
  const bonus = ordinary
    ? "Sem bônus de ressonância"
    : ["Intensa", "Discrasia"].includes(strength)
      ? "+1 dado até a próxima alimentação"
      : "Ressonância sutil";

  return {
    resonance: {
      humor: ordinary ? prey : humor,
      intensity: ordinary ? "Animal / Bolsa" : strength,
      disciplines: ordinary ? "—" : disciplines,
      bonus,
      vessel: prey,
    },
    cards: [
      { role: "O vaso", title: prey, body, image: "chronicle-obsidian" },
      {
        role: "Ressonância",
        title: ordinary ? prey : humor + " · " + strength,
        body: ordinary
          ? "O Narrador determina as propriedades deste vaso."
          : tone +
            " · " +
            disciplines +
            (["Intensa", "Discrasia"].includes(strength)
              ? " · +1 dado até a próxima alimentação."
              : ""),
        image: "crimson-gothic",
      },
      {
        role: "Complicação",
        title: pick([
          "Olhos nas sombras",
          "Testemunha indesejada",
          "Sangue viciado",
        ]),
        body: "O Narrador introduz a complicação na cena de caça.",
        image: "victorian-occult",
      },
    ],
  };
}

export function ResonanceOracle({
  campaignId,
  uid,
  canProject,
  characterName,
  onApplyResonance,
}: {
  campaignId: string;
  uid: string;
  canProject: boolean;
  characterName?: string;
  onApplyResonance?: (resonance: V5ActiveResonance) => Promise<void>;
}) {
  const [cards, setCards] = useState<Card[]>([]);
  const [drawnResonance, setDrawnResonance] = useState<V5ActiveResonance | null>(null);
  const [applied, setApplied] = useState(false);
  const [count, setCount] = useState(3);
  const [revision, setRevision] = useState(0);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <section className="blood-ritual space-y-3">
      <h3>Cálice de ressonância e caçada</h3>
      <div className="blood-chips">
        {[1, 3].map((n) => (
          <button
            type="button"
            key={n}
            aria-pressed={count === n}
            onClick={() => setCount(n)}
          >
            {n} {n === 1 ? "carta" : "cartas"}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            const result = draw();
            setCards(count === 1 ? [result.cards[1]] : result.cards);
            setDrawnResonance(result.resonance);
            setApplied(false);
            setRevision((i) => i + 1);
            setStatus("");
          }}
        >
          Sortear na noite
        </button>
      </div>

      {cards.length === 0 ? (
        <div className="grid gap-2 rounded-xl border border-white/10 bg-black/30 p-3 text-xs sm:grid-cols-2">
          {HUMORS.map(([humor, tone, disciplines]) => (
            <div key={humor} className="rounded-lg border border-white/10 bg-black/35 p-2.5">
              <p className="font-display text-xs font-semibold text-amber-200">{humor}</p>
              <p className="text-[11px] text-[var(--text-secondary)]">{tone}</p>
              <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">{disciplines}</p>
            </div>
          ))}
        </div>
      ) : null}

      <div className="blood-oracle" key={revision}>
        {cards.map((c) => (
          <article key={c.role}>
            <img alt="" src={"/images/themes/" + c.image + ".jpg"} />
            <small>{c.role}</small>
            <h4>{c.title}</h4>
            <p>{c.body}</p>
          </article>
        ))}
      </div>

      {cards.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {drawnResonance && onApplyResonance && (
            <button
              type="button"
              className="btn-accent min-h-10 rounded-lg px-3.5 text-xs font-semibold disabled:opacity-50"
              disabled={busy || applied}
              onClick={async () => {
                setBusy(true);
                setStatus("");
                try {
                  await onApplyResonance(drawnResonance);
                  setApplied(true);
                  setStatus(
                    `Ressonância ${drawnResonance.humor} aplicada em ${characterName || "ficha"}.`
                  );
                } catch (e) {
                  setStatus(formatFirebaseError(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              {applied
                ? "Ressonância aplicada ✓"
                : `Aplicar Ressonância em ${characterName || "Ficha"}`}
            </button>
          )}
          {canProject && (
            <button
              type="button"
              className="blood-seal"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await publishSpotlight(campaignId, {
                    kind: "custom",
                    triggeredBy: uid,
                    title: "Oráculo da caçada",
                    imageUrl: "/images/themes/" + cards[0].image + ".jpg",
                    body: cards
                      .map((c) => c.role + " · " + c.title + " — " + c.body)
                      .join("\n\n"),
                  });
                  setStatus("Caçada projetada.");
                } catch (e) {
                  setStatus(formatFirebaseError(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              Projetar no Spotlight
            </button>
          )}
        </div>
      )}
      <p role="status" className="text-xs text-amber-200">{status}</p>
    </section>
  );
}
