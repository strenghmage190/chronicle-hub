"use client";
import { useStress, longName } from "./stress";
import { GenericResources } from "@/components/character/shared/GenericResources";
import {
  createDefaultGenericData,
  applyGenericResourceDelta,
} from "@/lib/systems/generic";
import { useState } from "react";
import { Flame, Eye, Diamond } from "lucide-react";
import type { CampaignSystem } from "@/lib/systems/types";
import { StatusBar } from "../../../packages/beyonders-sheet/styles/css/novo/app/components/StatusBar";
import { TrackerArtwork, TrackerSymbol } from "@/components/ui/TrackerSymbol";
import { ThreeStateTracker } from "@/components/ui/ThreeStateTracker";
import { applyCharacterTrackerField, createDefaultCharacterPayload, getV5RemorsePool, resolveV5Remorse } from "@/lib/v5/rules";
import { rollV5Pool } from "@/lib/dice/engine";
import { HumanityTracker } from "@/components/ui/HumanityTracker";
import { HungerTracker } from "@/components/ui/HungerTracker";
import { V20HealthTrack } from "@/components/character/shared/V20HealthTrack";
import { cycleV20HealthBox, type V20HealthDamage } from "@/lib/systems/v20";
import { DotRating } from "@/components/ui/DotRating";
import { PowerAccordionRow } from "@/components/character/shared/PowerAccordionRow";
import { OrdemElementSymbol } from "@/components/rpg/OrdemElementSymbol";
import { OrdemBar } from "@/components/character/shared/OrdemBar";
import {
  HealthBands,
  TugOfWar,
} from "@/components/character/shared/AssimilationTrackers";
import {
  ASSIMILACAO_INSTINCTS,
  applyAssimilacaoMutationPressure,
  clampTugOfWar,
  createDefaultAssimilacaoData,
  getHealthPerLevel,
  type AssimilacaoAnatomyBody,
  type AssimilacaoFavoriteRoll,
  type AssimilacaoMutationItem,
} from "@/lib/systems/assimilacao";
import { ASSIMILACAO_MUTATIONS_CATALOG } from "@/lib/compendium/assimilacao";
import { MutationMap } from "@/components/rpg/MutationSpecimen";
import { SpotlightView } from "@/components/live/SpotlightOverlay";
import type { CampaignSpotlight } from "@/lib/v5/types";
import { AssimilacaoPocket } from "@/components/character/AssimilacaoPocket";
import { readAptitude } from "@/components/dice/AssimilacaoPoolSelector";

function PocketPreview({ damage, determination, balance }: { damage: number; determination: number; balance: number }) {
  const stress = useStress();
  const [lastRoll, setLastRoll] = useState("");
  const critical = stress === "Alerta Crítico";
  const favorites: AssimilacaoFavoriteRoll[] = stress === "Vazio" ? [] : [
    { instinct: "potencia", aptitude: "armas" },
    { instinct: "percepcao", aptitude: "sobrevivencia" },
    { instinct: "influencia", aptitude: "expressao" },
    { instinct: "sagacidade", aptitude: "biologia" },
    { instinct: "reacao", aptitude: "furtividade" },
  ];
  const defaults = createDefaultAssimilacaoData();
  const data = {
    ...defaults,
    ...clampTugOfWar(balance),
    instincts: { ...defaults.instincts, potencia: 1, resolucao: 1 },
    healthDamage: damage,
    determinationPoints: determination,
    favoriteRolls: favorites,
    mutations: critical ? [{
      ...ASSIMILACAO_MUTATIONS_CATALOG[0],
      rank: 1,
      pressures: 8,
    }] : [],
  };
  return (
    <>
      <AssimilacaoPocket
        name={stress === "Texto Longo" ? longName : "Íris da Várzea"}
        data={data}
        onRoll={(roll) => setLastRoll(`${ASSIMILACAO_INSTINCTS.find(({ key }) => key === roll.instinct)?.label} + ${readAptitude(data, roll.aptitude).label}`)}
      />
      {lastRoll && <output className="text-xs" aria-live="polite">{lastRoll}</output>}
    </>
  );
}

const previewRegions = ["head", "arms", "head", "torso", "head", "skin", "head"] as const;

