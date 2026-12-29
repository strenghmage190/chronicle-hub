"use client";

import { useState } from "react";
import { publishSpotlight } from "@/lib/firebase/live";
import { classicOrdemScenes, type GeneratedScene } from "@/lib/systems/sceneGenerator";
import type { CharacterData } from "@/lib/v5/types";
import { useCampaign } from "../providers/CampaignProvider";
import { useToast } from "../ui/ToastProvider";
import { ordemEdition } from "../character/ordemDossierData";
import { initialScenes, type Deck } from "../devkit/ordemScenes";
import { SceneGenerator } from "../devkit/OrdemSceneGenerator";
import { useOrdemRollContext } from "./useOrdemRollContext";
import { archiveKey, legacyCards, readCards, sceneSpotlight, storeCard } from "./ordemSceneArchive";
import "../devkit/ordem-clues.css";

export default function OrdemLiveScenes({ characters, prepare }: {
  characters: CharacterData[]; prepare: (scene: GeneratedScene) => void;
}) {
  const { campaign, member } = useCampaign();
  const { pushToast } = useToast();
  const edition = ordemEdition(campaign.ordemEdition);
  const { context, setHost } = useOrdemRollContext(characters.filter(c => ordemEdition(c.systemData?.ordemEdition) === edition));
  const key = archiveKey(campaign.id, member.uid, edition);
  const [base] = useState(() => {
    const cards = [...initialScenes(edition).cards, ...legacyCards(classicOrdemScenes)];
    try {
      const old = JSON.parse(localStorage.getItem("chronicle:custom-scenes:" + campaign.id) ?? "[]");
      return { cards: [...cards, ...legacyCards(old)], failed: !Array.isArray(old) };
    } catch { return { cards, failed: true }; }
  });
  const [archive, setArchive] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return { raw, cards: readCards(raw) };
    } catch { return null; }
  });
  const [selected, select] = useState(0);
  const cards = [...base.cards, ...(archive?.cards ?? [])];
  const card = cards[selected];
  function update(next: Deck) {
    if (next.cards === cards) return select(next.selected);
    try {
      if (!archive || localStorage.getItem(key) !== archive.raw) {
        pushToast({ variant: "error", title: "Arquivo indisponível ou alterado em outra aba. Copie seu rascunho antes de recarregar." });
        return false;
      }
      const saved = storeCard(archive.cards, next.selected >= cards.length ? -1 : selected - base.cards.length, next.cards[next.selected]);
      const raw = JSON.stringify(saved);
      localStorage.setItem(key, raw);
      setArchive({ raw, cards: saved });
      select(next.selected >= cards.length || selected < base.cards.length ? base.cards.length + saved.length - 1 : selected);
    } catch {
      pushToast({ variant: "error", title: "Não foi possível salvar neste navegador. O rascunho continua aberto." });
      return false;
    }
  }
  return <>
    <div ref={setHost}/>
    <div {...context.skin}>
      <div className="osh">
        <section className="ol-sheet osh-tools">
          <div className="osh-line">Gerador rápido de cenas</div>
          {(base.failed || !archive) && <p role="alert">Não foi possível ler todas as cenas locais.</p>}
          <SceneGenerator context={context} deck={{ cards, selected }} update={update} archive={{
            copy: selected < base.cards.length,
            prepare: () => prepare({ id: String(selected), title: card.title, weather: "nublado",
              situation: card.text, suggestedTestLabel: card.skill, effect: card.secret }),
            project: async scene => {
              try {
                await publishSpotlight(campaign.id, sceneSpotlight(scene, member.uid));
                return true;
              } catch {
                pushToast({ variant: "error", title: "Falha ao projetar. Confira o texto e a conexão." });
                return false;
              }
            },
          }}/>
          <small>Cenas salvas neste navegador · {selected < base.cards.length ? "Editar cria uma cópia" : "Minha cena"}</small>
        </section>
      </div>
    </div>
  </>;
}
