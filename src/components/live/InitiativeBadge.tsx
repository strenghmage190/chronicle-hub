import { useMemo } from "react";
import { BeyondersSheetBadge } from "@/components/character/BeyondersSheetBadge";
import { getTotalHealthMax, normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import { etmosSummary, normalizeEtmos } from "@/lib/systems/etmos";
import { normalizeGenericData } from "@/lib/systems/generic";
import { calcOrdemPdMax, normalizeOrdemData } from "@/lib/systems/ordem";
import { normalizeV20Data } from "@/lib/systems/v20";
import type { CampaignSystem } from "@/lib/systems/types";
import type { CharacterData, InitiativeEntry } from "@/lib/v5/types";

function getCharacterLiveBadge(char: CharacterData, sys: CampaignSystem, proezas=false): string | null {
  if (sys === "vtm_v5") {
    const vit = Math.max(0, char.healthMax - char.healthSuperficial - char.healthAggravated);
    return `Vit ${vit}/${char.healthMax} · FdV ${Math.max(0,char.willpowerMax-char.willpowerAggravated-char.willpowerSuperficial)} · Fome ${char.hunger}`;
  }
  if (sys === "vtm_v20") {
    const v20 = normalizeV20Data(char.systemData, char.generation);
    const free = v20.healthBoxes.filter((b) => b === "none").length;
    return `Vit ${free}/7 · FdV ${v20.willpowerTemp} · Sangue ${v20.bloodPoolCurrent}/${v20.bloodPoolMax}`;
  }
  if (sys === "ordem_paranormal") {
    const ordem = normalizeOrdemData(char.systemData);
    if (ordem.optionalRules?.determinationPoints) {
      const max = ordem.pdMax ?? calcOrdemPdMax(ordem.classe, ordem.nex, ordem.attributes.pre, ordem.survivorStage ?? 1);
      return `PV ${ordem.pvCurrent}/${ordem.pvMax} · PD ${ordem.pdCurrent ?? max}/${max}`;
    }
    return `PV ${ordem.pvCurrent}/${ordem.pvMax} · SAN ${ordem.sanCurrent}/${ordem.sanMax} · PE ${ordem.peCurrent}`;
  }
  if (sys === "assimilacao") {
    const assim = normalizeAssimilacaoData(char.systemData);
    const total = getTotalHealthMax(assim.instincts.potencia, assim.instincts.resolucao);
    const cur = Math.max(0, total - assim.healthDamage);
    return `Saúde ${cur}/${total} · Det ${assim.determinationPoints} · Assim ${assim.assimilationPoints}`;
  }
  if (sys === "etmos") return etmosSummary(normalizeEtmos(char.systemData),proezas);
  const gen = normalizeGenericData(char.systemData);
  const first = gen.resources[0];
  return first ? `${first.label} ${first.current}/${first.max}` : null;
}

export function InitiativeBadge({ character, campaignId, system, proezas, className }: {
  proezas?: boolean;
  character?: CharacterData;
  campaignId: string;
  system: CampaignSystem;
  className: string;
}) {
  if (!character) return null;
  if ((character.system ?? system) === "beyonders") {
    return <BeyondersSheetBadge campaignId={campaignId} characterId={character.id}
      ownerId={character.userId} field="vitality" className={className} />;
  }
  const label = getCharacterLiveBadge(character, character.system ?? system,proezas);
  return label ? <span className={className}>{label}</span> : null;
}

export function useInitiativeCharacterLookup(characters?: CharacterData[]) {
  const { charactersById, charactersByName } = useMemo(() => {
    const charactersById = new Map<string, CharacterData>();
    const charactersByName = new Map<string, CharacterData>();
    for (const character of characters ?? []) {
      const name = character.name.toLowerCase();
      charactersById.set(character.id, character);
      if (!charactersByName.has(name)) charactersByName.set(name, character);
    }
    return { charactersById, charactersByName };
  }, [characters]);
  return (entry: InitiativeEntry): CharacterData | undefined => {
    const byId = entry.characterId ? charactersById.get(entry.characterId) : undefined;
    return byId ?? (entry.kind === "pc" ? charactersByName.get(entry.name.toLowerCase()) : undefined);
  };
}
