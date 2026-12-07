"use client";
import { useState } from "react";
import { publishSpotlight } from "@/lib/firebase/live";
import { formatFirebaseError } from "@/lib/firebase/auth";
type Card = { role: string; title: string; body: string; image: string };
const pick = <T,>(items: T[]) =>
  items[Math.floor(Math.random() * items.length)];
function draw(): Card[] {
  const [humor, tone, disciplines] = pick([
    ["Colérico", "Raiva e paixão", "Potência e Rapidez"],
    ["Melancólico", "Tristeza e reflexão", "Fortitude e Ofuscação"],
    ["Sanguíneo", "Euforia e entusiasmo", "Presença e Feitiçaria de Sangue"],
    ["Fleumático", "Calma e controle", "Auspícios e Dominação"],
  ]);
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
  return [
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
  ];
}
export function ResonanceOracle({
  campaignId,
  uid,
  canProject,
}: {
  campaignId: string;
  uid: string;
  canProject: boolean;
}) {
  const [cards, setCards] = useState<Card[]>([]);
  const [count, setCount] = useState(3);
  const [revision, setRevision] = useState(0);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <section className="blood-ritual">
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
            const spread = draw();
            setCards(count === 1 ? [spread[1]] : spread);
            setRevision((i) => i + 1);
            setStatus("");
          }}
        >
          Sortear na noite
        </button>
      </div>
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
      {cards.length > 0 && canProject && (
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
      <p role="status">{status}</p>
    </section>
  );
}
