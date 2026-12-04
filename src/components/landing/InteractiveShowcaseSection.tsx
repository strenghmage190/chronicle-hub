"use client";

import { useId, useState, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import { BookOpen, Dices, Eye } from "lucide-react";
import { FogSeal, OrnamentDivider, RpgPanel, type FogState } from "@/components/rpg";
import { BEYONDERS_TAROT_DECK, getPathwaySymbolSrc, getPathwayTarotCard } from "@/lib/systems/beyondersAssets";
import type { DiceLogEntry } from "@/lib/v5/types";
import { LiveCardSummary } from "../../../packages/beyonders-sheet/components/characterCreation/LiveCardSummary";

const RollFeed = dynamic(() => import("@/components/storyteller/SessionRollFeed").then(({ RollFeed }) => RollFeed), {
  loading: () => <p role="status">Abrindo o feed de rolagens…</p>,
});

const chapters = [
  { id: "fichas", label: "Fichas", Icon: BookOpen },
  { id: "rolagens", label: "Rolagens", Icon: Dices },
  { id: "segredos", label: "Névoa", Icon: Eye },
] as const;

const roll = {
  campaignId: "landing-example", rollerUid: "example-player", rollerName: "Marina",
  system: "beyonders", outcome: "success",
} as const;

const exampleRolls: DiceLogEntry[] = [
  {
    ...roll, id: "investigation", rollType: "narrative", label: "Decifrar o livro de bordo",
    summary: "Uma pista leva ao último sino da doca.",
    details: {
      characterName: "Amélia Vilar", successes: 2, corruption: 1, performance: 1,
      dice: [{ value: 5, sides: 6 }, { value: 8, sides: 10 }],
    },
  },
  {
    ...roll, id: "spread", rollType: "tarot", label: "O que a maré esconde",
    summary: "Uma carta para o que ficou na doca.",
    details: { cards: BEYONDERS_TAROT_DECK.slice(0, 1).map(({ id }) => ({ id, reversed: false })) },
  },
];

const fogLabels: Record<FogState, string> = { hidden: "Oculto", partial: "Parcial", revealed: "Revelado" };

function SecretPreview() {
  const [fog, setFog] = useState<FogState>("partial");

  return (
    <RpgPanel as="article" className="molten-secret">
      <FogSeal state={fog} theme="victorian-occult" />
      <h3 className="font-display">A Doca do Último Sino</h3>
      <OrnamentDivider />
      <p className="rpg-prose" aria-live="polite">
        {fog === "hidden" && "Este verbete está oculto para os jogadores."}
        {fog === "partial" && "O sino da doca tocou sozinho quando a maré baixou."}
        {fog === "revealed" && "Sob o sino, uma passagem leva ao arquivo de bordo dos navios desaparecidos."}
      </p>
      <div className="molten-fog-options" aria-label="Visibilidade do verbete" role="group">
        {(Object.keys(fogLabels) as FogState[]).map((state) => (
          <button type="button" key={state} aria-pressed={state === fog}
            className="molten-action btn-ghost-glass" onClick={() => setFog(state)}>
            {fogLabels[state]}
          </button>
        ))}
      </div>
    </RpgPanel>
  );
}

export function InteractiveShowcaseSection() {
  const [active, setActive] = useState(0);
  const id = useId();

  function move(event: KeyboardEvent<HTMLButtonElement>) {
    const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!step && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End"
      ? chapters.length - 1
      : (active + step + chapters.length) % chapters.length;
    setActive(next);
    document.getElementById(`${id}-${chapters[next].id}`)?.focus();
  }

  return (
    <section id="recursos" className="molten-showcase molten-wrap" aria-labelledby="showcase-title">
      <header className="molten-showcase-intro">
        <h2 className="font-display" id="showcase-title">A mesa em jogo.</h2>
        <p>Abra uma ficha, leia os dados de uma rolagem ou decida o que o grupo pode descobrir.</p>
      </header>
      <div className="molten-demo">
        <div className="molten-demo-tabs" role="tablist" aria-label="Mesa de exemplo">
          {chapters.map(({ id: tab, label, Icon }, index) => (
            <button type="button" role="tab" key={tab} id={`${id}-${tab}`}
              aria-controls={`${id}-panel-${tab}`} aria-selected={active === index}
              tabIndex={active === index ? 0 : -1} onKeyDown={move} onClick={() => setActive(index)}
              className="btn-ghost-glass">
              <Icon size={18} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
        {chapters.map(({ id: tab }, index) => (
          <div role="tabpanel" key={tab} hidden={index !== active}
            id={`${id}-panel-${tab}`} aria-labelledby={`${id}-${tab}`} tabIndex={0}
            className="molten-demo-stage">
            {index === active && tab === "fichas" && (
              <RpgPanel as="article" className="molten-live-card beyonders-ritual">
                <LiveCardSummary portrait="/images/beyonders/art/arte-054.webp" characterName="Amélia Vilar"
                  characterConcept="Investigadora do Arquivo da Vigília"
                  tarot={getPathwayTarotCard("Vidente")} medal={getPathwaySymbolSrc("Vidente")}
                  pathwayName="Vidente" HP={15} PE={12} humanity="9 ◆ 1" />
              </RpgPanel>
            )}
            {index === active && tab === "rolagens" && (
              <RollFeed title="O Eco da Névoa" entries={exampleRolls} secretFilter />
            )}
            {index === active && tab === "segredos" && <SecretPreview />}
          </div>
        ))}
      </div>
    </section>
  );
}
