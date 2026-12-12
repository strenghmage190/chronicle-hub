"use client";

import { useState } from "react";
import { AssimilacaoMiniSheet, GenericMiniSheet, OrdemMiniSheet, V20MiniSheet, V5MiniSheet } from "@/components/storyteller/mini-sheets";
import { BeyondersMiniSheetView } from "@/components/storyteller/mini-sheets/BeyondersMiniSheet";
import { shieldCharacterChanges, shieldStats, type ShieldAgent } from "@/lib/systems/beyondersShield";
import {
  applyAssimilacaoMutationPressure, applyAssimilacaoResourceDelta, getTotalHealthMax, normalizeAssimilacaoData,
} from "@/lib/systems/assimilacao";
import { EtmosMiniSheet } from "../storyteller/mini-sheets/EtmosMiniSheet";
import { initialEtmos,adjust,normalizeEtmos } from "@/lib/systems/etmos";
import { sampleEtmos } from "@/lib/systems/etmosLexicon";
import { applyGenericResourceDelta, normalizeGenericData } from "@/lib/systems/generic";
import { applyOrdemResourceDelta, normalizeOrdemData } from "@/lib/systems/ordem";
import {
  applyV20HealthDelta, applyV20ResourceDelta, cycleV20HealthBox, normalizeV20Data, type V20HealthDamage,
} from "@/lib/systems/v20";
import { applyCharacterTrackerField, createDefaultCharacterPayload } from "@/lib/v5/rules";
import type { CampaignSystem } from "@/lib/systems/types";
import type { CharacterData } from "@/lib/v5/types";
import { longName, useStress, type Stress } from "./stress";

export function createDemoCharacter(system: CampaignSystem, stress: Stress): CharacterData {
  const critical = stress === "Alerta Crítico";
  const character = createDefaultCharacterPayload({
    campaignId: "devkit", userId: "demo-player",
    name: stress === "Texto Longo" ? longName : "Amélia Vilar",
    playerName: stress === "Texto Longo" ? "Jogadora da mesa de investigação do Arquivo da Vigília" : "Marina",
    concept: stress === "Texto Longo" ? `${longName}, guardiã do último diário de bordo desaparecido.` : "Investiga as travessias esquecidas da doca.",
  });

  let systemData: Record<string, unknown> | undefined;
  switch (system) {
    case "beyonders":
      systemData = { pathway: "Vidente" };
      break;
    case "ordem_paranormal":
      if (critical) systemData = { pvCurrent: 1, sanCurrent: 1, peCurrent: 1 };
      break;
    case "assimilacao": {
      const data = normalizeAssimilacaoData(undefined);
      systemData = { ...data, ...(critical && {
        determinationPoints: 0, assimilationPoints: data.assimilationLevel,
        healthDamage: getTotalHealthMax(data.instincts.potencia, data.instincts.resolucao) - 1,
      }) };
      break;
    }
    case "vtm_v20":
      if (critical) systemData = { bloodPoolCurrent: 1, healthBoxes: Array(7).fill("aggravated") };
      break;
    case "etmos": systemData={...initialEtmos(),...sampleEtmos,stress:critical?15:3,effort:2,wounds:critical?7:1};break;
    case "generic": {
      const data = normalizeGenericData();
      systemData = { ...data, resources: data.resources.map((res, index) => ({
        ...res,
        label: index === 1 ? "Carga do farol" : res.label,
        current: critical ? 0 : res.current,
      })) };
      break;
    }
  }

  return { ...character, id: "demo-agent", system, systemData, xpCurrent: 3,
    ...(system === "vtm_v5" && critical && { hunger: 5, healthAggravated: character.healthMax - 1 }) };
}

