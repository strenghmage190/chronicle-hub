"use client";

import { useState } from "react";
import { ClueBoard } from "@/components/devkit/OrdemClueBoard";
import { initialClues } from "@/components/devkit/ordemClues";
import "@/components/devkit/ordem-shield.css";
import Image from "next/image";
import { OrdemPath } from "@/components/devkit/OrdemPowerDetails";
import "@/components/devkit/ordem-grimoire.css";
import { RollStage } from "@/components/devkit/OrdemRollModal";
import "@/components/devkit/ordem-lab.css";
import OrdemDesk from "@/components/storyteller/OrdemDesk";
import { RollFeed } from "@/components/storyteller/SessionRollFeed";
import { WorldIndex } from "@/components/wiki/studio/WorldIndex";
import { OrdemRitualCard } from "@/components/character/OrdemRitualCard";
import { PowerAccordionRow } from "@/components/character/shared/PowerAccordionRow";
import { createDefaultCharacterPayload } from "@/lib/v5/rules";
import type { DiceLogEntry, NpcComposite } from "@/lib/v5/types";
import type { OrdemRitual } from "@/lib/systems/ordem";
import "@/components/character/ordem-sheet.css";
import "@/components/wiki/studio/worldStudio.css";

const campaignId = "operacao-nevoa";
const noop = () => {};
const agents = [
  "Sebastião de Alencar", "Cecília Gonçalves da Conceição", "João Vítor Nascimento",
  "Íris D’Ávila", "Luísa de Albuquerque e Sá", "André Guimarães",
].map((name, i) => ({
  ...createDefaultCharacterPayload({ campaignId, name, playerName: name, userId: "j" + i }),
  id: "agente-" + i, system: "ordem_paranormal" as const,
  systemData: {
    nex: 35, classe: ["Ocultista", "Combatente", "Especialista"][i % 3],
    pvCurrent: i * 6, pvMax: 30, peCurrent: 14, peMax: 18, sanCurrent: 17, sanMax: 24,
  },
}));

const npcs: NpcComposite[] = [
  "Márcia de Sá", "Padre Antônio das Neves", "Dr. Luís Mendonça", "Nádia Figueiró",
  "Inês do Rosário", "Eusébio de Alcântara", "Dora Vilar", "Teresa de Assunção",
  "Álvaro Cordeiro", "Bárbara D’Água", "José Ângelo", "Conceição dos Santos e Silva",
].map((name, i) => ({
  id: "npc-" + i, campaignId, name, details: null,
  avatarUrl: "/landing/assets/avatar-" + (1 + i % 4) + ".svg",
  visibilityState: i % 3 === 0 ? "hidden" : "revealed",
  relationship: i % 2 ? "ally" : "hostile",
  status: i === 1 ? "torpor" : i === 3 ? "missing" : "alive",
}));
const world = {
  npcs, articles: { npc: npcs, location: [], faction: [] },
  archived: { npc: [], location: [], faction: [] },
  locations: [], factions: [], pins: [], zones: [], trees: [], sessions: [], docs: [], events: [], targets: [],
};
const rituals: OrdemRitual[] = ([
  { id: "morte", name: "Cicatrização", element: "Morte", description: "A ferida se fecha em poucos instantes." },
  { id: "energia", name: "Eletrocussão", element: "Energia", description: "Uma descarga atravessa os fios expostos." },
  { id: "sangue", name: "Translocação Sanguínea", element: "Sangue", description: "O círculo de sangue pulsa sob os pés do alvo." },
] as const).map(ritual => ({ ...ritual, circle: 1, costPe: 1, execution: "Padrão", range: "Curto" }));

const rolls: DiceLogEntry[] = ["20 Natural", "Falha por 5+"].map((summary, i) => ({
  id: "teste-" + i, campaignId, rollerUid: agents[i].userId, rollerName: agents[i].name,
  system: "ordem_paranormal", label: i ? "Ocultismo" : "Investigação", rollType: "ordem",
  summary, outcome: i ? "failure" : "critical", details: { total: i ? 8 : 25, dice: [
    { sides: 20, value: i ? 3 : 20, kept: true }, { sides: 20, value: 2, kept: false },
  ] },
}));

