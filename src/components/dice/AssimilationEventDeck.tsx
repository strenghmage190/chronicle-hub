import { CollectibleArcanaCard } from "@/components/rpg/CollectibleArcanaCard";
import { useRef, useState } from "react";

const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const eventSuits = [
  {
    suit: "hearts",
    symbol: "♥",
    category: "Fenômenos naturais",
    pages: "256–257",
    titles: [
      "Incêndio inesperado",
      "Tremores de terra",
      "Nuvem tóxica",
      "Chuva corrosiva",
      "Enxame de insetos",
      "Plantas emaranhadoras",
      "Tempestade de granizo",
      "Fenômeno sensorial",
      "Chuva torrencial",
      "Pulso da assimilação",
      "Ventania ensurdecedora",
      "Tornado nervoso",
      "Temperatura extrema",
    ],
  },
  {
    suit: "diamonds",
    symbol: "♦",
    category: "Ameaças e tensões",
    pages: "257–259",
    titles: [
      "Paramilitares ameaçadores",
      "Caçadores de recompensas",
      "Tropa armada",
      "Batedores à espreita",
      "Feras assimiladas",
      "Saqueadores mutantes",
      "Profetas da assimilação",
      "Invasores violentos",
      "Exploradores suspeitos",
      "Máquina robótica",
      "Verme colossal",
      "Gangue de motoqueiros",
      "Comitiva misteriosa",
    ],
  },
  {
    suit: "spades",
    symbol: "♠",
    category: "Fenômenos da Assimilação",
    pages: "260",
    titles: [
      "Visões temporais",
      "Hostilidade incessante",
      "Vínculo mental",
      "Sintonização de infectados",
      "Sintonização local",
      "Conexão cognitiva",
      "Sentido assimilado",
      "Infecção em remissão",
      "Infiltrador metamorfo",
      "Mutação espontânea",
      "Encontro magnífico",
      "Mensagem longínqua",
      "Coincidência desastrosa",
    ],
  },
  {
    suit: "clubs",
    symbol: "♣",
    category: "Eventos de recursos",
    pages: "261",
    titles: [
      "Benção da fartura",
      "Praga na região",
      "Fonte encontrada",
      "Extinção de recurso",
      "Desabrochar da natureza",
      "Rumores sobre ruína",
      "Brecha na defesa",
      "Artefatos militares",
      "Monstro assimilado",
      "Suprimentos suspeitos",
      "Fonte de feromônios",
      "Poço de petróleo",
      "Emissário comercial",
    ],
  },
] as const;

const deck = eventSuits.flatMap((group) =>
  group.titles.map((title, index) => ({
    title,
    suit: group.suit,
    category: group.category,
    pages: group.pages,
    code: ranks[index] + group.symbol,
    symbol: group.symbol,
  })),
);

export function AssimilationEventDeck({
  onChoose,
  disabled = false,
  guide,
  onDraw,
}: {
  guide?: (code: string) => string;
  onDraw?: () => void;
  onChoose?: (event: (typeof deck)[number]) => Promise<void>;
  disabled?: boolean;
} = {}) {
  const [hand, setHand] = useState<typeof deck>([]);
  const [chosen, setChosen] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  async function choose(card: (typeof deck)[number]) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await onChoose?.(card);
      setChosen(card.code);
    } catch {
      setError("Não foi possível registrar o evento. Tente novamente.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  function draw() {
    onDraw?.();
    const available = [...deck];
    setHand(
      Array.from({ length: 3 }, () => available.splice(Math.floor(Math.random() * available.length), 1)[0]),
    );
    setChosen("");
    setError("");
  }
  return (
    <section className="space-y-2">
      <button
        type="button"
        className="as-draw btn-ghost-glass min-h-11 rounded-lg px-3 text-sm"
        disabled={busy || disabled}
        onClick={draw}
      >
        Sacar três cartas de evento
      </button>
      {error && (
        <p role="alert" className="text-sm text-rose-300">
          {error}
        </p>
      )}
      {guide ? (
        <div className="as-event-slots" aria-live="polite">
          {[0, 1, 2].map((i) => {
            const card = hand[i];
            if (!card || (chosen && chosen !== card.code))
              return (
                <div key={i} className="as-card-back" aria-hidden>
                  <span>A</span>
                </div>
              );
            return (
              <div className="as-card" key={card.code} data-suit={card.suit}>
                <b>{card.code}</b>
                <strong>{card.title}</strong>
                <button
                  type="button"
                  aria-label={"Escolher evento · " + card.title}
                  disabled={!!chosen || busy || disabled}
                  onClick={() => void choose(card)}
                >
                  {chosen ? "Escolhido" : "Escolher"}
                </button>
              </div>
            );
          })}
          {hand.length > 0 && !chosen && (
            <details>
              <summary>Consultar efeitos</summary>
              {hand.map((c) => (
                <p key={c.code}>
                  <b>
                    {c.code} · {c.title}
                  </b>
                  {guide(c.code)} · pp. {c.pages}
                </p>
              ))}
            </details>
          )}
        </div>
      ) : (
        <div className="arcana-grid" aria-live="polite">
          {hand
            .filter((card) => !chosen || card.code === chosen)
            .map((card) => (
              <CollectibleArcanaCard
                key={card.code}
                theme={{ system: "assimilacao", suit: card.suit }}
                title={card.title}
                inscription={card.code}
                subtitle={card.category}
                art={card.symbol}
                actions={
                  chosen ? (
                    "Evento escolhido"
                  ) : (
                    <button
                      type="button"
                      className="codex-filter min-h-11"
                      disabled={busy || disabled}
                      onClick={() => void choose(card)}
                    >
                      Escolher evento
                    </button>
                  )
                }
              >
                Livro Base · pp. {card.pages}
              </CollectibleArcanaCard>
            ))}
        </div>
      )}
    </section>
  );
}