export function DemoMiniSheet({ character, setCharacter, onAction }: {
  character: CharacterData;
  setCharacter: React.Dispatch<React.SetStateAction<CharacterData>>;
  onAction: (action: string) => void;
}) {
  const stress = useStress();
  const [agent, setAgent] = useState<ShieldAgent>(() => {
    const critical = stress === "Alerta Crítico";
    return { character: {
      pathway: "Vidente", sequence: 9, vitality: critical ? 1 : 9,
      customMaxVitality: 12, spirituality: 8, customMaxSpirituality: 12,
      humanity: critical ? 1 : 8, divinity: critical ? 9 : 2, paDisponivel: 3,
    } };
  });
  const [damageMode, setMode] = useState<Parameters<typeof V5MiniSheet>[0]["damageMode"]>({
    health: "superficial", willpower: "superficial",
  });
  const [healthKind, setHealthKind] = useState<Exclude<V20HealthDamage, "none">>("bashing");
  const { campaignId, system, systemData } = character;
  const common = { char: character, campaignId,
    onWhisper: () => onAction(`Sussurro para ${character.playerName}`),
    onSecret: () => onAction(`Segredos de ${character.name}`),
  };
  function updateSystemData(update: (data: CharacterData) => Record<string, unknown>) {
    setCharacter((current) => ({ ...current, systemData: update(current) }));
  }
  const onAdjustXp = (delta: number) => setCharacter((current) => ({
    ...current, xpCurrent: Math.max(0, current.xpCurrent + delta),
  }));

  switch (system) {
    case "etmos":return <EtmosMiniSheet {...common} roll={()=>onAction("Teste de Corpo")} onAdjust={(k,n)=>updateSystemData(c=>({...adjust(normalizeEtmos(c.systemData),k,n)}))}/>;
    case "beyonders":
      return <BeyondersMiniSheetView {...common} character={character} stats={shieldStats(agent)} error={false}
        onRoll={() => onAction("Teste oculto")} onForce={() => onAction("Forçar teste")}
        adjust={(field, delta) => setAgent((current) => ({
          character: { ...current.character, ...shieldCharacterChanges(current, field, delta) },
        }))} />;
    case "vtm_v5":
      return <V5MiniSheet {...common} damageMode={damageMode}
        onProject={()=>onAction("Projetar cenário")} onRouse={async()=>onAction("Forçar Rouse Check")}
        onSetMode={(field, value) => setMode((current) => ({ ...current, [field]: value }))}
        onAdjustV5={(field, delta) => setCharacter((current) => ({
          ...current, ...applyCharacterTrackerField(current, field, delta),
        }))} />;
    case "vtm_v20":
      return <V20MiniSheet {...common} onAdjustXp={onAdjustXp} v20={normalizeV20Data(systemData, character.generation)}
        healthKind={healthKind} onSetHealthKind={setHealthKind}
        onAdjustV20={(field, delta) => updateSystemData((current) => ({
          ...applyV20ResourceDelta(normalizeV20Data(current.systemData, current.generation), field, delta),
        }))}
        onAdjustV20Health={(kind, delta) => updateSystemData((current) => ({
          ...applyV20HealthDelta(normalizeV20Data(current.systemData, current.generation), kind, delta),
        }))}
        onCycleV20Health={(index) => updateSystemData((current) => {
          const data = normalizeV20Data(current.systemData, current.generation);
          return { ...data, healthBoxes: cycleV20HealthBox(data.healthBoxes, index) };
        })} />;
    case "ordem_paranormal":
      return <OrdemMiniSheet {...common} onAdjustXp={onAdjustXp} ordem={normalizeOrdemData(systemData)}
        onAdjustOrdem={(field, delta) => updateSystemData((current) => ({
          ...applyOrdemResourceDelta(normalizeOrdemData(current.systemData), field, delta),
        }))} />;
    case "assimilacao":
      return <AssimilacaoMiniSheet {...common} onAdjustXp={onAdjustXp} assim={normalizeAssimilacaoData(systemData)}
        onAdjustAssimilacao={(field, delta) => updateSystemData((current) => ({
          ...applyAssimilacaoResourceDelta(normalizeAssimilacaoData(current.systemData), field, delta),
        }))}
        onAdjustPressure={(id, delta) => updateSystemData((current) => ({
          ...applyAssimilacaoMutationPressure(normalizeAssimilacaoData(current.systemData), id, delta),
        }))} />;
    default:
      return <GenericMiniSheet {...common} onAdjustXp={onAdjustXp} generic={normalizeGenericData(systemData)}
        onAdjustGeneric={(id, delta) => updateSystemData((current) => ({
          ...applyGenericResourceDelta(normalizeGenericData(current.systemData), id, delta),
        }))} />;
  }
}