export default function Mesa() {
  const [combat, setCombat] = useState(false);
  const [clues, setClues] = useState(() => initialClues("arquivo", [
    "Janela da estação", "Correspondência sem remetente", "Gravação do último trem",
  ]));
  return <main data-campaign-shell data-theme="terminal-ecdise" data-system="ordem" data-fx="off"
    className="space-y-6 bg-[var(--bg-base)] p-3 text-[var(--text-primary)]">
    <section aria-label="Escudo" style={{ container: "ordem-mesa / inline-size" }}>
      <nav className="flex gap-4 py-2">
        <button type="button" aria-pressed={!combat} onClick={() => setCombat(false)}>Investigação</button>
        <button type="button" aria-pressed={combat} onClick={() => setCombat(true)}>Combate</button>
      </nav>
      <OrdemDesk combat={combat} cid={campaignId} uid="mestre" characters={agents}
        onAdjustOrdem={noop} onOpenForge={noop}
        initiative={<ol aria-label="Iniciativa">{agents.map(agent => <li key={agent.id}>{agent.name}</li>)}</ol>}
        investigation={() => <div className="dk osh [--paper:none]"><div className="ordem-lab" data-paper="slate">
          <ClueBoard clues={clues} update={setClues} stage={0} host={null} skin={{}} tape="Fita K7" />
        </div></div>} />
    </section>
    <section aria-label="Wiki" className="world-studio max-w-md" data-wiki-system="ordem_paranormal">
      <Image unoptimized loading="eager" width={448} height={96} alt="Operação Névoa" className="h-24 w-full object-cover" src="/images/themes/terminal-ecdise.jpg" />
      <WorldIndex uid="mestre" campaignId={campaignId} kind="npc" gm world={world}
        selected={null} select={noop} create={noop}
        statusLabels={{ alive: "Vivo", missing: "Desaparecido", torpor: "Torpor" }} />
    </section>
    <section aria-label="Rituais" data-edition="ordem_paranormal" data-system="ordem"
      className="system-surface edition-sheet ordem-sheet-root arcana-dossier grid gap-3 lg:grid-cols-3">
      {rituals.map(ritual => <OrdemRitualCard key={ritual.id} ritual={ritual} dtRitual={18}
        canEdit isEditMode={false} isFlashing={false} onCast={noop} onRollDamageOnly={noop}
        onUpdate={noop} onRemove={noop} />)}
    </section>
    <section aria-label="Trilha e poderes" data-edition="ordem_paranormal" data-system="ordem"
      className="system-surface edition-sheet ordem-sheet-root arcana-dossier max-w-xl space-y-2">
      <div className="ordem-lab" data-paper="slate">
        <OrdemPath nex={35} text={`Trilha de investigação
NEX 10% — Análise de vestígios. Examine as marcas deixadas na cena.
NEX 40% — Reconstrução de acontecimentos. Relacione as evidências encontradas.
NEX 65% — Memória fotográfica. Recupere um detalhe da investigação.`} />
      </div>
      <PowerAccordionRow name="Especialista em Explosivos" inscription="Habilidade de trilha"
        description="Identifique pontos frágeis e proteja os demais agentes." />
      <PowerAccordionRow name="Percepção Paranormal" cost="2 PE" canRoll onRoll={noop}
        description="Sinta a presença de uma manifestação do Outro Lado." />
    </section>
    <section aria-label="Rolagens" className="max-w-md">
      <div className="ordem-lab" data-paper="slate">
        <RollStage faceted compact edition="arquivo" attr="int" faces={[20, 20]} rolls={[20, 2]}
          result={{ total: 25, keptIndex: 0 }} />
      </div>
      <RollFeed title="Histórico de rolagens" system="ordem_paranormal" entries={rolls} />
    </section>
  </main>;
}
