"use client";

import { useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { safeUuid } from "@/lib/utils";
import { CharacterListCard } from "@/components/character/CharacterList";
import { SessionMomentsView } from "@/components/diary/DiaryMoments";
import { SecretNotesView } from "@/components/character/SecretNotesPanel";
import { GroupHero } from "@/components/group/GroupHero";
import { SpotlightView } from "@/components/live/SpotlightOverlay";
import { FogSeal, type FogState } from "@/components/rpg";
import { advanceMission, BeyondersMissionBoard } from "@/components/storyteller/BeyondersMissions";
import { SceneProjectionDialog } from "@/components/storyteller/SceneProjectionDialog";
import { RollFeed } from "@/components/storyteller/SessionRollFeed";
import { MentionText } from "@/components/wiki/MentionText";
import { WorldInfobox } from "@/components/wiki/studio/WorldInfobox";
import type { Article, Kind, WorldData } from "@/components/wiki/studio/worldData";
import {
  BEYONDERS_TAROT_DECK,
  type TarotDraw,
} from "@/lib/systems/beyondersAssets";
import { combatRollDetails } from "@/lib/systems/beyondersCombatV2";
import { createDefaultGroupSheet } from "@/lib/systems/groupSheet";
import type { CampaignSystem, CampaignTheme } from "@/lib/systems/types";
import type { Campaign, CampaignSpotlight, CharacterData, DiceLogEntry, SessionMoment } from "@/lib/v5/types";
import { DemoMiniSheet, createDemoCharacter } from "./MiniSheetPreview";
import { longName, useStress } from "./stress";

type PreviewProps = { system: CampaignSystem; theme: CampaignTheme };
const campaignId = "devkit";
const creditedDemoRolls = new Set(["roll"]);
const demoBio = "O último sino tocou antes da maré. As testemunhas da doca guardaram o livro de bordo, preservando uma única pista sobre a travessia.";
const longBio = Array(5).fill(demoBio).join("\n\n");

export function MomentsPreview() {
  const stress = useStress();
  const [moments, setMoments] = useState<SessionMoment[]>(() => stress === "Vazio" ? [] : [{
    id: "moment",
    text: stress === "Texto Longo" ? demoBio.repeat(2) : "Relaxa, essa ponte aguenta.",
    authorUid: "demo",
    authorName: stress === "Texto Longo" ? longName : "Íris da Várzea",
  }]);

  return (
    <SessionMomentsView
      session={{ id: "session-3", sessionNumber: 3, title: "Travessia na doca" }}
      moments={moments}
      failure={stress === "Alerta Crítico" ? "Sessão indisponível." : undefined}
      onPublish={async (text) => setMoments((previous) => [
        { id: safeUuid(), text, authorUid: "demo", authorName: "Íris da Várzea" },
        ...previous,
      ])}
    />
  );
}

function localLink(event: MouseEvent<HTMLElement>) {
  if (event.target instanceof Element && event.target.closest('a[href^="/c/devkit/"]')) {
    event.preventDefault();
  }
}

export function TablePreview({ system }: PreviewProps) {
  const stress = useStress();
  const [character, setCharacter] = useState(() => createDemoCharacter(system, stress));
  const [notice, setNotice] = useState("");
  function handleLink(event: MouseEvent<HTMLElement>) {
    localLink(event);
    if (event.defaultPrevented) setNotice(`Ficha de ${character.name}`);
  }

  return (
    <div className="dk-stack" onClickCapture={handleLink}>
      {stress === "Vazio" ? (
        <p className="dk-empty">Nenhum personagem chegou à mesa.</p>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
          <DemoMiniSheet character={character} setCharacter={setCharacter} onAction={setNotice} />
          <CharacterListCard
            char={character}
            campaignId={campaignId}
            campaignSystem={system}
            isMine
            beyondersPathway="Vidente · Sequência 9"
          />
        </div>
      )}
      <output aria-live="polite">{notice}</output>
    </div>
  );
}

function demoRolls(character: CharacterData, system: CampaignSystem, critical: boolean): DiceLogEntry[] {
  const base = { campaignId, rollerUid: "demo-player", rollerName: character.playerName, system, outcome: "success" };
  const data = system==="etmos"?{dice:[4,5],total:11,bonus:2,difficulty:6}:system === "beyonders"
    ? {
        ...combatRollDetails({ sucessos: 2, corrupcao: critical ? 4 : 1, atuacao: 1 },
          { kind: "absorption", sequence: 9 }),
        dice: [{ value: 5, sides: 6 }, { value: 8, sides: 10 }],
      }
    : system === "vtm_v5" ? { normalDice: [8, 6], hungerDice: critical ? [1, 1, 3, 7, 8] : [9] }
      : { dice: [8, 6] };
  const roll = {
    ...base, id: "roll", label: "Decifrar o livro de bordo", summary: system==="etmos"?"4 + 5 + 2 = 11 · DT 6 · Sucesso":"Duas pistas recuperadas.",
    rollType: system === "beyonders" ? "narrative" : "check", details: { ...data, characterName: character.name },
  };
  const secret = { ...roll, id: "secret", label: "O vigia da doca", isSecret: true };
  if (system !== "beyonders") return [roll, secret];

  return [
    roll,
    { ...base, id: "tarot", label: "Passado e presente da travessia", summary: "Duas cartas.", rollType: "tarot",
      details: { cards: BEYONDERS_TAROT_DECK.slice(0, 2).map((card, i) => ({ id: card.id, reversed: i === 1 })) } },
    secret,
  ];
}

export function FeedPreview({ system, theme }: PreviewProps) {
  const stress = useStress();
  const character = createDemoCharacter(system, stress);
  const [projection, setProjection] = useState<CampaignSpotlight | null>(null);
  const preview = useRef<HTMLDivElement>(null);
  const host = projection && preview.current?.closest<HTMLElement>(".dk");

  function project(cards: TarotDraw[], title: string) {
    setProjection({ kind: "custom", title, tarot: cards, active: true, triggeredBy: "demo",
      imageUrl: null, subtitle: "", body: "" });
  }

  return (
    <div ref={preview}>
      <RollFeed system={system} title={system === "beyonders" ? "O Eco da Névoa" : "Rolagens da mesa"}
        entries={stress === "Vazio" ? [] : demoRolls(character, system, stress === "Alerta Crítico")}
        characters={[character]} secretFilter
        creditedRollIds={system === "beyonders" && stress !== "Alerta Crítico" ? creditedDemoRolls : undefined}
        project={system === "beyonders" ? project : undefined} />
      {host && projection && createPortal(
        <SpotlightView spotlight={projection} theme={theme} isStoryteller={false} onDismiss={() => setProjection(null)} />, host)}
    </div>
  );
}

type Mission = Parameters<typeof BeyondersMissionBoard>[0]["rows"][number];

export function MissionsPreview() {
  const stress = useStress();
  const [rows, setRows] = useState<Mission[]>(() => stress === "Vazio" ? [] : [{
    id: "crossing", name: stress === "Texto Longo" ? longName : "Selar a passagem da doca",
    category: stress === "Alerta Crítico" ? "Ameaça" : "Principal",
    goals: [6, 3, 4], progress: stress === "Alerta Crítico" ? [1, 0, 4] : [3, 1, 0],
  }]);

  return (
    <BeyondersMissionBoard rows={rows}
      onCreate={async (objective) => {
        setRows((current) => [...current, { ...objective, id: safeUuid() }]);
        return true;
      }}
      onAdjust={(id, index, delta = 0) => setRows((current) => current.map((row) =>
        row.id === id ? advanceMission(row, index, delta) : row))}
      onRemove={(id) => setRows((current) => current.filter((row) => row.id !== id))}
    />
  );
}

export function ProjectionPreview({ system, theme }: PreviewProps) {
  const stress = useStress();
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [scene, setScene] = useState<CampaignSpotlight | null>(null);
  const close = () => {
    setSelecting(false);
    setScene(null);
  };

  function select(imageUrl: string, title: string) {
    setSelecting(false);
    setScene({ active: true, kind: "custom", imageUrl, triggeredBy: "demo",
      title: stress === "Texto Longo" ? longName : title,
      subtitle: stress === "Alerta Crítico" ? "Ameaça em cena" : "Cena da mesa",
      body: stress === "Texto Longo" ? longBio : "",
    });
  }

  function open(event: MouseEvent<HTMLButtonElement>) {
    setHost(event.currentTarget.closest<HTMLElement>(".dk"));
    if (system === "beyonders" || system === "assimilacao") {
      setSelecting(true);
    } else {
      const title = stress === "Texto Longo" ? longName : "Travessia na doca";
      setScene({ active: true, kind: "location", imageUrl: null, triggeredBy: "demo", title,
        subtitle: stress === "Alerta Crítico" ? "Ameaça em cena" : "", body: stress === "Texto Longo" ? longBio : demoBio });
    }
  }

  return (
    <div className="dk-stack">
      {stress === "Vazio" && <p className="dk-empty">Nenhum cenário em projeção.</p>}
      <button type="button" className="btn-accent min-h-11 justify-self-start rounded-lg px-4 py-2" onClick={open}>
        {system === "beyonders" || system === "assimilacao" ? "Projetar cenário" : "Abrir cena de exemplo"}
      </button>
      {host && (selecting || scene) && createPortal(
        selecting ? <SceneProjectionDialog open system={system} onClose={close} onSelect={select} />
          : scene && <SpotlightView spotlight={scene} theme={theme} isStoryteller={false} onDismiss={close} />,
        host,
      )}
    </div>
  );
}

const location: WorldData["locations"][number] = {
  id: "doca", campaignId, name: "Doca do Último Sino", district: "Cais Norte",
  imageUrl: null, factionId: null, controllerNpcId: null, rules: "",
  description: demoBio, isVisible: true,
};

function demoWorld(): WorldData {
  return {
    archived: { npc: [], location: [], faction: [] },
    npcs: [], locations: [location], factions: [], pins: [], zones: [], trees: [], sessions: [], docs: [], events: [],
    targets: [{ id: location.id, name: location.name, type: "location", href: "/c/devkit/locations?selected=doca" }],
    articles: { npc: [], faction: [], location: [location] },
  };
}

export function WorldPreview({ system, theme }: PreviewProps) {
  const stress = useStress();
  const [fog, setFog] = useState<FogState>(stress === "Alerta Crítico" ? "hidden" : "partial");
  const [kind, setKind] = useState<Kind>("npc");
  const name = stress === "Texto Longo" ? longName : "Mara Vilar";
  const initialSecret = stress === "Vazio" ? "" : stress === "Texto Longo" ? longBio : "Mara mantém a chave do arquivo na doca.";
  const [saved, setSaved] = useState(initialSecret);
  const [secret, setSecret] = useState(initialSecret);
  const empty = stress === "Vazio";
  const npc: Article = { id: "mara", name, roleTitle: "Arquivista", status: "alive",
    visibilityState: fog, affiliation: "Círculo da Vigília", locationId: "doca" };
  const world = demoWorld();
  const article: Article = kind === "npc" ? npc : kind === "location"
    ? location
    : { id: "circulo", name: "Círculo da Vigília", headquartersLocationId: "doca", territories: "Doca e armazéns" };
  const campaign: Campaign = {
    id: campaignId, name: "A última travessia", description: "", inviteCode: "",
    storytellerId: "demo-gm", memberIds: [], chronicleTenets: [], system, theme,
  };
  const sheet = createDefaultGroupSheet(campaignId, system);
  if (stress === "Texto Longo") sheet.name = longName;
  else if (system === "beyonders") sheet.name = "Círculo da Vigília";

  function followLink(event: MouseEvent<HTMLElement>) {
    localLink(event);
    if (event.target instanceof Element && event.target.closest('a[href^="/c/devkit/locations"]')) {
      setKind("location");
    }
  }

  return (
    <div className="world-studio dk-stack" onClickCapture={followLink}>
      <div className="group-sheet" data-theme={theme}>
        <GroupHero campaign={campaign} sheet={sheet} label="Organização">
          <div className="flex flex-wrap gap-2">
            {(["hidden", "partial", "revealed"] as const).map((state) => <FogSeal key={state} state={state} theme={theme} />)}
          </div>
        </GroupHero>
      </div>
      <div className="grid min-w-0 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="min-w-0 space-y-2">
          <label className="grid gap-1">
            Tipo de verbete
            <select className="input-dark" value={kind} onChange={(event) => setKind(event.target.value as Kind)}>
              <option value="npc">NPC</option><option value="faction">Facção</option><option value="location">Local</option>
            </select>
          </label>
          {!empty && <WorldInfobox key={kind} a={article} kind={kind} world={world} edit={false} gm
            system={system} base="/c/devkit" statusLabels={{ alive: "Viva" }} change={() => {}} create={async () => null} />}
        </div>
        <div className="min-w-0 space-y-3">
          {!empty && (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display break-words">{article.name}</h3>
                <FogSeal state={fog} theme={theme} />
              </div>
              <label className="grid gap-1">
                Visibilidade do verbete
                <select className="input-dark" value={fog} onChange={(event) => setFog(event.target.value as FogState)}>
                  <option value="hidden">Oculto</option><option value="partial">Parcial</option><option value="revealed">Revelado</option>
                </select>
              </label>
            </>
          )}
          <MentionText className="rpg-prose break-words" targets={world.targets} emptyFallback="Nenhum verbete registrado."
            text={empty ? "" : `@Doca do Último Sino guarda as pistas.\n\n${stress === "Texto Longo" ? longBio : demoBio}`} />
        </div>
      </div>
      <SecretNotesView entityTitle={empty ? undefined : article.name} content={secret}
        isDirty={secret !== saved} onChange={setSecret} onSave={() => setSaved(secret)} />
    </div>
  );
}
