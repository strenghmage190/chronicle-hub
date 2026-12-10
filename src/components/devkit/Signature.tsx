"use client";
import { resolveHavenPlan } from "@/lib/v5/havenPlans";
import { setHavenPlacement } from "@/lib/v5/havenRooms";
import { useStress, longName } from "./stress";
import { DomainPanel } from "@/components/character/wizard/DomainPanel";
import { setHavenPurchase } from "@/lib/v5/domainPurchases";
import { useState } from "react";
import { BookOpen } from "lucide-react";
import { LiveCardSummary } from "../../../packages/beyonders-sheet/components/characterCreation/LiveCardSummary";
import { Step5Bloodline } from "../../../packages/beyonders-sheet/components/characterCreation/steps/Step5Bloodline";
import {
  TotemTable,
  type Emblem,
} from "../../../packages/beyonders-sheet/components/characterCreation/TotemTable";
import {
  Step9Anchors,
  type AnchorItem,
} from "../../../packages/beyonders-sheet/components/characterCreation/steps/Step9Anchors";
import { BLOODLINES } from "../../../packages/beyonders-sheet/data/bloodlines-data";
import {
  BEYONDERS_PATHWAY_SYMBOLS,
  getPathwayTarotCard,
} from "@/lib/systems/beyondersAssets";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import { ASSIMILACAO_MUTATIONS_CATALOG } from "@/lib/compendium/assimilacao";
import { V20_CLANS } from "@/lib/systems/v20";
import { V5_CLAN_COMPENDIUM } from "@/lib/compendium/vtm-v5";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { PredatorEmblem } from "@/components/rpg/PredatorEmblem";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import {
  OrdemElementSymbol,
  ORDEM_ELEMENT_TONES,
  type OrdemKnownElement,
} from "@/components/rpg/OrdemElementSymbol";
import { ORDEM_PAPERS } from "@/lib/systems/ordemAssets";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { RpgPanel, OrnamentDivider } from "@/components/rpg";
import type { CampaignSystem } from "@/lib/systems/types";

export const infected = ASSIMILACAO_ART_GALLERY.find(
  (a) => a.category === "infectados",
)!;
export function WizardRelics() {
  const [house, setHouse] = useState("augustus"),
    [order, setOrder] = useState([0, 1, 2]);
  const [anchors, setAnchors] = useState<(AnchorItem | null)[]>([
    {
      symbol: "O relógio de bolso de meu pai",
      conviction: "Proteger quem não conhece a névoa",
      type: "amor",
    },
    null,
    null,
  ]);
  const [dogmas, setDogmas] = useState<[string, string, string]>(["", "", ""]);
  const motifs: Emblem[] = ["body", "masks", "ether"];
  const groups = ["Físicos", "Sociais", "Mentais"].map((label, i) => ({
    label,
    emblem: motifs[i],
    title: ["O Vaso de Carne e Aço", "O Véu das Máscaras", "O Olho do Éter"][i],
    description: [
      "Força · Destreza · Vigor",
      "Carisma · Manipulação · Aparência",
      "Percepção · Inteligência · Raciocínio",
    ][i],
    budget: [7, 5, 3][order.indexOf(i)] ?? 0,
    remaining: [7, 5, 3][order.indexOf(i)] ?? 0,
    rank: order.indexOf(i),
  }));
  return (
    <div className="dk-relics">
      <details open>
        <summary>O Sangue Antigo</summary>
        <Step5Bloodline
          medallionOnly
          bloodlines={BLOODLINES.filter((b) =>
            ["augustus", "castiya", "antigono"].includes(b.id),
          )}
          selectedBloodline={house}
          setSelectedBloodline={setHouse}
        />
      </details>
      <details>
        <summary>Os Pilares do Ser</summary>
        <TotemTable groups={groups} budgets={[7, 5, 3]} onOrder={setOrder}>
          {(i) => <p>{groups[i].description}</p>}
        </TotemTable>
      </details>
      <details>
        <summary>O Santuário da Humanidade</summary>
        <Step9Anchors
          anchors={anchors}
          setAnchors={setAnchors}
          anchorDogmas={dogmas}
          setAnchorDogmas={setDogmas}
        />
      </details>
    </div>
  );
}

function HavenPreview() {
  const stress = useStress();
  const [site, setSite] = useState("oficina");
  const [name, setName] = useState(stress === "Texto Longo" ? longName : "");
  const [rows, change] = useState(() => {
    const initial = setHavenPurchase([], "Refúgio", stress === "Vazio" ? 0 : 1);
    return stress === "Alerta Crítico" ? setHavenPurchase(initial, "Comprometido", 2) : initial;
  });
  const buy = (key: string, dots: number) => change(old => setHavenPurchase(old, key, dots));
  return <DomainPanel purchases={rows} haven={rows.find(row => row.name === "Refúgio")?.dots ?? 0}
    place={(name, dots, room, annex, offset) => change(rows => {
      const plan = resolveHavenPlan(rows.find(row => row.name === "Refúgio")?.dots ?? 0, site);
      return plan ? setHavenPlacement(setHavenPurchase(rows, name, dots), plan.id, name, room, annex, offset) : rows;
    })} setHaven={level => buy("Refúgio", level)} setModule={buy} site={site} setSite={setSite} name={name} setName={setName}/>;
}