function AnatomyPreview({ assimilationLevel }: { assimilationLevel: number }) {
  const stress = useStress();
  const [open, setOpen] = useState(false);
  const [spotlight, setSpotlight] = useState<CampaignSpotlight | null>(null);
  const [anatomyBody, setAnatomyBody] = useState<AssimilacaoAnatomyBody>("a");
  const [mutations, setMutations] = useState<AssimilacaoMutationItem[]>(() => {
    if (stress === "Vazio") return [];
    return ASSIMILACAO_MUTATIONS_CATALOG.slice(0, previewRegions.length).map((card, index) => ({
      ...card,
      name: stress === "Texto Longo" && index === 0 ? longName : card.name,
      rank: 1,
      acquiredLevels: [1],
      anatomicalZone: previewRegions[index],
      appearanceNote: index === 0 ? "Veios escuros junto à têmpora." : "",
      pressures: stress === "Alerta Crítico" && index === 0 ? 9 : 0,
    }));
  });
  return (
    <>
      <button type="button" className="btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3 text-xs" onClick={() => setOpen(true)}>
        Corpo anatômico
      </button>
      <MutationMap
        open={open}
        close={() => setOpen(false)}
        specimen={{
          name: stress === "Texto Longo" ? longName : "Íris da Várzea",
          avatarUrl: stress === "Vazio" ? null : "/images/assimilacao/infectados/infectado-01.webp",
          generation: "Pós-Colapso",
        }}
        anatomyBody={anatomyBody}
        onChangeBody={setAnatomyBody}
        onChangeAppearance={(id, appearanceNote) => setMutations((previous) => previous.map((mutation) =>
          mutation.id === id ? { ...mutation, appearanceNote } : mutation
        ))}
        onProjectAppearance={(mutation) => {
          setOpen(false);
          setSpotlight({
            kind: "mutation", title: mutation.name, subtitle: "Íris da Várzea",
            body: mutation.appearanceNote?.trim() ?? "", imageUrl: null, triggeredBy: "demo", active: true,
          });
        }}
        assimilationLevel={assimilationLevel}
        mutations={mutations}
        pendingCards={stress === "Alerta Crítico" ? 3 : 0}
        onAdjustPressure={(id, delta) => setMutations((previous) =>
          applyAssimilacaoMutationPressure({ ...createDefaultAssimilacaoData(), mutations: previous }, id, delta).mutations
        )}
        onOpenMutations={() => setOpen(false)}
        onMoveMutation={(id, anatomicalZone) => setMutations((previous) => previous.map((mutation) =>
          mutation.id === id ? { ...mutation, anatomicalZone } : mutation
        ))}
        levelAction={(_, level) => level > 1 ? (
          <button type="button" disabled className="btn-accent min-h-11 px-3 text-xs">Símbolos insuficientes</button>
        ) : null}
      />
      {spotlight && <SpotlightView spotlight={spotlight} isStoryteller={false} onDismiss={() => setSpotlight(null)} />}
    </>
  );
}

