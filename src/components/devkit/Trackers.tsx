"use client";
import { GenericGauge } from "@/components/character/shared/GenericGauge";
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
import { HumanityTracker } from "@/components/ui/HumanityTracker";
import { HungerTracker } from "@/components/ui/HungerTracker";
import { V20HealthTrack } from "@/components/character/shared/V20HealthTrack";
import { cycleV20HealthBox, type V20HealthDamage } from "@/lib/systems/v20";
import { DotRating } from "@/components/ui/DotRating";
import { OrdemBar } from "@/components/character/shared/OrdemBar";
import {
  HealthBands,
  TugOfWar,
} from "@/components/character/shared/AssimilationTrackers";
import { clampTugOfWar } from "@/lib/systems/assimilacao";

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
  const [n, set] = useState(max);
  return (
    <>
      <OrdemBar
        icon={<TrackerSymbol className="size-5" kind={kind} />}
        label={label}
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
  const [balance, setBalance] = useState(9),
    [damage, setDamage] = useState(2),
    [score, setScore] = useState(3),
    [chaos, setChaos] = useState(3);
  const [boxes, setBoxes] = useState<V20HealthDamage[]>(Array(7).fill("none"));
  const [wounds, setWounds] = useState({ superficial: 1, aggravated: 0 }),
    [human, setHuman] = useState({ humanity: 7, stains: 1 });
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
        <HumanityTracker {...human} onChange={setHuman} />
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
        <TugOfWar
          determinationLevel={balance}
          canEdit
          changeDeterminationLevel={(n) =>
            setBalance(clampTugOfWar(n).determinationLevel)
          }
        />
        <button
          className="dk-action"
          disabled={!balance}
          onClick={() => setBalance((n) => n - 1)}
        >
          Ceder à assimilação
        </button>
        <HealthBands
          healthDamage={damage}
          healthPerLevel={3}
          currentHealthLevelIndex={Math.min(5, Math.floor(damage / 3))}
          canEdit
          onDamage={setDamage}
        />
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
      </div>
    );
  if (system === "generic") return <FreeResources />;
  return (
    <div className="dk-stack">
      <StatusBar
        label="Vitalidade"
        current={11}
        max={16}
        colorClass="text-red-400"
        gradientFrom="#7f1c2b"
        gradientTo="#ef4444"
      />
      <StatusBar
        label="Espiritualidade"
        current={15}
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
      <h4>Reserva do Caos</h4>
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
  const [data, setData] = useState(createDefaultGenericData);
  return (
    <div className="dk-stack">
      {data.resources.map((res) => (
        <section key={res.id}>
          <h4>{res.label}</h4>
          <GenericGauge res={res} />
          <div className="dk-actions">
            <button
              aria-label={"Diminuir " + res.label}
              onClick={() =>
                setData((d) => applyGenericResourceDelta(d, res.id, -1))
              }
            >
              −
            </button>
            <output>
              {res.current} / {res.max}
            </output>
            <button
              aria-label={"Aumentar " + res.label}
              onClick={() =>
                setData((d) => applyGenericResourceDelta(d, res.id, 1))
              }
            >
              +
            </button>
          </div>
        </section>
      ))}
    </div>
  );
}