export function Signature({ system }: { system: CampaignSystem }) {
  const stress = useStress();
  const long = stress === "Texto Longo";
  const [path, setPath] = useState(0),
    [element, setElement] = useState<OrdemKnownElement>("Conhecimento"),
    [name, setName] = useState(long ? longName : "O Cartógrafo");
  if (stress === "Vazio" && system === "vtm_v5") return <HavenPreview/>;
  if (stress === "Vazio")
    return <p className="dk-empty">Nenhuma personagem selecionada.</p>;
  const medal = BEYONDERS_PATHWAY_SYMBOLS[path];
  if (system === "beyonders")
    return (
      <div className="dk-folio beyonders-ritual">
        <div className="dk-live">
          <LiveCardSummary
            portrait="/images/beyonders/art/arte-054.webp"
            characterName={long ? longName : "Klein Moretti"}
            characterConcept="Investigador de Tingen"
            tarot={getPathwayTarotCard(medal.name)}
            medal={medal.src}
            pathwayName={medal.name}
            HP={stress === "Alerta Crítico" ? 0 : 15}
            PE={12}
            humanity="9 ◆ 1"
          />
          <label>
            Caminho
            <select value={path} onChange={(e) => setPath(+e.target.value)}>
              {BEYONDERS_PATHWAY_SYMBOLS.map((p, i) => (
                <option value={i} key={p.key}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <WizardRelics />
      </div>
    );
  if (system === "assimilacao") {
    const mutation = ASSIMILACAO_MUTATIONS_CATALOG[0];
    return (
      <div className="dk-field">
        <img src={infected.src} alt="Infectado do acervo de Assimilação" />
        <div>
          <small>Diário de campo · Pós-colapso</small>
          <h3>{long ? longName : "Primeiro contato"}</h3>
          <p>■ Instintos　◆ Conhecimentos</p>
          <OrnamentDivider />
          <h4>{mutation.name}</h4>
          <p>
            <AssimilationRuleText text={mutation.description} />
          </p>
          <p>{mutation.levelOne}</p>
        </div>
      </div>
    );
  }
  if (system === "ordem_paranormal")
    return (
      <RpgPanel
        dossierLabel="Ordo Realitas"
        className="dk-dossier ordem-dossier-surface"
      >
        <div
          style={{
            backgroundImage: `linear-gradient(#101719eb,#101719f3),url(${ORDEM_PAPERS[0]})`,
          }}
        >
          <small>Agente · NEX 30%</small>
          <h3>{long ? longName : "Dossiê de campo"}</h3>
          <OrdemElementSymbol element={element} size="lg" />
          <label>
            Elemento do ritual
            <select
              value={element}
              onChange={(e) => setElement(e.target.value as OrdemKnownElement)}
            >
              {Object.keys(ORDEM_ELEMENT_TONES).map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <h4 style={{ color: ORDEM_ELEMENT_TONES[element].color }}>
            {
              {
                Conhecimento: "Terceiro Olho",
                Energia: "Eletrocussão",
                Sangue: "Descarnar",
                Morte: "Decadência",
                Medo: "Cinerária",
              }[element]
            }
          </h4>
        </div>
      </RpgPanel>
    );
  if (system === "vtm_v5" || system === "vtm_v20") {
    const clan = V5_CLAN_COMPENDIUM.find((c) => c.name === "Toreador")!;
    return (
      <RpgPanel className="dk-vamp">
        <WodSymbol src={getClanSymbolSrc(clan.name)} className="size-20" />
        <small>Clã Toreador · 12ª geração</small>
        <h3>{long ? longName : "Helena de Montmartre"}</h3>
        <p>{clan.summary}</p>
        <OrnamentDivider />
        {system === "vtm_v5" ? (
          <>
            <p>{clan.bane}</p>
            <p>{clan.compulsion}</p>
            <div className="dk-pred">
              <PredatorEmblem name="Sereia" className="size-10" />
              Predador · Sereia
            </div>
            <HavenPreview/>
          </>
        ) : (
          <>
            <p>{V20_CLANS.find((c) => c.name === "Toreador")?.weakness}</p>
            <p>Disciplinas · Auspícios, Rapidez e Presença</p>
          </>
        )}
      </RpgPanel>
    );
  }
  return (
    <RpgPanel className="dk-free">
      <BookOpen />
      <small>Ficha livre</small>
      <h3>{name || "Personagem sem nome"}</h3>
      <label>
        Nome do personagem
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
    </RpgPanel>
  );
}