function OrdemResource({
  kind,
  label,
  max,
  color,
}: {
  kind: "ordem-san" | "ordem-pe" | "ordem-pv";
  label: string;
  max: number;
  color: string;
}) {
  const stress = useStress();
  const [n, set] = useState(stress === "Alerta Crítico" ? 1 : max);
  return (
    <>
      <OrdemBar
        icon={<TrackerSymbol className="size-5" kind={kind} />}
        label={stress === "Texto Longo" ? longName : label}
        barClass={color}
        current={n}
        max={max}
        disabled={false}
        isEditMode={false}
        onDelta={(d) => set((v) => Math.min(max, Math.max(0, v + d)))}
        onMaxChange={() => {}}
      />
      {n <= max / 2 && kind !== "ordem-pe" && (
        <small>{kind === "ordem-pv" ? "Machucado" : "Perturbado"}</small>
      )}
    </>
  );
}
export function Trackers({ system }: { system: CampaignSystem }) {
  return (
    <TrackerArtwork.Provider value="svg">
      <SystemTrackers system={system} />
    </TrackerArtwork.Provider>
  );
}
function SystemTrackers({ system }: { system: CampaignSystem }) {
  const stress = useStress(),
    critical = stress === "Alerta Crítico";
  const healthPerLevel = getHealthPerLevel(1, 1);
  const [balance, setBalance] = useState(
      critical ? (system === "assimilacao" ? 2 : 0) : 9,
    ),
    [damage, setDamage] = useState(critical ? 17 : 2),
    [score, setScore] = useState(critical ? (system === "vtm_v5" ? 5 : 0) : 3),
    [chaos, setChaos] = useState(critical ? 5 : 3);
  const [determinationPoints, setDeterminationPoints] = useState(
    critical ? 0 : 2,
  );
  const [boxes, setBoxes] = useState<V20HealthDamage[]>(
    Array(7).fill(critical ? "aggravated" : "none"),
  );
  const [wounds, setWounds] = useState({ superficial: critical ? 0 : 1, aggravated: critical ? 6 : 0 }),
    [human, setHuman] = useState(() => {
      const sheet = createDefaultCharacterPayload({ campaignId: "devkit", userId: "devkit", name: "Demonstração", playerName: "" });
      return { ...sheet, ...applyCharacterTrackerField(sheet, "stains", critical ? 4 : 1) };
    });
  if (stress === "Vazio" && system !== "generic")
    return (
      <>
        <p className="dk-empty">Nenhum recurso registrado.</p>
        {system === "assimilacao" && <><AnatomyPreview assimilationLevel={1} /><PocketPreview balance={balance} damage={damage} determination={determinationPoints} /></>}
      </>
    );
  if (system === "vtm_v5")
    return (
      <div className="dk-stack">
        <h4>Fome</h4>
        <HungerTracker value={score} onChange={setScore} showMaxBadge />
        <ThreeStateTracker
          label="Vitalidade"
          max={7}
          {...wounds}
          onBoxClick={(_, v) =>
            setWounds(({ superficial, aggravated }) =>
              v === "empty"
                ? { superficial: superficial + 1, aggravated }
                : v === "superficial"
                  ? { superficial: superficial - 1, aggravated: aggravated + 1 }
                  : { superficial, aggravated: aggravated - 1 },
            )
          }
        />
        <HumanityTracker
          humanity={human.humanity}
          stains={human.stains}
          humanityImpaired={human.humanityImpaired}
          disabled={stress === "Desabilitado"}
          onAdjust={(field, delta) => setHuman((current) => ({ ...current, ...applyCharacterTrackerField(current, field, delta) }))}
          onRollRemorse={() => {
            const { successes } = rollV5Pool(getV5RemorsePool(human.humanity, human.stains), 0);
            setHuman({ ...human, ...resolveV5Remorse(human, successes > 0) });
          }}
        />
        <h4>Disciplinas</h4>
        <PowerAccordionRow editorial name={stress === "Texto Longo" ? longName : "Sentidos Aguçados"}
          level={1} cost="Grátis" description="Aguce os sentidos para perceber detalhes da cena." />
      </div>
    );
  if (system === "vtm_v20")
    return (
      <div className="dk-stack">
        <h4>Vitalidade</h4>
        <V20HealthTrack
          boxes={boxes}
          canEdit
          onCycle={(i) => setBoxes((v) => cycleV20HealthBox(v, i))}
        />
        <h4>Reserva de Sangue</h4>
        <DotRating
          value={score}
          max={10}
          onChange={setScore}
          label="Pontos de sangue"
        />
        <h4>Força de Vontade</h4>
        <DotRating
          value={chaos}
          max={10}
          onChange={setChaos}
          label="Força de Vontade"
        />
      </div>
    );
  if (system === "assimilacao")
    return (
      <div className="dk-stack">
        <h4>
          Determinação {balance} ▷◁ {10 - balance} Assimilação
        </h4>
        <div className="dk-actions">
          <output>
            Determinação de cena · {determinationPoints}/{balance}
            {determinationPoints === 0 && " · Suscetível"}
          </output>
          <button
            className="dk-action"
            disabled={!determinationPoints}
            onClick={() => setDeterminationPoints((p) => p - 1)}
          >
            Gastar ponto
          </button>
        </div>
        <TugOfWar
          determinationLevel={balance}
          canEdit
          changeDeterminationLevel={(n) => {
            const level = clampTugOfWar(n).determinationLevel;
            setBalance(level);
            setDeterminationPoints((p) => Math.min(p, level));
          }}
        />
        <button
          className="dk-action"
          disabled={!balance}
          onClick={() => {
            setBalance(balance - 1);
            setDeterminationPoints((p) => Math.min(p, balance - 1));
          }}
        >
          Ceder à assimilação
        </button>
        <h4>Saúde · {healthPerLevel} gotas por faixa</h4>
        <HealthBands
          healthDamage={damage}
          healthPerLevel={healthPerLevel}
          currentHealthLevelIndex={Math.min(
            5,
            Math.floor(damage / healthPerLevel),
          )}
          canEdit
          onDamage={setDamage}
        />
        <AnatomyPreview assimilationLevel={10 - balance} />
        <PocketPreview balance={balance} damage={damage} determination={determinationPoints} />
      </div>
    );
  if (system === "ordem_paranormal")
    return (
      <div className="dk-stack">
        <OrdemResource
          kind="ordem-pv"
          label="PV · Integridade"
          max={32}
          color="bg-red-600"
        />
        <OrdemResource
          kind="ordem-san"
          label="SAN · Estabilidade"
          max={30}
          color="bg-purple-600"
        />
        <OrdemResource
          kind="ordem-pe"
          label="PE · Esforço"
          max={52}
          color="bg-amber-600"
        />
        <PowerAccordionRow
          name={stress === "Texto Longo" ? longName : "Decadência"}
          level={1}
          cost="1 PE"
          icon={<OrdemElementSymbol element="Morte" size="sm" />}
          description="A entropia corrói o alvo. Consulte o ritual na ficha para aplicar seu efeito."
        />
      </div>
    );
  if (system === "etmos") return <EtmosPreview/>;
  if (system === "generic") return <FreeResources />;
  return (
    <div className="dk-stack">
      <StatusBar
        label="Vitalidade"
        current={critical ? 0 : 11}
        max={16}
        colorClass="text-red-400"
        gradientFrom="#7f1c2b"
        gradientTo="#ef4444"
      />
      <StatusBar
        label="Espiritualidade"
        current={critical ? 0 : 15}
        max={17}
        colorClass="text-blue-400"
        gradientFrom="#274794"
        gradientTo="#5987ec"
      />
      <div className="dk-scale">
        <button
          onClick={() => setBalance((n) => Math.min(10, n + 1))}
          disabled={balance === 10}
        >
          <Flame />
          Humanidade {balance}
        </button>
        <b>◆</b>
        <button
          onClick={() => setBalance((n) => Math.max(0, n - 1))}
          disabled={!balance}
        >
          {10 - balance} Divindade
          <Eye />
        </button>
      </div>
      <div className="dk-rail">
        <i style={{ width: balance * 10 + "%" }} />
      </div>
      <h4>
        Reserva do Caos ·{" "}
        <output className="font-mono-num" aria-live="polite">
          {chaos} / 5
        </output>
      </h4>
      <div className="dk-gems">
        {Array.from({ length: 5 }, (_, i) => (
          <button
            key={i}
            aria-label={`Caos ${i + 1}`}
            aria-pressed={i < chaos}
            onClick={() => setChaos(chaos === i + 1 ? i : i + 1)}
          >
            <Diamond fill={i < chaos ? "currentColor" : "none"} />
          </button>
        ))}
      </div>
    </div>
  );
}

function FreeResources() {
  const stress = useStress();
  const [data, setData] = useState(() => {
    const data = createDefaultGenericData();
    return {
      ...data,
      resources:
        stress === "Vazio"
          ? []
          : data.resources.map((res) => ({
              ...res,
              label: stress === "Texto Longo" ? longName : res.label,
              current: stress === "Alerta Crítico" ? 0 : res.current,
            })),
    };
  });
  return (
    <GenericResources resources={data.resources} canEdit
      onChange={(resources) => setData((current) => ({ ...current, resources }))}
      onAdjust={(id, delta) => setData((current) => applyGenericResourceDelta(current, id, delta))}
    />
  );
}

import { initialEtmos,adjust as adjustEtmos } from "@/lib/systems/etmos";
import { sampleEtmos } from "@/lib/systems/etmosLexicon";
import { Meters } from "../character/etmos/Meters";
import { Card } from "../character/etmos/Editor";
function EtmosPreview(){
 const critical=useStress()==="Alerta Crítico";
 const [d,set]=useState({...initialEtmos(),...sampleEtmos,stress:critical?15:3,effort:2,wounds:critical?7:1});
 return <div className="et-studio"><h3>Orador de Brasilis</h3><div className="et-row">{[d.actions[0],d.objects[0],d.traits[0]].map(t=><Card key={t} term={t}/>)}</div>
 <Meters d={d} onAdjust={(k,n)=>set({...d,...adjustEtmos(d,k,n)})}/></div>
}
